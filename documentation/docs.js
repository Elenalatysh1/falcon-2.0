const scroll = document.querySelector(".docs-scroll");
const side = document.querySelector(".docs-side");
const pages = new Map([...document.querySelectorAll(".doc-page")].map((page) => [page.dataset.page, page]));

function linkName(link) {
  const label = link.querySelector("[data-label]");
  return label ? label.textContent : link.textContent;
}

function catalogGroups() {
  return [...document.querySelectorAll(".docs-group")].filter((group) => /^(All Components|Patterns)$/.test(group.querySelector(".docs-group-btn span")?.textContent.trim()));
}

catalogGroups().forEach((group) => {
  const list = group.querySelector(".docs-group-list");
  [...list.querySelectorAll(".docs-link")]
    .sort((a, b) => linkName(a).localeCompare(linkName(b), "en", { sensitivity: "base" }))
    .forEach((link) => list.append(link));
});

function pageTitle(route) {
  const exact = document.querySelector(`.docs-link[href="#${route.page}${route.section ? `/${route.section}` : ""}"]`);
  if (exact) return linkName(exact);
  const link = document.querySelector(`.docs-link[href="#${route.page}"]`);
  return link ? linkName(link) : "HALA DNA";
}

const aliases = {
  styles: { page: "colors", section: "" },
  checkbox: { page: "selection", section: "" },
  radio: { page: "selection", section: "selection-radio" },
  switch: { page: "selection", section: "selection-toggle" },
  tables: { page: "data-tables", section: "" },
  confirm: { page: "confirm-auth", section: "" },
  auth: { page: "confirm-auth", section: "" },
  "drop-down": { page: "dropdown", section: "" },
  upload: { page: "file-upload", section: "" },
  summary: { page: "summary-confirm", section: "" },
  confirmation: { page: "summary-confirm", section: "" },
  backgrounds: { page: "page-backgrounds", section: "" },
  canvas: { page: "page-backgrounds", section: "pb-canvas" },
};

function resolve(hash) {
  const raw = hash.replace(/^#/, "");
  if (!raw) return { page: "introduction", section: "" };
  const [first, second] = raw.split("/");
  if (aliases[first]) {
    const alias = aliases[first];
    return { page: alias.page, section: second || alias.section };
  }
  if (pages.has(first)) return { page: first, section: second || "" };
  const section = document.getElementById(first);
  const owner = section && section.closest(".doc-page");
  if (owner) return { page: owner.dataset.page, section: first };
  return { page: "introduction", section: "" };
}

/* A browser that blocks storage still shows the pages; it only forgets the choices. */
const saved = {
  get(key) { try { return localStorage.getItem(key); } catch (error) { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch (error) { /* not kept */ } },
};

const themeKey = "hala-dna-docs-theme";
const platformKey = "hala-dna-docs-platform";
const langKey = "hala-dna-docs-lang";
const themedPages = new Set(
  [...document.querySelectorAll(".docs-group")]
    .filter((group) => /^(components|patterns)$/.test(group.dataset.section))
    .flatMap((group) => [...group.querySelectorAll(".docs-link")].map((link) => link.getAttribute("href").slice(1).split("/")[0]))
);
let theme = saved.get(themeKey) === "dark" ? "dark" : "light";
let docsPlatform = ["ios", "android"].includes(saved.get(platformKey)) ? saved.get(platformKey) : "web";
// The Arabic switch arrives with the component studio preview; until then pages stay in English.
const docsLang = "en";
let currentPage = "";
const docsModes = document.querySelector("[data-modes]");
const modeGroups = {};

function applyModes(pageId) {
  currentPage = pageId;
  // Rebuilt pages carry .studio-page and follow the Light and Dark switch in every section.
  const themed = themedPages.has(pageId) || Boolean(document.querySelector(`.doc-page.studio-page[data-page="${CSS.escape(pageId)}"]`));
  if (themed) scroll.dataset.theme = theme;
  else delete scroll.dataset.theme;
  if (docsPlatform === "web") delete scroll.dataset.platform;
  else scroll.dataset.platform = docsPlatform;
  if (themed && docsLang === "ar") {
    scroll.setAttribute("dir", "rtl");
    scroll.setAttribute("lang", "ar");
  } else {
    scroll.removeAttribute("dir");
    scroll.removeAttribute("lang");
  }
  ["theme", "lang"].forEach((key) => {
    if (modeGroups[key]) modeGroups[key].hidden = !themed;
  });
  document.dispatchEvent(new CustomEvent("docs:modes", { detail: { platform: docsPlatform, theme: themed ? theme : "light", page: pageId } }));
}

// Pages draw their phones on DOMContentLoaded, after the first call above: tell them the saved modes once they listen.
document.addEventListener("DOMContentLoaded", () => applyModes(currentPage));

function addMode(key, label, options, value, onChange) {
  if (!docsModes || typeof window.createButtonGroup !== "function") return;
  const group = window.createButtonGroup({ kind: "segment", size: "sm", label, options, value, onChange });
  group.classList.add("docs-mode");
  group.dataset.mode = key;
  modeGroups[key] = group;
  docsModes.append(group);
}

addMode("platform", "Platform", [{ label: "Web", value: "web" }, { label: "iOS", value: "ios" }, { label: "Android", value: "android" }], docsPlatform, (value) => {
  docsPlatform = value;
  saved.set(platformKey, value);
  applyModes(currentPage);
});
addMode("theme", "Theme", [{ label: "Light", value: "light" }, { label: "Dark", value: "dark" }], theme, (value) => {
  theme = value;
  saved.set(themeKey, value);
  applyModes(currentPage);
});

const sectionTabs = [...document.querySelectorAll(".docs-sections a")];
const groupsBySection = [...document.querySelectorAll(".docs-group[data-section]")];

function sectionOf(pageId) {
  const link = document.querySelector(`.docs-group[data-section] .docs-link[href="#${pageId}"], .docs-group[data-section] .docs-link[href^="#${pageId}/"]`);
  return link ? link.closest(".docs-group").dataset.section : "get-started";
}

/* The side opens and closes like the Sidebar component. From 1056 it closes to a rail of the five sections;
   below that it is a drawer that the Menu button opens. */
const sideKey = "hala-dna-docs-side";
const docsApp = document.querySelector(".docs-app");
const stage = document.querySelector(".docs-stage");
const sideButton = document.querySelector("[data-side-toggle]");
const menuButton = document.querySelector("[data-menu]");
const rail = document.querySelector("[data-rail]");
const drawerSize = window.matchMedia("(max-width: 1055px)");
const sectionIcons = { "get-started": "Home", foundations: "SlidersHorizontal", components: "LayoutDashboard", patterns: "LayoutHeaderCells", resources: "Documents" };

function shellIcon(name) {
  const iconSet = window.halaIcons;
  const node = iconSet && iconSet.icons && iconSet.icons[name];
  if (!node) return null;
  const svg = iconSet.createElement(node);
  svg.classList.add("hala-icon");
  svg.setAttribute("aria-hidden", "true");
  return svg;
}

const railItems = sectionTabs.map((tab) => {
  const item = document.createElement("a");
  item.className = "docs-rail-item";
  item.href = tab.getAttribute("href");
  item.dataset.section = tab.dataset.section;
  item.dataset.tip = tab.textContent.trim();
  item.setAttribute("aria-label", item.dataset.tip);
  const glyph = shellIcon(sectionIcons[tab.dataset.section]);
  if (glyph) item.append(glyph);
  rail.append(item);
  return item;
});

function labelSide() {
  const closed = !drawerSize.matches && docsApp.dataset.side === "rail";
  const label = drawerSize.matches ? "Close menu" : closed ? "Expand sidebar" : "Collapse sidebar";
  sideButton.setAttribute("aria-label", label);
  // Closed, the tooltip of the rail names it.
  if (closed) {
    sideButton.dataset.tip = label;
    sideButton.removeAttribute("title");
  } else {
    delete sideButton.dataset.tip;
    sideButton.title = label;
  }
}

function setRail(closed) {
  docsApp.dataset.motion = "rail";
  if (closed) docsApp.dataset.side = "rail";
  else delete docsApp.dataset.side;
  saved.set(sideKey, closed ? "rail" : "open");
  labelSide();
  if (!closed) document.querySelector(".docs-link[aria-current='page']")?.scrollIntoView({ block: "nearest" });
}

function setDrawer(open, focus) {
  if (side.classList.contains("is-open") === open) return;
  docsApp.dataset.motion = "drawer";
  side.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", open ? "true" : "false");
  stage.inert = open;
  if (open) sideButton.focus();
  else if (focus) menuButton.focus();
}

sideButton.append(shellIcon("PanelLeft") || "");
sideButton.addEventListener("click", () => {
  if (drawerSize.matches) setDrawer(false, true);
  else setRail(docsApp.dataset.side !== "rail");
});
menuButton.addEventListener("click", () => setDrawer(!side.classList.contains("is-open"), true));
document.querySelector("[data-side-scrim]").addEventListener("click", () => setDrawer(false, true));
// The page that is already open changes no address, so the drawer closes on the click itself.
side.addEventListener("click", (event) => {
  if (event.target.closest(".docs-link")) setDrawer(false, true);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !event.defaultPrevented) setDrawer(false, true);
});
drawerSize.addEventListener("change", () => {
  // Each size moves only after its own button is pressed, so a resize never slides the side.
  setDrawer(false);
  labelSide();
});
labelSide();

function applySection(pageId) {
  const section = sectionOf(pageId);
  groupsBySection.forEach((group) => {
    group.hidden = group.dataset.section !== section;
  });
  sectionTabs.forEach((tab) => {
    if (tab.dataset.section === section) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });
  railItems.forEach((item) => {
    if (item.dataset.section === section) item.setAttribute("aria-current", "true");
    else item.removeAttribute("aria-current");
  });
}

function show() {
  const route = resolve(location.hash);
  const page = pages.get(route.page);
  applyModes(route.page);
  applySection(route.page);
  pages.forEach((item) => {
    item.hidden = item !== page;
  });
  const href = route.section ? `#${route.page}/${route.section}` : `#${route.page}`;
  const links = [...document.querySelectorAll(".docs-link")];
  const matched = links.some((link) => link.getAttribute("href") === href);
  links.forEach((link) => {
    const value = link.getAttribute("href");
    const on = matched ? value === href : value === `#${route.page}`;
    if (on) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  const current = document.querySelector(".docs-link[aria-current='page']");
  if (current && !current.hidden) {
    const group = current.closest(".docs-group");
    const toggle = group?.querySelector(".docs-group-btn");
    const list = group?.querySelector(".docs-group-list");
    if (toggle && list) {
      toggle.setAttribute("aria-expanded", "true");
      list.hidden = false;
    }
    current.scrollIntoView({ block: "nearest" });
  }
  query = "";
  input.value = "";
  active = 0;
  closeFinder();
  placeFinder(page);
  buildPageNav(page, route.page, route.section);
  document.title = `${pageTitle(route)} · HALA DNA`;
  setDrawer(false);
  if (route.section) {
    const target = document.getElementById(route.section);
    if (target) {
      target.scrollIntoView({ block: "start" });
      // Late fonts and specimens push sections down; land on the section again once they settle.
      const hash = location.hash;
      const settle = () => { if (location.hash === hash) target.scrollIntoView({ block: "start" }); };
      if (document.fonts) document.fonts.ready.then(() => requestAnimationFrame(settle));
      setTimeout(settle, 600);
    }
  } else {
    scroll.scrollTop = 0;
  }
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function searchIcon() {
  const iconSet = window.halaIcons;
  const node = iconSet && iconSet.icons && iconSet.icons.Search;
  if (!node) return null;
  const svg = iconSet.createElement(node);
  svg.classList.add("hala-icon");
  svg.dataset.icon = "search";
  svg.style.strokeWidth = "var(--stroke-1-7)";
  svg.setAttribute("aria-hidden", "true");
  return svg;
}

function initials(title) {
  const parts = title.split(/\s+/).filter(Boolean);
  return ((parts[0] || "").charAt(0) + (parts[1] || "").charAt(0)).toUpperCase();
}

const sectionNames = {
  "get-started": ["GET STARTED", "Guide"],
  foundations: ["FOUNDATIONS", "Foundation"],
  components: ["COMPONENTS", "Component"],
  patterns: ["PATTERNS", "Pattern"],
  resources: ["RESOURCES", "Resource"],
};

const finderItems = groupsBySection.flatMap((group) => {
  const [name, kind] = sectionNames[group.dataset.section] || ["PAGES", "Page"];
  return [...group.querySelectorAll(".docs-link")].map((link) => ({
    group: name,
    kind,
    title: linkName(link),
    href: link.getAttribute("href"),
  }));
});

function readTokens() {
  const names = new Set();
  [...document.styleSheets].forEach((sheet) => {
    let rules;
    try { rules = sheet.cssRules; } catch (error) { return; }
    if (!sheet.href || !/foundations\.css/.test(sheet.href)) return;
    [...rules].forEach((rule) => {
      if (rule.selectorText !== ":root" || !rule.style) return;
      [...rule.style].forEach((prop) => {
        if (prop.startsWith("--")) names.add(prop);
      });
    });
  });
  const root = getComputedStyle(document.documentElement);
  return [...names].map((name) => ({
    group: "TOKENS",
    kind: "token",
    title: name,
    value: root.getPropertyValue(name).trim(),
  }));
}

const tokenItems = readTokens();
const tokenLimit = 30;
const tokenAliases = { green: "brand", hala: "brand", padding: "space", gap: "space", corner: "radius", font: "type" };

function tokenTile(item) {
  const tile = el("span", "command-menu-tile docs-token-tile");
  if (item.value && CSS.supports("color", item.value) && !/^var\(/.test(item.value)) {
    tile.style.setProperty("--docs-token-swatch", item.value);
    tile.dataset.swatch = "true";
  } else {
    tile.textContent = "--";
  }
  return tile;
}

function copyToken(item) {
  const text = `var(${item.title})`;
  const done = () => { statusNode.textContent = `Copied ${text}`; };
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done);
  else done();
}

const finder = el("div", "docs-find");
const pageNav = el("nav", "nav docs-page-nav");
pageNav.setAttribute("aria-label", "On this page");
finder.append(pageNav);
let sectionWatcher;

const mac = /Mac|iPhone|iPad/.test(navigator.platform);
const trigger = el("button", "docs-search");
trigger.type = "button";
trigger.setAttribute("aria-haspopup", "dialog");
trigger.setAttribute("aria-expanded", "false");
trigger.setAttribute("aria-controls", "docs-search-pop");
trigger.setAttribute("aria-label", "Search pages and tokens");
const triggerIcon = searchIcon();
if (triggerIcon) trigger.append(triggerIcon);
trigger.append(el("span", "docs-search-label", "Search"), el("span", "command-menu-kbd", mac ? "⌘K" : "Ctrl K"));
document.querySelector("[data-search-slot]").append(trigger);

const pop = el("div", "docs-search-pop");
pop.id = "docs-search-pop";
pop.hidden = true;
pop.setAttribute("role", "dialog");
pop.setAttribute("aria-label", "Search pages and tokens");
const menu = el("div", "command-menu");
menu.dataset.variant = "web";
menu.dataset.open = "false";
menu.setAttribute("role", "search");
const listId = "docs-find-list";
const field = el("div", "command-menu-field");
const icon = searchIcon();
if (icon) field.append(icon);
const input = el("input", "command-menu-input");
input.type = "text";
input.placeholder = "Search pages, components and tokens";
input.setAttribute("role", "combobox");
input.setAttribute("aria-autocomplete", "list");
input.setAttribute("aria-expanded", "false");
input.setAttribute("aria-controls", listId);
input.setAttribute("aria-label", "Search pages, components and tokens");
input.autocomplete = "off";
input.spellcheck = false;
const clear = el("button", "command-menu-kbd", "ESC");
clear.type = "button";
clear.setAttribute("aria-label", "Clear search");
field.append(input, clear);
const results = el("div", "command-menu-results");
results.id = listId;
results.setAttribute("role", "listbox");
results.setAttribute("aria-label", "Pages and tokens");
const foot = el("div", "command-menu-foot");
[["↑↓", "Move"], ["↵", "Open"], ["ESC", "Clear"]].forEach(([key, label]) => {
  const hint = el("span", "command-menu-hint");
  hint.append(el("span", "command-menu-kbd", key), document.createTextNode(label));
  foot.append(hint);
});
const statusNode = el("span", "command-menu-status");
statusNode.setAttribute("role", "status");
foot.append(statusNode);
menu.append(field, results, foot);
pop.append(menu);
document.body.append(pop);

let query = "";
let active = 0;
let shown = finderItems;

function afterAnimation(node, done) {
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    node.removeEventListener("animationend", onEnd);
    done();
  };
  const onEnd = (event) => { if (event.target === node) finish(); };
  node.addEventListener("animationend", onEnd);
  setTimeout(finish, 600);
}

function presence(node, open) {
  if (open) {
    if (!node.hidden && !node.hasAttribute("data-exiting")) return;
    node.removeAttribute("data-exiting");
    node.hidden = false;
    node.setAttribute("data-entering", "");
    afterAnimation(node, () => node.removeAttribute("data-entering"));
    return;
  }
  if (node.hidden || node.hasAttribute("data-exiting")) return;
  node.removeAttribute("data-entering");
  node.setAttribute("data-exiting", "");
  afterAnimation(node, () => {
    if (!node.hasAttribute("data-exiting")) return;
    node.removeAttribute("data-exiting");
    node.hidden = true;
  });
}

function placePop() {
  const box = trigger.getBoundingClientRect();
  const visible = box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth;
  const narrow = window.matchMedia("(max-width: 1055px)").matches;
  if (!visible || narrow) {
    pop.dataset.placement = "sheet";
    pop.style.removeProperty("--docs-search-top");
    pop.style.removeProperty("--docs-search-start");
    return;
  }
  delete pop.dataset.placement;
  const rtl = document.documentElement.dir === "rtl";
  pop.style.setProperty("--docs-search-top", `${box.bottom}px`);
  pop.style.setProperty("--docs-search-start", `${rtl ? window.innerWidth - box.right : box.left}px`);
}

function openFinder() {
  if (menu.dataset.open === "true" && !pop.hidden && !pop.hasAttribute("data-exiting")) {
    input.focus();
    return;
  }
  placePop();
  menu.dataset.open = "true";
  trigger.setAttribute("aria-expanded", "true");
  input.setAttribute("aria-expanded", "true");
  presence(pop, true);
  paintFinder();
  input.focus();
}

function closeFinder(restore) {
  const wasOpen = menu.dataset.open === "true";
  menu.dataset.open = "false";
  trigger.setAttribute("aria-expanded", "false");
  input.setAttribute("aria-expanded", "false");
  input.removeAttribute("aria-activedescendant");
  query = "";
  input.value = "";
  active = 0;
  presence(pop, false);
  if (restore && wasOpen) trigger.focus();
}

function placeFinder(page) {
  /* Studio pages (Button) have no section index: the tabs already split the page. */
  if (page.dataset.studio) {
    pageNav.hidden = true;
    finder.hidden = true;
    return;
  }
  const usage = null;
  if (usage) {
    usage.prepend(finder);
    return;
  }
  const head = page.querySelector(":scope > .head");
  const hero = page.querySelector(".gs-hero");
  if (head) head.after(finder);
  else if (hero) hero.after(finder);
  else page.prepend(finder);
}

function sectionId(heading) {
  if (heading.id) return heading.id;
  const section = heading.closest("[id]");
  return section ? section.id : "";
}

function sectionFromHref(href) {
  const raw = (href || "").replace(/^#/, "");
  const parts = raw.split("/");
  return parts[1] || parts[0];
}

function buildPageNav(page, pageId, current) {
  if (sectionWatcher) sectionWatcher.disconnect();
  sectionWatcher = null;
  pageNav.replaceChildren();
  /* Studio pages (Button) have no section index: the tabs already split the page. */
  if (page.dataset.studio) {
    pageNav.hidden = true;
    finder.hidden = true;
    return;
  }
  const usage = null;
  const authored = usage ? null : page.querySelector(":scope > .head > nav.nav");
  const headings = [...(usage || page).querySelectorAll("h2")].filter((heading) => sectionId(heading));
  if (authored && authored.querySelector("a")) {
    [...authored.querySelectorAll("a")].forEach((source) => {
      const link = source.cloneNode(true);
      link.dataset.section = sectionFromHref(link.getAttribute("href"));
      pageNav.append(link);
    });
  } else {
    headings.forEach((heading, index) => {
      const id = sectionId(heading);
      const link = document.createElement("a");
      link.href = `#${pageId}/${id}`;
      link.dataset.section = id;
      const number = String(index + 1).padStart(2, "0");
      link.append(el("span", "kicker", number), document.createTextNode(` ${heading.textContent.trim()}`));
      pageNav.append(link);
    });
  }
  pageNav.hidden = pageNav.childElementCount === 0;
  finder.hidden = pageNav.hidden;
  const mark = (id) => {
    pageNav.querySelectorAll("a").forEach((link) => {
      if (id && link.dataset.section === id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };
  mark(current);
  if (!headings.length) return;
  const offset = Math.round(finder.getBoundingClientRect().height);
  sectionWatcher = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      mark(sectionId(entry.target));
    });
  }, { root: scroll, rootMargin: `-${offset}px 0px -60% 0px`, threshold: 0 });
  headings.forEach((heading) => sectionWatcher.observe(heading));
}

function titleNode(title) {
  const node = el("span", "command-menu-title");
  const q = query.trim();
  const at = q ? title.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (at < 0) {
    node.textContent = title;
    return node;
  }
  node.append(
    document.createTextNode(title.slice(0, at)),
    el("b", "command-menu-hit", title.slice(at, at + q.length)),
    document.createTextNode(title.slice(at + q.length))
  );
  return node;
}

function paintFinder() {
  const q = query.trim().toLowerCase();
  shown = finderItems.filter((item) => !q || item.title.toLowerCase().includes(q));
  if (q) {
    const bare = q.replace(/^-+/, "");
    const alias = tokenAliases[bare] || bare;
    shown = shown.concat(tokenItems.filter((item) => item.title.slice(2).includes(alias) || item.value.toLowerCase() === q).slice(0, tokenLimit));
  }
  if (active >= shown.length) active = 0;
  results.replaceChildren();
  if (!shown.length) {
    const empty = el("div", "command-menu-empty");
    empty.append(
      el("span", "command-menu-empty-title", `No results for “${query.trim()}”`),
      el("span", "command-menu-empty-hint", "Try a page, a component or a token like brand, space or radius.")
    );
    results.append(empty);
    statusNode.textContent = "No results";
    input.removeAttribute("aria-activedescendant");
    return;
  }
  let groupName = "";
  shown.forEach((item, index) => {
    if (item.group !== groupName) {
      groupName = item.group;
      const group = el("div", "command-menu-group");
      group.append(el("div", "command-menu-label", groupName));
      results.append(group);
    }
    const row = el("button", "command-menu-row");
    row.type = "button";
    row.id = `docs-find-option-${index}`;
    row.setAttribute("role", "option");
    row.setAttribute("aria-selected", index === active ? "true" : "false");
    const tile = item.kind === "token" ? tokenTile(item) : el("span", "command-menu-tile", initials(item.title));
    const copy = el("span", "command-menu-copy");
    copy.append(titleNode(item.title), el("span", "command-menu-sub", item.kind === "token" ? `${item.value} · Enter copies var()` : item.kind));
    row.append(tile, copy);
    row.addEventListener("mouseenter", () => {
      active = index;
      markActive(false);
    });
    row.addEventListener("click", () => openItem(item));
    results.lastElementChild.append(row);
  });
  statusNode.textContent = shown.length === 1 ? "1 result" : `${shown.length} results`;
  const current = results.querySelector('[aria-selected="true"]');
  if (current) input.setAttribute("aria-activedescendant", current.id);
}

function revealRow(row) {
  const box = row.getBoundingClientRect();
  const frame = results.getBoundingClientRect();
  if (box.top < frame.top) results.scrollTop -= frame.top - box.top;
  else if (box.bottom > frame.bottom) results.scrollTop += box.bottom - frame.bottom;
}

function markActive(reveal) {
  results.querySelectorAll(".command-menu-row").forEach((row, index) => {
    row.setAttribute("aria-selected", index === active ? "true" : "false");
    if (index === active) {
      input.setAttribute("aria-activedescendant", row.id);
      if (reveal) revealRow(row);
    }
  });
}

function openItem(item) {
  if (item.kind === "token") {
    copyToken(item);
    return;
  }
  closeFinder();
  if (location.hash === item.href) show();
  else location.hash = item.href;
}

input.addEventListener("input", () => {
  query = input.value;
  active = 0;
  paintFinder();
});
input.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    if (!shown.length) return;
    event.preventDefault();
    active = event.key === "ArrowDown" ? (active + 1) % shown.length : (active - 1 + shown.length) % shown.length;
    markActive(true);
  } else if (event.key === "Enter") {
    if (!shown.length) return;
    event.preventDefault();
    openItem(shown[active]);
  } else if (event.key === "Escape") {
    event.preventDefault();
    if (query) {
      query = "";
      input.value = "";
      active = 0;
      paintFinder();
    } else closeFinder(true);
  }
});
clear.addEventListener("click", () => {
  if (query) {
    query = "";
    input.value = "";
    active = 0;
    paintFinder();
    input.focus();
  } else closeFinder(true);
});
trigger.addEventListener("click", () => {
  if (menu.dataset.open === "true") closeFinder(true);
  else openFinder();
});
document.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() !== "k" || event.altKey || !(event.metaKey || event.ctrlKey)) return;
  event.preventDefault();
  if (menu.dataset.open === "true") closeFinder(true);
  else openFinder();
});
document.addEventListener("pointerdown", (event) => {
  if (pop.contains(event.target) || trigger.contains(event.target)) return;
  closeFinder();
});
window.addEventListener("resize", () => {
  if (menu.dataset.open === "true") placePop();
});
pageNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeFinder();
});

document.querySelectorAll(".docs-group-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.nextElementSibling.hidden = !open;
  });
});

window.addEventListener("hashchange", show);
show();
