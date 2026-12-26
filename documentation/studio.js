/* Component studio. Turns a component page into the new layout:
   header with links and sync chips, tabs (Overview, Usage, Code, Specs, Accessibility, Changelog),
   a playground in a real iPhone, Android phone or browser, code for Web, iOS and Android,
   and the Figma → code props table.
   Load after the component scripts and before docs.js. */
(function () {
  const FIGMA_FILE = "https://www.figma.com/design/hE5eJlOYwcbR5hHDbDxbxg";
  const REPO = "https://github.com/Elenalatysh1/falcon-2.0/tree/main";

  /* A playground choice draws the bar and the options again. This puts the keyboard back on the same choice. */
  const CHOICES = ".studio-stage-bar :is(button, input, select), .studio-prop :is(button, input, select)";
  const nameOf = (node) => node.getAttribute("aria-label") || (node.tagName === "BUTTON" ? node.textContent.trim() : "") || node.type;
  const samePlace = (page, node) => [...page.querySelectorAll(CHOICES)].filter((item) => nameOf(item) === nameOf(node));

  function keepFocus(event) {
    const choice = event.target instanceof Element && event.target.closest(CHOICES);
    if (!choice || document.activeElement !== choice) return;
    const page = choice.closest("[data-page]");
    if (!page) return;
    const place = samePlace(page, choice).indexOf(choice);
    setTimeout(() => {
      if (choice.isConnected || document.activeElement !== document.body) return;
      const next = samePlace(page, choice)[place];
      if (next) next.focus({ preventScroll: true });
    });
  }

  document.addEventListener("click", keepFocus, true);
  document.addEventListener("change", keepFocus, true);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function sar() {
    const mark = el("span", "list-sar");
    mark.setAttribute("aria-hidden", "true");
    return mark;
  }

  function amount(value) {
    const node = el("span", "studio-amount");
    node.append(sar(), document.createTextNode(value));
    return node;
  }

  function pills(label, options, value, onChange) {
    const wrap = el("div", "studio-control");
    wrap.append(el("span", "", label));
    const row = el("div", "studio-pills");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", label);
    const buttons = options.map(([key, text]) => {
      const button = el("button", "", text);
      button.type = "button";
      button.dataset.value = key;
      button.setAttribute("aria-pressed", key === value ? "true" : "false");
      button.addEventListener("click", () => {
        buttons.forEach((item) => item.setAttribute("aria-pressed", item === button ? "true" : "false"));
        onChange(key);
      });
      row.append(button);
      return button;
    });
    wrap.append(row);
    wrap.setValue = (key) => buttons.forEach((item) => item.setAttribute("aria-pressed", item.dataset.value === key ? "true" : "false"));
    wrap.setOptions = (allowed) => buttons.forEach((item) => { item.hidden = !allowed.includes(item.dataset.value); });
    return wrap;
  }

  /* ---------- Device mockups ---------- */

  const copy = {
    en: { title: "Review payment", pay: "You pay", to: "To", card: "Card", fee: "Fee", button: "Pay", hint: "Secured by Hala", cancel: "Cancel", merchant: "Al Baik · Olaya" },
    ar: { title: "مراجعة الدفع", pay: "المبلغ", to: "إلى", card: "البطاقة", fee: "الرسوم", button: "ادفع", hint: "مؤمّن بواسطة هلا", cancel: "إلغاء", merchant: "البيك · العليا" },
  };

  /* content: optional. (platform) => { title, address, node, foot } replaces the payment screen. */
  function device(state, makeButton, content) {
    const t = copy[state.lang];
    const dir = state.lang === "ar" ? "rtl" : "ltr";
    if (state.platform === "web") {
      const frame = el("div", "studio-browser");
      const bar = el("div", "studio-browser-bar");
      const custom = content && content("web");
      bar.append(el("i"), el("i"), el("i"), el("span", "", custom ? custom.address : "pay.hala.com/checkout"));
      const page = el("div", "studio-browser-page");
      page.dataset.theme = state.theme;
      page.dir = dir;
      page.lang = state.lang;
      const box = el("div", "studio-box");
      if (custom) {
        box.append(el("h4", "", custom.title), custom.node);
        if (custom.foot) box.append(custom.foot);
        page.append(box);
        frame.append(bar, page);
        return frame;
      }
      box.append(el("h4", "", t.title));
      const to = el("div", "studio-row");
      to.append(el("span", "", t.to), el("span", "", t.merchant));
      const pay = el("div", "studio-row");
      pay.append(el("span", "", t.pay), amount("44.00"));
      const actions = el("div", "studio-actions");
      const main = makeButton(t, "web");
      /* Two buttons side by side share one size. */
      actions.append(window.createButton({ label: t.cancel, variant: "secondary", size: main.dataset.size || "md" }), main);
      box.append(to, pay, actions);
      page.append(box);
      frame.append(bar, page);
      return frame;
    }
    const ios = state.platform === "ios";
    const frame = el("div", "studio-device");
    frame.dataset.platform = state.platform;
    const screen = el("div", "studio-screen");
    screen.dataset.theme = state.theme;
    screen.dir = dir;
    screen.lang = state.lang;
    screen.append(el("div", ios ? "studio-island" : "studio-punch"));
    const status = el("div", "studio-status");
    const bars = el("span", "studio-bars");
    bars.append(el("i"), el("i"));
    /* Later than every time of today in the screens (19 Oct, up to 12:53), so the screens say Good afternoon. */
    status.append(el("span", "", "13:05"), bars);
    const custom = content && content(state.platform);
    const appbar = el("div", "studio-appbar");
    const back = window.createButton({ label: "Back", icon: ios ? "previous" : "back", iconOnly: true, variant: ios ? "glass" : "ghost", size: "sm" });
    appbar.append(back, el("strong", "", custom ? custom.title : t.title));
    if (ios) {
      const more = window.createButton({ label: "More", icon: "more", iconOnly: true, variant: "glass", size: "sm" });
      appbar.append(more);
    }
    const body = el("div", "studio-body");
    const hero = el("div", "studio-hero");
    hero.append(el("small", "", t.pay), amount("44.00"));
    const merchant = el("div", "studio-merchant");
    merchant.append(el("span", "studio-avatar", "AB"), el("span", "", t.merchant));
    hero.append(merchant);
    const box = el("div", "studio-box");
    [[t.to, el("span", "", t.merchant)], [t.card, el("span", "studio-amount", "mada •• 3301")], [t.fee, amount("0.00")]].forEach(([label, value]) => {
      const row = el("div", "studio-row");
      row.append(el("span", "", label), value);
      box.append(row);
    });
    if (custom) body.append(custom.node);
    else body.append(hero, box);
    const foot = el("div", "studio-foot");
    if (!custom) foot.append(el("div", "studio-hint", t.hint), makeButton(t, state.platform));
    else if (custom.foot) foot.append(custom.foot);
    screen.append(status, appbar, body, foot);
    if (ios) {
      const home = el("div", "studio-home");
      home.append(el("i"));
      screen.append(home);
    } else {
      const nav = el("div", "studio-nav3");
      nav.append(el("i"), el("i"), el("i"));
      screen.append(nav);
    }
    frame.append(screen);
    [...frame.querySelectorAll(".button")].forEach((button) => { button.tabIndex = -1; });
    return frame;
  }

  /* ---------- Code ---------- */

  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  }

  function highlight(text) {
    return text.split("\n").map((line) => {
      /* "://" is an address, not a comment. */
      const at = /^\s*\/\*/.test(line) ? 0 : line.search(/(?<!:)\/\//);
      const code = at < 0 ? line : line.slice(0, at);
      const comment = at < 0 ? "" : `<span class="tk-c">${escapeHtml(line.slice(at))}</span>`;
      return escapeHtml(code)
        .replace(/("[^"]*")/g, '<span class="tk-s">$1</span>')
        .replace(/\b(true|false|const|HalaButton|createButton|enabled)\b/g, '<span class="tk-k">$1</span>') + comment;
    }).join("\n");
  }

  /* names: [key, label] pairs for a block that switches between files or tools, not platforms. */
  const PLATFORM_TABS = [["web", "Web"], ["ios", "iOS · SwiftUI"], ["android", "Android · Compose"]];
  /* Swift and Kotlin use four spaces for each step. Short snippets are written here with two. */
  const native = (text) => (/^ {2}\S/m.test(text) ? text.replace(/^ +/gm, (space) => space + space) : text);

  function codeBlock(getSnippets, notes, initial, names = PLATFORM_TABS) {
    const snippet = () => (current === "ios" || current === "android" ? native(getSnippets()[current]) : getSnippets()[current]);
    const block = el("div", "studio-code");
    const bar = el("div", "studio-code-bar");
    const pre = el("pre");
    const note = el("div", "studio-code-note");
    let current = initial;
    const tabs = names.map(([key, label]) => {
      if (names.length === 1) {
        const file = el("span", "studio-code-file", label);
        file.dataset.platform = key;
        bar.append(file);
        return file;
      }
      const button = el("button", "", label);
      button.type = "button";
      button.dataset.platform = key;
      button.addEventListener("click", () => { current = key; paint(); });
      bar.append(button);
      return button;
    });
    const copyButton = el("button", "studio-copy", "Copy");
    copyButton.type = "button";
    copyButton.addEventListener("click", () => {
      const text = snippet();
      const done = () => {
        copyButton.textContent = "Copied";
        setTimeout(() => { copyButton.textContent = "Copy"; }, 1400);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done);
      else done();
    });
    bar.append(copyButton);
    block.append(bar, pre, note);
    function paint() {
      if (names.length > 1) tabs.forEach((tab) => tab.setAttribute("aria-pressed", tab.dataset.platform === current ? "true" : "false"));
      pre.innerHTML = highlight(snippet());
      note.textContent = notes?.[current] || "";
      note.hidden = !note.textContent;
    }
    block.refresh = paint;
    block.setPlatform = (key) => { current = key; paint(); };
    paint();
    return block;
  }

  function table(head, rows) {
    const wrap = el("div", "studio-table-wrap");
    const tableNode = el("table", "studio-table");
    const thead = el("thead");
    const tr = el("tr");
    head.forEach((cell) => tr.append(el("th", "", cell)));
    thead.append(tr);
    const tbody = el("tbody");
    rows.forEach((row) => {
      const line = el("tr");
      row.forEach((cell) => {
        const td = el("td");
        if (cell instanceof Node) td.append(cell);
        else if (cell && typeof cell === "object") {
          const span = el(cell.code ? "code" : "span", cell.className || "", cell.text);
          td.append(span);
        } else td.textContent = cell;
        line.append(td);
      });
      tbody.append(line);
    });
    tableNode.append(thead, tbody);
    wrap.append(tableNode);
    return wrap;
  }

  function section(title, sub) {
    const node = el("section", "wrap");
    node.append(el("h2", "studio-h", title));
    if (sub) node.append(el("p", "studio-sub", sub));
    return node;
  }

  /* ---------- Accessibility cards, drawn Do and Don't ---------- */

  /* One item of an accessibility card: the real part, a small label, the value, and "pass" or "fail". */
  function axItem([node, label, value, tone]) {
    const spec = el("div", "studio-ax-spec");
    const slot = el("div", "studio-ax-slot");
    slot.append(node);
    const note = el("div", "studio-ax-note");
    const val = el("b", "", value);
    if (tone) val.dataset.tone = tone;
    note.append(el("span", "", label), val);
    spec.append(slot, note);
    return spec;
  }

  /* The Accessibility tab: one visual card per rule, the same layout in every card.
     cards: [title, text, items, { wide, columns, stack }]. Wide takes the whole row, for tables and long rows.
     Columns sets how many items stand side by side, the rest go under them (two on a phone).
     Stack puts the items under each other on a phone, for parts that need the width. */
  function access(sub, cards, title = "Accessibility") {
    const node = section(title, sub);
    const grid = el("div", "studio-ax");
    cards.filter(Boolean).forEach(([name, text, items, options = {}]) => {
      const figure = el("figure", "studio-ax-card");
      if (options.wide) figure.dataset.wide = "true";
      const vis = el("div", "studio-ax-vis");
      vis.style.setProperty("--n", items.length);
      if (options.columns) {
        vis.style.setProperty("--columns", options.columns);
        vis.dataset.columns = "true";
      }
      if (options.stack) vis.dataset.stack = "true";
      vis.append(...items.map(axItem));
      const cap = el("figcaption");
      cap.append(el("b", "", name), document.createTextNode(text.replace(/(\d) : 1/g, "$1\u00a0:\u00a01")));
      figure.append(vis, cap);
      grid.append(figure);
    });
    node.append(grid);
    return node;
  }

  /* A part inside the area a finger can hit. The part and the area are both drawn at twice their size. */
  function target(node, platform) {
    const box = el("div", "studio-ax-target");
    box.dataset.scale = "true";
    box.style.width = box.style.height = `calc(var(--target-${platform}) * 2)`;
    box.append(node);
    return box;
  }

  function arabic(node) {
    const wrap = el("div", "studio-ax-arabic");
    wrap.dir = "rtl";
    wrap.lang = "ar";
    wrap.append(node);
    return wrap;
  }

  /* A white card behind a row, so it looks the way it does on a page. Takes the full width of its place. */
  function panel(...nodes) {
    const card = el("div", "studio-ax-panel");
    card.append(...nodes);
    return card;
  }

  /* Any CSS colour as [red, green, blue, alpha], so rgb(), color() and color-mix() all work. */
  const brush = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  function rgba(colour) {
    brush.clearRect(0, 0, 1, 1);
    brush.fillStyle = colour;
    brush.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = brush.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  }

  const over = (top, under) => top.slice(0, 3).map((v, i) => v * top[3] + under[i] * (1 - top[3])).concat(1);

  function ratio(one, two) {
    const lum = (c) => {
      const [r, g, b] = c.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const [x, y] = [lum(one), lum(two)].sort((a, b) => b - a);
    return (x + 0.05) / (y + 0.05);
  }

  /* A contrast item, measured from the tokens in Light or Dark. text and fill are token names,
     under is the page or card behind a see-through fill. need is 4.5 for words, 3 for icons, lines and large words. */
  function contrast({ text, fill, under = "--background-primary", theme = "light", need = 4.5, label, sample = "Aa" }) {
    const swatch = el("div", "studio-ax-swatch");
    if (sample instanceof Node) swatch.append(sample);
    else swatch.textContent = sample;
    if (theme === "light") swatch.classList.add("studio-light");
    swatch.dataset.theme = theme;
    const probe = swatch.cloneNode(false);
    document.body.append(probe);
    const read = (name) => {
      probe.style.color = `var(${name})`;
      return rgba(getComputedStyle(probe).color);
    };
    const base = over(read(under), [255, 255, 255, 1]);
    const back = over(read(fill), base);
    const value = ratio(over(read(text), back), back);
    probe.remove();
    swatch.style.color = `var(${text})`;
    swatch.style.background = `linear-gradient(var(${fill}), var(${fill})), var(${under})`;
    const shown = Math.floor(value * 10) / 10;
    const ok = value >= need;
    return [swatch, label || (theme === "dark" ? "Dark" : "Light"), `${shown.toFixed(1)}\u00a0:\u00a01, ${ok ? "passes" : `below ${need}\u00a0:\u00a01`}`, ok ? "pass" : "fail"];
  }

  /* Drawn Do and Don't: [sentence, real part] for each side. Goes above the list of habits. */
  function doDont(yes, no) {
    const grid = el("div", "studio-grid-2 studio-dodonts");
    [[yes, "Do"], [no, "Don't"]].forEach(([[text, node], name], index) => {
      const card = el("div", "studio-dodont");
      if (index) card.dataset.kind = "dont";
      const sample = el("div", "studio-dodont-sample");
      sample.append(node);
      card.append(sample, el("b", "", name), el("p", "", text));
      grid.append(card);
    });
    return grid;
  }

  /* ---------- Page shell ---------- */

  function build(config) {
    const page = document.querySelector(`.doc-page[data-page="${config.page}"]`);
    if (!page) return;
    page.classList.add("studio-page");
    page.dataset.studio = "true";
    const head = page.querySelector(":scope > .head");
    const oldMain = page.querySelector(":scope > main");

    /* Hero: the component leads. Left: name, lede, Figma properties. Right: the live device. */
    const crumb = el("p", "studio-crumb");
    const [crumbName, crumbHref] = config.group || ["Components", "#button"];
    const crumbLink = el("a", "", crumbName);
    crumbLink.href = crumbHref;
    crumb.append(crumbLink, document.createTextNode(`\u00a0/ ${config.title}`));
    if (config.updated) {
      const updated = el("a", "studio-updated", `Updated ${config.updated}`);
      updated.href = `#${config.page}/${config.page}-tab-changelog`;
      crumb.append(updated);
    }
    const title = head.querySelector("h1");
    const lede = head.querySelector(".lede");
    if (config.lede && lede) lede.textContent = config.lede;
    title.classList.add("studio-name");
    const intro = el("div", "studio-intro");
    const props = el("div", "studio-props");
    const links = el("div", "studio-links");
    [["Open in Figma", config.figma, "secondary"], ["View source", config.source, "ghost"]].filter(([, href]) => href).forEach(([label, href, variant]) => {
      const link = el("a");
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener";
      link.append(window.createButton({ label, variant, size: "sm" }));
      link.querySelector("button").tabIndex = -1;
      links.append(link);
    });
    head.querySelector(".kicker")?.remove();
    intro.append(crumb, title);
    if (lede) intro.append(lede);
    intro.append(props, links);
    const stageCard = el("div", "studio-stage-card");
    const top = el("div", "studio-top");
    top.append(intro, stageCard);
    head.append(top);
    head.classList.add("studio-head");

    if (config.chips && config.chips.length) {
      const chips = el("div", "studio-chips");
      config.chips.forEach((chip) => {
        const node = el(chip.onClick ? "button" : "span", "studio-chip", chip.label);
        if (chip.tone) node.dataset.tone = chip.tone;
        if (chip.onClick) {
          node.type = "button";
          node.addEventListener("click", chip.onClick);
        }
        chips.append(node);
      });
      intro.insertBefore(chips, props);
    }

    const panes = {};
    /* config.tabs: [key, label] pairs for a page with its own tabs. The first one opens. */
    const tabsSpec = config.tabs || [["overview", "Overview"], ["usage", "Usage"], ["code", "Code"], ["specs", "Specs"], ["accessibility", "Accessibility"], ["changelog", "Changelog"]];
    tabsSpec.forEach(([key]) => {
      const pane = el("div", "studio-pane");
      pane.id = `${config.page}-tab-${key}`;
      pane.dataset.pane = key;
      panes[key] = pane;
    });
    const tabs = window.createTabs({
      label: `${config.title} sections`,
      options: tabsSpec.map(([value, label]) => ({ value, label, panel: panes[value] })),
      value: tabsSpec[0][0],
      onChange: (value) => {
        if (syncing) return;
        const hash = `#${config.page}/${config.page}-tab-${value}`;
        if (location.hash !== hash) history.replaceState(null, "", hash);
        /* Picked from the row that stays on top: the new tab opens at its start. */
        if (panes[value].getBoundingClientRect().top < tabs.getBoundingClientRect().bottom) panes[value].scrollIntoView({ block: "start", behavior: "instant" });
      },
    });
    const tabsWrap = el("div", "wrap studio-tabs");
    tabsWrap.append(tabs);
    head.after(tabsWrap);

    let after = tabsWrap;
    tabsSpec.forEach(([key]) => {
      after.after(panes[key]);
      after = panes[key];
    });
    if (oldMain && panes.usage) panes.usage.append(oldMain);
    else oldMain?.remove();

    let syncing = false;
    function selectTab(key) {
      syncing = true;
      tabs.select(key);
      syncing = false;
    }
    function selectFromHash() {
      const raw = location.hash.replace(/^#/, "");
      const [first, second] = raw.split("/");
      if (first !== config.page && !(second && document.getElementById(second)?.closest(`[data-page="${config.page}"]`))) return;
      if (!second) return;
      const match = second.match(new RegExp(`^${config.page}-tab-(.+)$`));
      if (match && panes[match[1]]) {
        selectTab(match[1]);
        return;
      }
      const target = document.getElementById(second);
      const pane = target && target.closest(".studio-pane");
      if (!pane) return;
      selectTab(pane.dataset.pane);
      requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    }
    window.addEventListener("hashchange", selectFromHash);

    config.fill(panes, { select: (key) => tabs.select(key), props, stage: stageCard });
    /* After the fill, so a link to a section inside another tab finds it. */
    selectFromHash();
  }

  /* The stage of a page whose component shows inside a whole screen (documentation/at-work.js).
     Returns draw(mark). mark: draw the line round the component, after a choice of the reader. */
  function atWork(page, state, api, done) {
    const names = { web: "Web app", ios: "iOS app", android: "Android app" };
    /* The stage outlives a choice, so the screen keeps its place. */
    const shot = el("div", "studio-stage scr-stage");
    const draw = (mark = false) => {
      const view = window.halaScreens.atWork[page](state);
      const choose = (label, key, options) => window.createButtonGroup({ kind: "segment", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: state[key], onChange: (value) => { state[key] = value; draw(true); } });
      const bar = el("div", "studio-stage-bar");
      const tools = el("div", "studio-stage-tools");
      tools.append(choose("Language", "lang", [["en", "English"], ["ar", "العربية"]]), choose("Device theme", "theme", [["light", "Light"], ["dark", "Dark"]]));
      /* A part that only the app has shows a phone on Web too, so the name follows the screen. name: a screen that is not of Hala. */
      bar.append(el("span", "studio-stage-name", view.name || names[view.platform]), tools);
      /* The stage stays where it is: a node that moves loses its scroll. */
      if (shot.parentNode === api.stage) shot.previousElementSibling.replaceWith(bar);
      else api.stage.replaceChildren(bar, shot);
      window.halaScreens.stage(shot, { ...view, mark });
      done();
    };
    return draw;
  }

  /* A light device inside a dark page: the light tokens only live on :root, so copy the
     light value of every token the dark theme overrides onto light device screens. */
  function lightReset() {
    if (document.getElementById("studio-light-reset")) return;
    let root = null;
    let dark = null;
    [...document.styleSheets].forEach((sheet) => {
      let rules;
      try { rules = sheet.cssRules; } catch (error) { return; }
      [...rules].forEach((rule) => {
        if (rule.selectorText === ":root" && !root) root = rule.style;
        if (rule.selectorText === '[data-theme="dark"]' && !dark) dark = rule.style;
      });
    });
    if (!root || !dark) return;
    const lines = [];
    for (let i = 0; i < dark.length; i += 1) {
      const name = dark[i];
      const value = root.getPropertyValue(name);
      if (name.startsWith("--") && value) lines.push(`${name}:${value.trim()};`);
    }
    /* Phones use the Mobile mode of the type and density tokens, which the site only turns on below 600 px. */
    const mobile = [];
    /* Arabic has its own type sizes. An Arabic phone keeps those and takes the rest of the Mobile mode. */
    const arabic = new Set();
    [...document.styleSheets].forEach((sheet) => {
      let rules;
      try { rules = sheet.cssRules; } catch (error) { return; }
      [...rules].forEach((rule) => {
        if (/^:lang\(ar\)/.test(rule.selectorText || "")) [...rule.style].forEach((name) => arabic.add(name));
        if (!rule.media || !/max-width:\s*599px/.test(rule.conditionText || rule.media.mediaText)) return;
        [...rule.cssRules].forEach((inner) => {
          if (inner.selectorText !== ":root") return;
          for (let i = 0; i < inner.style.length; i += 1) {
            const name = inner.style[i];
            if (name.startsWith("--")) mobile.push([name, `${name}:${inner.style.getPropertyValue(name).trim()};`]);
          }
        });
      });
    });
    const style = el("style");
    style.id = "studio-light-reset";
    style.textContent = `.studio-screen[data-theme="light"], .studio-browser-page[data-theme="light"], .studio-light {${lines.join("")}}`
      + (mobile.length ? `.studio-screen:not(:lang(ar)) {${mobile.map((entry) => entry[1]).join("")}}`
        + `.studio-screen:lang(ar) {${mobile.filter((entry) => !arabic.has(entry[0])).map((entry) => entry[1]).join("")}}` : "");
    document.head.append(style);
  }

  window.halaStudio = { build, atWork, el, amount, sar, pills, device, codeBlock, table, section, access, target, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO };
})();

/* ---------- Button ---------- */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createButton || !window.createTabs) return;

  const scroll = document.querySelector(".docs-scroll");
  const state = {
    variant: "primary",
    size: "lg",
    status: "default",
    showAmount: true,
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  const sizeName = { xs: "XS", sm: "S", md: "M", lg: "L" };
  const variantName = (value) => value.charAt(0).toUpperCase() + value.slice(1);

  /* The variant is the action of one transfer: its words, what it runs in the code, and if the amount is on the button. The screen around it is in at-work.js. */
  const ACTIONS = {
    primary: { en: "Approve", ar: "موافقة", run: "approve", amount: true },
    ink: {
      en: { web: "Confirm", ios: "Confirm with Face ID", android: "Confirm with fingerprint" },
      ar: { web: "تأكيد", ios: "تأكيد ببصمة الوجه", android: "تأكيد ببصمة الإصبع" },
      icon: { ios: "face-id", android: "fingerprint" }, run: "confirm", amount: true,
    },
    secondary: { en: "Download receipt", ar: "تنزيل الإيصال", run: "download" },
    quiet: { en: "Share details", ar: "مشاركة التفاصيل", run: "share" },
    tonal: { en: "Send again", ar: "إرسال مرة أخرى", run: "sendAgain", amount: true },
    ghost: { en: "Report a problem", ar: "الإبلاغ عن مشكلة", run: "report" },
    destructive: { en: "Cancel transfer", ar: "إلغاء التحويل", run: "cancelTransfer" },
  };
  const wordsOf = (lang, platform) => ACTIONS[state.variant][lang][platform] || ACTIONS[state.variant][lang];
  const iconOf = (platform) => ACTIONS[state.variant].icon?.[platform];

  /* The screen takes the button as it is made here. */
  state.button = () => window.createButton({
    /* Loading keeps the same label and amount, so the button keeps its width. */
    label: wordsOf(state.lang, state.platform),
    variant: state.variant,
    size: state.size,
    icon: iconOf(state.platform),
    amount: state.showAmount ? "25000.00" : undefined,
    amountLabel: state.lang === "ar" ? "ريال" : "riyals",
    block: state.platform !== "web",
    loading: state.status === "loading",
    disabled: state.status === "disabled",
  });

  function snippets() {
    const s = state;
    const { run } = ACTIONS[s.variant];
    const loading = s.status === "loading";
    const disabled = s.status === "disabled";
    const web = [
      "const button = createButton({",
      `  label: "${wordsOf("en", "web")}",`,
      `  variant: "${s.variant}",`,
      `  size: "${s.size}",`,
      s.showAmount ? '  amount: "25000.00", // Show amount: riyal sign + Hala Mono' : null,
      loading ? "  loading: true," : null,
      disabled ? "  disabled: true," : null,
      "});",
      `button.addEventListener("click", ${run});`,
      "footer.append(button);",
    ].filter(Boolean).join("\n");
    const args = [
      `  variant: .${s.variant}`,
      `  size: .${s.size === "lg" ? "l" : s.size === "md" ? "m" : s.size === "sm" ? "s" : "xs"}`,
      iconOf("ios") ? "  icon: .faceID" : null,
      s.showAmount ? "  amount: 25000" : null,
      loading ? "  isLoading: true" : null,
    ].filter(Boolean).join(",\n");
    const ios = [
      `HalaButton("${wordsOf("en", "ios")}",`,
      args,
      ") {",
      `  ${run}()`,
      "}",
      disabled ? ".disabled(true)" : null,
    ].filter(Boolean).join("\n");
    const android = [
      "HalaButton(",
      `  text = "${wordsOf("en", "android")}",`,
      `  variant = HalaButtonVariant.${variantName(s.variant)},`,
      `  size = HalaButtonSize.${sizeName[s.size]},`,
      iconOf("android") ? "  icon = R.drawable.fingerprint," : null,
      s.showAmount ? "  amount = 25000.toBigDecimal()," : null,
      loading ? "  loading = true," : null,
      `  enabled = ${disabled ? "false" : "true"},`,
      `  onClick = on${variantName(run)},`,
      ")",
    ].filter(Boolean).join("\n");
    return { web, ios, android };
  }

  const codeNotes = {
    web: "Real API from components/button/button.js.",
    ios: "Suggested API. HalaButton is a proposed name until the iOS developer confirms it.",
    android: "Suggested API. HalaButton is a proposed name until the Android developer confirms it.",
  };

  build({
    page: "button",
    title: "Button",
    updated: "25 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=179-32`,
    source: `${REPO}/components/button`,
    fill(panes, api) {
      lightReset();

      /* Hero: Figma properties on the left, the device on the right */
      function segment(label, options, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(window.createButtonGroup({
          kind: "segment",
          size: "sm",
          label,
          options: options.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }
      function choice(label, options, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(window.createButtonGroup({
          kind: "choice",
          size: "sm",
          label,
          options: options.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => {
            state[key] = value;
            /* The amount goes with the actions that move money. The reader can still switch it. */
            if (key === "variant") {
              state.showAmount = Boolean(ACTIONS[value].amount);
              renderProps();
            }
            draw(true);
          },
        }));
        return row;
      }
      function renderProps() {
        const sizes = state.platform === "web" ? [["xs", "XS"], ["sm", "S"], ["md", "M"], ["lg", "L"]] : [["sm", "S"], ["md", "M"], ["lg", "L"]];
        if (state.platform !== "web" && state.size === "xs") state.size = "sm";
        const amountRow = el("div", "studio-prop");
        amountRow.append(el("span", "", "Show amount"));
        amountRow.append(window.createChoice
          ? window.createChoice({ kind: "switch", label: "Riyal sign and amount", checked: state.showAmount, onChange: () => { state.showAmount = !state.showAmount; draw(true); } })
          : el("span"));
        api.props.replaceChildren(
          choice("Variant", [["primary", "Primary"], ["ink", "Ink"], ["secondary", "Secondary"], ["quiet", "Quiet"], ["tonal", "Tonal"], ["ghost", "Ghost"], ["destructive", "Destructive"]], "variant"),
          segment("Size", sizes, "size"),
          segment("State", [["default", "Default"], ["loading", "Loading"], ["disabled", "Disabled"]], "status"),
          amountRow,
        );
      }

      const draw = atWork("button", state, api, () => codeTab.refresh());

      /* Overview */

      const when = section("When to use");
      const rows = el("div", "studio-rows");
      [["The one main action", "Pay, Continue, Confirm. One primary button per screen or sheet."],
        ["Where it goes", "Mobile: in the footer, full width, Large. Web: at the end of the form or dialog, Medium, primary on the right (left in Arabic)."],
        ["Anatomy", "Container (pill), label, optional amount (riyal sign and Hala Mono digits), optional icon, loading spinner."],
        ["Use something else", "Navigation is a Link. Several equal choices are a Button group. A step forward in onboarding is an Arrow button."]].forEach(([h, p]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", p));
        rows.append(row);
      });
      when.append(rows);

      const dodont = section("Do and don't");
      const ddGrid = el("div", "studio-grid-2");
      const doSample = el("div", "studio-dodont-sample");
      doSample.append(window.createButton({ label: "Pay", variant: "primary", size: "md", amount: "44.00" }));
      const dontSample = el("div", "studio-dodont-sample");
      dontSample.append(window.createButton({ label: "Pay", variant: "primary", size: "md", amount: "44.00" }), window.createButton({ label: "Save", variant: "primary", size: "md" }));
      const doCard = el("div", "studio-dodont");
      doCard.append(doSample, el("b", "", "Do"), el("p", "", "Show the amount with the riyal sign inside the button when the user pays."));
      const dontCard = el("div", "studio-dodont");
      dontCard.dataset.kind = "dont";
      dontCard.append(dontSample, el("b", "", "Don't"), el("p", "", "Don't put two primary buttons on one screen. Make the second one Secondary or Ghost."));
      ddGrid.append(doCard, dontCard);
      dodont.append(ddGrid);
      /* One Do and don't: the full rule list moves here from the end of Usage. */
      const oldRules = document.querySelector('[data-page="button"] #button-usage');
      if (oldRules) {
        const list = oldRules.querySelector('[data-button="rules"]');
        if (list) dodont.append(list);
        oldRules.remove();
      }
      dodont.id = "button-usage";
      panes.overview.append(when, dodont);




      /* Code */
      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform === "web" ? "web" : state.platform);
      codeSection.append(codeTab);
      const propsSection = section("Figma → code properties", "One name everywhere: the Figma property is the code prop.");
      propsSection.append(table(
        ["Figma property", "Values", "Default", "Web (createButton)", "iOS", "Android"],
        [
          ["Variant", "Primary, Ink, Secondary, Quiet, Tonal, Ghost, Destructive, Glass, Glass on media", "Primary", { text: "variant", code: true }, { text: "variant:", code: true }, { text: "variant =", code: true }],
          ["Size", "XS, S, M, L", "L", { text: "size: xs | sm | md | lg", code: true }, { text: "size:", code: true }, { text: "size =", code: true }],
          ["State", "Default, Hover, Pressed, Focus, Loading, Disabled", "Default", { text: "loading, disabled", code: true }, { text: ".disabled(), isLoading", code: true }, { text: "enabled, loading", code: true }],
          ["Show amount", "On / Off", "Off", { text: "amount: \"44.00\"", code: true }, { text: "amount:", code: true }, { text: "amount =", code: true }],
          ["Label", "Text", "Button", { text: "label", code: true }, { text: "title", code: true }, { text: "text =", code: true }],
          ["Label (Arabic)", "Text", "متابعة", { text: "label when lang is ar", code: true }, { text: "localized title", code: true }, { text: "stringResource", code: true }],
          ["Show leading icon + Leading icon swap", "On / Off, any icon", "Off", { text: "icon", code: true }, { text: "icon:", code: true }, { text: "icon =", code: true }],
          ["Show trailing icon + Trailing icon swap", "On / Off, any icon", "Off", { text: "trailingIcon", code: true }, { text: "trailingIcon:", code: true }, { text: "trailingIcon =", code: true }],
          ["Direction", "LTR, RTL", "LTR", { text: "dir on the page", code: true }, { text: "layoutDirection", code: true }, { text: "LayoutDirection", code: true }],
        ]
      ));
      panes.code.append(codeSection, propsSection);

      /* Specs */
      const specTable = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specTable.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Size L", "52 high (size/control-mobile), padding space/28, Label/Medium 15 (16 on mobile and in Arabic)", { text: "size: \"lg\"", code: true }, { text: "✓", className: "studio-ok" }],
          ["Size M", "44 high (size/control), padding space/20, Label/Medium 15 (16 on mobile and in Arabic)", { text: "size: \"md\"", code: true }, { text: "✓", className: "studio-ok" }],
          ["Size S", "36 high (size/icon-tile-default), padding space/14, Label/Small 14 Medium (15 in Arabic)", { text: "size: \"sm\"", code: true }, { text: "✓", className: "studio-ok" }],
          ["Size XS", "28 high (space/28), padding space/10, gap space/6, Label/XSmall 13 SemiBold", { text: "size: \"xs\"", code: true }, { text: "✓", className: "studio-ok" }],
          ["Icon gap", "space/8 (space/6 on XS)", { text: "--gap-button-icon", code: true }, { text: "✓", className: "studio-ok" }],
          ["Radius", "radius/pill", { text: "--radius-pill", code: true }, { text: "✓", className: "studio-ok" }],
          ["Primary fill", "Action/Primary, Action/Hover, Action/Pressed", { text: "--gradient-primary(-hover, -pressed)", code: true }, { text: "✓", className: "studio-ok" }],
          ["Shadow", "Shadow/Brand on Hover and Loading. An icon button also has it at rest", { text: "--shadow-brand", code: true }, { text: "✓", className: "studio-ok" }],
          ["Focus", "Focus/Ring: 2 px ring, 4 px white gap", { text: "--focus-ring, offset --space-4", code: true }, { text: "✓", className: "studio-ok" }],
          ["Disabled", "opacity/45, no shadow. Glass and Glass on media keep the shadow, and only the words go to opacity/60. A glass icon button fades to opacity/45", { text: "--opacity-45, --opacity-60", code: true }, { text: "✓", className: "studio-ok" }],
          ["Show amount", "Amount text after the label: size S on L and M, size XS on S and XS", { text: "amount: \"44.00\"", code: true }, { text: "✓", className: "studio-ok" }],
          ["Quiet", "A Variant (fill background/sunken)", { text: "variant: \"quiet\"", code: true }, { text: "✓", className: "studio-ok" }],
        ]
      ));
      panes.specs.append(specTable);

      /* Accessibility: one visual card per rule, same layout in every card */
      const cards = [];
      const card = (...parts) => cards.push(parts);
      function lum(hex) {
        const c = hex.replace("#", "").match(/../g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
      }
      function ratio(a, b) { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return ((x + 0.05) / (y + 0.05)).toFixed(1); }
      const target = (px) => {
        const box = el("div", "studio-ax-target");
        box.style.width = box.style.height = px;
        box.append(window.createButton({ label: "More", icon: "more", iconOnly: true, variant: "secondary", size: "sm" }));
        return box;
      };
      card("Touch target", "Even a Small button keeps a tap area of 44 pt on iOS and 48 dp on Android. The dashed box is the area a finger can hit.",
        [[target("calc(var(--target-ios) * 2)"), "iOS", "44 × 44 pt"], [target("calc(var(--target-android) * 2)"), "Android", "48 × 48 dp"]]);
      card("Focus (web)", "Tab reaches the button and Enter or Space presses it. The focus ring is always visible and never removed.",
        [[window.createButton({ label: "Pay", variant: "primary", size: "md", amount: "44.00", state: "focus" }), "Focus ring", "2 px, always visible"]]);
      const named = window.createButton({ label: "Pay", variant: "primary", size: "md", amount: "44.00" });
      const busy = window.createButton({ label: "Paying…", variant: "primary", size: "md", loading: true });
      card("Screen readers", "The riyal sign is hidden from screen readers and the word riyals is read after the amount (ريال in Arabic). Loading sets aria-busy, and the label says what is happening.",
        [[named, "Accessible name", `“${named.textContent.replace(/\s+/g, " ").replace(/^Pay(?=\d)/, "Pay ")}”`],
          [busy, "While loading", "aria-busy=\"true\""]]);
      const rootStyle = getComputedStyle(document.documentElement);
      const gradient = rootStyle.getPropertyValue("--gradient-primary");
      const labelColor = rootStyle.getPropertyValue("--text-on-action").trim();
      const stops = gradient.match(/#[0-9a-fA-F]{6}/g) || [];
      card("Contrast", "White label on both ends of the primary gradient, measured from the token. Button labels are 16 px or smaller, so they need 4.5 : 1.",
        stops.map((hex, index) => {
          const value = ratio(labelColor, hex);
          const ok = Number(value) >= 4.5;
          const swatch = el("div", "studio-ax-swatch", "Pay");
          swatch.style.background = hex;
          return [swatch, `${index ? "Gradient end" : "Gradient start"} ${hex.toUpperCase()}`, `${value} : 1, ${ok ? "passes" : "below 4.5 : 1"}`, ok ? "pass" : "fail"];
        }));
      const arabic = el("div");
      arabic.dir = "rtl";
      arabic.lang = "ar";
      arabic.append(window.createButton({ label: "ادفع", icon: "back", variant: "primary", size: "md", amount: "44.00", amountLabel: "ريال" }));
      card("Arabic and RTL", "The button and its label mirror with the page. The amount and the riyal sign never mirror: 44.00 stays 44.00.",
        [[window.createButton({ label: "Pay", icon: "back", variant: "primary", size: "md", amount: "44.00" }), "English", "Icon, label, amount"], [arabic, "العربية", "Mirrored, amount kept"]], { stack: true });
      card("Icon-only buttons", "Every icon-only button has a label for screen readers. On web, show the same words in a tooltip. Say what it does, not what it looks like.",
        [["next", "Next step"], ["copy", "Copy IBAN"], ["more", "More actions"]].map(([icon, label]) =>
          [window.createButton({ label, icon, iconOnly: true, variant: "secondary", size: "md", ariaLabel: label }), "aria-label", label]));
      panes.accessibility.append(access("What the button must do for touch, keyboard and screen reader users.", cards));

      /* Changelog */
      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-25", "Code", "The Freeze icon is as dark as the icons beside it. Same change in Figma."],
       ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Code", "Selected amount and filter chips use background/selected and text/selected, so the words read better. Same change in Figma."],
        ["2026-12-23", "Code", "The loading ring has the Figma size: 14 in L and M, 11.2 in S and XS. On Secondary, Quiet and Glass its pale part uses the lighter second tone of the icon."],
        ["2026-12-23", "Code", "Dark icons have a lighter second tone, and the loading ring has the Figma line and shape."],
        ["2026-12-22", "Code", "A primary icon button has the brand shadow at rest, and glass buttons have the soft shadow under them, like Figma. A disabled glass button fades its words to 60%, and a glass icon button fades to 45%."],
        ["2026-12-22", "Code", "The light end of the green gradient is darker, so white words read at 4.5:1 or more in Default and Hover. Same change in Figma."],
        ["2026-12-14", "Code", "The button now matches Figma: Disabled fades to 45% with no shadow (Glass stays 100%), Show amount uses the Amount text component, Quiet is a variant (quiet: true still works), the default has no shadow, and Large keeps 28 padding on phones."],
        ["2026-12-14", "Docs", "New page layout: the component and its Figma properties at the top, a light or dark device, visual accessibility rules."],
        ["2026-12-13", "Docs", "This page moved to the new component layout: playground, code, specs."],
        ["2026-12-08", "Figma", "Liquid Glass: one recipe for every glass surface (Glass/Control)."],
        ["2026-11-17", "Figma", "Show amount: the Amount text after the label."],
        ["2026-11-08", "Figma", "Disabled: fades to 45% with no shadow (Glass variants stay 100%)."],
        ["2026-10-21", "Figma", "Glass and Glass on media variants."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        const platformChanged = platform !== state.platform;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        if (platformChanged) renderProps();
        draw();
      });

      renderProps();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* ---------- Button groups ---------- */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createButtonGroup || !window.createTabs || !window.createButton) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    type: "segment",
    size: "md",
    count: "3",
    status: "default",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";
  if (state.platform !== "web") state.size = "block";

  const types = [["segment", "Segmented"], ["choice", "Single choice"], ["filter", "Filter"], ["icon", "Icon toggle"], ["attached", "Attached"], ["split", "Split"], ["pair", "Action pair"]];

  /* The ranges that the chart of the screen can show, by the number of options. */
  const ranges = (web) => (web ? ["Month", "3 months", "6 months", "Year"].slice(-Number(state.count)) : ["Day", "Week", "Month", "Year"].slice(0, Number(state.count)));

  /* ---------- Code ---------- */

  function webCode() {
    const s = state;
    const lines = {
      segment: [
        "const range = createButtonGroup({",
        '  kind: "segment",',
        s.size === "block" ? "  block: true, // full width, 44 high" : `  size: "${s.size}",`,
        '  label: "Chart range",',
        `  options: [${ranges(s.platform === "web").map((name) => `"${name}"`).join(", ")}],`,
        `  value: "${s.platform === "web" ? "Year" : "Week"}",`,
        s.status === "disabled" ? "  disabled: true," : null,
        "  onChange: (value) => showRange(value),",
        "});",
      ],
      choice: [
        "const type = createButtonGroup({",
        '  kind: "choice",',
        '  label: "Transfer type",',
        '  options: ["Local", "International"],',
        '  value: "Local",',
        "  onChange: (value) => showFees(value),",
        "});",
      ],
      filter: [
        "const methods = createButtonGroup({",
        '  kind: "filter",',
        '  label: "Payment methods",',
        '  options: ["mada", "Visa", "Apple Pay", "Transfer"],',
        '  value: ["mada", "Visa"],',
        "  onChange: (values) => filterBy(values),",
        "});",
      ],
      icon: [
        "const view = createButtonGroup({",
        '  kind: "icon",',
        '  label: "Chart view",',
        "  options: [",
        '    { label: "Bar chart", value: "bar", icon: "bar-chart" },',
        '    { label: "Line chart", value: "line", icon: "line-chart" },',
        "  ],",
        '  value: "bar",',
        "  onChange: (value) => showView(value),",
        "});",
      ],
      attached: [
        "const tools = createButtonGroup({",
        '  kind: "attached", // shape: "tile" for the 12 radius, icon for a leading icon',
        '  label: "Transfer actions",',
        "  options: [",
        '    { label: "Edit" },',
        '    { label: "Duplicate" },',
        '    { label: "Delete", tone: "danger" },',
        "  ],",
        "  onAction: (value) => run(value),",
        "});",
      ],
      split: [
        "const download = createButtonGroup({",
        '  kind: "split",',
        '  variant: "secondary", // or "primary", when it is the main action',
        s.platform === "web" ? '  size: "md", // "lg" on mobile' : '  size: "lg",',
        s.platform === "web" ? null : "  block: true,",
        s.platform === "web" ? null : '  presentation: "sheet", // action sheet on mobile',
        '  label: "Export transactions",',
        '  action: "Export",',
        '  value: "PDF",',
        '  menuLabel: "More export formats",',
        '  options: ["PDF", "CSV", "MT940"],',
        "  onAction: (format) => exportAs(format),",
        "});",
      ],
      pair: [
        "const actions = createButtonGroup({",
        '  kind: "pair",',
        s.platform === "web" ? null : '  layout: "stack", // mobile: primary on top',
        s.platform === "web" ? '  label: "Send money",' : '  label: "Review transfer",',
        "  options: [",
        s.platform === "web" ? '    { label: "Cancel", variant: "secondary" },' : '    { label: "Confirm transfer", variant: "primary" },',
        s.platform === "web" ? '    { label: "Continue", variant: "primary" },' : '    { label: "Cancel", variant: "ghost" },',
        "  ],",
        "  onAction: (value) => run(value),",
        "});",
      ],
    };
    return lines[s.type].filter(Boolean).join("\n");
  }

  function snippets() {
    const s = state;
    const views = ranges(false).map((v) => `"${v}"`).join(", ");
    const iosSize = { sm: "s", md: "m", lg: "l", block: "block" }[s.size];
    const androidSize = { sm: "S", md: "M", lg: "L", block: "Block" }[s.size];
    const ios = {
      segment: `HalaSegmentedControl([${views}],\n  selection: $range,\n  size: .${iosSize}\n)${s.status === "disabled" ? "\n.disabled(true)" : ""}`,
      choice: 'HalaChoiceChips(["Local", "International"],\n  selection: $type\n)',
      filter: 'HalaFilterChips(["mada", "Visa", "Apple Pay", "Transfer"],\n  selection: $methods\n)',
      icon: "HalaIconToggle([.barChart, .lineChart],\n  selection: $view\n)",
      attached: 'HalaAttachedButtons([\n  HalaAction("Edit") { edit() },\n  HalaAction("Duplicate") { duplicate() },\n  HalaAction("Delete", role: .destructive) { delete() }\n])',
      split: 'HalaSplitButton("Export",\n  variant: .secondary,\n  options: ["PDF", "CSV", "MT940"]\n) { format in\n  export(format)\n}',
      pair: 'HalaActionPair(\n  primary: HalaAction("Confirm transfer") { confirm() },\n  secondary: HalaAction("Cancel", role: .cancel) { cancel() },\n  layout: .stack\n)',
    };
    const android = {
      segment: `HalaSegmentedControl(\n  options = listOf(${views}),\n  selected = range,\n  size = HalaSegmentSize.${androidSize},\n  enabled = ${s.status === "disabled" ? "false" : "true"},\n  onSelect = { range = it }\n)`,
      choice: 'HalaChoiceChips(\n  options = listOf("Local", "International"),\n  selected = type,\n  onSelect = { type = it }\n)',
      filter: 'HalaFilterChips(\n  options = listOf("mada", "Visa", "Apple Pay", "Transfer"),\n  selected = methods,\n  onChange = { methods = it }\n)',
      icon: "HalaIconToggle(\n  options = listOf(R.drawable.bar_chart, R.drawable.line_chart),\n  selected = view,\n  onSelect = { view = it }\n)",
      attached: 'HalaAttachedButtons(\n  actions = listOf(\n    HalaAction("Edit", onClick = onEdit),\n    HalaAction("Duplicate", onClick = onDuplicate),\n    HalaAction("Delete", isDestructive = true, onClick = onDelete),\n  ),\n)',
      split: 'HalaSplitButton(\n  text = "Export",\n  variant = HalaButtonVariant.Secondary,\n  options = listOf("PDF", "CSV", "MT940"),\n  onSelect = { format -> export(format) },\n)',
      pair: 'HalaActionPair(\n  primary = HalaAction("Confirm transfer", onClick = onConfirm),\n  secondary = HalaAction("Cancel", onClick = onCancel),\n  layout = HalaPairLayout.Stack,\n)',
    };
    return { web: webCode(), ios: ios[s.type], android: android[s.type] };
  }

  const codeNotes = {
    web: "Real API from components/button-groups/button-groups.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  /* Use / Don't, from the Figma Board. */
  const rules = [
    [true, "Keep labels short and parallel: \u201cDay \u00b7 Week \u00b7 Month\u201d."],
    [false, "Don't use a segmented control for actions; it only switches views."],
    [true, "Keep segments in one group the same width."],
    [false, "Don't put more than 4 segments; use tabs or a dropdown."],
    [true, "Use one primary per group at most. Everything else is outline or text."],
    [false, "Don't mix gradient and outline buttons inside one attached group."],
    [true, "Show the selected count on filter chips and a way to clear them."],
    [false, "Don't place Cancel on the right on web, or first at the bottom on mobile."],
  ];

  build({
    page: "button-groups",
    title: "Button groups",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=244-27`,
    source: `${REPO}/components/button-groups`,
    fill(panes, api) {
      lightReset();

      function control(label, kind, options, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind,
          size: "sm",
          label,
          options: options.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => {
            state[key] = value;
            if (key === "type") renderProps();
            draw(true);
          },
        }));
        return row;
      }

      function renderProps() {
        const rows = [control("Group", "choice", types, "type")];
        /* A phone has no pointer to hover with and no focus ring. */
        const web = state.platform === "web";
        if (!web && ["hover", "focus"].includes(state.status)) state.status = "default";
        if (state.type === "segment") {
          rows.push(
            control("Size", "segment", [["sm", "S"], ["md", "M"], ["lg", "L"], ["block", "Full width"]], "size"),
            control("Count", "segment", [["2", "2"], ["3", "3"], ["4", "4"]], "count"),
            control("State", "choice", [["default", "Default"], ...(web ? [["hover", "Hover"], ["focus", "Focus"]] : []), ["pressed", "Pressed"], ["disabled", "Disabled"]], "status"),
          );
        }
        api.props.replaceChildren(...rows);
      }

      const draw = atWork("button-groups", state, api, () => codeTab.refresh());

      /* Overview: when to use, then the one Do and don't. */
      const when = section("When to use");
      const rows = el("div", "studio-rows");
      [["Switch views", "Segmented control. Views of the same content, one always selected, applied at once."],
        ["Pick a value or filters", "Single-choice chips for one value from a short set. Filter chips for any number, including none."],
        ["Actions on one object", "Attached buttons for up to 3 labelled actions (5 icon-only). A split button for a main action with alternatives."],
        ["End of a form", "Action pair. Web: primary on the right (left in Arabic). Mobile: stacked, primary on top."],
        ["Use something else", "Many views or pages are Tabs. The bottom bar of a whole screen is Action bar."]].forEach(([h, p]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", p));
        rows.append(row);
      });
      when.append(rows);

      const dodont = section("Do and don't");
      dodont.id = "button-groups-rules";
      const grid = el("div", "studio-grid-2");
      const card = (ok, text, node) => {
        const figure = el("div", "studio-dodont");
        if (!ok) figure.dataset.kind = "dont";
        const shot = el("div", "studio-dodont-sample");
        shot.append(node);
        figure.append(shot, el("b", "", ok ? "Do" : "Don't"), el("p", "", text));
        return figure;
      };
      grid.append(
        card(true, rules[0][1], group({ kind: "segment", size: "sm", label: "Do", options: ["Day", "Week", "Month"], value: "Day" })),
        card(false, rules[1][1], group({ kind: "segment", size: "sm", label: "Don't", options: ["Edit", "Delete"], value: "Edit" })),
      );
      dodont.append(grid);
      const list = el("div", "grp-rules");
      rules.slice(2).forEach(([ok, text]) => {
        const item = el("div", "grp-rule");
        const mark = el("span", "grp-mark", ok ? "\u2713" : "\u2715");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        item.append(mark, el("span", "", text));
        list.append(item);
      });
      dodont.append(list);
      panes.overview.append(when, dodont);

      /* Code */
      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      codeSection.append(codeTab);
      const props = section("Figma \u2192 code properties", "Every Figma property and the code that sets it.");
      const code = (text) => ({ text, code: true });
      props.append(table(
        ["Figma component", "Property", "Values", "Default", "Web (createButtonGroup)", "iOS", "Android"],
        [
          ["Segmented control", "Size", "Block, S, M, L", "S", code('block: true, size: "sm" | "md" | "lg"'), code("HalaSegmentedControl, size:"), code("HalaSegmentedControl, size =")],
          ["Segmented control", "Count", "2, 3, 4", "2", code("options"), "The length of the list", "The length of options"],
          ["Segmented control", "State", "Default, Hover, Focus, Pressed, Disabled", "Default", code("disabled (other states come from the browser)"), code(".disabled(true)"), code("enabled =")],
          ["Choice chip group", "Choice chip: Label", "Text", "10k", code('kind: "choice", options'), code("HalaChoiceChips"), code("HalaChoiceChips, options =")],
          ["Choice chip group", "Choice chip: Selected", "On, Off. One chip", "Off", code("value"), code("selection:"), code("selected =")],
          ["Choice chip group", "Choice chip: State", "Default, Hover, Pressed, Focus", "Default", "From the browser", "From the system", "From the system"],
          ["Filter chip group", "Selected", "Any number", "Set on each chip", code('kind: "filter", value: []'), code("HalaFilterChips, selection:"), code("HalaFilterChips, selected =")],
          ["Icon toggle group", "Count", "2, 3", "2", code('kind: "icon", options[].icon'), code("HalaIconToggle, selection:"), code("HalaIconToggle, options =")],
          ["Attached buttons", "Shape", "Pill, Tile", "Pill", code('shape: "tile"'), "Pill", "Pill"],
          ["Attached buttons", "Type", "Actions, Pager", "Actions", code('kind: "attached", options[].inert for the pager'), code("HalaAttachedButtons"), code("HalaAttachedButtons, actions =")],
          ["Split button", "Variant", "Primary, Secondary", "Primary", code("variant"), code("HalaSplitButton, variant:"), code("HalaSplitButton, variant =")],
          ["Split button", "Size", "M, L", "M", code("size"), "L", "L"],
          ["Split button", "State", "Default, Open", "Default", code("opens from the chevron"), "Opens the action sheet", "Opens the action sheet"],
          ["Split button", "Label", "Text", "Export PDF", code("action"), code("first value"), code("text =")],
          ["Split button", "Label (Arabic)", "Text", "تصدير PDF", code("action when the page is Arabic"), "Localized string", code("stringResource")],
          ["Action sheet", "Options", "List", "", code('presentation: "sheet"'), code("options:"), code("options =")],
          ["Action pair", "Type", "Form, Destructive, Approval, Multi-step, Mobile", "Form", code('options[].variant, layout: "stack"'), code("HalaActionPair, layout: .stack"), code("HalaActionPair, layout =")],
          ["Action pair", "Second button", "Text, Full width", "Text", code('variant: "ghost" | "secondary"'), code("secondary:"), code("secondary =")],
          ["All", "Direction", "LTR, RTL", "LTR", code("dir on the page"), code("layoutDirection"), code("LayoutDirection")],
        ]
      ));
      panes.code.append(codeSection, props);

      /* Specs */
      const sizes = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      const okMark = { text: "\u2713", className: "studio-ok" };
      sizes.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Segmented track", "padding 4, radius/pill, background/pressed", code("--space-4, --radius-pill, --background-pressed"), okMark],
          ["Segment S", "72 \u00d7 32, Label/XSmall 13 SemiBold. Chart headers, inside cards and tables.", code("--size-segment-small, --size-sm"), okMark],
          ["Segment M", "104 \u00d7 40, Label/Small 14 Medium. Default: page sections and drawers.", code("--size-segment-medium, --size-md"), okMark],
          ["Segment L", "130 \u00d7 48, Label/Medium 15 SemiBold. Mobile and key choices, e.g. transfer type.", code("--size-segment-large, --space-48"), okMark],
          ["Segment full width", "44 high, equal widths, Label/Medium 15 SemiBold", code("--target-web"), okMark],
          ["Choice chip", "40 high, padding 16, border/button 1.5, gap 8", code("--size-md, --space-16, --stroke-1-5, --space-8"), okMark],
          ["Filter chip", "36 high, padding 14, selected fill and Action/Primary border", code("--size-icon-tile-default, --background-selected"), okMark],
          ["Icon toggle", "tile 40 \u00d7 36, radius 8; group padding 4, gap 2, radius 12", code("--size-md, --radius-8, --radius-12"), okMark],
          ["Attached", "46 high, radius/pill (Tile 12), border/button 1, items 44", code("--border-button, --radius-pill, --radius-12"), okMark],
          ["Split", "M 44 (padding 20, chevron 44), L 52 (padding 28, chevron 56)", code("--button-height, --space-56"), okMark],
          ["Split menu", "240 wide, padding 6, radius 12, Shadow/Floating", code("--icon-gap-inline, --radius-12, --shadow-2"), okMark],
          ["Action sheet", "options radius 20, rows 52, gap 8", code("--radius-20, --size-control-mobile, --space-8"), okMark],
          ["Action pair (web)", "gap 10, Button M 44", code("--icon-gap-default"), okMark],
          ["Action pair (mobile)", "primary L 52, text button 48; full width gap 12; 16 side margins, above the home indicator", code("--space-48, --space-12"), okMark],
        ]
      ));
      const states = section("Segment states", "What changes on each state of one segment.");
      states.append(table(
        ["State", "Fill (Figma)", "Text (Figma)", "Code", "Match"],
        [
          ["Default", "none", "text/tertiary", code("--text-tertiary"), okMark],
          ["Selected", "background/primary + Shadow/Raised", "text/primary", code("--background-primary, --shadow-1, --text-primary"), okMark],
          ["Hover (web)", "background/primary at 55%", "text/primary", code("color-mix of --background-primary 55%"), okMark],
          ["Pressed", "background/primary at 80%", "text/primary", code("color-mix of --background-primary 80%"), okMark],
          ["Focus", "Focus/Ring", "text/primary", code("--focus-ring, offset --space-4"), okMark],
          ["Disabled (whole group)", "opacity/45", "unchanged", code("--opacity-45"), okMark],
        ]
      ));
      panes.specs.append(sizes, states);

      /* Accessibility */
      const cards = [];
      const axCard = (...parts) => cards.push(parts);
      const two = (value, extra = {}) => group({ kind: "segment", size: "sm", label: "Range", options: ["Day", "Week"], value, ...extra });
      axCard("Keyboard", "Tab moves to the group once. Arrow keys move inside segmented controls, choice chips and icon toggles, and select as they move.",
        [[two("Day", { state: "focus" }), "Focus ring", "2 px, always visible"]]);
      axCard("Screen readers", "Every group has a label. Segmented controls are tab lists, single-choice chips are radio groups, and filter chips are pressed buttons.",
        [[group({ kind: "filter", label: "Payment methods", options: ["mada", "Visa"], value: ["mada"] }), "Filter chip", "aria-pressed"]]);
      axCard("Icon-only", "Every icon-only button has a tooltip and an aria-label that says what it does.",
        [[group({ kind: "icon", label: "Chart view", value: "bar", options: [{ label: "Bar chart", value: "bar", icon: "bar-chart" }, { label: "Line chart", value: "line", icon: "line-chart" }] }), "aria-label", "Bar chart"]]);
      axCard("Split button", "The chevron is its own button with a label, says whether it is open, and Escape closes the menu or sheet.",
        [[group({ kind: "split", label: "Export statement", action: "Export", value: "PDF", menuLabel: "More export formats", options: ["PDF", "CSV"] }), "Chevron", "aria-expanded"]]);
      axCard("Touch target", "Small and Medium segments are under 44 high. In the app use the full-width segmented control, which is 44.",
        [[two("Week", { block: true }), "Full width", "44 high"]]);
      axCard("Arabic and RTL", "Order mirrors with the page and web primary moves to the left. Amounts and the riyal sign never mirror, and the pager keeps its arrows in place.",
        [[(() => {
          const node = el("div");
          node.dir = "rtl";
          node.lang = "ar";
          node.append(group({ kind: "segment", size: "sm", label: "المدى", options: ["يوم", "أسبوع"], value: "يوم" }));
          return node;
        })(), "العربية", "Mirrored"]]);
      panes.accessibility.append(access("What the groups must do for touch, keyboard and screen reader users.", cards));

      /* Changelog */
      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "Segments share one width that grows when a label is longer, so no label is cut."],
        ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Docs", "The properties table has the Figma default and the iOS and Android names. Every size is checked against Figma."],
        ["2026-12-24", "Code", "The small arrow of a split button has a tooltip, and its menu has a name for screen readers."],
        ["2026-12-24", "Docs", "STC is إس تي سي in the Arabic example."],
        ["2026-12-23", "Figma", "The segmented control with four options now shows Day, Week, Month and Year. It takes 2 to 4 options."],
        ["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
        ["2026-12-14", "Code", "The groups now match Figma: segment type per size, focus ring, filter chips selected style, icon toggle tiles, split menu and action sheet, and action pair spacing."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, specimen tables with Arabic inside each group, and an In context section."],
        ["2026-10-22", "Docs", "Arabic RTL section from Figma; Arabic amount chips use the Arabic font."],
        ["2026-10-15", "Code", "Component added."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        if (platform !== state.platform) {
          if (platform !== "web" && state.size === "md") state.size = "block";
          if (platform === "web" && state.size === "block") state.size = "md";
        }
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        renderProps();
        draw();
      });

      renderProps();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* ---------- Input fields ---------- */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createInput || !window.createOtp || !window.createButtonGroup || !window.createButton) return;

  const group = window.createButtonGroup;
  const field = (options) => window.createInput(options);
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    set: "text",
    status: "filled",
    type: "phone",
    masked: "on",
    shape: "pill",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  /* The Figma component sets on this page and their variants. */
  const sets = [["text", "Text field"], ["password", "Password"], ["otp", "OTP code"], ["formatted", "Formatted"], ["compact", "Compact"]];
  const statuses = {
    text: ["empty", "hover", "focus", "filled", "error", "success", "disabled", "readonly"],
    password: ["filled", "focus", "error"],
    otp: ["empty", "active", "error", "success"],
    formatted: ["filled", "focus", "error", "success"],
    compact: ["default", "hover", "focus", "filled", "error", "disabled"],
  };
  const types = [["phone", "Phone"], ["iban", "IBAN"], ["amount", "Amount"], ["date", "Date"], ["link", "Link"]];
  const names = { default: "Default", empty: "Empty", hover: "Hover", focus: "Focus", filled: "Filled", error: "Error", success: "Success", disabled: "Disabled", readonly: "Read-only", active: "Active" };

  const words = {
    en: {
      name: "Company name (English)", nameValue: "Khamis Arabia Co", nameHint: "As written on your CR",
      nameError: "Enter the name as written on your CR", nameOk: "Verified with Wathq",
      password: "Create password", sign: "Password", wrongPassword: "Wrong password",
      code: "Enter the code", sent: "Sent by SMS to +966 50 ••• •• 26", prompt: "Didn't get it?", resend: "Resend code", resendIn: "Resend in",
      wrong: "Wrong code. 2 attempts left.", verified: "Code verified",
      phone: "Mobile number", phoneError: "Enter 9 digits starting with 5", phoneOk: "Matches Absher record",
      amount: "Amount", available: "Available  1,284,530.20", over: "More than your available  1,284,530.20",
      iban: "IBAN", ibanError: "Enter all 24 characters", dateError: "Enter a date in the past",
      date: "Date of birth", link: "Store link", linkHint: "Customers use this link to open your store.", linkOk: "Link available", linkError: "This link is taken. Try another one.",
      search: "Search transactions", status: "Status", settled: "Settled", terminal: "Terminal", all: "All",
    },
    ar: {
      name: "اسم المنشأة", nameValue: "شركة خميس العربية للتجارة", nameHint: "كما هو في السجل التجاري",
      nameError: "أدخل الاسم كما هو في السجل", nameOk: "تم التحقق عبر واثق",
      password: "أنشئ كلمة مرور", sign: "كلمة المرور", wrongPassword: "كلمة المرور غير صحيحة",
      code: "أدخل الرمز", sent: "أُرسل برسالة نصية إلى +966 50 ••• •• 26", prompt: "لم يصلك الرمز؟", resend: "إعادة الإرسال", resendIn: "إعادة الإرسال خلال",
      wrong: "رمز خاطئ. بقيت محاولتان.", verified: "تم التحقق من الرمز",
      phone: "رقم الجوال", phoneError: "أدخل 9 أرقام تبدأ بـ 5", phoneOk: "مطابق لسجل أبشر",
      amount: "المبلغ", available: "المتاح  1,284,530.20", over: "أكثر من رصيدك  1,284,530.20",
      iban: "الآيبان", ibanError: "أدخل الخانات الـ 24 كاملة", dateError: "أدخل تاريخاً في الماضي",
      date: "تاريخ الميلاد", link: "رابط المتجر", linkHint: "يفتح العملاء متجرك بهذا الرابط.", linkOk: "الرابط متاح", linkError: "هذا الرابط مستخدم. جرّب رابطاً آخر.",
      search: "ابحث في العمليات", status: "الحالة", settled: "مُسدَّد", terminal: "الجهاز", all: "الكل",
    },
  };

  /* A phone has no pointer to hover with. The compact field always shows the web app, so it keeps Hover. */
  const statusesNow = () => statuses[state.set].filter((key) => key !== "hover" || state.platform === "web" || state.set === "compact");

  /* A forced state is applied to one field only; the others stay at rest. */
  function textField() {
    const w = words[state.lang];
    const s = state.status;
    const hint = { error: w.nameError, success: w.nameOk }[s] || w.nameHint;
    return field({
      label: w.name,
      value: s === "empty" || s === "hover" ? "" : w.nameValue,
      hint,
      state: s,
      fill: s === "error" ? "error" : "",
    });
  }

  function passwordField() {
    const w = words[state.lang];
    const s = state.status;
    return field({
      type: "password",
      label: s === "error" ? w.sign : w.password,
      value: "Hala2026",
      strength: s !== "error",
      state: s,
      fill: s === "error" ? "error" : "",
      hint: s === "error" ? w.wrongPassword : undefined,
      mask: state.masked === "on" ? "true" : "",
      trailingIcon: state.masked === "on" ? "show" : "hide",
    });
  }

  function formattedField() {
    const w = words[state.lang];
    const s = state.status;
    const base = { state: s, fill: s === "error" ? "error" : "" };
    const make = {
      phone: () => field({ ...base, label: w.phone, value: s === "error" ? "50 333 12" : "50 333 1226", mono: true, prefix: "+966", hint: s === "error" ? w.phoneError : s === "success" ? w.phoneOk : "" }),
      iban: () => field({ ...base, label: w.iban, value: s === "error" ? "SA03 8000 0000 6080 1016 75" : "SA03 8000 0000 6080 1016 7519", mono: true, hint: s === "error" ? w.ibanError : "" }),
      amount: () => field({ ...base, label: w.amount, value: s === "error" ? "1,500,000.00" : "25,000.00", format: "amount", amount: { available: w.available }, hint: s === "error" ? w.over : w.available }),
      date: () => field({ ...base, label: w.date, value: s === "error" ? "12 / 12 / 2026" : "12 / 12 / 1991", mono: true, hint: s === "error" ? w.dateError : "" }),
      link: () => field({ ...base, label: w.link, value: "noor", format: "link", prefix: "hala.com/", hint: { success: w.linkOk, error: w.linkError }[s] || w.linkHint }),
    };
    return make[state.type]();
  }

  function otpField() {
    const w = words[state.lang];
    const s = state.status;
    return window.createOtp({
      title: w.code,
      description: w.sent,
      value: { empty: "", active: "482", error: "482910", success: "482913" }[s],
      status: s === "error" || s === "success" ? s : "",
      active: s === "active" ? 3 : -1,
      interactive: false,
      prompt: w.prompt,
      resendLabel: w.resend,
      resendIn: w.resendIn,
      wrong: w.wrong,
      verified: w.verified,
    });
  }

  function compactField() {
    const w = words[state.lang];
    const s = state.status === "default" ? "" : state.status;
    return field({
      size: "sm",
      float: false,
      shape: state.shape === "pill" ? "pill" : undefined,
      label: w.status,
      value: w.settled,
      state: s,
      fill: s === "error" ? "error" : "",
      trailingIcon: "expand",
    });
  }

  /* The screens take the chosen field from here. The compact field sits between the search and one more filter. */
  state.field = () => ({ text: textField, password: passwordField, otp: otpField, formatted: formattedField, compact: compactField })[state.set]();
  state.toolbar = (node) => {
    const w = words[state.lang];
    const small = { size: "sm", float: false, shape: state.shape === "pill" ? "pill" : undefined };
    return [field({ ...small, leadingIcon: "search", placeholder: w.search }), node, field({ ...small, label: w.terminal, value: w.all, state: "filled", trailingIcon: "expand" })];
  };

  /* ---------- Code ---------- */

  /* The words under the field in Error and Success, the same as on the stage. */
  function message() {
    const w = words.en;
    const own = {
      text: { error: w.nameError, success: w.nameOk },
      password: { error: w.wrongPassword },
      otp: { error: w.wrong, success: w.verified },
      formatted: { error: { phone: w.phoneError, iban: w.ibanError, amount: w.over.replace("  ", " "), date: w.dateError, link: w.linkError }[state.type], success: { phone: w.phoneOk, link: w.linkOk }[state.type] },
      compact: {},
    };
    return own[state.set][state.status];
  }

  function webCode() {
    const s = state;
    const locked = `  state: "${s.status}", // specimen only; leave out in product code`;
    if (s.set === "otp") {
      return ["const code = createOtp({", '  title: "Enter the code",', '  description: "Sent by SMS to +966 50 ••• •• 26",', "  countdown: 42,", '  match: "123456", // demo only', s.status === "error" ? '  wrong: "Wrong code. 2 attempts left.",' : null, s.status === "success" ? '  verified: "Code verified",' : null, s.status === "error" || s.status === "success" ? `  status: "${s.status}",` : null, "});"].filter(Boolean).join("\n");
    }
    if (s.set === "password") {
      return ["const password = createInput({", '  type: "password",', s.status === "error" ? '  label: "Password",' : '  label: "Create password",\n  strength: true, // meter and rules', s.status === "error" ? '  hint: "Wrong password",' : null, locked, "});"].filter(Boolean).join("\n");
    }
    if (s.set === "compact") {
      return ["const status = createInput({", '  size: "sm",', "  float: false,", s.shape === "pill" ? '  shape: "pill",' : null, '  label: "Status",', '  value: "Settled",', '  trailingIcon: "expand",', s.status === "default" ? null : locked, "});"].filter(Boolean).join("\n");
    }
    if (s.set === "formatted") {
      const lines = {
        phone: ['  label: "Mobile number",', '  format: "phone",', '  prefix: "+966",'],
        iban: ['  label: "IBAN",', '  format: "iban",', '  iban: { banks: { 80: "Al Rajhi" }, check: true },'],
        amount: ['  label: "Amount",', '  format: "amount", // adds the Riyal sign', "  amount: { limit: 1284530.2 },"],
        date: ['  label: "Date of birth",', "  mono: true,", '  trailingIcon: "calendar",'],
        link: ['  label: "Store link",', '  format: "link",', '  prefix: "hala.com/",'],
      };
      return ["const input = createInput({", ...lines[s.type], message() ? `  hint: "${message()}",` : null, locked, "});"].filter(Boolean).join("\n");
    }
    return ["const name = createInput({", '  label: "Company name (English)",', '  hint: "As written on your CR",', s.status === "disabled" ? "  disabled: true," : s.status === "readonly" ? "  readOnly: true," : locked, "  validate: (value, { touched }) =>", '    touched && value.length < 3 ? { error: "At least 3 characters" } : {},', "});"].join("\n");
  }

  function snippets() {
    const s = state;
    const error = s.status === "error";
    const says = message();
    /* The state of the field, as the last arguments of the call. */
    const iosSays = says ? `,\n  ${s.status}: "${says}"` : error ? ",\n  isError: true" : "";
    const iosLock = s.status === "readonly" ? ",\n  readOnly: true" : "";
    const iosOff = s.status === "disabled" ? "\n.disabled(true)" : "";
    const androidLines = (helper) => [
      says || helper ? `  helper = "${says || helper}",\n` : "",
      error ? "  isError = true,\n" : "",
      s.status === "success" ? "  isSuccess = true,\n" : "",
      s.status === "readonly" ? "  readOnly = true,\n" : "",
      s.status === "disabled" ? "  enabled = false,\n" : "",
    ].join("");
    const ios = {
      text: `HalaTextField("Company name (English)",\n  text: $name,\n  helper: "As written on your CR"${iosSays}${iosLock}\n)${iosOff}`,
      password: error
        ? `HalaPasswordField("Password",\n  text: $password${iosSays}\n)\n.textContentType(.password)`
        : 'HalaPasswordField("Create password",\n  text: $password,\n  showsStrength: true\n)\n.textContentType(.newPassword)',
      otp: `HalaOTPField(code: $code, length: 6${says ? `, ${s.status}: "${says}"` : ""})\n  .keyboardType(.numberPad)\n  .textContentType(.oneTimeCode) // offers the code from Messages`,
      formatted: `HalaFormattedField(.${s.type},\n  text: $value${iosSays}\n)`,
      compact: `HalaCompactField("Status",\n  value: status,\n  shape: .${s.shape}${iosSays}\n)${iosOff}`,
    };
    const android = {
      text: `HalaTextField(\n  value = name,\n  onValueChange = { name = it },\n  label = "Company name (English)",\n${androidLines("As written on your CR")})`,
      password: `HalaPasswordField(\n  value = password,\n  onValueChange = { password = it },\n${error ? "" : "  showStrength = true,\n"}${androidLines()}  modifier = Modifier.semantics { contentType = ContentType.${error ? "Password" : "NewPassword"} },\n)`,
      otp: `HalaOtpField(\n  value = code,\n  onValueChange = { code = it },\n  length = 6,\n${androidLines()}  modifier = Modifier.semantics { contentType = ContentType.SmsOtpCode }, // offers the code from the message\n)`,
      formatted: `HalaFormattedField(\n  type = HalaFieldType.${types.find(([key]) => key === s.type)[1].replace("IBAN", "Iban")},\n  value = value,\n  onValueChange = { value = it },\n${androidLines()})`,
      compact: `HalaCompactField(\n  label = "Status",\n  value = status,\n  shape = HalaFieldShape.${s.shape === "pill" ? "Pill" : "Rect"},\n  onClick = onOpen,\n${androidLines()})`,
    };
    return { web: webCode(), ios: ios[s.set], android: android[s.set] };
  }

  const codeNotes = {
    web: "Real API from components/inputs/inputs.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };


  /* Use / Don't, from the Figma Board. */
  const rules = [
    ["Keep labels short and visible. The floating label replaces a separate placeholder.", "Disable a field without a helper line explaining why."],
    ["Validate on blur or submit, not on every keystroke. Clear the error as soon as the value is valid.", "Split IBAN or phone into several fields. Format one field as the user types."],
    ["Write error text that says how to fix it: “Enter 9 digits starting with 5”.", "Show the helper line and the error message together."],
    ["Use the right keyboard on mobile: numeric for OTP, phone and amount.", "Type the currency as letters before amounts. Use the Riyal sign before the number."],
  ];

  build({
    page: "inputs",
    title: "Input fields",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=650-1379`,
    source: `${REPO}/components/inputs`,
    fill(panes, api) {
      lightReset();

      function control(label, kind, options, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind,
          size: "sm",
          label,
          options: options.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => {
            state[key] = value;
            if (key === "set") {
              state.status = value === "compact" ? "default" : "filled";
              if (value === "otp") state.status = "active";
              renderProps();
            }
            draw(true);
          },
        }));
        return row;
      }

      function renderProps() {
        const rows = [control("Component", "choice", sets, "set")];
        if (state.set === "formatted") rows.push(control("Type", "choice", types, "type"));
        if (state.set === "compact") rows.push(control("Shape", "segment", [["pill", "Pill"], ["rect", "Rect"]], "shape"));
        rows.push(control("State", "choice", statusesNow().map((key) => [key, names[key]]), "status"));
        if (state.set === "password") rows.push(control("Masked", "segment", [["on", "On"], ["off", "Off"]], "masked"));
        api.props.replaceChildren(...rows);
      }

      const draw = atWork("inputs", state, api, () => codeTab.refresh());

      /* Overview: when to use, then the Do and don't pairs from the Board. */
      const when = section("When to use");
      const rows = el("div", "studio-rows");
      [["Text field", "Names, numbers and short free text. The label floats and the helper gives guidance."],
        ["Password", "Sign-in, and creating a password with the strength meter and rules."],
        ["OTP code", "A one-time code sent by SMS. Six boxes that submit on the last digit."],
        ["Formatted field", "Phone, IBAN, amount, date and link. Formats while the person types."],
        ["Compact field", "Web toolbars and table filters, where the context gives the meaning."],
        ["Where it goes", "Web: forms and side panels, and the compact field in toolbars and table filters. Mobile: one column of full-width fields above the main button."],
        ["Anatomy", "Container, floating label, value, trailing slot for a mark or an action, and a helper line under the box."],
        ["Use something else", "Long text is a Textarea. A choice from a list is a Drop down. Yes or no is a Selection control."]].forEach(([h, p]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", p));
        rows.append(row);
      });
      when.append(rows);

      const dodont = section("Do and don't", "Four habits that keep forms quick and forgiving.");
      dodont.id = "inputs-rules";
      const phone = (options) => field({ label: "Mobile number", value: "50 333 12", mono: true, prefix: "+966", state: "error", fill: "error", hint: rules[2][0].match(/“(.+)”/)[1], ...options });
      const both = phone();
      both.append(el("p", "input-hint in-second", "We send the code to this number"));
      dodont.append(doDont([rules[2][0], phone()], [rules[2][1], both]));
      const list = el("div", "in-rules");
      rules.filter((rule) => rule !== rules[2]).forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "in-rule");
          const mark = el("span", "in-rule-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          list.append(item);
        });
      });
      dodont.append(list);
      panes.overview.append(when, dodont);

      /* Code */
      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const props = section("Figma → code properties", "Every Figma property and the code that sets it.");
      props.append(table(
        ["Figma component", "Figma property", "Values", "Default", "Web (createInput, createOtp)", "iOS", "Android"],
        [
          ["Text field", "Label", "Text", "Company name (English)", code("label"), code("first value"), code("label =")],
          ["Text field", "Value", "Text", "Khamis Arabia Trading Co", code("value"), code("text:"), code("value =")],
          ["Text field", "Show helper, Helper", "On, Off; text", "On, As written on your CR", code("hint, leave out to hide"), code("helper:"), code("helper =")],
          ["Text field", "Show leading icon, Show trailing icon", "On, Off", "Off", code("leadingIcon, trailingIcon"), code("leadingIcon:, trailingIcon:"), code("leadingIcon =, trailingIcon =")],
          ["Text field", "State", "Empty, Hover, Focus, Filled, Error, Success, Disabled, Read-only", "Empty", code("disabled, readOnly, validate; the rest from the browser"), code("error:, success:, readOnly:, .disabled(true)"), code("isError =, isSuccess =, readOnly =, enabled =")],
          ["Password field", "Masked", "On, Off", "On", code('type: "password" (show and hide button)'), "Built in", "Built in"],
          ["Password strength, rule", "Level, Value", "Weak, Fair, Good, Strong; Off, On", "Weak; Off", code("strength: true"), code("showsStrength:"), code("showStrength =")],
          ["OTP code", "Title, Description, Prompt", "Text", "Enter the code", code("title, description, prompt"), code("code:, length:"), code("value =, length =")],
          ["OTP code, OTP box", "State", "Empty, Active, Filled, Error, Success, Disabled", "Empty", code("status, match (the rest comes from typing)"), code("error:, success:"), code("isError =, isSuccess =")],
          ["OTP code", "Message, Success message", "Text", "Wrong code, 2 tries left; Code verified", code("wrong, verified"), "Text under the boxes", "Text under the boxes"],
          ["OTP code", "Resend, Timer", "Text", "Resend in, 0:40", code("resendIn, countdown"), "Text under the boxes", "Text under the boxes"],
          ["Formatted field", "Type", "Phone, IBAN, Amount, Date, Link", "Phone", code("format, prefix, mono"), code("first value, .phone"), code("type = HalaFieldType.Phone")],
          ["Formatted field", "Show action", "On, Off", "Off", code("action: { label, onClick }"), code("action:"), code("action =")],
          ["Formatted field", "Show helper amount", "On, Off", "Off", code("amount: { available, limit }"), code("available:"), code("available =")],
          ["Compact field", "Shape", "Pill, Rect", "Pill", code('size: "sm", float: false, shape: "pill"'), code("shape: .pill"), code("shape = HalaFieldShape.Pill")],
          ["Compact field", "Show icon", "On, Off", "Off", code("leadingIcon"), code("leadingIcon:"), code("leadingIcon =")],
          ["Compact field", "Show shortcut", "On, Off", "Off", code("kbd"), "Web only", "Web only"],
          ["All", "Arabic text", "Text", "اسم المنشأة", code("the same options, in Arabic"), code("localized string"), code("stringResource")],
          ["All", "Direction", "LTR, RTL", "LTR", code("dir on the page"), code("layoutDirection"), code("LayoutDirection")],
        ]
      ));
      panes.code.append(codeSection, props);

      /* Specs */
      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Field box", "60 high, padding 14, gap 10, radius 8, border/input 1", code("--size-input, --pad-input-x, --icon-gap-default, --radius-8, --border-input"), ok],
          ["Label (empty)", "Body/Regular, text/placeholder", code("--type-body-regular-size, --text-placeholder"), ok],
          ["Label (floating)", "Caption/Regular 13, text/primary", code("--type-caption-size, --text-primary"), ok],
          ["Value", "Body/Regular; numbers Number/Medium (Hala Mono)", code("--type-body-regular-size, --type-number-medium-size"), ok],
          ["Helper", "Caption/Regular, text/hint, 6 below the box", code("--type-caption-size, --text-hint, --icon-gap-inline"), ok],
          ["Success mark", "22 round, success fill", code("--size-badge-feature, --success"), ok],
          ["Strength", "4 bars 4 high, gap 4; level in Label/XSmall", code("--space-4, --success"), ok],
          ["OTP box", "70 × 80, radius 12, gap 10, Number/Large", code("--size-otp-box, --size-otp, --radius-12, --type-number-large-size"), ok],
          ["Compact field", "36 high, padding 12, gap 8, radius pill or 8, border/button", code("--size-field-small, --pad-chip-x, --space-8, --radius-8, --border-button"), ok],
        ]
      ));
      const states = section("Field states", "What changes on each state of the box.");
      states.append(table(
        ["State", "Fill in Figma", "Border in Figma", "Code", "Match"],
        [
          ["Empty, Filled", "background/primary", "border/input 1", code("--background-primary, --border-input"), ok],
          ["Hover (web)", "background/primary", "input/border-hover 1", code("--input-border-hover"), ok],
          ["Focus", "background/primary", "text/primary 1.5 + Focus/Input", code("--text-primary, --shadow-input"), ok],
          ["Error", "input/bg-error", "error 1", code("--input-bg-error, --error"), ok],
          ["Success", "background/primary", "border/input 1, success mark", code("--success"), ok],
          ["Disabled", "input/bg-disabled", "input/border-muted 1", code("--input-bg-disabled, --input-border-muted"), ok],
          ["Read-only", "input/bg-readonly", "input/border-muted 1", code("--input-bg-readonly, --input-border-muted"), ok],
        ]
      ));
      panes.specs.append(specs, states);

      /* Accessibility */
      const named = (options) => field({ label: "Company name (English)", hint: "As written on your CR", ...options });
      const code4 = (options) => window.createOtp({ length: 4, interactive: false, ...options });
      const boxes = (options) => window.createOtp(options).querySelector(".otp-boxes");
      const password = field({ type: "password", label: "Password", value: "Hala@2026" });
      const eye = password.querySelector(".input-action").cloneNode(true);
      const wrong = { label: "Mobile number", value: "50 333 12", mono: true, prefix: "+966" };
      const digits = boxes({ length: 6 });
      const keys = { phone: field({ label: "Mobile number", format: "phone", prefix: "+966" }), amount: field({ label: "Amount", format: "amount", value: "25,000.00" }) };
      const mode = (node) => `inputmode="${node.querySelector("input").inputMode}"`;
      const pairs = [["Value", "--text-primary", "--background-primary", 4.5], ["Label inside", "--text-placeholder", "--background-primary", 4.5], ["Helper", "--text-hint", "--background-primary", 4.5],
        ["Error label", "--error", "--input-bg-error", 4.5], ["Border at rest", "--border-input", "--background-primary", 3]];
      panes.accessibility.append(access("What the fields must do for touch, keyboard and screen reader users.", [
        ["Touch target", "A field is 60 high and all of it can be pressed. The eye keeps an area of its own; make it 48 × 48 dp on Android. The compact field is 36 high and is only for the web, with a pointer.",
          [[named({ value: "Khamis Arabia Co" }), "Field", "60 high, full width"], [target(eye, "ios"), "Show password", "44 × 44"]], { stack: true }],
        ["Focus", "The border gets stronger and a soft ring shows around a field. An OTP box gets the strong border and a green caret.",
          [[named({ state: "focus" }), "Field", "1.5 border and 3 ring"], [code4({ value: "48", active: 2 }), "OTP box", "1.5 border and caret"]], { stack: true }],
        ["Labels", "The floating label is the field's name. It moves up and never goes away, so a placeholder never replaces it.",
          [[named({ state: "empty" }), "Empty", "Label inside"], [named({ state: "filled", value: "Khamis Arabia Co" }), "Filled", "Label on top"]], { stack: true }],
        ["Errors", "The message replaces the helper and is announced as an alert, and the field is marked invalid.",
          [[field({ ...wrong, state: "filled", hint: "We send the code to this number" }), "Before", "Helper line"], [field({ ...wrong, validate: () => ({ error: "Enter 9 digits starting with 5" }) }), "After", 'role="alert", aria-invalid="true"']], { stack: true }],
        ["Screen readers", "The label is read as the name and the helper as the description. Each OTP box says its place.",
          [[named(), "Reads", "“Company name (English), As written on your CR”"], [digits, "The first box reads", `“${digits.querySelector("input").getAttribute("aria-label")}”`]], { stack: true }],
        ["Keyboard", "Tab reaches every field and its buttons. In OTP, typing moves forward, Backspace goes back and paste fills all boxes.",
          [[password, "Tab stops", `The field, then “${eye.getAttribute("aria-label")}”`], [boxes({ length: 6, value: "482" }), "Try it", "Type, delete or paste a code"]], { stack: true }],
        ["Keyboards on mobile", "Numeric for OTP and phone, decimal for amounts, so the right keys come up.",
          [[keys.phone, "Phone and OTP", mode(keys.phone)], [keys.amount, "Amount", mode(keys.amount)]], { stack: true }],
        ["Colour", "Error and success are never colour alone. The helper text says what happened, and success has a check mark.",
          [[field({ label: "CR number", value: "2346041544", mono: true, state: "success", hint: "Verified with Wathq" }), "Success", "Check mark and words"], [field({ ...wrong, state: "error", fill: "error", hint: "Enter 9 digits starting with 5" }), "Error", "Words that say how to fix it"]], { stack: true }],
        ["Arabic and RTL", "Text aligns right and icons and prefixes swap sides. Numbers, IBANs, codes and amounts stay left to right, with the Riyal sign on the left. Show password, the strength words and the password rules are in Arabic too.",
          [[arabic(field({ label: "اسم المنشأة", value: "شركة خميس العربية للتجارة", hint: "كما هو في السجل التجاري" })), "Name", "Text on the right"],
            [arabic(field({ label: "رقم الجوال", value: "50 333 1226", mono: true, prefix: "+966", state: "filled", hint: "نرسل الرمز إلى هذا الرقم" })), "Phone", "Digits stay left to right"],
            [arabic(field({ label: "المبلغ", value: "25,000.00", format: "amount", amount: { available: "المتاح  1,284,530.20" } })), "Amount", "Riyal sign on the left"]],
          { wide: true, stack: true }],
        ["Contrast", "Words need 4.5 : 1 and a border needs 3 : 1, measured from the tokens. The border at rest is light, so the label inside shows where the field is.",
          ["light", "dark"].flatMap((theme) => pairs.map(([name, text, fill, need]) =>
            contrast({ text, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: need === 3 ? el("span", "in-line") : "Aa" }))),
          { wide: true, columns: 5 }],
      ]));

      /* Changelog */
      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "Error on IBAN, Date, Link and OTP code says what is wrong, Hover shows on Web only, and the iOS and Android code follows the state."],
        ["2026-12-24", "Docs", "The phone number in the Arabic code message reads in the right order, the code keypad has no Face ID key, and the password meter shows in Arabic too."],
       ["2026-12-24", "Docs", "Every field now sits in the form that asks for it: opening an account, a new beneficiary, money between accounts, the code of a transfer and the filters of a table."],
       ["2026-12-24", "Docs", "The Accessibility tab shows the real field for every rule. Do and Don't are drawn, the code table has the defaults and the iOS and Android names, and Specs says what matches Figma."],
        ["2026-12-24", "Code", "Show password, the strength words, the password rules and the names of the OTP boxes are in Arabic in an Arabic field. A password with a strength meter offers a new password in the browser."],
        ["2026-12-24", "Code", "The bank tag, the line after +966, the carets and the label of a disabled compact field match Figma. A field with an error always has its red fill."],
        ["2026-12-24", "Code", "A disabled option in a multi select says why under its name. The icons of a disabled field fade with its text."],
        ["2026-12-24", "Docs", "The code message says إعادة الإرسال خلال before the time, and the Error example of the password says Wrong password."],
        ["2026-12-23", "Code", "The OTP field in Figma is 290 wide now, with boxes of 40. In the code the six boxes share the row: 70 at most, 40 in a 290 wide field, and smaller only when there is less room."],
        ["2026-12-23", "Code", "The check mark on a field, the password rules and the OTP reads in the dark theme, and a disabled option fades its picture too. Same change in Figma."],
        ["2026-12-22", "Code", "Success messages, the strength word and the reason under a disabled option use darker words. Same change in Figma."],
        ["2026-12-14", "Code", "Fields match Figma: body and caption type, mono numbers, success green, status mark on success only, compact radius 8, OTP borders, and the Riyal sign in amounts."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and Arabic inside each group."],
        ["2026-10-24", "Docs", "Page aligned with HALA DNA."],
        ["2026-10-15", "Code", "Component added."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        if (!statusesNow().includes(state.status)) state.status = "filled";
        codeTab.setPlatform(platform);
        renderProps();
        draw();
      });

      renderProps();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* ---------- Text area ---------- */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, arabic, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createTextArea || !window.createButtonGroup || !window.createButton) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    status: "filled",
    counter: "on",
    helper: "on",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  const statuses = [["empty", "Empty"], ["focus", "Focus"], ["filled", "Filled"], ["near", "Near limit"], ["error", "Error"], ["disabled", "Disabled"]];
  /* The counter counts the real text, so near is just under 140 and error is just over it. */
  const long = "Invoice INV-2041, September supplies for the Olaya branch, second of three payments under the signed supply contract, order 118";

  const words = {
    en: { label: "Note to beneficiary", value: "Invoice INV-2041, September supplies", long, more: ", due by the end of October", help: "Shown on their statement", error: "Note is too long", to: "To", name: "Nour Trading", amount: "Amount", next: "Review transfer" },
    ar: { label: "ملاحظة للمستفيد", value: "فاتورة INV-2041، توريدات سبتمبر", long: "فاتورة INV-2041، توريدات سبتمبر لفرع العليا في الرياض، الدفعة الثانية من ثلاث دفعات حسب عقد التوريد الموقّع، أمر الشراء رقم 118", more: "، تستحق قبل نهاية شهر أكتوبر القادم", help: "تظهر في كشف حسابه", error: "الملاحظة طويلة", to: "إلى", name: "نور للتجارة", amount: "المبلغ", next: "مراجعة التحويل" },
  };

  /* The screens take the field from here. */
  state.field = () => {
    const w = words[state.lang];
    const s = state.status;
    const value = s === "empty" ? "" : s === "near" ? w.long : s === "error" ? w.long + w.more : w.value;
    const count = `${value.length}/140`;
    return window.createTextArea({
      label: w.label,
      value,
      hint: state.helper === "on" ? w.help : "",
      error: s === "error" ? w.error : "",
      state: s === "near" ? "filled" : s,
      count: state.counter === "on" ? count : "",
      caret: s === "focus",
      tone: s === "near" ? "warn" : s === "error" ? "over" : "",
      visual: true,
      grip: false,
    });
  };

  function snippets() {
    const s = state;
    const counter = s.counter === "on";
    const helper = s.helper === "on";
    const web = [
      "const note = createTextArea({",
      '  label: "Note to beneficiary",',
      helper ? '  hint: "Shown on their statement",' : null,
      counter ? "  maxLength: 140, // counter and over-limit error" : null,
      "  grow: true, // 3 to 8 lines, then scrolls",
      s.status === "disabled" ? '  state: "disabled",' : null,
      "});",
    ].filter(Boolean).join("\n");
    const ios = [
      "HalaTextArea(\"Note to beneficiary\",",
      "  text: $note" + (helper ? ",\n  helper: \"Shown on their statement\"" : "") + (counter ? ",\n  limit: 140" : ""),
      ")" + (s.status === "disabled" ? "\n.disabled(true)" : ""),
    ].join("\n");
    const android = [
      "HalaTextArea(",
      "  value = note,",
      "  onValueChange = { note = it },",
      '  label = "Note to beneficiary",',
      helper ? '  helper = "Shown on their statement",' : null,
      counter ? "  limit = 140," : null,
      `  enabled = ${s.status !== "disabled"}`,
      ")",
    ].filter(Boolean).join("\n");
    return { web, ios, android };
  }

  const codeNotes = {
    web: "Real API from components/textarea/textarea.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  /* Use / Don't, from the Figma Board. */
  const rules = [
    ["Use a textarea when the answer may run past one line.", "Use a textarea for short values like names or numbers."],
    ["Show the counter only when there is a limit.", "Cut the text off silently at the limit."],
    ["Let the field grow with the text, up to a sensible height.", "Make the user scroll inside a tiny box."],
    ["Keep the helper line short, under the field.", "Show the helper and the error message together."],
  ];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "textarea",
    title: "Text area",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=734-12070`,
    source: `${REPO}/components/textarea`,
    fill(panes, api) {
      lightReset();

      function control(label, options, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: key === "status" ? "choice" : "segment",
          size: "sm",
          label,
          options: options.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => {
            state[key] = value;
            draw(true);
          },
        }));
        return row;
      }

      const onOff = [["on", "On"], ["off", "Off"]];
      api.props.replaceChildren(control("State", statuses, "status"), control("Show counter", onOff, "counter"), control("Show helper", onOff, "helper"));

      const draw = atWork("textarea", state, api, () => codeTab.refresh());

      const when = section("When to use");
      when.append(rowList([
        ["Text area", "Notes, descriptions, reasons and messages that may run past one line."],
        ["Input field", "Names, IBANs, amounts, and short references of up to 35 characters."],
        ["Several inputs", "An address has parts, so give each part its own field."],
        ["Where it goes", "Web: forms, dialogs and comment threads. Mobile: a note in a request form, or the message box of a support chat."],
        ["Anatomy", "Container, floating label, text, a helper line and a counter."],
        ["Use something else", "A choice from a list is a Drop down. A file or a receipt is a File upload."],
      ]));
      const which = section("Input or text area?");
      which.append(rowList([
        ["Name, IBAN, amount", "Input field"],
        ["Transfer reference (≤ 35)", "Input field"],
        ["Transfer note (≤ 140)", "Text area"],
        ["Rejection reason", "Text area"],
        ["Support message", "Text area"],
        ["Address", "Several inputs"],
      ]));
      const dodont = section("Do and don't", "Four habits for multi-line fields.");
      dodont.id = "textarea-rules";
      dodont.append(doDont(
        [rules[0][0], window.createTextArea({ label: "Note to beneficiary", value: "Invoice INV-2041, September supplies for the Olaya branch, second of three payments", hint: "Shown on their statement", maxLength: 140, grow: true })],
        [rules[0][1], window.createTextArea({ label: "CR number", value: "2346041544", hint: "10 digits" })],
      ));
      const list = el("div", "ta-dd");
      rules.slice(1).forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "ta-dd-item");
          const mark = el("span", "ta-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          list.append(item);
        });
      });
      dodont.append(list);
      panes.overview.append(when, which, dodont);

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const props = section("Figma → code properties", "Every Figma property and the code that sets it.");
      props.append(table(
        ["Figma property", "Values", "Default", "Web (createTextArea)", "iOS", "Android"],
        [
          ["Label", "Text", "Note to beneficiary", code("label"), code("first value"), code("label =")],
          ["Value", "Text", "Invoice INV-2041, September supplies", code("value"), code("text:"), code("value =")],
          ["Show helper, Helper", "On, Off; text", "On, Shown on their statement", code("hint, leave out to hide"), code("helper:"), code("helper =")],
          ["Show counter, Counter", "On, Off; text", "On, 0/140", code("maxLength (counts for you), showCount"), code("limit:"), code("limit =")],
          ["State", "Empty, Focus, Filled, Near limit, Error, Disabled", "Empty", code('state: "disabled", error; the rest from typing and maxLength'), code(".disabled(true)"), code("enabled =")],
          ["Arabic text", "Text", "ملاحظة للمستفيد", code("the same options, in Arabic"), code("localized string"), code("stringResource")],
          ["Direction", "LTR, RTL", "LTR", code("dir on the page"), code("layoutDirection"), code("LayoutDirection")],
        ]
      ));
      panes.code.append(codeSection, props);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Box", "104 high at least, padding 10 14, gap 4, radius 8, border/input 1", code("--size-input + --size-control-fixed, --pad-badge-x, --pad-input-x, --space-4, --radius-8"), ok],
          ["Label (empty)", "Body/Regular, text/placeholder", code("--type-body-regular-size, --text-placeholder"), ok],
          ["Label (floating)", "Caption/Regular, text/primary", code("--type-caption-size, --text-primary"), ok],
          ["Text", "Body/Regular, text/primary", code("--type-body-regular-size, --text-primary"), ok],
          ["Footer", "6 below the box, 12 between helper and counter", code("--icon-gap-inline, --space-12"), ok],
          ["Helper", "Caption/Regular, text/hint", code("--type-caption-size, --text-hint"), ok],
          ["Counter", "Number/Medium (Hala Mono), control/border", code("--font-mono, --type-number-medium-size, --control-border"), ok],
        ]
      ));
      const states = section("Field states", "What changes on each state.");
      states.append(table(
        ["State", "Fill in Figma", "Border in Figma", "Counter and helper", "Code", "Match"],
        [
          ["Empty, Filled", "background/primary", "border/input 1", "control/border, text/hint", code("--background-primary, --border-input"), ok],
          ["Focus", "background/primary", "text/primary 1.5 + Focus/Input", "no change", code("--text-primary, --shadow-input"), ok],
          ["Near limit", "background/primary", "border/input 1", "status/warning/solid", code("--status-warning-solid"), ok],
          ["Error", "input/bg-error", "error 1", "error", code("--input-bg-error, --error"), ok],
          ["Disabled", "input/bg-disabled", "input/border-muted 1", "control/border", code("--input-bg-disabled, --input-border-muted, --text-disabled"), ok],
        ]
      ));
      panes.specs.append(specs, states);

      const noted = (options) => window.createTextArea({ label: "Note to beneficiary", hint: "Shown on their statement", ...options });
      const fixed = (options) => noted({ visual: true, grip: false, ...options });
      const short = "Invoice INV-2041, September supplies";
      const longer = "Invoice INV-2041, September supplies for the Olaya branch, second of three payments under the signed contract, due in October";
      const over = `${longer}. Please confirm the order number.`;
      const composer = window.createCommentComposer().querySelector(".ta-composer");
      composer.querySelector(".ta-area").placeholder = "Write a comment";
      const pairs = [["Text", "--text-primary", "--background-primary"], ["Label inside", "--text-placeholder", "--background-primary"], ["Helper", "--text-hint", "--background-primary"],
        ["Counter", "--control-border", "--background-primary"], ["Near limit", "--status-warning-solid", "--background-primary"], ["Error label", "--error", "--input-bg-error"]];
      panes.accessibility.append(access("What the field must do for touch, keyboard and screen reader users.", [
        ["Touch target", "The whole box can be pressed, and it is three lines high from the start.",
          [[noted(), "Box", "104 high or more, full width"]]],
        ["Focus", "The label moves up, the border gets stronger and a soft ring shows around the box.",
          [[fixed({ state: "focus", value: short, caret: true }), "Focus", "1.5 border and 3 ring"]]],
        ["Label", "The floating label is the field's name. It moves up and never goes away, so a placeholder never replaces it.",
          [[noted(), "Empty", "Label inside"], [noted({ value: short }), "Filled", "Label on top"]], { stack: true }],
        ["Errors", "The message replaces the helper and the field is marked invalid. It appears when the person leaves the field, not while typing.",
          [[noted({ value: short }), "Before", "Helper line"], [noted({ value: short, error: "Note is too long" }), "After", 'role="alert", aria-invalid="true"']], { stack: true }],
        ["Screen readers", "The label is read as the name and the helper as the description. The counter stays quiet while the person types.",
          [[noted(), "Reads", "“Note to beneficiary, Shown on their statement”"]]],
        ["Keyboard", "Tab reaches the field and Return adds a new line. A composer sends with its button or Command and Return.",
          [[noted({ value: "Invoice INV-2041,\nSeptember supplies" }), "Text area", "Return adds a line"], [composer, "Composer", "Send, or Command and Return"]], { stack: true }],
        ["Colour", "Near limit and error are never colour alone. The counter and the message say what happened.",
          [[noted({ value: longer, maxLength: 140, grow: true }), "Near limit", `The counter says ${longer.length}/140`], [noted({ value: over, maxLength: 140, grow: true }), "Error", "The message says why"]], { stack: true }],
        ["Long text", "The field grows from 3 to 8 lines and then scrolls. Text over the limit is kept, so nothing is lost.",
          [[noted({ value: over, maxLength: 140, grow: true }), "Over the limit", "All the text stays"]]],
        ["Arabic and RTL", "Text aligns right and the counter moves left but keeps its digits left to right. Set dir=\"auto\" so the text follows the language typed.",
          [["فاتورة INV-2041، توريدات سبتمبر"], ["فاتورة INV-2041، توريدات سبتمبر لفرع العليا، الدفعة الثانية من ثلاث دفعات حسب العقد الموقّع، تستحق قبل نهاية شهر أكتوبر"], [short]].map(([value], index) => [
            arabic(window.createTextArea({ label: "ملاحظة للمستفيد", hint: "تظهر في كشف حسابه", value, maxLength: 140, grow: true, dir: index === 2 ? "auto" : "" })),
            ["Arabic text", "Near limit", "English text"][index], ["Text on the right", "Counter on the left", 'dir="auto", text on the left'][index]]),
          { wide: true, stack: true }],
        ["Contrast", "Words need 4.5 : 1, measured from the tokens. The counter is lighter, so the message under the field also says when the text is too long.",
          ["light", "dark"].flatMap((theme) => pairs.map(([name, text, fill]) =>
            contrast({ text, fill, theme, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: name === "Counter" || name === "Near limit" ? "36/140" : "Aa" }))),
          { wide: true, columns: 6 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The two app samples sit in a phone, and every counter counts the text it stands under."],
       ["2026-12-24", "Docs", "The text area now sits in Send money, on the phone and on the web."],
       ["2026-12-24", "Docs", "The Accessibility tab shows the real field for every rule. Do and Don't are drawn, the code table has the defaults and the iOS and Android names, and Specs says what matches Figma."],
        ["2026-12-24", "Code", "Screen readers read the helper with the field, and an error is announced. An Arabic field says optional and too long in Arabic."],
        ["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
        ["2026-12-14", "Code", "Text area matches Figma: floating label, counter in every state, caption and body type, new error, disabled and read-only fills, and the Riyal sign in amounts."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and Arabic with the states."],
        ["2026-10-24", "Docs", "Page aligned with HALA DNA."],
        ["2026-10-19", "Code", "Component added."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* ---------- Selection controls ---------- */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, arabic, panel: white, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createChoice || !window.createNavTile || !window.createButtonGroup || !window.createButton) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    set: "checkbox",
    status: "default",
    value: "on",
    size: "md",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  /* The Figma component sets on this page and their variants. */
  const sets = [["checkbox", "Checkbox"], ["radio", "Radio"], ["toggle", "Toggle"], ["row", "Choice row"], ["card", "Selection card"], ["plan", "Plan card"], ["image", "Image card"], ["nav", "Nav tile"]];
  const base = ["default", "hover", "pressed", "focus", "disabled", "error"];
  const statuses = {
    checkbox: base,
    radio: base,
    toggle: [...base, "loading", "danger"],
    row: ["default", "disabled"],
    card: ["default", "hover", "selected", "focus", "disabled", "error"],
    plan: ["default", "selected", "disabled"],
    image: ["default", "selected"],
    nav: ["default", "disabled"],
  };
  const names = { default: "Default", hover: "Hover", pressed: "Pressed", focus: "Focus", disabled: "Disabled", error: "Error", loading: "Loading", danger: "Danger", selected: "Selected" };

  function money(value, tag, className) {
    const node = el(tag || "span", className || "sel-money");
    const mark = el("span", "sel-riyal");
    mark.setAttribute("role", "img");
    mark.setAttribute("aria-label", "riyals");
    node.append(mark, value);
    return node;
  }

  /* Only the web has a pointer and a focus ring to show. */
  const statusesNow = () => statuses[state.set].filter((key) => state.platform === "web" || !["hover", "focus"].includes(key));

  function snippets() {
    const s = state;
    const kind = { checkbox: "checkbox", radio: "radio", toggle: "switch", row: "radio" }[s.set];
    const flag = ["disabled", "error", "loading", "danger"].includes(s.status) ? `  ${s.status}: true,` : null;
    /* The words of the screen on the stage. */
    const list = s.platform === "web" || s.value === "mixed";
    const [label, sub, extra] = {
      checkbox: [list ? "Select all permissions" : "I agree to the card terms and fees."], radio: ["Daily", "Next business day · free"], row: ["Standard", "3 to 5 days", "Free"],
      toggle: s.status === "danger" ? ["Freeze card", "Stop new payments right away"] : ["Online payments", "Websites and apps"],
      card: ["Business", "For registered companies"], plan: ["Annual rental", "Billed yearly, 20% less"], image: ["Restaurant", "Restaurants, cafés, cloud kitchens"], nav: ["POS", "12 terminals"],
    }[s.set];
    let web;
    if (kind) {
      web = ["const choice = createChoice({", `  kind: "${kind}",`, `  label: "${label}",`, sub ? `  sub: "${sub}",` : null, extra ? `  extra: "${extra}",` : null, `  checked: ${s.set === "row" ? s.status !== "disabled" : s.value === "on"},`, s.value === "mixed" ? "  mixed: true," : null, s.set === "toggle" && s.size !== "md" ? `  size: "${s.size}",` : null, flag, "  onChange: () => save(),", "});"].filter(Boolean).join("\n");
    } else if (s.set === "nav") {
      web = ["const tile = createNavTile({", '  icon: "pos",', '  title: "POS",', '  count: "12 terminals",', s.status === "disabled" ? "  disabled: true," : null, "  onClick: () => open(),", "});"].filter(Boolean).join("\n");
    } else {
      web = "// No shared web component yet for this card.\n// The page builds it from the tokens listed in Specs.";
    }
    const name = { checkbox: "HalaCheckbox", radio: "HalaRadio", toggle: "HalaToggle", row: "HalaChoiceRow", card: "HalaSelectionCard", plan: "HalaPlanCard", image: "HalaImageCard", nav: "HalaNavTile" }[s.set];
    const off = s.status === "disabled";
    let ios;
    let android;
    if (s.set === "nav") {
      ios = `HalaNavTile("POS", icon: .pos, count: "12 terminals") {\n  open()\n}`;
      android = `HalaNavTile(\n  title = "POS",\n  icon = R.drawable.pos,\n  count = "12 terminals",\n  enabled = ${!off},\n  onClick = onOpen,\n)`;
    } else if (["radio", "card", "plan", "image"].includes(s.set)) {
      /* One choice out of a group: the group keeps the value. */
      const [group, one] = { radio: ["schedule", "daily"], card: ["accountType", "business"], plan: ["plan", "annual"], image: ["businessType", "restaurant"] }[s.set];
      const big = (word) => word[0].toUpperCase() + word.slice(1);
      ios = `${name}("${label}",\n  value: .${one},\n  selection: $${group}\n)`;
      android = `// Put the group in a Column with Modifier.selectableGroup().\n${name}(\n  label = "${label}",\n  selected = ${group} == ${big(group)}.${big(one)},\n  onClick = { on${big(group)}Change(${big(group)}.${big(one)}) },\n  enabled = ${!off},\n)`;
    } else {
      const row = s.set === "row";
      ios = `${name}("${label}",\n${row ? `  sub: "${sub}",\n  extra: "${extra}",\n  kind: .radio,\n` : ""}  isOn: $isOn\n)`;
      android = `${name}(\n  label = "${label}",\n${row ? `  sub = "${sub}",\n  extra = "${extra}",\n  kind = HalaChoiceKind.Radio,\n` : ""}  checked = isOn,\n  onCheckedChange = { isOn = it },\n  enabled = ${!off},\n)`;
    }
    if (off) ios += "\n.disabled(true)";
    return { web, ios, android };
  }

  const codeNotes = {
    web: "Real API from components/selection/selection.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  /* Use / Don't, from the Figma Board. */
  const rules = [
    ["Toggle: the change happens immediately, such as card controls and notifications.", "Use a toggle inside a form that has a Save button."],
    ["Checkbox: the choice is saved with a button, or it confirms consent.", "Mix radios and checkboxes in one group."],
    ["Radio or plan cards: exactly one option. Preselect the safest default.", "Show more than 5 radios; use a dropdown instead."],
    ["Selection cards: when options need a picture, price, or description.", "Switch a risky setting without asking to confirm first."],
  ];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "selection",
    title: "Selection controls",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=754-28572`,
    source: `${REPO}/components/selection`,
    fill(panes, api) {
      lightReset();

      function prop(label, options, key, kind) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: kind || "segment",
          size: "sm",
          label,
          options: options.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => {
            state[key] = value;
            if (key === "set") {
              state.status = "default";
              state.value = "on";
            }
            /* An error asks for a choice, so it comes with nothing chosen. */
            const empty = key === "status" && value === "error" && ["checkbox", "radio"].includes(state.set);
            if (empty) state.value = "off";
            if (key === "set" || empty) renderProps();
            draw(true);
          },
        }));
        return row;
      }

      function renderProps() {
        const rows = [prop("Component", sets, "set", "choice"), prop("State", statusesNow().map((key) => [key, names[key]]), "status", "choice")];
        if (["checkbox", "radio", "toggle"].includes(state.set)) {
          rows.push(prop("Value", [["off", "Off"], ["on", "On"], ...(state.set === "checkbox" ? [["mixed", "Mixed"]] : [])], "value"));
        }
        if (state.set === "toggle") rows.push(prop("Size", [["lg", "L"], ["md", "M"], ["sm", "S"]], "size"));
        api.props.replaceChildren(...rows);
      }

      const draw = atWork("selection", state, api, () => codeTab.refresh());

      const when = section("When to use");
      when.append(rowList([
        ["Checkbox", "Independent choices and consent. Mixed only for a parent with some children on."],
        ["Radio", "One choice from 2–5 visible options. Preselect a safe default."],
        ["Toggle", "Settings that apply right away, with no Save button."],
        ["Choice row", "A labelled control inside a list, sheet or form. The whole row is the tap target."],
        ["Selection card", "A choice that needs a description, or a grid of choices. Nav tiles are shortcuts."],
        ["Plan card", "A standalone plan or package with a price."],
        ["Image card", "One choice with a picture, such as the business type."],
        ["Where it goes", "Web: forms, settings and table rows, with the small toggle in tables. Mobile: settings lists, bottom sheets and onboarding steps."],
        ["Anatomy", "The control, a label, an optional second line, and an optional icon or price. Cards add an icon well, a picture or a price."],
        ["Use something else", "More than 5 options is a Drop down. Switching a view is a Segmented control, and quick filters are chips. Both are in Button groups."],
      ]));
      const dodont = section("Do and don't", "Which control to use.");
      dodont.id = "selection-usage";
      const online = () => window.createChoice({ kind: "switch", label: "Online payments", sub: "Websites and apps", checked: true });
      dodont.append(doDont([rules[0][0], white(online())], [rules[0][1], white(online(), window.createButton({ label: "Save", variant: "primary", size: "sm" }))]));
      const list = el("div", "sel-dd");
      rules.slice(1).forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "sel-dd-item");
          const mark = el("span", "sel-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          list.append(item);
        });
      });
      dodont.append(list);
      panes.overview.append(when, dodont);

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const props = section("Figma → code properties", "Every Figma property and the code that sets it.");
      props.append(table(
        ["Figma component", "Figma property", "Values", "Default", "Web (createChoice, createNavTile)", "iOS", "Android"],
        [
          ["Checkbox", "Value", "Off, On, Mixed", "Off", code("checked, mixed"), code("isOn:"), code("checked =")],
          ["Radio", "Value", "Off, On", "Off", code("checked"), code("value:, selection:"), code("selected =")],
          ["Checkbox, Radio", "State", "Default, Hover, Pressed, Focus, Disabled, Error", "Default", code("disabled, error; the rest from the browser"), code(".disabled(true)"), code("enabled =")],
          ["Toggle", "Value", "Off, On", "Off", code("checked"), code("isOn:"), code("checked =")],
          ["Toggle", "Size", "L, M, S", "L", code('size: "lg" | "sm" (M when left out)'), code("size:"), code("size =")],
          ["Toggle", "State", "Default, Hover, Pressed, Focus, Disabled, Error, Loading, Danger", "Default", code("disabled, error, loading, danger"), code(".disabled(true)"), code("enabled =")],
          ["Choice row", "Label, Sub, Show sub", "Text; On, Off", "Show sub On", code("label, sub"), code("first value, sub:"), code("label =, sub =")],
          ["Choice row", "Extra, Show extra", "Text; On, Off", "Free; Off", code("extra"), code("extra:"), code("extra =")],
          ["Choice row", "Show icon", "On, Off", "Off", code("icon"), code("icon:"), code("icon =")],
          ["Choice row", "Show amount", "On, Off", "Off", "No option. Add an Amount text to the row", code("amount:"), code("amount =")],
          ["Choice row", "Kind", "Checkbox, Radio, Toggle", "Checkbox", code('kind: "checkbox" | "radio" | "switch"'), code("kind:"), code("kind =")],
          ["Choice row", "Size", "M, L", "M", code('size: "lg" is L'), "Always L in the app", "Always L in the app"],
          ["Selection card", "Layout, Kind", "Layout: Horizontal, Vertical. Kind: Radio, Checkbox, Nav", "Horizontal, Radio", code("Nav: createNavTile({ icon, title, count })"), code("Nav: HalaNavTile(title, icon:, count:)"), code("Nav: title =, icon =, count =")],
          ["Selection card", "Title, Sub, Show sub, Show text, Show well", "Text; On, Off", "Business; Show sub and Show well On, Show text Off", "No shared web component yet", code("first value, value:, selection:"), code("label =, selected =")],
          ["Selection card", "State", "Default, Hover, Selected, Focus, Disabled, Error, Pressed", "Default", "No shared web component yet", code("selection:, .disabled(true)"), code("selected =, enabled =")],
          ["Plan card", "Title, Sub, Period, Show badge, Show amount", "Text; On, Off", "On", "No shared web component yet", code("first value, value:, selection:"), code("label =, selected =")],
          ["Plan card, Image card", "Selected", "Off, On", "Off", "No shared web component yet", code("selection:"), code("selected =")],
          ["All", "Arabic text", "Text", "أعمال", code("the same options, in Arabic"), code("localized string"), code("stringResource")],
          ["All", "Direction", "LTR, RTL", "LTR", code("dir on the page"), code("layoutDirection"), code("LayoutDirection")],
        ]
      ));
      panes.code.append(codeSection, props);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Checkbox", "18, radius 4, border 1.5 control/border", code("--size-check, --radius-4, --stroke-1-5, --control-border"), ok],
          ["Radio", "18 circle, 8 dot", code("--size-check, --space-8"), ok],
          ["Toggle L", "52 × 32, knob 26", code("--size-control-mobile, --size-sm, --size-switch"), ok],
          ["Toggle M", "44 × 26, knob 20", code("--size-control-fixed, --size-switch, --size-icon-default"), ok],
          ["Toggle S", "34 × 20, knob 16", code("--size-switch-small, --size-icon-default, --size-icon-inline"), ok],
          ["Choice row", "gap 12; label Body/Regular; sub Body/Small, text/tertiary", code("--space-12, --type-body-regular-size, --type-body-small-size"), ok],
          ["Selection card", "radius 12, padding 12, well 36 radius 12", code("--radius-12, --space-12, --size-icon-tile-default"), ok],
          ["Plan card", "radius 12, padding 16, gap 12", code("--radius-12, --space-16, --space-12"), ok],
          ["Image card", "radius 12, art 112 high, copy padding 16", code("--radius-12, --space-56"), ok],
          ["Nav tile", "radius 12, padding 16, gap 12; title Label/Medium", code("--radius-12, --space-16, --space-12, --type-label-medium-size"), ok],
        ]
      ));
      const states = section("Control states", "What changes on checkbox, radio and toggle.");
      states.append(table(
        ["State", "Checkbox and radio in Figma", "Toggle in Figma", "Code", "Match"],
        [
          ["Hover (web)", "Off: border text/secondary. On: control/on-pressed", "Off: control/track-hover. On: control/on-pressed", code("--text-secondary, --control-on-pressed, --control-track-hover"), ok],
          ["Pressed", "Focus/Control halo; on fill control/on-pressed", "Off: control/track-pressed", code("--shadow-control, --control-track-pressed"), ok],
          ["Focus", "Focus/Ring", "Focus/Ring", code("--focus-ring"), ok],
          ["Disabled", "background/subtle, border/button", "background/pressed; on: border/control-hover", code("--background-subtle, --background-pressed, --border-control-hover"), ok],
          ["Error", "error/soft, error border", "error/track; on: error", code("--status-error-tint, --error-track, --error"), ok],
          ["Selected card", "background/selected, 2 action/primary", "", code("--background-selected, --action-primary"), ok],
        ]
      ));
      panes.specs.append(specs, states);

      const choice = (kind, options) => window.createChoice({ kind, ...options });
      const bare = (kind, label, options) => choice(kind, { bare: true, label, ...options });
      const said = (node) => `${node.getAttribute("role")}, ${{ true: "on", false: "off", mixed: "mixed" }[node.getAttribute("aria-checked")]}`;
      /* A control that changes when it is pressed and keeps the focus. */
      const live = (kind, options) => {
        const holder = el("div", "sel-list");
        let on = Boolean(options.checked);
        const paint = (focus) => {
          holder.replaceChildren(choice(kind, { ...options, checked: on, onChange() { on = !on; paint(true); } }));
          if (focus) holder.firstChild.focus();
        };
        paint(false);
        return white(holder);
      };
      const rows = (...nodes) => {
        const holder = el("div", "sel-list");
        holder.append(...nodes);
        return white(holder);
      };
      const priced = (label, value) => {
        const row = choice("radio", { label, checked: true });
        row.append(money(value, "span", "choice-extra sel-money"));
        return row;
      };
      const mixed = bare("checkbox", "All branches", { mixed: true });
      const daily = bare("radio", "Daily", { checked: true });
      const contactless = bare("switch", "Contactless", { checked: true });
      const loading = choice("switch", { label: "International", sub: "Updating…", loading: true });
      const pairs = [["Label", "--text-primary", "--background-primary", 4.5], ["Second line", "--text-tertiary", "--background-primary", 4.5], ["Empty checkbox", "--control-border", "--background-primary", 3],
        ["Control on", "--action-primary", "--background-primary", 3], ["Error border", "--error", "--status-error-tint", 3], ["Toggle track, off", "--border-input", "--background-primary", 3]];
      panes.accessibility.append(access("What the controls must do for touch, keyboard and screen reader users.", [
        ["Touch target", "The whole row or card is the tap target, not just the control. A row is 44 high on the web and 52 in the app.",
          [[rows(choice("checkbox", { label: "Olaya", sub: "Counter 1", checked: true })), "Row", "The full width"], [window.createNavTile({ icon: "pos", title: "POS", count: "12 terminals" }), "Nav tile", "The full card"]], { stack: true }],
        ["Focus", "A green ring with a gap shows around the control when it is reached with the keyboard.",
          [[bare("checkbox", "Checkbox", { checked: true, state: "focus" }), "Checkbox", "2 ring, 4 gap"], [bare("radio", "Radio", { checked: true, state: "focus" }), "Radio", "2 ring, 4 gap"], [bare("switch", "Toggle", { checked: true, state: "focus" }), "Toggle", "2 ring, 4 gap"]]],
        ["Screen readers", "Each control is announced as a checkbox, radio or switch, with its on, off or mixed value.",
          [[mixed, "“All branches”", said(mixed)], [daily, "“Daily”", said(daily)], [contactless, "“Contactless”", said(contactless)]]],
        ["Keyboard", "Tab reaches every control, each radio too, and Space changes it.",
          [[live("checkbox", { label: "Olaya" }), "Try it", "Space ticks it"], [live("switch", { label: "Contactless" }), "Try it", "Space turns it on"]], { stack: true }],
        ["Errors", "A message under the group says what to do, so colour is never the only signal. A checkbox or toggle is also marked invalid.",
          [[white(choice("checkbox", { label: "I agree to the POS rental terms", error: true }), el("p", "sel-error", "Accept the terms to place the order.")), "Checkbox", 'aria-invalid="true" and a message']]],
        ["Colour", "On and off differ in shape, not only in colour.",
          [[bare("checkbox", "On", { checked: true }), "Checkbox", "Check mark"], [bare("radio", "On", { checked: true }), "Radio", "Dot inside"], [bare("switch", "On", { checked: true }), "Toggle", "Knob moves"]]],
        ["Loading", "While a setting saves, the toggle cannot be pressed and says it is busy. The second line says Updating.",
          [[rows(loading), "Toggle", `aria-busy="${loading.getAttribute("aria-busy")}"`]]],
        ["Disabled", "Everything fades, the icon and the amount too. The second line says why.",
          [[rows(choice("switch", { label: "ATM withdrawals", sub: "Locked by the account admin", icon: "cards", disabled: true })), "Toggle", "Cannot be reached or pressed"]]],
        ["Arabic and RTL", "Checkboxes and radios move to the right and toggles to the left. Amounts keep their digits left to right.",
          [[arabic(rows(choice("checkbox", { label: "العليا", sub: "كاشير 1", checked: true }))), "Checkbox", "On the right"],
            [arabic(rows(priced("وسط", "1,240.00"))), "Radio with an amount", "Riyal sign left of the digits"],
            [arabic(rows(choice("switch", { label: "الدفع اللاتلامسي", sub: "الدفع بتقريب البطاقة", checked: true }))), "Toggle", "On the left"]],
          { wide: true, stack: true }],
        ["Contrast", "Words need 4.5 : 1 and a control needs 3 : 1, measured from the tokens. The track of an off toggle is light, so the knob and its place show the value.",
          ["light", "dark"].flatMap((theme) => pairs.map(([name, text, fill, need]) =>
            contrast({ text, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: need === 3 ? el("span", name.startsWith("Toggle") ? "sel-dot sel-dot-track" : name === "Control on" ? "sel-dot sel-dot-full" : "sel-dot") : "Aa" }))),
          { wide: true, columns: 6 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "Segmented control, chips and the mobile controls have Arabic samples. On a phone every control state has its name beside it."],
        ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Docs", "The Accessibility tab shows the real control for every rule. Do and Don't are drawn, Usage shows the loading and risky toggles, the code table has the defaults and the iOS and Android names, and Specs says what matches Figma."],
        ["2026-12-24", "Code", "Screen readers hear when a toggle is busy and when a checkbox or toggle has an error. A tile is read with its title and its count."],
        ["2026-12-24", "Code", "Selection, plan and image cards have the padding, type and price size of Figma. The icon and the amount in a disabled row fade too."],
        ["2026-12-24", "Code", "The checkbox has corners of 4 again. Same change in Figma."],
        ["2026-12-23", "Code", "The check mark of an error checkbox reads in the dark theme, and the toggle has no shadow under the pointer. Same change in Figma."],
        ["2026-12-23", "Code", "The empty checkbox and radio have a darker line (3.6:1), and the check mark reads in the dark theme. Same change in Figma."],
        ["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma. The ring in a loading toggle turns once a second."],
        ["2026-12-22", "Code", "Checkbox corner is 5, like Figma."],
        ["2026-12-14", "Code", "Controls match Figma: checkbox radius, hover colours, toggle knob and track, vertical Nav tiles, and the Riyal sign in amounts."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and Arabic inside each group."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        if (!statusesNow().includes(state.status)) state.status = "default";
        codeTab.setPlatform(platform);
        renderProps();
        draw();
      });

      renderProps();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* ---------- Drop down ---------- */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.halaDropdownDemo || !window.createButtonGroup) return;

  const demo = window.halaDropdownDemo;
  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    kind: "select",
    status: "filled",
    helper: "on",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  const kinds = [["select", "Select"], ["combobox", "Combobox"], ["multi", "Multi"]];
  const statuses = [["placeholder", "Placeholder"], ["filled", "Filled"], ["open", "Open"], ["error", "Error"], ["disabled", "Disabled"]];
  const errors = { en: { select: "Choose a purpose to continue", combobox: "Choose a bank to continue", multi: "Choose a branch to continue" }, ar: { select: "اختر الغرض للمتابعة", combobox: "اختر البنك للمتابعة", multi: "اختر فرعاً للمتابعة" } };

  /* The screens take the field from here. */
  state.field = () => {
    const s = state.status;
    const extra = {
      open: s === "open",
      disabled: s === "disabled",
    };
    if (s === "error") extra.error = errors[state.lang][state.kind];
    if (state.helper === "off") extra.helper = "";
    /* An error that asks for a choice comes with nothing chosen. */
    const empty = s === "placeholder" || s === "error";
    if (empty) Object.assign(extra, { value: state.kind === "multi" ? [] : "", query: "" });
    else if (state.kind === "combobox") extra.query = s === "open" ? demo.data[state.lang].query : demo.data[state.lang].banks[2][1];
    return demo[state.kind](extra, state.lang);
  };

  function snippets() {
    const s = state.status;
    const t = demo.data.en;
    const [label, helper, name, picked] = {
      select: [t.purpose, t.helper, "purpose", JSON.stringify(t.value)],
      combobox: [t.bank, t.bankHelp, "bank", JSON.stringify(t.banks[2][0])],
      multi: [t.branches, t.branchHelp, "branches", JSON.stringify(t.branchList.slice(0, 2).map(([branch]) => branch)).replace(",", ", ")],
    }[state.kind];
    const empty = s === "placeholder" || s === "error";
    const says = s === "error" ? `error: "${errors.en[state.kind]}"` : state.helper === "on" ? `helper: "${helper}"` : "";
    const web = [
      "const field = createSelect({",
      `  kind: "${state.kind}",`,
      `  label: "${label}",`,
      "  options,",
      empty ? null : `  value: ${picked},`,
      state.kind === "multi" ? '  countLabel: (n, total) => `${n} of ${total} selected`,' : null,
      says ? `  ${says},` : null,
      s === "disabled" ? "  disabled: true," : null,
      s === "open" ? "  open: true," : null,
      "});",
    ].filter(Boolean).join("\n");
    const part = { select: "HalaSelect", combobox: "HalaCombobox", multi: "HalaMultiSelect" }[state.kind];
    const many = state.kind === "multi";
    const ios = [
      many ? `@State private var ${name}: Set<String> = ${empty ? "[]" : picked}` : `@State private var ${name}: String?${empty ? "" : ` = ${picked}`}`,
      "",
      `${part}("${label}",`,
      `  selection: $${name},`,
      `  options: options${says ? "," : ""}`,
      says ? `  ${says}` : null,
      `)${s === "disabled" ? "\n.disabled(true)" : ""}`,
    ].filter((line) => line !== null).join("\n");
    const android = [
      many ? `var ${name} by remember { mutableStateOf(${empty ? "emptySet<String>()" : `setOf(${picked.slice(1, -1)})`}) }` : `var ${name} by remember { mutableStateOf<String?>(${empty ? "null" : picked}) }`,
      "",
      `${part}(`,
      `  label = "${label}",`,
      `  selected = ${name},`,
      "  options = options,",
      `  onSelect = { ${name} = it },`,
      says ? `  ${says.replace(":", " =")},` : null,
      `  enabled = ${s !== "disabled"},`,
      ")",
    ].filter((line) => line !== null).join("\n");
    return { web, ios, android };
  }

  const codeNotes = {
    web: "Real API from components/inputs/inputs.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  const rules = [
    ["Use Select up to 8 options. Switch to Combobox with search for long lists like banks.", "Make people scroll a 30-item list with no search."],
    ["Say why an option is disabled: “Not available on your plan”.", "Grey out options with no reason, or hide them silently."],
    ["Show picked values as tags, with “2 of 5 selected” and Clear all in the menu.", "Join values into one cut-off line like “Olaya, Al Malqa, Jed…”."],
    ["Mirror the whole field in Arabic: chevron left, tags right to left, codes in mono.", "Keep the chevron on the right in RTL, or translate SWIFT codes."],
  ];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "dropdown",
    title: "Drop down",
    updated: "25 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=777-37303`,
    source: `${REPO}/components/inputs`,
    fill(panes, api) {
      lightReset();

      function prop(label, options, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: "choice",
          size: "sm",
          label,
          options: options.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }

      api.props.replaceChildren(
        prop("Kind", kinds, "kind"),
        prop("State", statuses, "status"),
        prop("Show helper", [["on", "On"], ["off", "Off"]], "helper"),
      );

      const draw = atWork("dropdown", state, api, () => codeTab.refresh());

      const when = section("When to use");
      when.append(rowList([
        ["Select", "Pick one from a short list, up to 8 options."],
        ["Combobox", "Type to search a long list, such as banks."],
        ["Multi-select", "Several values, shown as tags. Used for filters, with a count and Clear all."],
        ["Where it goes", "Web: forms, side panels and filters, with the menu under the field. Mobile: the same menu opens in a bottom sheet."],
        ["Anatomy", "A field with a label, a value and a chevron, a helper line, and a menu of options. Multi adds tags in the field and a footer in the menu."],
        ["Use something else", "2 to 5 options that can all be seen are Radios. A person to send money to on mobile is the Recipient strip in Money entry. Free text is an Input field."],
      ]));
      const dodont = section("Do and don't", "Four habits for dropdowns.");
      dodont.id = "dropdown-rules";
      const cut = window.createSelect({ kind: "select", label: "Branches", value: rules[2][1].match(/“(.+)”/)[1], options: [], helper: "Reports include these branches" });
      dodont.append(doDont([rules[2][0], demo.multi({ open: false })], [rules[2][1], cut]));
      const list = el("div", "ddn-dd");
      rules.filter((rule) => rule !== rules[2]).forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "ddn-dd-item");
          const mark = el("span", "ddn-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          list.append(item);
        });
      });
      dodont.append(list);
      panes.overview.append(when, dodont);

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const props = section("Figma → code properties", "Every Figma property and the code that sets it.");
      props.append(table(
        ["Figma component", "Figma property", "Values", "Default", "Web (createSelect)", "iOS", "Android"],
        [
          ["Dropdown field", "Kind", "Select, Combobox, Multi", "Select", code('kind: "select" | "combobox" | "multi"'), code("HalaSelect, HalaCombobox, HalaMultiSelect"), code("HalaSelect, HalaCombobox, HalaMultiSelect")],
          ["Dropdown field", "State", "Placeholder, Filled, Open, Error, Disabled", "Placeholder", code("value, open, error, disabled"), code("selection:, error:, .disabled(true)"), code("selected =, error =, enabled =")],
          ["Dropdown field", "Label", "Text", "Transfer purpose", code("label"), code("first value"), code("label =")],
          ["Dropdown field", "Value", "Text", "Supplier payment", code("value"), code("selection:"), code("selected =")],
          ["Dropdown field", "Show helper, Helper", "On, Off; text", "On, Shown on the receipt", code("helper, leave out to hide"), code("helper:"), code("helper =")],
          ["Menu", "Count, Clear", "Text", "2 of 5 selected; Clear all", code("countLabel, clearLabel"), "Built in", "Built in"],
          ["Menu option", "Label, Code, Meta", "Text", "4 POS in Meta", code("options: label, code, meta"), code("options:"), code("options =")],
          ["Menu option", "Reason", "Text", "Not available on your plan", code("options: reason, with disabled: true"), code("options:"), code("options =")],
          ["Menu option", "Type", "Single, Multi, Bank, Contact, Action, Detailed, Time", "Single", "From kind. Action, Detailed and Time are not in this component", code("options:"), code("options =")],
          ["Menu option", "State", "Default, Hover, Selected, Disabled", "Default", code("value, disabled; hover from the browser"), code("selection:"), code("selected =")],
          ["Input tag", "Label", "Text", "Olaya", code("value: [\"Olaya\"]"), code("selection:"), code("selected =")],
          ["All", "Arabic text", "Text", "غرض التحويل", code("the same options, in Arabic"), code("localized string"), code("stringResource")],
          ["All", "Direction", "LTR, RTL", "LTR", code("dir on the page"), code("layoutDirection"), code("LayoutDirection")],
        ]
      ));
      panes.code.append(codeSection, props);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Field", "height 60, radius 8, padding 14, border/input; label Caption/Regular", code("--size-input, --radius-8, --border-input, --type-caption-size"), ok],
          ["Field, open", "border 1.5 text/primary, Focus/Input; chevron up", code("--stroke-1-5, --text-primary, --shadow-input"), ok],
          ["Field, error", "error border, input/bg-error; helper in error", code("--error, --input-bg-error"), ok],
          ["Field, disabled", "input/border-muted, input/bg-disabled", code("--input-border-muted, --input-bg-disabled"), ok],
          ["Menu", "radius 12, padding 6, gap 2, input/border-muted, Shadow/Menu; Shadow/Menu-soft on Combobox", code("--radius-12, --icon-gap-inline, --gap-input-label, --shadow-menu, --shadow-menu-soft"), ok],
          ["Option", "height 44 (Bank 48), radius 8, padding 12, gap 12", code("--size-control-fixed, --target-android, --radius-8, --pad-chip-x"), ok],
          ["Option, hover and selected", "background/sunken; background/selected", code("--background-sunken, --background-selected"), ok],
          ["Mark", "32 circle, avatar tint 1, Label/XSmall", code("--size-avatar-s, --avatar-tint-1, --avatar-text-1"), ok],
          ["Tag", "height 28, pill, status/success tint and text", code("--size-badge-lg, --status-success-tint, --status-success-text"), ok],
          ["Footer", "top border, Clear Label/Small, count Body/Small", code("--input-border-muted, --action-ghost-text, --text-tertiary"), ok],
          ["Footer height", "29, with Clear all 20 high", "53, so that Clear all keeps a tap area of 44", ""],
        ]
      ));
      panes.specs.append(specs);

      /* The menu of a field without the field, with a few of its options. */
      const menu = (kind, keep, options, lang = "en") => {
        const holder = el("div", "ddn-cell ddn-menu-only");
        const t = demo.data[lang];
        const all = {
          select: () => t.purposes.map((label, index) => ({ label, value: label, disabled: index === 4, reason: index === 4 ? t.reason : undefined })),
          combobox: () => t.banks.map(([value, label, code, initials]) => ({ value, label, code, initials })),
          multi: () => t.branchList.map(([label, meta]) => ({ label, value: label, meta })),
        }[kind]();
        holder.append(demo[kind]({ open: true, inline: true, helper: "", query: "", options: all.filter((option, index) => keep.includes(index)), ...options }, lang));
        return holder;
      };
      const focused = el("div", "ddn-cell ddn-field-only");
      focused.append(demo.select({ open: true, inline: true }));
      const tag = demo.multi({ open: false });
      const remove = tag.querySelector(".input-tag-remove").cloneNode(true);
      const sheet = el("div", "ddn-bottom");
      sheet.append(menu("select", [0, 1, 2]).querySelector(".input-menu"));
      const pairs = [["Value", "--text-primary", "--background-primary", 4.5], ["Placeholder", "--text-placeholder", "--background-primary", 4.5], ["Tag", "--status-success-text", "--status-success-tint", 4.5],
        ["Selected option", "--text-primary", "--background-selected", 4.5], ["Reason", "--text-label", "--background-primary", 4.5], ["Border at rest", "--border-input", "--background-primary", 3]];
      panes.accessibility.append(access("What the control must do for touch, keyboard and screen reader users.", [
        ["Touch target", "The whole field opens the menu and the whole row picks an option. An option is 44 high and a bank 48; make every option 48 dp on Android. The cross on a tag keeps an area of 44.",
          [[demo.select(), "Field", "60 high, full width"], [target(remove, "ios"), remove.getAttribute("aria-label"), "44 × 44"]], { stack: true }],
        ["Focus", "The border gets stronger, a soft ring shows and the chevron turns up when the menu is open.",
          [[focused, "Open", "1.5 border and 3 ring"]]],
        ["Screen readers", "The field announces a list with its name and its value, and each option says whether it is selected.",
          [[demo.select(), 'role="combobox"', "“Transfer purpose, Supplier payment”"], [menu("select", [0, 1]), 'role="option"', "“Supplier payment, selected”"]], { stack: true }],
        ["Keyboard", "In Select and Combobox, arrow keys move, Enter picks and Escape closes. In Multi, Tab reaches each option and Enter ticks it.",
          [[demo.select(), "Try it", "Select"], [demo.multi({ open: false, value: ["Olaya"] }), "Try it", "Multi"]], { stack: true }],
        ["Disabled options", "They say why they are off, so colour is never the only signal.",
          [[menu("select", [3, 4], { value: "" }), "Investment", "The reason is under the name"]]],
        ["Errors", "The message replaces the helper. It is linked to the field, and the field is marked invalid.",
          [[demo.select({ value: "" }), "Before", "Helper line"], [demo.select({ value: "", error: demo.data.en.error }), "After", 'aria-invalid="true"']], { stack: true }],
        ["Mobile", "The same menu opens in a bottom sheet, with full-width rows close to the thumb.",
          [[sheet, "Bottom sheet", "Same options, same order"]]],
        ["Colour", "A selected option has a check mark and bolder words, not only a green fill.",
          [[menu("select", [0, 1]), "Select", "Check mark at the end"], [menu("multi", [0, 2]), "Multi", "Ticked checkbox"]], { stack: true }],
        ["Arabic and RTL", "The chevron moves left and tags flow right to left. SWIFT codes and counts stay Latin.",
          [[demo.select({}, "ar"), "Select", "Chevron on the left"], [demo.multi({ open: false }, "ar"), "Multi", "Tags from the right"], [menu("combobox", [1, 2], { value: "rjhi" }, "ar"), "Combobox", "SWIFT code in Latin"]].map(([node, ...rest]) => [arabic(node), ...rest]),
          { wide: true, stack: true }],
        ["Contrast", "Words need 4.5 : 1 and a border needs 3 : 1, measured from the tokens. The border at rest is light, so the label and the chevron show where the field is.",
          ["light", "dark"].flatMap((theme) => pairs.map(([name, text, fill, need]) =>
            contrast({ text, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: need === 3 ? el("span", "ddn-line") : "Aa" }))),
          { wide: true, columns: 6 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-25", "Code", "A select tells the page what was picked, with onChange. In a long menu that scrolls, the option in focus stays in view."],
        ["2026-12-24", "Code", "A disabled Multi fades its tags too, and the tags mirror in Arabic. The code follows every choice."],
        ["2026-12-24", "Docs", "The contact list shows four different contacts."],
       ["2026-12-24", "Docs", "Every kind now sits in its place in a whole screen: Send money, Add beneficiary and Sales. On the phone the menu opens in a bottom sheet."],
       ["2026-12-24", "Docs", "The Accessibility tab shows the real field and menu for every rule. Do and Don't are drawn, Usage says what each state means and shows Arabic states, the code table has the defaults and the iOS and Android names, and Specs says what matches Figma."],
        ["2026-12-24", "Code", "Screen readers read the name, the value, the helper and the option in focus. In a combobox the arrow keys move, Enter picks and Escape closes. The names of its buttons are in Arabic in an Arabic field."],
        ["2026-12-24", "Code", "Options, tags, Clear all and the count have the type and padding of Figma. A field with an error has its red fill, and the combobox menu has the soft shadow."],
        ["2026-12-24", "Docs", "The search examples show several banks with one Arabic letter each. The Error example says Choose a purpose, as in Figma."],
        ["2026-12-23", "Docs", "The Arabic contact shows one Arabic letter in the avatar."],
        ["2026-12-22", "Code", "The reason under a disabled option uses text/label, so it can be read. Checkbox corner is 5. Same change in Figma."],
        ["2026-12-14", "Code", "The select matches Figma: helper, error and disabled states, a menu that opens and closes, Clear all inside the menu, round marks and green tags."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and Arabic next to each group."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* ---------- Tabs ---------- */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createTabs || !window.createButtonGroup) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    count: "3",
    fit: "fill",
    counter: "off",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";
  if (state.platform === "web") state.fit = "hug";

  /* The label of each view and what waits in it. Two tabs are the Inbox of the app and the approvals of the web; three and four are one card.
     The counter of the card is on Limits, where one limit is almost used. */
  const screens = {
    en: {
      inbox: { title: "Inbox", tabs: [["Tasks", 3], ["Updates", 1]] },
      approvals: { title: "Approvals", tabs: [["Pending", 6], ["History", 0]] },
      card: { title: "Purchase card", tabs: [["Overview", 0], ["Limits", 1], ["Settings", 0], ["Activity", 0]] },
    },
    ar: {
      inbox: { title: "الوارد", tabs: [["المهام", 3], ["التحديثات", 1]] },
      approvals: { title: "الموافقات", tabs: [["المعلّقة", 6], ["السابقة", 0]] },
      card: { title: "بطاقة المشتريات", tabs: [["نظرة عامة", 0], ["الحدود", 1], ["الإعدادات", 0], ["النشاط", 0]] },
    },
  };

  function view(lang = state.lang) {
    const count = Number(state.count);
    const { title, tabs } = screens[lang][count > 2 ? "card" : state.platform === "web" ? "approvals" : "inbox"];
    return { title, tabs: tabs.slice(0, count).map(([label, waiting]) => [label, state.counter === "on" ? waiting : 0]) };
  }

  /* The open view stays open while the options change. */
  let open = 0;
  state.tabs = (panels) => {
    const { title, tabs } = view();
    if (open >= tabs.length) open = 0;
    return window.createTabs({ label: title, fit: state.fit, options: tabs.map(([label, count], index) => ({ label, value: index, count, panel: panels[index] })), value: open, onChange: (value) => { open = value; } });
  };

  function snippets() {
    const { title, tabs } = view("en");
    const list = tabs.map(([label, count]) => `    { label: "${label}"${count ? `, count: ${count}` : ""} },`);
    const rows = (named) => tabs.map(([label, count]) => `  HalaTab("${label}"${count ? `, count${named} ${count}` : ""})`).join("\n");
    const web = ["const tabs = createTabs({", `  label: "${title}",`, `  fit: "${state.fit}",`, "  options: [", ...list, "  ],", "  onChange: (value) => show(value),", "});"].join("\n");
    const ios = `HalaTabs(selection: $tab, fit: .${state.fit}) {\n${rows(":")}\n}`;
    const android = `HalaTabs(selected = tab, onSelect = { tab = it }, fit = HalaTabFit.${state.fit === "fill" ? "Fill" : "Hug"}) {\n${rows(" =")}\n}`;
    return { web, ios, android };
  }

  const codeNotes = {
    web: "Real API from components/tabs/tabs.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  const rules = [
    ["Use tabs for 2–4 views of the same object, switched in place.", "Use tabs as steps in a flow or as filters. Use a stepper or chips."],
    ["Keep labels short (one or two words) and in sentence case.", "Mix icon-only and text tabs, or let labels wrap to two lines."],
    ["Show a counter only when something needs attention.", "Put counters on every tab, or show 0."],
  ];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "tabs",
    title: "Tabs",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4257-30602`,
    source: `${REPO}/components/tabs`,
    fill(panes, api) {
      lightReset();

      function prop(label, options, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: "choice",
          size: "sm",
          label,
          options: options.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }

      function props() {
        api.props.replaceChildren(
          prop("Count", [["2", "2"], ["3", "3"], ["4", "4"]], "count"),
          prop("Fit", [["hug", "Hug"], ["fill", "Fill"]], "fit"),
          prop("Show counter", [["on", "On"], ["off", "Off"]], "counter"),
        );
      }

      const draw = atWork("tabs", state, api, () => codeTab.refresh());

      const when = section("When to use");
      when.append(rowList([
        ["Tabs", "Two to four views of the same thing, switched without leaving the page."],
        ["Hug", "Web page headers and drawers."],
        ["Fill", "Mobile, under the top bar. The tabs split the width equally."],
        ["Counter", "Only when something needs attention."],
        ["Where it goes", "Web: under the page title. Mobile: under the top bar. With more than four tabs, use a menu on web and let the row scroll on mobile."],
        ["Anatomy", "A row on one quiet line. Each tab has a label, a counter if it needs one, and a line under the open tab."],
        ["Use something else", "Steps in a flow are a stepper. Filters are chips."],
      ]));
      const dodont = section("Do and don't", "Habits that keep tabs predictable.");
      dodont.id = "tabs-rules";
      const cardTabs = (counts) => window.createTabs({ label: "Purchase card", options: ["Overview", "Limits", "Settings"].map((label, index) => ({ label, count: counts[index] })), value: "Overview" });
      const drawn = rules[2];
      dodont.append(doDont([drawn[0], cardTabs([0, 1, 0])], ["Put counters on every tab. Then none of them stands out.", cardTabs([12, 1, 8])]));
      const list = el("div", "tbs-dd");
      rules.filter((rule) => rule !== drawn).forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "tbs-dd-item");
          const mark = el("span", "tbs-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          list.append(item);
        });
      });
      dodont.append(list);
      panes.overview.append(when, dodont);

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      mapping.append(table(
        ["Figma component", "Figma property", "Values", "Default", "Web (createTabs)", "iOS", "Android"],
        [
          ["Tabs", "Count", "2, 3, 4", "2", code("options"), code("one HalaTab per view"), code("one HalaTab per view")],
          ["Tabs", "Fit", "Hug, Fill", "Hug", code("fit: hug | fill"), code("fit:"), code("fit =")],
          ["Tabs, Tab item", "Direction", "LTR, RTL", "LTR", code("dir on the page"), code("layoutDirection"), code("LayoutDirection")],
          ["Tab item", "Label", "Text", "Tasks", code("label"), code("first value"), code("first value")],
          ["Tab item", "Label (Arabic)", "Text", "المهام", code("label when lang is ar"), code("localized string"), code("stringResource")],
          ["Tab item", "Show counter", "On, Off", "Off", code("count (hidden at 0)"), code("count:"), code("count =")],
          ["Tab item", "State", "Default, Hover, Active, Pressed, Focus, Disabled", "Default", code("value, disabled"), code("selection:, .disabled()"), code("selected =, enabled =")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      const ok = { text: "✓", className: "studio-ok" };
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Tab item", "min height 44, padding top 12, sides 4, gap 10 to the line", code("--target-web, --pad-tab-top, --pad-tab-x, --gap-tab-underline"), ok],
          ["Label", "Label/Small; Active and Pressed Label/Small Strong", code("--type-body-small-size, --font-weight-medium, --font-weight-semibold"), ok],
          ["Label colour", "text/tertiary; Hover text/secondary; Active, Pressed and Focus text/primary; Disabled text/disabled", code("--text-tertiary, --text-secondary, --text-primary, --text-disabled"), ok],
          ["Line", "2, text/primary; Pressed border/strong", code("--size-tab-underline, --text-primary, --border-strong"), ok],
          ["Counter", "20 high pill, gap 6, background/sunken, Label/XSmall in text/secondary; 40% when Disabled", code("--size-tab-counter, --gap-tab-counter, --background-sunken, --text-secondary"), ok],
          ["Focus", "2 ring, radius/8, text/primary", code("--stroke-focus, --radius-8, --text-primary"), ok],
          ["Row", "Hug gap 18, Fill gap 0, 1 line border/quiet", code("--gap-tabs, --stroke-default, --border-quiet"), ok],
        ]
      ));
      panes.specs.append(specs);

      const platforms = section("Platforms", "What each platform announces and how it behaves.");
      platforms.append(table(
        ["Platform", "Fit and target", "Screen reader", "Behaviour"],
        [
          ["Web", "Hug, 44 px min height", "role tablist, tab and tabpanel, aria-selected", "Hover in secondary. Arrow keys move and switch, Home and End jump. 2 px focus ring."],
          ["iOS", "Fill, 44 pt min height", "VoiceOver reads “Tasks, 3, tab, 1 of 2” with the selected trait", "Pressed shows the grey underline. More than 4 tabs scroll the row."],
          ["Android", "Fill, 48 dp min height", "contentDescription “Tasks, 3 new”, Role.Tab with selected state", "Pressed shows the grey underline instead of a ripple. More than 4 tabs scroll the row."],
        ]
      ));
      const oneTab = (label, tabState) => window.createTabs({ label: "Inbox", options: [{ label, count: 3 }], state: tabState });
      const inboxTabs = (lang) => window.createTabs({ label: screens[lang].inbox.title, options: screens[lang].inbox.tabs.map(([label, count]) => ({ label, count })) });
      const small = () => window.createTabs({ label: "Inbox", options: ["Tasks"] });
      const read = inboxTabs("en");
      const [firstTab] = read.querySelectorAll('[role="tab"]');
      const ax = access("What tabs must do for everyone.", [
        ["Touch target", "A tab is a word on a line, but the whole height is the button. The dashed box is the area a finger can hit.",
          [[target(small(), "ios"), "iOS", "44 pt high"], [target(small(), "android"), "Android", "48 dp high"]]],
        ["Focus (web)", "Tab stops once, on the open tab. Arrow keys move between tabs and switch the view, Home and End jump to the first and the last, and Tab moves on into the content.",
          [[oneTab("Tasks", "focus"), "Focus ring", "2 px, keyboard only"]]],
        ["Screen readers", "The row is a tab list with a name. Each tab says its label, its number and if it is open, and the content below takes its name from the tab.",
          [[read, "First tab", `role="${firstTab.getAttribute("role")}", aria-selected="${firstTab.getAttribute("aria-selected")}"`]]],
        ["Selected", "The line and the weight change, so colour is never the only signal.",
          [[oneTab("Tasks", "active"), "Open", "Heavier, with a line"], [oneTab("Tasks", "default"), "Not open", "No line"]]],
        ["Disabled", "Label and counter fade together. A disabled tab can't be pressed, and the arrow keys skip it.",
          [[window.createTabs({ label: "Purchase card", options: ["Overview", { label: "Limits", count: 2, disabled: true }, "Settings"] }), "Limits is disabled", "Skipped by the arrow keys"]]],
        ["Arabic and RTL", "The first tab is the rightmost, the counter follows the label in reading order, and the arrow keys follow the reading direction.",
          [[inboxTabs("en"), "English", "First tab on the left"], [arabic(inboxTabs("ar")), "العربية", "First tab on the right"]], { stack: true }],
        ["Contrast", "Measured from the tokens. Words need 4.5 : 1, the line and the focus ring need 3 : 1.",
          ["light", "dark"].flatMap((theme) => {
            const name = theme === "dark" ? "Dark" : "Light";
            return [
              contrast({ text: "--text-primary", fill: "--background-primary", theme, label: `Open, ${name}`, sample: "Tasks" }),
              contrast({ text: "--text-tertiary", fill: "--background-primary", theme, label: `Not open, ${name}`, sample: "Updates" }),
              contrast({ text: "--text-secondary", fill: "--background-sunken", theme, label: `Counter, ${name}`, sample: "3" }),
              contrast({ text: "--text-primary", fill: "--background-primary", theme, need: 3, label: `Line and ring, ${name}`, sample: el("span", "tbs-ax-line") }),
            ];
          }),
          { wide: true, columns: 4 }],
      ]);
      panes.accessibility.append(ax, platforms);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Docs", "Accessibility is shown on real tabs, one picture per rule. The page also shows every count in Hug and Fill, says what each state means, and gives the defaults and the iOS and Android names."],
        ["2026-12-24", "Code", "The counter of a disabled tab fades with its label, and a pressed tab gets the heavier label, as in Figma."],
        ["2026-12-24", "Docs", "The dots before a card number stay on the left of the number in Arabic."],
        ["2026-12-14", "Code", "Square underline and a primary label on focus, as in Figma."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and Arabic next to each group."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        if (platform !== state.platform) {
          state.fit = platform === "web" ? "hug" : "fill";
          state.platform = platform;
          props();
        }
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* ---------- Badges ---------- */
(function () {
  const { build, atWork, el, amount, codeBlock, table, section, access, target, arabic, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createBadge || !window.createButtonGroup) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    status: "settled",
    style: "subtle",
    size: "md",
    icon: "on",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";


  /* Status, English, Arabic. */
  const statuses = [
    ["settled", "Settled", "مُسدَّد"],
    ["pending", "Pending", "معلّق"],
    ["processing", "Processing", "قيد المعالجة"],
    ["scheduled", "Scheduled", "مجدول"],
    ["declined", "Declined", "مرفوض"],
    ["refunded", "Refunded", "مُسترد"],
    ["frozen", "Frozen", "مُجمّد"],
    ["draft", "Draft", "مسودة"],
    ["expired", "Expired", "منتهي"],
    ["active", "Active", "نشط"],
    ["cancelled", "Cancelled", "ملغى"],
  ];

  const current = (lang) => statuses.find((item) => item[0] === state.status)[lang === "ar" ? 2 : 1];

  /* In Arabic the word for a card is feminine, so its badge is too. */
  const ofCard = { active: "نشطة", frozen: "مجمّدة", expired: "منتهية" };

  function badge() {
    const variant = state.style;
    return window.createBadge({
      tone: state.status,
      variant,
      size: state.size,
      icon: variant !== "dot" && state.icon === "on",
      label: (state.lang === "ar" && ofCard[state.status]) || current(state.lang),
    });
  }

  /* The screen takes the badge as it is made here. */
  Object.defineProperty(state, "badge", { get: badge });

  function snippets() {
    const label = current("en");
    const icon = state.style !== "dot" && state.icon === "on";
    const size = { lg: "large", md: "medium", sm: "small" }[state.size];
    const web = ["const badge = createBadge({", `  tone: "${state.status}",`, `  variant: "${state.style}",`, `  size: "${state.size}",`, `  icon: ${icon},`, `  label: "${label}",`, "});"].join("\n");
    const ios = `HalaStatusBadge("${label}",\n  status: .${state.status},\n  style: .${state.style},\n  size: .${size},\n  showsIcon: ${icon}\n)`;
    const Name = (text) => text.charAt(0).toUpperCase() + text.slice(1);
    const android = `HalaStatusBadge(\n  label = "${label}",\n  status = HalaBadgeStatus.${Name(state.status)},\n  style = HalaBadgeStyle.${Name(state.style)},\n  size = HalaBadgeSize.${Name(size)},\n  showIcon = ${icon},\n)`;
    return { web, ios, android };
  }

  const codeNotes = {
    web: "Real API from components/badges/badges.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  const rules = [
    ["One colour per status everywhere: Settled is always green, Pending always amber.", "Make badges clickable. If it does something, it’s a chip or button."],
    ["Pair colour with an icon or dot so the status reads without colour.", "Put more than two badges next to one title."],
    ["Keep labels to one or two words. Put details in a tooltip or the detail screen.", "Show counts over 99. Write 99+ instead."],
    ["Use red counters only for items that need action; use a dot for new.", "Use a red counter just to say something is new."],
  ];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "badges",
    title: "Badges",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4120-1094`,
    source: `${REPO}/components/badges`,
    fill(panes, api) {
      lightReset();

      function prop(label, options, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: "choice",
          size: "sm",
          label,
          options: options.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }

      function props() {
        api.props.replaceChildren(
          prop("Status", statuses.map((item) => [item[0], item[1]]), "status"),
          prop("Style", [["subtle", "Subtle"], ["outline", "Outline"], ["solid", "Solid"], ["dot", "Dot"]], "style"),
          prop("Size", [["lg", "L"], ["md", "M"], ["sm", "S"]], "size"),
          prop("Show icon", [["on", "On"], ["off", "Off"]], "icon"),
        );
      }

      const draw = atWork("badges", state, api, () => codeTab.refresh());

      const when = section("When to use");
      when.append(rowList([
        ["Status badge", "One fixed colour per status. Subtle by default, Outline on tinted surfaces, Solid once per view, Dot in tables."],
        ["Counter", "Red only when action is needed. Dot means new, without a number. Ring on icons and avatars."],
        ["Feature label", "NEW, BETA or PRO. One per item."],
        ["Label badge", "Plan, card and status hints. Never use these colours to mean settled or declined."],
        ["Trend", "A change against the previous period."],
        ["Verification badge", "Next to the name, never alone."],
        ["Frosted badge", "On card art and hero gradients."],
        ["Tag", "Removable filters and labels. Add Clear all when there are two or more."],
        ["Where it goes", "Web: Dot badges in tables, counters in the sidebar, trends on dashboard figures. Mobile: Large on detail screens, Small under the amount in list rows, counters on the tab bar."],
        ["Anatomy", "Container (pill), one icon or dot, and a label of one or two words. A counter holds only a number. A tag adds a remove button."],
        ["Use something else", "A label you press is a Chip or a Button. A message that explains a problem is an Alert. An icon in a soft shape is an Icon tile."],
      ]));
      const dodont = section("Do and don't", "Four habits that keep badges readable and honest.");
      dodont.id = "badges-rules";
      const status = (tone, label, extra) => window.createBadge({ tone, icon: true, label, ...extra });
      const together = (...nodes) => {
        const wrap = el("div", "studio-ax-pair");
        wrap.append(...nodes);
        return wrap;
      };
      dodont.append(doDont(
        [rules[1][0], together(status("settled", "Settled"), status("pending", "Pending"), status("declined", "Declined"))],
        [rules[1][1], together(el("strong", "", "Travel card"), status("active", "Active"), status("scheduled", "Scheduled"), status("frozen", "Frozen"), status("expired", "Expired"))],
      ));
      const list = el("div", "bd-dd");
      rules.filter((rule) => rule !== rules[1]).forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "bd-dd-item");
          const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          list.append(item);
        });
      });
      dodont.append(list);
      panes.overview.append(when, dodont);

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      mapping.append(table(
        ["Figma component", "Figma property", "Values", "Default", "Web (createBadge)", "iOS", "Android"],
        [
          ["Status badge", "Label", "Text", "Settled", code("label"), code("first value"), code("label =")],
          ["Status badge", "Status", statuses.map((item) => item[1]).join(", "), "Settled", code("tone"), code("status:"), code("status =")],
          ["Status badge", "Style", "Subtle, Outline, Solid, Dot", "Subtle", code("variant"), code("style:"), code("style =")],
          ["Status badge", "Size", "L, M, S", "L (code: M)", code("size: lg | md | sm"), code("size:"), code("size =")],
          ["Status badge", "Show icon", "On, Off", "On (code: off)", code("icon"), code("showsIcon:"), code("showIcon =")],
          ["Counter", "Count", "Number, over 99 shows 99+", "4", code('variant: "count", value'), code("count:"), code("count =")],
          ["Counter", "Tone", "Count, Warning, Neutral, Inverse, Dot", "Count", code("tone"), code("tone:"), code("tone =")],
          ["Counter", "Size, Ring", "L, M, S; Off, On", "L, Off", code("size, ring"), code("size:, ring:"), code("size =, ring =")],
          ["Presence", "Status", "Online, Offline, Verified", "Online", code('variant: "presence", tone'), code("status:"), code("status =")],
          ["Presence", "Size", "S, M, L", "S", code("size"), code("size:"), code("size =")],
          ["Feature label", "Label", "Text", "NEW", code('variant: "feature", label'), code("first value"), code("label =")],
          ["Feature label", "Tone, Size", "Brand, Info, Ink; L, M, S", "Brand, L", code("tone, size"), code("tone:, size:"), code("tone =, size =")],
          ["Label badge", "Label", "Text", "Recommended", code("label"), code("first value"), code("label =")],
          ["Label badge", "Tone, Size", "Brand, Up, Ink, Gradient, Neutral, Info, Warning, Scheduled; L, M, S", "Brand, L", code("tone, size"), code("tone:, size:"), code("tone =, size =")],
          ["Trend", "Value", "Text", "12.4%", code('variant: "trend", label'), code("first value"), code("value =")],
          ["Trend", "Trend", "Up, Down, Flat", "Up", code("icon (arrow)"), code("trend:"), code("trend =")],
          ["Trend", "Tone", "Positive, Negative, Neutral", "Positive", code("tone: up | down | flat"), code("tone:"), code("tone =")],
          ["Verification badge", "Label", "Text", "Verified", code("label"), code("first value"), code("label =")],
          ["Verification badge", "State", "Verified, Pending, Needed, New", "Verified", code("tone, icon"), code("state:"), code("state =")],
          ["Frosted badge", "Label", "Text", "Active", code('variant: "frosted", label'), code("first value"), code("label =")],
          ["Frosted badge", "Surface", "Dark, Light", "Dark", code('surface: "light"'), code("surface:"), code("surface =")],
          ["Frosted badge", "Show pip", "On, Off", "On (code: off)", code('icon: "dot"'), code("showsPip:"), code("showPip =")],
          ["Tag", "Key, Value", "Text", "Status:, Settled", code('variant: "tag", key, label'), code("key:, value:"), code("key =, value =")],
          ["Tag", "Remove button", "Always shown", "On (code: off)", code("dismissible, onDismiss"), code("onRemove:"), code("onRemove =")],
          ["All with text", "Label (Arabic), Key (Arabic), Value (Arabic)", "Text", "The Arabic pair of the label", code("label, key in Arabic"), code("localized"), code("stringResource")],
          ["All with text", "Direction", "LTR, RTL", "LTR", code("dir and lang on the page"), code("layoutDirection"), code("LayoutDirection")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Status badge L", "28 high, sides 12, icon 14, Label/XSmall", code("--size-badge-lg, --space-12, --size-icon-badge-large, --type-badge-lg-size"), ok],
          ["Status badge M", "24 high, sides 10, icon 13, Label/XSmall", code("--size-badge, --pad-badge-x, --size-icon-badge, --type-caption-size"), ok],
          ["Status badge S", "20 high, sides 8, icon 11, Label/2XSmall", code("--size-badge-sm, --space-8, --size-icon-badge-small, --type-overline-size"), ok],
          ["Icon gap and shape", "gap 6, pill", code("--icon-gap-inline, --radius-pill"), ok],
          ["Outline style", "background/primary with a 1 line in status/*/border", code("--background-primary, --stroke-default, --status-*-border"), ok],
          ["Dot style", "20 high, dot 8 with a 4 tint ring, gap 8, Label/Small", code("--type-body-small-line, --space-8, --space-4, --gap-button-icon, --type-body-small-size"), ok],
          ["Solid fill", "status/*/strong or solid", code("--brand-700, --status-error-strong, --status-info-strong, --status-warning-solid, --status-neutral-solid"), ok],
          ["Counter", "28, 24, 20; sides 4; Label/XSmall; dot 7 in L and 6 in M and S; ring 2, outside", code("--size-badge-lg, --size-badge, --size-badge-sm, --space-4, --size-badge-dot(-large), --stroke-focus"), ok],
          ["Presence", "8, 10, 12; verified 18; ring 2, outside, not on S", code("--space-8, --size-presence, --space-12, --size-check, --stroke-focus"), ok],
          ["Feature label", "radius 8, Overline/Regular", code("--radius-8, --type-overline-size"), ok],
          ["Trend", "24 high, sides 8, gap 2, arrow 12, Number/Medium", code("--size-badge, --space-8, --gap-input-label, --size-icon-trend, --type-number-medium-size"), ok],
          ["Tag", "32 high, start 12, end 4, gap 4, remove 28, icon 16", code("--size-sm, --space-12, --space-4, --space-28, --size-icon-inline"), ok],
          ["Frosted badge", "24 high, sides 8, white 18% and 25% on dark, 60% and 70% on light, pip 6", code("--size-badge, --space-8, --text-on-action, --size-badge-dot"), ok],
        ]
      ));
      panes.specs.append(specs);

      const platforms = section("Platforms", "What each platform announces.");
      platforms.append(table(
        ["Platform", "Text", "Counter"],
        [
          ["Web", "Read as text. A badge has no role and takes no focus.", "Name the count in the control it sits on, for example “Inbox, 4 new”."],
          ["iOS", "VoiceOver reads the status with its row.", "Use an accessibility value such as “4 new”."],
          ["Android", "TalkBack reads the status with its row.", "Use a contentDescription such as “4 new”."],
        ]
      ));
      const badge = (options) => window.createBadge(options);
      const trend = (tone, icon, label) => badge({ variant: "trend", tone, icon, label });
      const tag = (key, label) => badge({ variant: "tag", key, label, dismissible: true });
      const remove = () => tag("Status", "Settled").querySelector(".badge-remove");
      const inbox = window.createAvatar({ initials: "AB", size: "l", badge: 4, label: "Al Baik, 4 new" });
      const cost = el("span", "studio-ax-pair");
      cost.append(amount("1,249.00"), status("settled", "مُسدَّد"));
      const words = [["Settled", "success"], ["Pending", "warning"], ["Declined", "error"], ["Frozen", "info"], ["Scheduled", "scheduled"]];
      const ax = access("What a badge must do for people who cannot rely on colour.", [
        ["Colour", "Every status has an icon or a dot next to its word, so colour is never the only signal.",
          [[status("settled", "Settled"), "Settled", "Check and word"], [status("pending", "Pending"), "Pending", "Clock and word"], [badge({ tone: "declined", variant: "dot", label: "Declined" }), "In a table", "Dot and word"]]],
        ["Screen readers", "A badge is read as plain text and its icon is hidden. A counter is only a number, so name it in the control it sits on.",
          [[status("settled", "Settled"), "Badge", "“Settled”"], [inbox, "Avatar with a counter", `“${inbox.getAttribute("aria-label")}”`]]],
        ["Not clickable", "A badge has no role, takes no focus and does nothing on tap. Use a chip or button for that. The only control is the remove button of a tag, named after its value.",
          [[status("settled", "Settled"), "Badge", "No role, no focus"], [tag("Status", "Settled"), "Remove button", `“${remove().getAttribute("aria-label")}”`]], { stack: true }],
        ["Touch target", "In the app, the remove button of a tag keeps a tap area of 44 pt on iOS and 48 dp on Android, even though it looks smaller.",
          [[target(remove(), "ios"), "iOS", "44 × 44 pt"], [target(remove(), "android"), "Android", "48 × 48 dp"]]],
        ["Trends", "The arrow shows the direction and the colour shows good or bad. The arrow is hidden from screen readers, so say up or down in the words next to it.",
          [[trend("up", "arrow-up-right", "12.4%"), "Sales up", "Green, arrow up"], [trend("down", "arrow-up-right", "5.4%"), "Costs up", "Red, arrow up"]]],
        ["Arabic and RTL", "The icon or dot sits on the right and trend arrows mirror. Amounts keep the Riyal sign on the left.",
          [[arabic(cost), "Status and amount", "Icon on the right"], [arabic(trend("up", "arrow-up-right", "12.4%")), "Trend", "Arrow mirrored"]]],
        ["Contrast", "The words of a status on its tint, measured from the tokens. They need 4.5\u00a0:\u00a01.",
          ["light", "dark"].flatMap((theme) => words.map(([name, tone]) =>
            contrast({ text: `--status-${tone}-text`, fill: `--status-${tone}-tint`, theme, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: name }))),
          { wide: true, columns: 5 }],
      ]);
      panes.accessibility.append(ax, platforms);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "Every badge now sits in its place in a whole screen: a payment, a transfer or a card, on the phone and on the web."],
        ["2026-12-24", "Docs", "In Arabic the badge of a card is feminine, like the word for card: نشطة, مجمّدة, منتهية. A scheduled payment has a date to come."],
        ["2026-12-24", "Docs", "In the Usage table the badge only shows the status. A button under the table changes the samples."],
       ["2026-12-24", "Docs", "Accessibility is shown with real badges. Do and don't has pictures. The property table has the Figma defaults and the iOS and Android names, and Specs shows what matches Figma."],
        ["2026-12-24", "Docs", "Usage shows every counter size, the verified mark, and Arabic for all statuses. Active is نشط and Cancelled is ملغى, the approved words in Figma."],
        ["2026-12-24", "Code", "Badges match Figma to the pixel: only Outline and Tag have an edge, a ring sits outside the counter, the new dot in Large is 7, and the Dot style is 20 high."],
        ["2026-12-24", "Code", "The remove button of a tag has a visible focus ring, and its name is Arabic when the value is Arabic."],
        ["2026-12-23", "Code", "The check mark on a presence badge reads in the dark theme. Same change in Figma."],
        ["2026-12-22", "Code", "The red counter is darker (count, 4.7:1). The frosted badge on a light card keeps its dark words in the dark theme. Same change in Figma."],
        ["2026-12-14", "Code", "Badge colours, type and sizes now follow Figma."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and Arabic next to each group."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        if (platform !== state.platform) {
          state.platform = platform;
          props();
        }
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Avatars */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createAvatar || !window.createList || !window.createButtonGroup) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    type: "initials",
    size: "xl",
    tone: "1",
    badge: "off",
    mark: "online",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  const copy = {
    en: { online: "online", count: "4 new", selected: "selected" },
    ar: { online: "متصل", count: "4 جديدة", selected: "محدد" },
  };

  const badgeValue = () => (state.badge === "off" ? undefined : state.mark === "count" ? 4 : state.mark === "selected" ? "selected" : "online");

  /* who: { name, initials } of the transaction on the screen. */
  state.options = (who) => {
    const t = copy[state.lang];
    const value = badgeValue();
    const note = value === undefined ? "" : `, ${value === 4 ? t.count : value === "selected" ? t.selected : t.online}`;
    return { type: state.type, size: state.size, tone: state.type === "image" ? undefined : Number(state.tone), initials: who.initials, badge: value, label: `${who.name}${note}` };
  };

  function snippets() {
    const initials = state.initials || "AB";
    const tinted = state.type === "initials" || state.type === "icon";
    const value = badgeValue();
    const Name = (text) => text.charAt(0).toUpperCase() + text.slice(1);
    const web = ["const avatar = createAvatar({", `  type: "${state.type}",`,
      state.type === "initials" ? `  initials: "${initials}",` : null,
      `  size: "${state.size}",`,
      tinted ? `  tone: ${state.tone},` : null,
      value !== undefined ? `  badge: ${typeof value === "number" ? value : `"${value}"`},` : null,
      "});"].filter(Boolean).join("\n");
    const iosArgs = [state.type === "initials" ? `"${initials}"` : null, `type: .${state.type}`, `size: .${state.size}`, tinted ? `tone: ${state.tone}` : null, value !== undefined ? `badge: ${typeof value === "number" ? `.count(${value})` : `.${value}`}` : null].filter(Boolean);
    const ios = `HalaAvatar(${iosArgs.join(", ")})`;
    const androidArgs = [state.type === "initials" ? `initials = "${initials}"` : null, `type = HalaAvatarType.${Name(state.type)}`, `size = HalaAvatarSize.${state.size.toUpperCase()}`, tinted ? `tone = ${state.tone}` : null, value !== undefined ? `badge = ${typeof value === "number" ? `HalaAvatarBadge.Count(${value})` : `HalaAvatarBadge.${Name(value)}`}` : null].filter(Boolean);
    const android = `HalaAvatar(\n  ${androidArgs.join(",\n  ")},\n)`;
    return { web, ios, android };
  }

  const codeNotes = {
    web: "Real API from components/lists/lists.js. The recipient strip is createRecipientStrip from components/money/money-entry.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  const rules = [
    ["Keep one avatar tint per person or company across every screen.", "Use avatar tints to signal status. That is the job of a status badge."],
    ["Use initials from the name the user sees: two letters in Latin, one in Arabic.", "Mix photos and initials in the same list without a reason."],
    ["Give the recipient strip a 44/48 tap area and one selected item.", "Select several recipients in the strip; use a list with checkboxes instead."],
  ];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "avatars",
    title: "Avatars",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4245-27443`,
    source: `${REPO}/components/lists`,
    fill(panes, api) {
      lightReset();

      function prop(label, items, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: "choice",
          size: "sm",
          label,
          options: items.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; if (key === "type" || key === "badge") props(); draw(true); },
        }));
        return row;
      }

      function props() {
        const tinted = state.type === "initials" || state.type === "icon";
        const rows = [
          prop("Type", [["initials", "Initials"], ["icon", "Icon"], ["image", "Image"], ["logo", "Logo"]], "type"),
          prop("Size", [["xs", "XS"], ["s", "S"], ["m", "M"], ["l", "L"], ["xl", "XL"]], "size"),
        ];
        if (tinted) rows.push(prop("Tone", [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"]], "tone"));
        rows.push(prop("Show badge", [["on", "On"], ["off", "Off"]], "badge"));
        if (state.badge === "on") rows.push(prop("Badge", [["online", "Presence"], ["count", "Counter"], ["selected", "Selected"]], "mark"));
        api.props.replaceChildren(...rows);
      }

      const draw = atWork("avatars", state, api, () => codeTab.refresh());

      const when = section("When to use");
      when.append(rowList([
        ["Avatar", "A person, company or merchant needs a face in a row, picker or header."],
        ["Where it goes", "Web: table rows, account menu, approver lists. Mobile: list rows, recipient strip, receipt header."],
        ["Size", "Pick it from the row height: S in rows, M by default, L in pickers."],
        ["Tint", "Initials use one tint per person, kept stable."],
        ["Badge", "Turn on Show badge for presence or selected."],
        ["Recipient item", "Someone picks who to pay from saved beneficiaries. Most recent first, New at the start, one selected at a time, names on one line. On web, full pickers use a Menu option with an avatar."],
        ["Anatomy", "Avatar: a round face with initials, an icon, a photo or a logo, and one optional badge at the bottom right. Recipient item: a ring, the avatar, and the name on one line."],
        ["Use something else", "An action, a card or a place is an Icon tile. A status is a Badge. Several recipients at once are a list with Checkboxes."],
      ]));
      const dodont = section("Do and don't", "Habits that keep avatars and the recipient strip clear.");
      dodont.id = "avatars-rules";
      const people = (items) => panel(window.createList({ items: items.map(([title, subtitle, avatar]) => window.createListItem({ title, subtitle, leadingNode: window.createAvatar(avatar), trailing: "none" })) }));
      dodont.append(doDont(
        [rules[1][0], people([["Jarir Bookstore", "Today, 11:08", { initials: "JB", tone: 2 }], ["Nour Trading", "Today, 09:30", { initials: "NT", tone: 3 }]])],
        [rules[1][1], people([["Jarir Bookstore", "Today, 11:08", { type: "image" }], ["Nour Trading", "Today, 09:30", { initials: "NT", tone: 3 }]])],
      ));
      const list = el("div", "bd-dd");
      rules.filter((rule) => rule !== rules[1]).forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "bd-dd-item");
          const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          list.append(item);
        });
      });
      dodont.append(list);
      panes.overview.append(when, dodont);

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      codeSection.append(codeTab);
      /* Code in a table cell. A long list wraps between its parts, never inside a name. */
      const code = (text) => {
        const cell = el("span");
        text.split(", ").forEach((part, index, parts) => cell.append(el("code", "", index < parts.length - 1 ? `${part},` : part), " "));
        return cell;
      };
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      mapping.append(table(
        ["Figma component", "Figma property", "Values", "Default", "Web (createAvatar)", "iOS", "Android"],
        [
          ["Avatar", "Type", "Initials, Icon, Image, Logo", "Initials", code("type: initials | icon | image | logo"), code("type:"), code("type =")],
          ["Avatar", "Initials", "Text", "AS", code("initials"), code("first value"), code("initials =")],
          ["Avatar", "Icon", "Any library icon", "User", "Always the person icon", code("type: .icon"), code("HalaAvatarType.Icon")],
          ["Avatar", "Size", "XS, S, M, L, XL", "XS", code("size: xs | s | m | l | xl"), code("size:"), code("size =")],
          ["Avatar", "Tone", "1, 2, 3, 4, 5, None", "1", code("tone, None is set by type logo"), code("tone:"), code("tone =")],
          ["Avatar", "Show badge, Badge", "On / Off; Presence, Counter, Selected", "Off, Presence", code("badge: online | offline | number | selected"), code("badge:"), code("badge =")],
          ["Recipient item", "Name", "Text", "Almarai", code("name, initials"), code("name:"), code("name =")],
          ["Recipient item", "Name (Arabic)", "Text", "المراعي", code("nameAr, initialsAr"), code("localized string"), code("stringResource")],
          ["Recipient item", "Kind", "Contact, New", "Contact", code("kind: contact | new"), code("kind:"), code("kind =")],
          ["Recipient item", "State", "Default, Hover, Pressed, Selected, Focus, Disabled", "Default", "selected on the strip, the rest come from the browser", code("isSelected:, .disabled()"), code("selected =, enabled =")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Avatar XS", "24, Label/2XSmall 11, icon 12", code("--size-avatar-xs, --type-overline-size, --size-icon-trend"), ok],
          ["Avatar S", "32, Label/XSmall 13, icon 16", code("--size-avatar-s, --type-caption-size, --size-icon-inline"), ok],
          ["Avatar M", "38, Label/Small 14, icon 18", code("--size-avatar-m, --type-body-small-size, --size-icon-small"), ok],
          ["Avatar L", "56, Title/Small 18, icon 24", code("--size-avatar-l, --type-title-small-size, --space-24"), ok],
          ["Avatar XL", "64, Title/Medium 20, icon 28", code("--size-avatar-xl, --type-title-medium-size, --size-icon-feature"), ok],
          ["Tints", "avatar/tint and avatar/text 1 to 5", code("--avatar-tint-1 to 5, --avatar-text-1 to 5"), ok],
          ["Logo", "background/primary, border/default 1, icon text/secondary", code("--background-primary, --border-default, --text-secondary"), ok],
          ["Presence badge", "Dot 8 on the edge of the face, bottom right", code('badge: "online"'), ok],
          ["Selected badge", "18 with a ring of 2 around it, text/selected, check 12", code("--size-check, --text-selected, --stroke-focus"), ok],
          ["Counter badge", "20 with a ring of 2 around it", "16 with a ring of 2 around it", ""],
          ["Recipient item", "76 wide, ring 64, avatar 56, gap 6, name Label/XSmall 13", code("--width-recipient, --size-recipient-ring, --size-recipient, --icon-gap-inline"), ok],
          ["Recipient states", "Hover and Pressed fill the ring. Selected: ring 2 in text/selected. Focus: ring 2 in text/primary", code("--background-hover, --background-pressed, --text-selected, --text-primary"), ok],
          ["New", "Dashed border/strong 1.5, plus 22", code("--border-width-step, --border-strong, --size-icon-nav"), ok],
          ["Disabled", "Avatar at opacity/45, name text/disabled", code("--opacity-45, --text-disabled"), ok],
        ]
      ));
      panes.specs.append(specs);

      const platforms = section("Platforms", "Touch area and what each platform announces.");
      platforms.append(table(
        ["Platform", "Avatar", "Recipient item"],
        [
          ["Web", "Decorative next to the name. Give a label when it stands alone.", "Radio group; arrow keys move the selection."],
          ["iOS", "Hidden from VoiceOver when the row already says the name.", "44 touch area or more."],
          ["Android", "No contentDescription when the row already says the name.", "48 touch area or more."],
        ]
      ));
      const face = (options) => window.createAvatar({ size: "l", ...options });
      const said = (node) => `“${node.getAttribute("aria-label")}”`;
      const strip = (lang) => window.createRecipientStrip({
        lang,
        selected: "Nour",
        recipients: [
          { name: "Nour", nameAr: "نور", initials: "NT", initialsAr: "ن", tone: 3, account: "SA03 8000 •••• 6080", accountAr: "الراجحي · SA03 8000 •••• 6080" },
          { name: "Jarir", nameAr: "جرير", initials: "JB", initialsAr: "ج", tone: 2, account: "SA15 1000 •••• 2041", accountAr: "الأهلي · SA15 1000 •••• 2041" },
        ],
      });
      const recipient = (state) => window.createRecipientItem({ name: "Almarai", initials: "AS", tone: 1, state });
      const pair = (...nodes) => {
        const box = el("div", "studio-ax-pair");
        box.append(...nodes);
        return box;
      };
      const alone = face({ initials: "AB", label: "Al Baik" });
      const badges = [["online", "Al Baik, online"], [4, "Al Baik, 4 new"], ["selected", "Al Baik, selected"]].map(([badge, label]) => face({ initials: "AB", badge, label }));
      const read = strip("en");
      const ax = access("What avatars must do for everyone.", [
        ["Name", "An avatar never replaces the name. Keep the name next to it, and give the avatar a label when it stands alone.",
          [[people([["Al Baik", "Today, 12:41", { initials: "AB", tone: 1 }]]), "Next to a name", "Hidden, the row says it"], [alone, "Alone", `role="${alone.getAttribute("role")}", ${said(alone)}`]], { stack: true }],
        ["Badge", "Say what the badge means in the label, for example “online” or “4 new”.",
          badges.map((node, index) => [node, ["Presence", "Counter", "Selected"][index], said(node)])],
        ["Colour", "Tints are decoration and never mean a status. The status has its own badge, with an icon and a word.",
          [[pair(...[1, 2, 3, 4, 5].map((tone) => window.createAvatar({ initials: "AS", tone }))), "Tints", "Decoration only"],
            [pair(window.createAvatar({ initials: "JB", tone: 2 }), window.createBadge({ label: "Pending", tone: "pending", size: "sm", icon: true })), "Status", "A badge says it"]]],
        ["Touch target", "The whole recipient item is the button, so it is larger than 44 pt on iOS and 48 dp on Android. An avatar in a row is not pressed on its own: the whole row is.",
          [[recipient(), "Recipient item", "76 × 90"]]],
        ["Focus and keyboard (web)", "Tab reaches New, then the selected person. The arrow keys move the selection. In Arabic the left and right arrows swap.",
          [[recipient("focus"), "Focus ring", "2 px, always visible"], [recipient("selected"), "Selected", "The arrows move it"]]],
        ["Screen readers", `The strip is one group of choices with one picked. New is a button of its own, read as “${read.querySelector(".me-recipient").getAttribute("aria-label")}”. When the choice changes, the IBAN below is read out.`,
          [[panel(read), `Group “${read.querySelector(".me-strip-label").textContent}”`, `role="${read.querySelector("[role]").getAttribute("role")}"`]], { stack: true }],
        ["States", "Selected has a ring and a check, so it does not rely on colour alone. Disabled fades the face and the name.",
          [["", "Default", "No ring"], ["selected", "Selected", "Ring and check"], ["disabled", "Disabled", "Faded"]].map(([state, label, value]) => [recipient(state), label, value])],
        ["Arabic and RTL", "Rows and strips mirror and New comes first from the right. The badge stays bottom right, and the initials are one Arabic letter.",
          [[arabic(panel(strip("ar"))), "العربية", "New first, badge bottom right"]], { stack: true }],
        ["Contrast", "The initials on each tint, measured from the tokens. They need 4.5 : 1.",
          ["light", "dark"].flatMap((theme) => [1, 2, 3, 4, 5].map((tone) =>
            contrast({ text: `--avatar-text-${tone}`, fill: `--avatar-tint-${tone}`, theme, label: `Tint ${tone}, ${theme === "dark" ? "Dark" : "Light"}`, sample: "AS" }))),
          { wide: true, columns: 5 }],
      ]);
      panes.accessibility.append(ax, platforms);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The avatar now sits in its place in a whole screen: one transaction, on the phone and on the web."],
        ["2026-12-24", "Docs", "A logo always shows a company, and the code has the letters that the picture shows."],
        ["2026-12-24", "Code", "In Arabic the status dot in the sidebar stays bottom right, like every other badge."],
        ["2026-12-24", "Code", "A company has the same tint on every screen. Without a tone, the tint comes from the name."],
       ["2026-12-24", "Docs", "The accessibility rules are cards with real avatars, there is one drawn Do and Don't, and the code table shows defaults and the names for iOS and Android. Usage adds the Image sizes, more Arabic rows and what each state means."],
        ["2026-12-24", "Code", "The selected check is 18 with its white ring outside it, and the logo icon uses text/secondary, like Figma."],
        ["2026-12-24", "Code", "A disabled recipient can no longer be pressed or reached with Tab."],
        ["2026-12-23", "Code", "The status dot of size S sits 24 from the start and the top, like Figma. Recipients in Arabic show one letter."],
        ["2026-12-23", "Code", "The status dot sits on the edge of the picture in M, L and XL. Same change in Figma."],
        ["2026-12-14", "Code", "Avatar types, sizes, badges and Recipient item states now follow Figma."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and Arabic next to each group."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        if (platform !== state.platform) {
          state.platform = platform;
          props();
        }
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Icon tiles */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createIconTile || !window.createList || !window.createAmount || !window.createButtonGroup) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    size: "default",
    tone: "brand",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  function snippets() {
    const Name = (text) => text.charAt(0).toUpperCase() + text.slice(1);
    const tone = state.tone;
    const web = ["const tile = createIconTile({", `  icon: "cards",`, `  size: "${state.size}",`, tone === "neutral" ? null : `  tone: "${tone}",`, "});"].filter(Boolean).join("\n");
    const ios = `HalaIconTile(.cards, size: .${state.size}, tone: .${tone === "grey" ? "onGrey" : tone})`;
    const android = `HalaIconTile(\n  icon = R.drawable.cards,\n  size = HalaIconTileSize.${Name(state.size)},\n  tone = HalaIconTileTone.${tone === "grey" ? "OnGrey" : Name(tone)},\n)`;
    return { web, ios, android };
  }

  const codeNotes = {
    web: "Real API from components/lists/lists.js. No tone means Neutral. Shortcuts use createNavTile from components/selection/selection.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  const rules = [
    ["Use a tone only when the icon means a status (Info, Warning, Error).", "Colour tiles by category to make a list look lively."],
    ["One icon per tile, centred, at the matching icon size.", "Put text, numbers or two icons inside a tile."],
    ["Use Neutral or Brand for plain rows and shortcuts.", "Use Error tiles for anything that is not a problem."],
  ];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "icon-tiles",
    title: "Icon tiles",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4245-28186`,
    source: `${REPO}/components/lists`,
    fill(panes, api) {
      lightReset();

      function prop(label, items, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: "choice",
          size: "sm",
          label,
          options: items.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }

      function props() {
        api.props.replaceChildren(
          prop("Size", [["inline", "Inline"], ["default", "Default"], ["nav", "Nav"], ["feature", "Feature"]], "size"),
          prop("Tone", [["brand", "Brand"], ["info", "Info"], ["warning", "Warning"], ["error", "Error"], ["neutral", "Neutral"], ["grey", "On grey"]], "tone"),
        );
      }

      const draw = atWork("icon-tiles", state, api, () => codeTab.refresh());

      const tile = (icon, tone, size = "nav") => window.createIconTile({ icon, tone, size });
      const when = section("When to use");
      when.append(rowList([
        ["Icon tile", "An icon needs a soft shape to sit in: list rows, shortcuts, notifications, empty states."],
        ["Where it goes", "Web: dashboard shortcuts, table rows, empty states. Mobile: transaction rows, task cards, quick actions."],
        ["Size", "Inline in dense rows, Default in lists, Nav for shortcuts, Feature in empty states."],
        ["Tone", "Only when the icon means a status. Otherwise Neutral or Brand."],
        ["Anatomy", "Container (rounded square) and one icon in the middle. No text."],
        ["Use something else", "A person or a company is an Avatar. A tile you can press is an Icon button. A short status word is a Badge."],
      ]));
      const dodont = section("Do and don't", "Habits that keep icon tiles meaningful.");
      dodont.id = "icon-tiles-rules";
      const wrongTile = tile("cards", "brand", "feature");
      wrongTile.replaceChildren("12");
      dodont.append(doDont([rules[1][0], tile("cards", "brand", "feature")], [rules[1][1], wrongTile]));
      const ddList = el("div", "bd-dd");
      rules.filter((rule) => rule !== rules[1]).forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "bd-dd-item");
          const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          ddList.append(item);
        });
      });
      dodont.append(ddList);
      panes.overview.append(when, dodont);

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      codeSection.append(codeTab);
      /* Code in a table cell. A long list wraps between its parts, never inside a name. */
      const code = (text) => {
        const cell = el("span");
        text.split(", ").forEach((part, index, parts) => cell.append(el("code", "", index < parts.length - 1 ? `${part},` : part), " "));
        return cell;
      };
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      mapping.append(table(
        ["Figma property", "Values", "Default", "Web (createIconTile)", "iOS", "Android"],
        [
          ["Icon", "Any library icon", "Cards", code("icon"), code("first value"), code("icon =")],
          ["Size", "Inline, Default, Nav, Feature", "Inline", code("size: inline | default | nav | feature"), code("size:"), code("size =")],
          ["Tone", "Brand, Info, Warning, Error, Neutral, On grey", "Brand", code("tone: brand | info | warning | error | grey, none = Neutral"), code("tone:"), code("tone =")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Inline", "28, radius/8, icon 16", code("--size-icon-tile-inline, --radius-8, --size-icon-inline"), ok],
          ["Default", "36, radius/12, icon 20", code("--size-list-tile, --radius-12, --size-icon-default"), ok],
          ["Nav", "40, radius/12, icon 22", code("--size-icon-tile-nav, --radius-12, --size-icon-nav"), ok],
          ["Feature", "56, radius/16, icon 28", code("--size-icon-tile-feature, --radius-16, --size-icon-feature"), ok],
          ["Brand", "Fill status/success/tint, icon text/selected", code("--status-success-tint, --text-selected"), ok],
          ["Info", "Fill status/info/tint, icon status/info/text", code("--status-info-tint, --status-info-text"), ok],
          ["Warning", "Fill status/warning/tint, icon status/warning/text", code("--status-warning-tint, --status-warning-text"), ok],
          ["Error", "Fill status/error/tint, icon status/error/text", code("--status-error-tint, --status-error-text"), ok],
          ["Neutral", "Fill tile/neutral, icon text/secondary", code("--tile-neutral, --text-secondary"), ok],
          ["On grey", "Fill background/primary, icon text/secondary", code("--background-primary, --text-secondary"), ok],
        ]
      ));
      panes.specs.append(specs);

      const row = (title, subtitle) => window.createListItem({ leadingNode: tile("cards", "brand"), title, subtitle, trailing: "none" });
      const states = [["warning", "warning", "Pending"], ["error", "error", "Declined"], ["info", "info", "In review"]];
      const pairs = [["Brand", "--text-selected", "--status-success-tint"], ["Info", "--status-info-text", "--status-info-tint"], ["Warning", "--status-warning-text", "--status-warning-tint"],
        ["Error", "--status-error-text", "--status-error-tint"], ["Neutral", "--text-secondary", "--tile-neutral"]];
      panes.accessibility.append(access("What icon tiles must do for everyone.", [
        ["Decorative", "The tile is hidden from screen readers. The row title says what it is.",
          [[tile("cards", "brand"), "Tile", 'aria-hidden="true"'], [panel(row("Cards", "4 active")), "Screen readers say", "“Cards, 4 active”"]], { stack: true }],
        ["Colour", "A tone never carries the status alone. Keep a label or badge next to it.",
          states.map(([tone, icon, label]) => {
            const pair = el("div", "studio-ax-pair");
            pair.append(tile(icon, tone), window.createBadge({ label, tone, size: "sm" }));
            return [pair, "Tile and badge", label];
          })],
        ["Touch target", "A tile is never pressed on its own. The whole row is the button, so it is at least 44 high.",
          [[panel(window.createListItem({ leadingNode: tile("cards", "brand"), title: "Cards", subtitle: "4 active", onClick() {} })), "The row", "One button, one name"]]],
        ["Arabic and RTL", "Tiles have no direction. In RTL rows they move to the right with the rest of the row.",
          [[panel(row("Cards", "4 active")), "English", "Tile on the left"], [arabic(panel(row("البطاقات", "4 نشطة"))), "العربية", "Tile on the right"]], { stack: true }],
        ["Contrast", "The icon on its tile, measured from the tokens. An icon needs 3 : 1.",
          ["light", "dark"].flatMap((theme) => pairs.map(([name, text, fill]) =>
            contrast({ text, fill, theme, need: 3, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: tile("cards").firstChild }))),
          { wide: true, columns: 5 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "Every size and tone now shows in its place in a whole screen: Inbox, the lists and shortcuts on Home, and an empty state."],
       ["2026-12-24", "Docs", "You can see the accessibility rules as cards and one drawn Do and Don't. The code table shows the default of each property and the names for iOS and Android, and the specs table shows what matches Figma."],
        ["2026-12-14", "Code", "Tile tones and icon sizes now follow Figma, with an On grey tone."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and Arabic next to each group."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        if (platform !== state.platform) {
          state.platform = platform;
          props();
        }
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Dividers */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createDivider || !window.createButtonGroup) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    tone: "subtle",
    weight: "regular",
    labelStyle: "text",
    align: "center",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  /* The words on the screen are in at-work.js. */
  const LABELS = { text: "Earlier", overline: "Yesterday", chip: "12 new", danger: "Unread" };

  function snippets() {
    const Name = (text) => text.charAt(0).toUpperCase() + text.slice(1);
    const danger = state.labelStyle === "danger";
    const web = [
      `createDivider({ tone: "${state.tone}", weight: "${state.weight}" });`,
      "",
      "createDivider({",
      `  tone: "${danger ? "danger" : "default"}",`,
      `  label: "${LABELS[state.labelStyle]}",`,
      danger ? null : `  labelStyle: "${state.labelStyle}",`,
      `  align: "${state.align}",`,
      "});",
    ].filter((line) => line !== null).join("\n");
    const tone = state.tone === "tint" ? "onTint" : state.tone === "inverse" ? "onDark" : state.tone;
    const ios = [`HalaDivider(tone: .${tone}, style: .${state.weight})`, "", `HalaDivider("${LABELS[state.labelStyle]}", style: .${state.labelStyle}, align: .${state.align})`].join("\n");
    const android = [`HalaDivider(tone = HalaDividerTone.${Name(tone)}, style = HalaDividerStyle.${Name(state.weight)})`, "", `HalaLabelledDivider(\n  label = "${LABELS[state.labelStyle]}",\n  style = HalaLabelStyle.${Name(state.labelStyle)},\n  align = HalaDividerAlign.${Name(state.align)},\n)`].join("\n");
    return { web, ios, android };
  }

  const codeNotes = {
    web: "Real API from components/dividers/dividers.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  const rules = [
    ["Try space first, then cards, then a line. Use one method per group.", "Put a line under a card edge or around every card."],
    ["Inset list lines to the text, not the icon. No line after the last row.", "Use thick dividers or dividers in brand green."],
    ["Use a single line on web and a hairline on mobile.", "Separate a heading from its content with a line."],
    ["Label a divider when it marks a change: a date, “or”, unread.", "Stack two lines; a section break replaces the row line."],
  ];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "dividers",
    title: "Dividers and separators",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4161-17`,
    source: `${REPO}/components/dividers`,
    fill(panes, api) {
      lightReset();

      function prop(label, items, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: "choice",
          size: "sm",
          label,
          options: items.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }

      function props() {
        api.props.replaceChildren(
          prop("Tone", [["subtle", "Subtle"], ["default", "Default"], ["strong", "Strong"], ["tint", "On tint"], ["dashed", "Dashed"], ["inverse", "On dark"], ["danger", "Danger"]], "tone"),
          prop("Style", [["regular", "Regular"], ["hairline", "Hairline"]], "weight"),
          prop("Label style", [["text", "Text"], ["overline", "Overline"], ["chip", "Chip"], ["danger", "Danger"]], "labelStyle"),
          prop("Label align", [["center", "Center"], ["start", "Start"]], "align"),
        );
      }

      const draw = atWork("dividers", state, api, () => codeTab.refresh());

      const when = section("When to use");
      when.append(rowList([
        ["Divider", "Rows of one list sit close together on the same card: between list rows, inside cards, before totals. Pick the tone for the surface."],
        ["Divider / Inset", "A list with avatars or icons. The line starts where the text starts, and there is no line after the last row."],
        ["Divider / Vertical", "Short facts or tools on one line: stats rows and toolbar groups."],
        ["Divider / Labelled", "The divider marks a change: “or”, a date, unread. Danger only for “Unread from here”."],
        ["Divider / Dot", "Short facts on one line, such as time, card and terminal."],
        ["Where it goes", "Web: a regular line between list rows, inside cards and before totals, and vertical lines in stats rows and toolbars. Mobile: a hairline inside grouped lists, with a gap and a caption between groups."],
        ["Anatomy", "One line. An inset line starts at the text. A labelled divider is a line, a label, and a second line when the label is centred."],
        ["Use something else", "Groups far apart need only space. Separate objects, such as accounts, are Cards. A whole section, such as totals, is a tinted band. A receipt edge is the Perforated divider in Balance and receipts."],
      ]));
      const dodont = section("Do and don't", "Four habits for separating content.");
      dodont.id = "dividers-rules";
      /* Two rows with a line between them, like a list on a card. */
      const rowsWith = (line, people) => {
        const card = panel(...people.flatMap(([initials, title, value], index) => {
          const row = window.createListItem({ leading: { initials }, title, amount: value });
          return index ? [line(), row] : [row];
        }));
        card.classList.add("dv-ax-rows");
        return card;
      };
      const people = [["AB", "Al Baik", 86.25], ["JB", "Jarir", 1249]];
      const inset = () => window.createDivider({ inset: "text" });
      const wrong = rowsWith(() => {
        const line = window.createDivider({ tone: "default" });
        line.classList.add("dv-wrong");
        return line;
      }, people);
      dodont.append(doDont([rules[1][0], rowsWith(inset, people)], [rules[1][1], wrong]));
      const ddList = el("div", "bd-dd");
      rules.filter((rule) => rule !== rules[1]).forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "bd-dd-item");
          const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          ddList.append(item);
        });
      });
      dodont.append(ddList);
      panes.overview.append(when, dodont);

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      mapping.append(table(
        ["Figma component", "Figma property", "Values", "Default", "Web (createDivider)", "iOS", "Android"],
        [
          ["Divider", "Tone", "Subtle, Default, Strong, On tint, Dashed, On dark, Danger", "Subtle", code("tone (tint, inverse = On dark)"), code("tone:"), code("tone =")],
          ["Divider", "Style", "Regular, Hairline", "Regular", code("weight: regular | hairline"), code("style:"), code("style =")],
          ["Divider / Inset", "Variant", "Text, Section", "Text", code("inset: text | section"), code("inset:"), code("inset =")],
          ["Divider / Vertical", "Size", "Stat, Toolbar", "Stat", code('variant: "vertical", size'), code("size:"), code("size =")],
          ["Divider / Vertical", "Tone", "Default, On dark", "Default (code: Subtle)", code("tone: default | inverse"), code("tone:"), code("tone =")],
          ["Divider / Labelled", "Label", "Text", "or continue with", code("label"), code("first value"), code("label =")],
          ["Divider / Labelled", "Label (Arabic)", "Text", "أو تابع باستخدام", code("label in Arabic"), code("localized"), code("stringResource")],
          ["Divider / Labelled", "Style", "Text, Overline, Chip, Danger", "Text", code('labelStyle, tone: "danger"'), code("style:"), code("style =")],
          ["Divider / Labelled", "Align", "Center, Start", "Center", code("align: center | start"), code("align:"), code("align =")],
          ["Divider / Dot", "No properties", "", "", code('variant: "dot"'), code("HalaDividerDot()"), code("HalaDividerDot()")],
          ["Inset and Labelled", "Direction", "LTR, RTL", "LTR", code("dir on the page"), code("layoutDirection"), code("LayoutDirection")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Line", "1", code("--stroke-default"), ok],
          ["Hairline", "0.5", code("--stroke-0-5"), ok],
          ["Subtle", "border/quiet", code("--border-quiet"), ok],
          ["Default", "border/default", code("--border-default"), ok],
          ["Strong", "border/strong", code("--border-strong"), ok],
          ["On tint", "border/tint", code("--border-tint"), ok],
          ["Dashed", "control/border, 1 thick, dash 4 and gap 4", code("--control-border, --space-4"), ok],
          ["On dark", "border/on-inverse, 12% white", code("--border-on-inverse"), ok],
          ["Danger", "border/danger", code("--border-danger"), ""],
          ["Text inset", "52: avatar 40 and gap 12", code("--inset-row"), ok],
          ["Section inset", "16 on each side", code("--space-16"), ok],
          ["Vertical Stat", "32, about 60% of the row", code("--size-sm"), ok],
          ["Vertical Toolbar", "20", code("--space-20"), ok],
          ["Label Text", "Caption/Regular, text/tertiary, border/default lines, gap 12", code("--type-caption-size, --text-tertiary, --space-12"), ok],
          ["Label Overline", "Overline/Regular, text/label", code("--type-overline-size, --text-label"), ok],
          ["Label Chip", "24 high, sides 10, border/default, text/secondary", code("--space-24, --space-10, --border-default, --text-secondary"), ok],
          ["Label Danger", "Label/Small, status/error/solid", code("--type-body-small-size, --status-error-solid"), ok],
          ["Dot", "3, text/disabled, gap 6", code("--size-divider-dot, --text-disabled, --icon-gap-inline"), ok],
        ]
      ));
      panes.specs.append(specs);

      const labelled = (label, extra) => window.createDivider({ tone: "default", label, ...extra });
      const onCard = (node) => {
        const card = panel(node);
        card.classList.add("dv-ax-card");
        return card;
      };
      const unread = labelled("Unread from here", { tone: "danger" });
      const facts = (items, variant) => {
        const line = el("span", "dv-ax-facts");
        items.forEach((item, index) => {
          if (index) line.append(window.createDivider(variant === "dot" ? { variant } : { variant, tone: "default", size: "toolbar" }));
          line.append(el("span", "", item));
        });
        return line;
      };
      const vertical = facts(["Filters", "Export"], "vertical");
      const inArabic = [["ب", "البيك", 86.25], ["ج", "جرير", 1249]];
      const tones = [["Text", "--text-tertiary"], ["Overline", "--text-label"], ["Chip", "--text-secondary"], ["Danger", "--status-error-solid"]];
      panes.accessibility.append(access("What a divider must do for everyone.", [
        ["Labelled dividers", "A labelled divider is a separator named after its label, so a screen reader reads the words once.",
          [[onCard(labelled("or continue with")), "Screen readers say", `“${labelled("or continue with").getAttribute("aria-label")}”`]]],
        ["Decoration", "Row lines and dots are hidden from screen readers. A person hears the rows, not the lines between them.",
          [[rowsWith(inset, people), "Row line", 'aria-hidden="true"'], [facts(["12:41", "mada", "Terminal 4"], "dot"), "Dot", 'aria-hidden="true"']], { stack: true }],
        ["Meaning", "A line separates. It never carries the message alone: “Unread from here” says it in words, and the red only helps.",
          [[onCard(unread), "Danger", "Words and colour"]]],
        ["Not a control", "A divider takes no focus and no tap, so Tab goes from one control to the next. A vertical line is a separator, not a button.",
          [[vertical, "Vertical line", `role="${vertical.querySelector(".divider").getAttribute("role")}"`]]],
        ["Arabic and RTL", "Inset lines start from the right, under the text. Amounts keep the Riyal sign on the left.",
          [[rowsWith(inset, people), "English", "Line starts at the text"], [arabic(rowsWith(inset, inArabic)), "العربية", "Line starts from the right"]], { stack: true }],
        ["Labels in Arabic", "Labelled dividers mirror, and start-aligned labels sit on the right.",
          [[onCard(labelled("Yesterday", { labelStyle: "overline", align: "start" })), "English", "Label on the left"], [arabic(onCard(labelled("أمس", { labelStyle: "overline", align: "start" }))), "العربية", "Label on the right"]], { stack: true }],
        ["Contrast", "The label of each style on a card, measured from the tokens. Labels need 4.5\u00a0:\u00a01. The lines are decoration, so they have no minimum.",
          ["light", "dark"].flatMap((theme) => tones.map(([name, text]) =>
            contrast({ text, fill: "--background-primary", theme, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: name }))),
          { wide: true, columns: 4 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "Every divider now sits in its place in a whole screen: Recent activity on Home, and the balance card for On dark."],
        ["2026-12-24", "Docs", "The line in Recent activity starts where the text starts, and its label starts with the avatars."],
        ["2026-12-24", "Docs", "On phones, Usage shows full names and both spacing values with their labels."],
       ["2026-12-24", "Docs", "Accessibility is shown with real dividers. Do and don't has pictures. The property table has the Figma defaults and the iOS and Android names, and Specs shows what matches Figma."],
        ["2026-12-24", "Docs", "Usage shows the vertical line on dark, and Arabic for the dots, the vertical lines and the grouped list."],
        ["2026-12-24", "Code", "Dashed has the Figma dash: 4 long with a gap of 4. The chip label has 10 on each side."],
        ["2026-12-24", "Code", "Row lines are hidden from screen readers."],
        ["2026-12-23", "Docs", "Names in the Arabic list show one Arabic letter in the avatar."],
        ["2026-12-14", "Code", "Dashed, label overline, chip and danger styles now follow Figma."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and Arabic next to each group."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        if (platform !== state.platform) {
          state.platform = platform;
          props();
        }
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Feedback */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createFeedback || !window.createButtonGroup) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    part: "alert",
    tone: "success",
    style: "subtle",
    compact: "success",
    banner: "warning",
    notification: "warning",
    actions: "buttons",
    toast: "action",
    snackbar: "action",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  /* Every part, where it lives, and the property that changes it. */
  const PARTS = {
    web: [["alert", "Inline alert"], ["compact", "Compact alert"], ["banner", "Page banner"], ["notification", "Notification"], ["toast", "Toast"]],
    app: [["alert", "Inline alert"], ["compact", "Compact alert"], ["snackbar", "Snackbar"], ["push", "In-app banner"]],
  };
  const TONES = [["success", "Success"], ["info", "Info"], ["warning", "Warning"], ["error", "Error"]];
  const PROPS = {
    alert: [["Tone", "tone", [...TONES, ["neutral", "Neutral"]]], ["Style", "style", [["subtle", "Subtle"], ["outline", "Outline"], ["filled", "Filled"]]]],
    compact: [["Tone", "compact", TONES]],
    banner: [["Style", "banner", [["warning", "Warning"], ["inverse", "Inverse"]]]],
    notification: [["Type", "notification", [["warning", "Warning"], ["info", "Info"], ["success", "Success"], ["error", "Error"], ["avatar", "Avatar"]]], ["Actions", "actions", [["buttons", "Buttons"], ["links", "Links"]]]],
    toast: [["Type", "toast", [["success", "Success"], ["action", "Action"], ["info", "Info"], ["error", "Error"], ["loading", "Loading"]]]],
    snackbar: [["Type", "snackbar", [["default", "Default"], ["action", "Action"], ["error", "Error"], ["multi", "Multi-line"]]]],
    push: [],
  };
  const partsNow = () => PARTS[state.platform === "web" ? "web" : "app"];

  function snippets() {
    const messages = window.halaScreens?.atWork?.messages;
    if (!messages) return { web: "", ios: "", android: "" };
    const Name = (text) => text.charAt(0).toUpperCase() + text.slice(1);
    const { part, tone, style } = state;
    const q = JSON.stringify;
    const lines = (open, rows, close, mark) => [open, ...rows.filter((row) => row[1] !== undefined).map(([name, value]) => `  ${name}${mark}${value},`), close].join("\n");
    const web = (rows) => lines("createFeedback({", rows, "});", ": ");
    const native = (name, rows) => ({ ios: lines(`${name}(`, rows.map((row) => [row[0], row[1]]), ")", ": ").replace(/,\n\)$/, "\n)"), android: lines(`${name}(`, rows.map((row) => [row[0], row[2]]), ")", " = ") });
    const same = (name, value) => [name, value === undefined ? undefined : q(value), value === undefined ? undefined : q(value)];
    const kind = (name, type, value) => [name, `.${value}`, `${type}.${Name(value)}`];
    const webOnly = (instead) => ({ ios: `// Web only. In the app, use ${instead}.`, android: `// Web only. In the app, use ${instead}.` });
    if (part === "alert") {
      const [title, message, action] = messages.alert[tone];
      return { web: web([["kind", q("alert")], ["tone", q(tone)], ["style", q(style)], ["title", q(title)], ["description", q(message)], ["action", q(action)], ["dismissible", "true"]]),
        ...native("HalaInlineAlert", [same("title", title), same("message", message), kind("tone", "HalaTone", tone), kind("style", "HalaAlertStyle", style), same("action", action), ["dismissible", "true", "true"]]) };
    }
    if (part === "compact") {
      const title = messages.compact[state.compact];
      return { web: web([["kind", q("compact")], ["tone", q(state.compact)], ["title", q(title)]]), ...native("HalaCompactAlert", [same("title", title), kind("tone", "HalaTone", state.compact)]) };
    }
    if (part === "banner") {
      const [title, description, action] = messages.banner[state.banner];
      return { web: web([["kind", q("banner")], ["tone", q("warning")], ["style", state.banner === "inverse" ? q("inverse") : undefined], ["title", q(title)], ["description", q(description)], ["action", q(action)], ["dismissible", "true"]]), ...webOnly("HalaInlineAlert") };
    }
    if (part === "notification") {
      const type = state.notification;
      const [title, description, action, secondary, time] = messages.notification[type];
      return { web: web([["kind", q("notification")], type === "avatar" ? ["avatar", q(messages.initials)] : ["tone", q(type)], ["title", q(title)], ["description", q(description)], ["action", q(action)], ["secondary", q(secondary)], ["time", q(time)], ["actions", state.actions === "links" ? q("links") : undefined], ["dismissible", "true"]]), ...webOnly("HalaInAppBanner") };
    }
    if (part === "toast") {
      const type = state.toast;
      const [title, action] = messages.toast[type];
      return { web: web([["kind", q("toast")], ["tone", q({ action: "success", loading: "info" }[type] || type)], ["title", q(title)], ["action", action && q(action)], ["loading", type === "loading" ? "true" : undefined], ["dismissible", type === "loading" ? undefined : "true"]]),
        ...webOnly("HalaSnackbar") };
    }
    if (part === "snackbar") {
      const type = state.snackbar;
      const [title, action] = messages.snackbar[type];
      const error = type === "error";
      return { web: "// App only. On the web, use a toast.", ...native("HalaSnackbar", [same("message", title), same("action", action), error ? kind("tone", "HalaTone", "error") : ["tone"]]) };
    }
    const [title, description, time] = messages.push;
    return { web: "// App only. On the web, use a notification.", ...native("HalaInAppBanner", [same("title", title), same("message", description), same("time", time)]) };
  }

  const codeNotes = {
    web: "Real API from components/feedback/feedback.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  const rules = [
    ["Say what happened and what to do next: “Transfer failed. Edit the IBAN and try again.”", "Use a toast for something the user must act on. Use a notification or an inline alert."],
    ["Let errors stay until the user closes them or fixes the cause.", "Make error messages disappear on a timer."],
    ["Show at most 3 notifications or toasts at once; older ones move to the notification centre.", "Stack a snackbar on top of a bottom sheet or the keyboard; wait until it closes."],
    ["Use role=\"alert\" for errors and role=\"status\" for everything else, so screen readers announce them.", "Rely on colour alone. An icon and clear words carry the meaning too."],
  ];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "feedback",
    title: "Feedback",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=757-30608`,
    source: `${REPO}/components/feedback`,
    fill(panes, api) {
      lightReset();

      function prop(label, items, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: "choice",
          size: "sm",
          label,
          options: items.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; props(); draw(true); },
        }));
        return row;
      }

      function props() {
        /* A part of the other platform gives its place to the nearest one here. */
        if (!partsNow().some(([value]) => value === state.part)) state.part = { banner: "alert", notification: "push", push: "notification", toast: "snackbar", snackbar: "toast" }[state.part];
        api.props.replaceChildren(prop("Part", partsNow(), "part"), ...PROPS[state.part].map(([label, key, items]) => prop(label, items, key)));
      }

      const draw = atWork("feedback", state, api, () => codeTab.refresh());

      const when = section("When to use");
      when.append(rowList([
        ["Inline alert", "Something about this page or form: a problem, a limit, a requirement. It sits near the cause until fixed."],
        ["Compact alert", "A short status inside a card or under a field. One line."],
        ["Page banner", "Account-wide or system-wide: maintenance, expiring CR."],
        ["Notification", "A task on web that needs action: approvals, documents, offline POS."],
        ["Toast", "Confirms what the user just did, on web."],
        ["Snackbar", "Confirmation on mobile, often with Undo."],
        ["In-app banner", "Something that happened in the background, such as a payment received."],
        ["Where it goes", "Web: alerts next to their cause, the page banner above the page header, notifications top right, toasts bottom right. Mobile: the same alerts and banner, snackbars above the tab bar, in-app banners at the top of the screen."],
        ["Anatomy", "Icon, title, and when needed a description, one action and a close button. Notifications add the time, toasts add a line that shows the time left."],
        ["Use something else", "One wrong field is a Text field error. A choice that must come first is a Dialog. A short status word is a Badge. Waiting is Loading."],
      ]));
      const dodont = section("Do and don't", "Four habits for messages.");
      dodont.id = "feedback-rules";
      dodont.append(doDont(
        [rules[0][0], window.createFeedback({ kind: "alert", tone: "error", title: "Transfer failed", description: "Edit the IBAN and try again.", action: "Edit transfer" })],
        [rules[0][1], window.createFeedback({ kind: "toast", tone: "info", title: "Approve 3 transfers", action: "Review" })],
      ));
      const ddList = el("div", "bd-dd");
      rules.slice(1).forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "bd-dd-item");
          const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          ddList.append(item);
        });
      });
      dodont.append(ddList);
      panes.overview.append(when, dodont);

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      codeSection.append(codeTab);
      /* Code in a table cell. A long list wraps between its parts, never inside a name. */
      const code = (text) => {
        const cell = el("span");
        text.split(", ").forEach((part, index, parts) => cell.append(el("code", "", index < parts.length - 1 ? `${part},` : part), " "));
        return cell;
      };
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      const all = (name) => [code(`${name}:`), code(`${name} =`)];
      const onlyWeb = ["Web only", "Web only"];
      const words = [code("localized string"), code("stringResource")];
      mapping.append(table(
        ["Figma component", "Figma property", "Values", "Default", "Web (createFeedback)", "iOS", "Android"],
        [
          ["Inline alert", "Tone", "Success, Info, Warning, Error, Neutral", "Success", code('kind: "alert", tone'), ...all("tone")],
          ["Inline alert", "Style", "Subtle, Outline, Filled", "Subtle", code("style"), ...all("style")],
          ["Inline alert", "Title, Description", "Text", "Payroll sent, with a description", code("title, description"), code("title:, message:"), code("title =, message =")],
          ["Inline alert", "Show description, Show action, Show close", "On / Off", "On", code("description, action, dismissible"), code("message:, action:, dismissible:"), code("message =, action =, dismissible =")],
          ["Compact alert", "Tone", "Success, Info, Warning, Error", "Success", code('kind: "compact", tone'), ...all("tone")],
          ["Compact alert", "Show action", "On / Off", "On", code("action"), ...all("action")],
          ["Page banner", "Style", "Warning, Inverse", "Warning", code('kind: "banner", tone: "warning", style: "inverse"'), ...all("style")],
          ["Page banner", "Show close", "On / Off", "On", code("dismissible"), ...all("dismissible")],
          ["Notification", "Type", "Warning, Info, Success, Error, Avatar", "Warning", code('kind: "notification", tone or avatar'), ...onlyWeb],
          ["Notification", "Actions", "Buttons, Links", "Buttons", code('action, secondary, actions: "links"'), ...onlyWeb],
          ["Notification", "Show actions", "On / Off", "On", "Leave out action and secondary", ...onlyWeb],
          ["Inbox row", "Tone", "Warning, Success, Info, Error", "Warning", code('kind: "inbox", tone'), ...all("tone")],
          ["Inbox row", "Read", "Unread, Read", "Unread", code("unread"), ...all("unread")],
          ["Toast", "Type", "Success, Action, Info, Error, Loading", "Success", code('kind: "toast", tone, action, loading'), ...onlyWeb],
          ["Snackbar", "Type", "Default, Action, Error, Multi-line", "Default", code('kind: "snackbar", action, tone: "error", icon: false (Multi-line)'), code("action:, tone:"), code("action =, tone =")],
          ["In-app banner", "Title, Time, Description", "Text", "Title, now, text", code('kind: "push", title, time, description'), code("title:, time:, message:"), code("title =, time =, message =")],
          ["All", "Arabic texts", "Text", "Arabic of the same text", "The same options, in Arabic", ...words],
          ["All", "Direction", "LTR, RTL", "LTR", code("dir on the page"), code("layoutDirection"), code("LayoutDirection")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Inline alert", "radius/12, padding 12, 16 at the icon side, gap 12", code("--radius-12, --space-12, --space-16"), ok],
          ["Alert title", "Label/Medium 15 SemiBold, status text", code("--type-label-medium-size, --status-*-text"), ok],
          ["Alert description", "Body/Small 14. Outline: text/secondary", code("--type-body-small-size, --text-secondary"), ok],
          ["Alert icon and action", "Icon 20 and Label/Small 14 in status text, underlined action 24 high. On Filled, text/on-action", code("--size-icon-default, --status-*-text, --text-on-action"), ok],
          ["Alert outline", "background/primary, status border 1", code("--background-primary, --status-*-border"), ok],
          ["Alert filled", "status strong, text/on-action", code("--status-*-strong, --text-on-action"), ok],
          ["Alert filled, description", "text/on-action at 88%", "text/on-action at 100%, so Warning reads at 4.5 : 1", ""],
          ["Compact alert", "40 high, radius/8, padding 12, gap 8, icon 16", code("--size-md, --radius-8, --space-12, --space-8, --size-icon-inline"), ok],
          ["Page banner", "radius/12, padding 12, 20 at the icon side. Warning has a 1 border, Inverse has none", code("--radius-12, --space-12, --space-20"), ok],
          ["Banner button", "36 pill, background/inverse. Inverse style: background/primary with border/button", code("--size-field-small, --background-inverse, --background-primary, --border-button"), ok],
          ["Notification", "radius/16, padding 16, Shadow/Floating", code("--radius-16, --space-16, --shadow-2"), ok],
          ["Notification icon tile", "40, radius/12, icon 22", code("--size-icon-tile-nav, --icon-tile-radius-nav, --size-icon-nav"), ok],
          ["Notification avatar", "38, avatar/tint-2, initials 14 Medium", code("--size-avatar-small, --avatar-tint-2"), ok],
          ["Inbox row", "radius/12, padding 12, tile 36, dot 8. Unread: background/selected", code("--radius-12, --space-12, --size-icon-tile-default, --background-selected"), ok],
          ["Toast", "radius/12, border/quiet, Shadow/Floating, padding 12, gap 10, mark 22, time line 2", code("--radius-12, --border-quiet, --shadow-2, --space-12, --icon-gap-default, --size-icon-nav, --space-2"), ok],
          ["Toast time", "4 s, 6 s with an action. Errors stay", "Set by the page that shows it", ok],
          ["Snackbar", "52 high, 60 with an action, radius/12, background/inverse, Shadow/Overlay", code("--size-control-mobile, --radius-12, --background-inverse, --shadow-3"), ok],
          ["Snackbar error icon", "error/450", code("--ref-error-450"), ok],
          ["In-app banner", "radius/16, border/quiet, Shadow/Floating, app icon 32", code("--radius-16, --border-quiet, --shadow-2"), ok],
        ]
      ));
      panes.specs.append(specs);

      const toast = (tone, title, extra) => window.createFeedback({ kind: "toast", tone, title, ...extra });
      const compact = (tone, title) => window.createFeedback({ kind: "compact", tone, title });
      const close = () => window.createFeedback({ kind: "alert", tone: "info", title: "New", dismissible: true }).querySelector(".feedback-close");
      /* A toast that plays its entrance again, with or without Reduce Motion. */
      const replay = (reduced) => {
        const box = el("div", "studio-ax-play");
        if (reduced) box.dataset.reduceMotion = "true";
        const holder = el("div");
        holder.append(toast("success", "Changes saved"));
        const play = window.createButton({ label: "Play", variant: "secondary", size: "xs", ariaLabel: reduced ? "Play with Reduce Motion" : "Play" });
        play.addEventListener("click", () => holder.replaceChildren(toast("success", "Changes saved", { enter: true })));
        box.append(holder, play);
        return box;
      };
      const pairs = [["Success", "success"], ["Info", "info"], ["Warning", "warning"], ["Error", "error"]];
      panes.accessibility.append(access("What a message must do for everyone.", [
        ["Announcing", "Errors use role=\"alert\", so a screen reader says them at once. Everything else uses role=\"status\" and waits for a pause.",
          [toast("error", "Transfer failed"), toast("success", "Changes saved")].map((node, index) => [node, index ? "Everything else" : "Errors", `role="${node.getAttribute("role")}"`])],
        ["Colour", "Success, Warning and Error have their own icon. Info and Neutral share one, and the words tell them apart.",
          [["success", "CR verified"], ["error", "CR expired"]].map(([tone, title]) => [compact(tone, title), "Icon, words and colour", tone === "error" ? "Cross in a circle" : "Check in a circle"]), { stack: true }],
        ["Timing", "Toasts close after 4 seconds, or 6 with an action, and hovering one pauses its timer. Errors stay until closed.",
          [[toast("success", "Card frozen", { action: "Undo" }), "With an action", "6 s, hover pauses it"], [toast("error", "Upload failed", { dismissible: true }), "Error", "Stays until closed"]], { stack: true }],
        ["Reduce Motion", "Toasts fade in and out in place. They don't slide. Press Play to see both.",
          [[replay(false), "Normal", "Rises 16 px and fades in"], [replay(true), "Reduce Motion on", "Fades in place"]]],
        ["Touch target", "In the app, the close button and the action keep a tap area of 44 pt on iOS and 48 dp on Android, even when they look smaller.",
          [[target(close(), "ios"), "iOS", "44 × 44 pt"], [target(close(), "android"), "Android", "48 × 48 dp"]]],
        ["Arabic and RTL", "Everything mirrors: icon on the right, close and actions on the left, progress lines empty towards the left. The Riyal sign stays left of the number; times and IBANs stay in Latin.",
          [[toast("success", "Card frozen", { action: "Undo" }), "English", "Icon left, action right"], [arabic(toast("success", "تم تجميد البطاقة", { action: "تراجع" })), "العربية", "Icon right, action left"]], { stack: true }],
        ["Contrast", "The words of each tone on its tint, measured from the tokens. They need 4.5 : 1.",
          ["light", "dark"].flatMap((theme) => pairs.map(([name, tone]) =>
            contrast({ text: `--status-${tone}-text`, fill: `--status-${tone}-tint`, theme, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: name }))),
          { wide: true, columns: 4 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "On a narrow page the button of a page banner goes under its text."],
        ["2026-12-24", "Docs", "The iOS and Android code of an inline alert has its action and its close button."],
        ["2026-12-24", "Docs", "Part is new at the top of the page: every message now shows where it lives in a whole screen, with its own types."],
       ["2026-12-24", "Docs", "You can see the accessibility rules as cards and one drawn Do and Don't. New rows say where each message goes and what it is made of, and the code table shows defaults and the names for iOS and Android."],
        ["2026-12-24", "Docs", "Usage also shows the Neutral alert, the loading toast, and Success and Error notifications."],
        ["2026-12-24", "Code", "Heights, paddings and text lines of alerts, banners, notifications, inbox rows and snackbars are the same as in Figma. Subtle alerts have no hidden edge, and actions are 24 high."],
        ["2026-12-24", "Code", "The in-app banner shows the Hala app icon, like Figma. The close button says إغلاق in an Arabic message."],
        ["2026-12-24", "Docs", "The error toast and snackbar say Try again. Same change in Figma."],
        ["2026-12-23", "Code", "A toast has a thin edge, its mark, words and close button are centred, and its height is the same as in Figma: 46 in English, 48 in Arabic. The loading toast has the Figma ring."],
        ["2026-12-23", "Code", "Alert icons and the link in a compact alert use the darker words colour of their tone, so they read on the tint. Same change in Figma."],
        ["2026-12-23", "Code", "Toasts rise 16 px in 300 ms and fade out in 200 ms, like Figma."],
        ["2026-12-22", "Code", "Times use text/label, the link in an inline alert uses the colour of its text, and the snackbar action and icon read in the dark theme. Same change in Figma."],
        ["2026-12-14", "Code", "Tone colours, radii, spacing, shadows and toast icons now follow Figma. Notifications can use links."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and Arabic under each group."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        if (platform !== state.platform) {
          state.platform = platform;
          props();
        }
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Loading */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createSkeleton || !window.createButtonGroup) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    loader: "skeleton",
    size: "m",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  function snippets() {
    const size = state.size;
    if (state.loader === "skeleton") {
      return {
        web: 'createSkeleton({ shape: "list-row" });',
        ios: "HalaSkeleton(shape: .listRow)",
        android: "HalaSkeleton(shape = HalaSkeletonShape.ListRow)",
      };
    }
    return {
      web: `createSpinner({ size: "${size}" });`,
      ios: `HalaSpinner(size: .${size})`,
      android: `HalaSpinner(size = HalaSpinnerSize.${size.toUpperCase()})`,
    };
  }

  const codeNotes = {
    web: "Real API from components/loading/loading.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  const rules = [
    ["Match skeletons to the real layout and replace them in place.", "Put a spinner over a whole table, or let the layout jump when data lands."],
    ["Show skeletons after 300 ms; switch to an error state after 10 s.", "Keep skeletons on screen forever when a request fails."],
    ["Pulse slowly (1.2 s) and stop under Reduce Motion.", "Use a fast shimmer or skeletons for buttons and actions."],
  ];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "loading",
    title: "Loading",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4245-28974`,
    source: `${REPO}/components/loading`,
    fill(panes, api) {
      lightReset();

      function prop(label, items, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: "choice",
          size: "sm",
          label,
          options: items.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; props(); draw(true); },
        }));
        return row;
      }

      function props() {
        const list = [prop("Loader", [["skeleton", "Skeleton"], ["spinner", "Spinner"]], "loader")];
        if (state.loader === "spinner") list.push(prop("Size", [["s", "S"], ["m", "M"], ["l", "L"]], "size"));
        api.props.replaceChildren(...list);
      }

      const draw = atWork("loading", state, api, () => codeTab.refresh());

      const when = section("When to use");
      when.append(rowList([
        ["Skeleton", "Content takes longer than 300 ms and the layout is known: table rows, KPI cards, charts, transaction lists."],
        ["Spinner", "An action is running and the result shape is unknown or short: button submit, pull to refresh, inline save."],
        ["Where it goes", "Web: table rows, KPI cards and charts, inside buttons and fields, and a thin bar at the top while the page changes. Mobile: list rows on first load, pull to refresh, and the end of a long list."],
        ["Anatomy", "Skeleton: grey shapes in the size of the real content, with a slow pulse. Spinner: a pale ring and a quarter turn that goes round once a second."],
        ["Use something else", "A known share of the work is a Progress bar. Nothing to show is an Empty state. A failed load is an Inline alert with Try again. A finished action is a Toast on web and a Snackbar on mobile."],
      ]));
      const dodont = section("Do and don't", "Habits that keep loading calm and honest.");
      dodont.id = "loading-rules";
      const rowsOf = (...nodes) => {
        const box = panel(...nodes);
        box.classList.add("ld-example");
        return box;
      };
      dodont.append(doDont(
        [rules[0][0], rowsOf(window.createSkeleton({ shape: "list-row" }), window.createSkeleton({ shape: "list-row" }))],
        [rules[0][1], rowsOf(window.createSpinner({ size: "l", label: false }))],
      ));
      const ddList = el("div", "bd-dd");
      rules.slice(1).forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "bd-dd-item");
          const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          ddList.append(item);
        });
      });
      dodont.append(ddList);
      panes.overview.append(when, dodont);

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      codeSection.append(codeTab);
      /* Code in a table cell. A long list wraps between its parts, never inside a name. */
      const code = (text) => {
        const cell = el("span");
        text.split(", ").forEach((part, index, parts) => cell.append(el("code", "", index < parts.length - 1 ? `${part},` : part), " "));
        return cell;
      };
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      mapping.append(table(
        ["Figma component", "Figma property", "Values", "Default", "Web (createSkeleton, createSpinner)", "iOS", "Android"],
        [
          ["Skeleton", "Shape", "Line, Circle, Block, List row, Table row", "Line", code("shape: line | circle | block | list-row | table-row"), code("shape:"), code("shape =")],
          ["Skeleton", "Direction", "LTR, RTL", "LTR", code("direction: ltr | rtl"), code("layoutDirection"), code("LayoutDirection")],
          ["Spinner", "Size", "S, M, L", "S", code("size: s | m | l"), code("size:"), code("size =")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Skeleton fill", "skeleton/base", code("--skeleton-base"), ok],
          ["Pulse", "1.2 s, 100% to 55%. Still under Reduce Motion", code("--motion-skeleton"), ok],
          ["Line", "160 × 12, radius/4", code("--space-12, --radius-4"), ok],
          ["Circle", "38, size/avatar-small", code("--size-avatar-small"), ok],
          ["Block", "240 × 120, radius/12", code("--radius-12"), ok],
          ["List row", "62 high, padding 12 and 16, gap 12. Circle 38, lines 12 and 10 with gap 8, amount 64 × 12", code("--space-12, --space-16, --size-avatar-small, --space-8"), ok],
          ["Table row", "52 high, padding 16, gap 24, border/quiet. Checkbox 16, cells 12, status 64 × 20", code("--space-16, --space-24, --border-quiet, --space-20"), ok],
          ["Spinner sizes", "S 16, M 20, L 24", code("--size-icon-inline, --size-icon-default, --space-24"), ok],
          ["Spinner colour", "Track icon/secondary at 25%, arc icon/primary", code("--text-tertiary, --text-primary"), ok],
          ["Spinner turn", "1 s, linear", code("--motion-spin"), ok],
        ]
      ));
      const composed = section("Composed shapes", "Shapes you build from Line, Circle and Block. They are not separate parts in Figma.");
      composed.append(table(
        ["Part", "Size", "Code token"],
        [
          ["Text line", "11 high, radius 4, 40 to 90% wide", code("--type-overline-size, --radius-4")],
          ["Heading", "22 high, radius 8, about half the width", code("--type-body-regular-line, --radius-8")],
          ["Amount", "26 high, radius 8, as wide as the digits", code("--type-title-medium-line, --radius-8")],
          ["Avatar", "40, circle", code("--size-md, --radius-pill")],
          ["Icon tile", "40 × 40, radius 12", code("--size-md, --radius-12")],
          ["Badge", "22 high, pill, 64 wide", code("--size-badge-feature, --radius-pill")],
          ["Button", "40 high, pill, 120 wide", code("--size-md, --radius-pill")],
          ["Card or media", "The size and radius of the real card", code("--radius-control")],
        ]
      ));
      panes.specs.append(specs, composed);

      const line = (reduced) => {
        const box = el("div");
        if (reduced) box.dataset.reduceMotion = "true";
        box.append(window.createSkeleton({ shape: "line" }));
        return box;
      };
      const says = (node) => `role="${node.getAttribute("role")}", “${node.getAttribute("aria-label")}”`;
      const waiting = window.createSpinner({ size: "l" });
      const area = window.createListSkeleton({ rows: 2, label: "Loading" });
      const indicators = window.createLoadingIndicators();
      const dots = indicators.querySelector(".ld-inline");
      const top = indicators.querySelector(".ld-top");
      const buttons = window.createLoadingButtons();
      const send = buttons.querySelector(".button");
      const busy = window.createButton({ label: "Sending", variant: "secondary", size: "md", loading: true });
      const failed = window.createFeedback({ kind: "compact", tone: "error", title: "Couldn't load cards", action: "Try again" });
      panes.accessibility.append(access("What waiting must do for everyone.", [
        ["Announcing", "A spinner or a skeleton area is a status named Loading. The shapes themselves are hidden from screen readers.",
          [[waiting, "Spinner", says(waiting)], [panel(area), "Skeleton area", says(area)]], { stack: true }],
        ["Dots and the loading bar", "The dots are hidden and the words next to them are read. The bar at the top has its own name.",
          [[dots, "Dots", `“${dots.textContent}”`], [panel(top), "Loading bar", says(top.querySelector("[role]"))]], { stack: true }],
        ["Reduce Motion", "Skeletons, dots and the loading bar hold still. Spinners keep turning, so loading stays visible.",
          [[line(false), "Normal", "Pulses every 1.2 s"], [line(true), "Reduce Motion on", "Holds still"], [window.createSpinner({ size: "l", label: false }), "Spinner", "Keeps turning"]]],
        ["Buttons", "A loading button keeps its width and cannot be pressed twice. Press the green one to see it.",
          [[send, "Press it", "Same width, one press"], [busy, "While loading", `aria-busy="${busy.getAttribute("aria-busy")}"`]], { stack: true }],
        ["When it takes too long", "After 10 seconds the skeleton gives way to an error in words, with a button to try again.",
          [[failed, "After 10 s", "Words and Try again"]]],
        ["Contrast", "The arc of the spinner, measured from the tokens. It needs 3 : 1.",
          ["light", "dark"].map((theme) => contrast({ text: "--text-primary", fill: "--background-primary", theme, need: 3, sample: window.createSpinner({ size: "l", label: false }) }))],
        ["Arabic and RTL", "Skeleton rows mirror with the content they stand in for: avatar and text on the right, amount on the left. The table row puts the checkbox on the right. Spinners never mirror.",
          [[panel(window.createSkeleton({ shape: "list-row" })), "List row, English", "Avatar on the left"], [arabic(panel(window.createSkeleton({ shape: "list-row" }))), "List row, العربية", "Avatar on the right"],
            [panel(window.createSkeleton({ shape: "table-row" })), "Table row, English", "Checkbox on the left"], [arabic(panel(window.createSkeleton({ shape: "table-row" }))), "Table row, العربية", "Checkbox on the right"]],
          { wide: true, columns: 2 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The mobile samples are whole phones: the first load, pull to refresh and the end of a list, in English and in Arabic."],
       ["2026-12-24", "Docs", "The skeleton and the three spinner sizes now show where they load: Home, a field, a button and the end of a list."],
       ["2026-12-24", "Docs", "The spinner sample on dark stays visible in Dark."],
       ["2026-12-24", "Docs", "The loading buttons are the real Hala Button: the spinner takes the place of the label, also on Secondary."],
        ["2026-12-24", "Docs", "The accessibility rules are cards with real loaders, there is one drawn Do and Don't, and the code table shows defaults and the names for iOS and Android. Composed shapes have their own table with the sizes the code draws."],
        ["2026-12-24", "Code", "A spinner can have its own name, so the Arabic examples are read in Arabic."],
        ["2026-12-24", "Docs", "The words after 10 seconds are Try again, like the button."],
        ["2026-12-23", "Code", "Spinners keep turning with Reduce Motion."],
        ["2026-12-23", "Code", "The loading ring has the Figma line and shape: a quarter turn on a pale ring."],
        ["2026-12-14", "Code", "Skeletons use skeleton/base with a 1.2 s pulse; spinners use icon colours, 16, 20 and 24, with a 1 s turn."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and Arabic under each group."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        if (platform !== state.platform) {
          state.platform = platform;
          props();
        }
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Progress & steppers */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createStepper || !window.createProgressRing) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    component: "stepper",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  /* The steps on the Accessibility tab. */
  const STEPS = { en: ["Recipient", "Amount", "Review", "Approval"], ar: ["المستفيد", "المبلغ", "المراجعة", "الموافقة"] };

  /* The same words and numbers as on the screen. */
  function snippets() {
    return {
      stepper: {
        web: 'createStepper({ steps: ["Recipient", "Amount", "Review"], current: 3 });',
        ios: 'HalaStepper(steps: ["Card type", "Design", "Review"], current: 2)',
        android: 'HalaStepper(steps = listOf("Card type", "Design", "Review"), current = 2)',
      },
      meter: {
        web: 'createSpendMeter({ label: "Monthly limit", spent: 12000, limit: 20000, note: "Resets 1 Nov" });',
        ios: 'HalaSpendMeter("Monthly limit", spent: 12_000, limit: 20_000, note: "Resets 1 Nov")',
        android: 'HalaSpendMeter(label = "Monthly limit", spent = 12_000.toBigDecimal(), limit = 20_000.toBigDecimal(), note = "Resets 1 Nov")',
      },
      checklist: {
        web: [
          "createProgressChecklist({",
          '  layout: "horizontal",',
          '  title: "Approved. Sending to Al Rajhi Bank",',
          "  steps: [",
          '    { title: "Created", description: "Mona Alharbi", time: "12:41", status: "done" },',
          '    { title: "Approved", description: "Faisal A.", time: "12:52", status: "done" },',
          '    { title: "Sent to the bank", description: "Via sarie", status: "current" },',
          '    { title: "Received", description: "Almarai · Al Rajhi", status: "upcoming" },',
          "  ],",
          "});",
        ].join("\n"),
        ios: "HalaProgressChecklist(title: transfer.headline, steps: transfer.events)",
        android: "HalaProgressChecklist(title = transfer.headline, steps = transfer.events)",
      },
      ring: {
        web: 'createProgressRing({ value: 78, tone: "warning", size: "l", label: "October payroll" });',
        ios: "HalaProgressRing(value: 78, tone: .warning, size: .l)",
        android: "HalaProgressRing(value = 78, tone = HalaTone.Warning, size = HalaRingSize.L)",
      },
    }[state.component];
  }

  const codeNotes = {
    web: "Real API from components/progress/progress.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  const okMark = { text: "✓", className: "studio-ok" };
  const code = (text) => ({ text, code: true });
  const spec = (name, figma, tokens) => [name, figma, code(tokens), okMark];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "progress",
    title: "Progress & steppers",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4372-73974`,
    source: `${REPO}/components/progress`,
    fill(panes, api) {
      lightReset();

      function props() {
        const row = el("div", "studio-prop");
        row.append(el("span", "", "Component"));
        row.append(group({
          kind: "choice",
          size: "sm",
          label: "Component",
          options: [["stepper", "Stepper"], ["meter", "Spend meter"], ["checklist", "Checklist"], ["ring", "Ring"]].map(([value, label]) => ({ value, label })),
          value: state.component,
          onChange: (value) => { state.component = value; draw(true); },
        }));
        api.props.replaceChildren(row);
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      const draw = atWork("progress", state, api, () => codeTab.refresh());

      const which = section("Which one to use");
      which.append(table(
        ["Component", "Use for", "Where"],
        [
          ["Stepper", "Multi-step flows: transfer, payroll run, onboarding, card order.", "Under the Page header on web; under the top bar on phones."],
          ["Spend meter", "Spend against a limit or budget, with what is left.", "Card limits tab, budgets, team spend cards, mobile card detail."],
          ["Progress checklist", "Progress the user completes in place: activate card, KYC, set PIN.", "Side panel or card on web; full width on mobile home."],
          ["Progress bar", "How far along something is, or how much of a limit is used.", "Inside Spend meter and Progress checklist, upload rows, onboarding cards."],
          ["Progress ring", "One goal shown as a circle: savings, limit used, setup completed.", "Cards and summaries, list rows and tiles, beside text."],
        ]
      ), rowList([
        ["Where it goes", "Web: the Stepper under the Page header, meters on cards, the checklist in a side panel. Mobile: the Stepper under the top bar, the checklist full width."],
        ["Anatomy", "Stepper: marker, label and line. Spend meter: label, amounts, bar and note. Checklist: title, count, bar and steps. Ring: track, arc and value."],
        ["Use something else", "A screen that is still loading is in Loading. A path back through pages is Breadcrumbs. Numbers over time are Charts."],
      ]));
      const dodont = section("Do and don't", "Habits that keep progress honest and easy to read.");
      const drawnMeter = (options) => {
        const box = el("div", "pgd-dodont");
        box.append(window.createSpendMeter({ limit: 20000, ...options }));
        return box;
      };
      dodont.append(doDont(
        ["Use Warning from 80% of a limit and Error only once it is exceeded.", drawnMeter({ spent: 18000 })],
        ["Colour normal progress orange or red to make it stand out.", drawnMeter({ spent: 8000, status: "near" })],
      ));
      const ddList = el("div", "bd-dd");
      [
        ["Show one Current step at a time; keep step names to one or two words.", "Use a stepper for a single form, or for more than 5 steps. Split the flow instead."],
        ["Let the breakpoint switch the Stepper to \"Step 2 of 4\" on phones.", "Squeeze the horizontal stepper onto a phone or hide its labels by hand."],
      ].forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "bd-dd-item");
          const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          ddList.append(item);
        });
      });
      dodont.append(ddList);
      panes.overview.append(which, dodont);

      codeSection.append(codeTab);
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      mapping.append(table(
        ["Figma component", "Property", "Values", "Default", "Web", "iOS", "Android"],
        [
          ["Progress bar", "Tone", "Brand, Warning, Error, Neutral", "Brand", code("createProgressBar({ tone })"), code("ProgressView, .tint()"), code("LinearProgressIndicator, color =")],
          ["Progress bar", "Size", "S, M, L", "S", code("size: s | m | l (m when left out)"), code(".frame(height:)"), code("Modifier.height()")],
          ["Progress bar", "Value", "0 to 100", "60", code("value, setValue()"), code("value:"), code("progress =")],
          ["Progress ring", "Tone", "Brand, Warning, Error, Neutral", "Brand", code("createProgressRing({ tone })"), code("tone:"), code("tone =")],
          ["Progress ring", "Size", "S, M, L", "S", code("size: s | m | l (m when left out)"), code("size:"), code("size =")],
          ["Progress ring", "Value", "Text", "80%", code("value: 80"), code("value:"), code("value =")],
          ["Progress ring", "Show value", "On, Off", "On", code("showValue"), code("showValue:"), code("showValue =")],
          ["Spend meter", "Status", "Normal, Near limit, Over limit, Frozen", "Normal", code("spent, limit. status only for Frozen"), code("spent:, limit:, status:"), code("spent =, limit =, status =")],
          ["Spend meter", "Label, Label (Arabic)", "Text", "Monthly limit, الحد الشهري", code("label, lang"), code("label:"), code("label =")],
          ["Spend meter", "Message, Message (Arabic)", "Text, for Frozen", "Frozen — spending is paused", "Set by lang", "Localized string", code("stringResource")],
          ["Stepper", "Step 1 to Step 5 (and Arabic)", "Text", "Recipient, Amount, Review, Approval, Confirm", code("createStepper({ steps })"), code("steps:"), code("steps =")],
          ["Stepper", "Count", "3, 4, 5", "3", "The length of steps", "The length of steps", "The length of steps"],
          ["Stepper", "Current", "1 to 5", "1", code("current, setCurrent()"), code("current:"), code("current =")],
          ["Progress checklist", "Title, Title (Arabic)", "Text", "Get your card ready, جهّز بطاقتك", code("createProgressChecklist({ title })"), code("title:"), code("title =")],
          ["Progress checklist", "Layout", "Vertical, Horizontal", "Vertical", code("layout"), code("layout:"), code("layout =")],
          ["Progress checklist", "Count", "3, 4, 5", "3", "The length of steps", "The length of steps", "The length of steps"],
          ["Checklist step", "Status", "Done, Current, Upcoming, Error, Scheduled", "Done", code("steps[].status"), code("steps:"), code("steps =")],
          ["Checklist step", "Title, Description (and Arabic)", "Text", "Activate your card", code("steps[].title, description"), code("steps:"), code("steps =")],
          ["Checklist step", "Show description, Show action, Show time", "On, Off", "On, On, Off", code("steps[].description, action, time"), code("steps:"), code("steps =")],
          ["Checklist step", "Show rail", "On, Off", "On", "Off on the last step", "Off on the last step", "Off on the last step"],
          ["Step marker", "Status, Number", "Done, Current, Upcoming, Error, Scheduled. Text", "Done, 1", code("createStepMarker({ status, number })"), "Part of the steps", "Part of the steps"],
          ["All except Ring and Marker", "Direction", "LTR, RTL", "LTR", code("dir on the page, lang"), code("layoutDirection"), code("LayoutDirection")],
        ]
      ));
      const platforms = section("Platforms", "One component, three implementations.");
      platforms.append(rowList([
        ["Web", "role progressbar with aria-valuenow, or aria-valuetext for money. The Stepper is an ordered list with aria-current=\"step\" and switches by its container width. Fills slide with --motion-standard."],
        ["iOS", "ProgressView(value:) with a custom style and an HStack stepper. Step 2 of 4 with segments on iPhone, full labels on iPad. Fills use .spring(duration: 0.3, bounce: 0) and fade under Reduce Motion."],
        ["Android", "LinearProgressIndicator with HALA DNA colours and a Row stepper. Segments on phones, labels from 840 dp. Fills use emphasized easing and honour the animator duration scale."],
      ]));
      panes.code.append(codeSection, mapping, platforms);

      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        spec("Bar heights", "S 4, M 8, L 12, radius/pill", "--progress-height-s / m / l, --radius-pill"),
        spec("Bar track", "background/sunken", "--background-sunken"),
        spec("Bar tones", "action/primary, and the solid colour of status warning, error and neutral", "--action-primary, --status-*-solid"),
        spec("Ring", "32, 56, 80. Line 4, 6, 8. Track chart/grid", "--size-sm, --space-56, --chart-grid"),
        spec("Ring value", "Mono/Caption 13 on M, Mono/Body 15 on L. None on S", "--type-mono-caption-size, --type-body-regular-size"),
        spec("Step marker", "24, Label/XSmall 13 SemiBold, check and cross 14", "--size-step-marker, --type-caption-size, --size-icon-badge-large"),
        spec("Marker, Current", "Line 2 in action/primary, number text/selected", "--stroke-focus, --action-primary, --text-selected"),
        spec("Marker, Upcoming", "Line 1.5 in border/default, number text/tertiary", "--border-width-step, --border-default, --text-tertiary"),
        spec("Marker, Done and Error", "action/primary, status/error/solid", "--action-primary, --status-error-solid"),
        spec("Marker, Scheduled", "status/scheduled border and text", "--status-scheduled-border, --status-scheduled-text"),
        spec("Stepper", "Gap 12, marker to label 8, line 2", "--space-12, --space-8, --stroke-focus"),
        spec("Stepper labels", "Label/Small 14. Done and Current text/primary, Current SemiBold, Upcoming text/tertiary", "--type-label-regular-size, --text-primary, --text-tertiary"),
        spec("Spend meter", "Gap 8. Label/Medium 15 SemiBold, amounts Number/Medium 15", "--space-8, --type-label-medium-size"),
        spec("Meter note", "Caption/Regular 13, icon 14, gap 4. Words text/secondary", "--type-caption-size, --size-icon-badge-large, --space-4, --text-secondary"),
        spec("Meter note tones", "status/warning/text, status/error/text, status/frozen/text", "--status-warning-text, --status-error-text, --status-frozen-text"),
        spec("Checklist", "Gap 16. Title/Small 18 Bold, count Caption/Regular 13 text/tertiary, bar S", "--space-16, --type-title-small-size, --type-caption-size"),
        spec("Checklist step", "Gap 12, content gap 4, 20 at the bottom. Line 2, 4 from the marker", "--space-12, --space-4, --space-20, --stroke-focus"),
        spec("Step title", "Label/Medium 15 SemiBold. Upcoming and Scheduled text/tertiary", "--type-label-medium-size, --text-tertiary"),
        spec("Step description", "Body/Small 14, text/secondary. Error status/error/text", "--type-body-small-size, --text-secondary, --status-error-text"),
        spec("Step time", "Mono/Caption 13, text/tertiary. Current text/selected", "--type-mono-caption-size, --text-tertiary, --text-selected"),
        spec("Step button", "Button S, 8 under the words. Secondary on Error", "--space-8, size: sm"),
        spec("Horizontal checklist", "16 between steps, 8 inside a step", "--space-16, --space-8"),
      ]));
      panes.specs.append(specs);

      const card = (step) => {
        const checklist = window.createProgressChecklist({ steps: [step, { title: "", status: "upcoming" }] });
        const only = el("ol", "pg-check-steps");
        only.append(checklist.querySelector(".pg-check-step"));
        only.querySelector(".pg-check-line")?.remove();
        return panel(only);
      };
      const both = (lang) => {
        const wrap = el("div", "pgd-ax-both");
        wrap.append(window.createStepper({ steps: STEPS[lang], current: 2, lang }), window.createSpendMeter({ spent: 12000, limit: 20000, lang }));
        return panel(wrap);
      };
      const pairs = [["Brand", "--action-primary"], ["Warning", "--status-warning-solid"], ["Error", "--status-error-solid"], ["Frozen", "--status-neutral-solid"]];
      const bar = (value, label) => {
        const wrap = el("div", "pgd-ax-bar");
        wrap.append(window.createProgressBar({ value, size: "m", label }));
        return wrap;
      };
      const ring = panel(window.createProgressRing({ value: 80, size: "l", label: "Savings goal" }));
      ring.classList.add("pgd-ax-ring");
      panes.accessibility.append(access("What progress must tell everyone.", [
        ["Bars and rings", "Both are progress bars for screen readers, with a name and a value from 0 to 100.",
          [[bar(60, "Upload"), "Bar", 'aria-valuenow="60"'], [ring, "Ring", 'aria-valuenow="80"']]],
        ["Spend meter", "It reads the amounts in Saudi riyals, not only a percentage.",
          [[panel(window.createSpendMeter({ spent: 18000, limit: 20000 })), "Screen readers say", "“18,000.00 of 20,000.00 Saudi riyals used”"]]],
        ["Steps", "The Stepper is a list. The current step is marked, and each marker reads its number and status.",
          [["done", 1, "“1, completed”"], ["current", 2, "“2, current”"], ["upcoming", 3, "“3, not started”"]].map(([status, number, value]) => [window.createStepMarker({ status, number }), status.charAt(0).toUpperCase() + status.slice(1), value])],
        ["Touch target", "Progress is read, not pressed. The only thing to press is the button in a step. In the app its tap area is at least 44 pt on iOS and 48 dp on Android.",
          [[card({ title: "Activate your card", description: "Tap Activate when the card arrives.", status: "current", action: "Activate" }), "Current step", "One button"]]],
        ["Words, not only colour", "Near limit and Over limit have an icon and words. Amber or red is never the only sign.",
          [[panel(window.createSpendMeter({ spent: 21200, limit: 20000 })), "Over limit", "Icon, words and amount"]]],
        ["Reduce motion", "With Reduce motion on, fills and markers change without movement.",
          [[bar(60, "Upload"), "Fill", "Jumps to its value"], [window.createStepMarker({ status: "done", number: 1 }), "Marker", "Fades, does not grow"]]],
        ["Contrast", "The fill on its track, measured from the tokens. A bar needs 3 : 1. Warning and Frozen are below that in Dark, so always write the amount or the percentage next to the bar.",
          pairs.flatMap(([name, text]) => ["light", "dark"].map((theme) => contrast({ text, fill: "--background-sunken", theme, need: 3, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: "●●●" }))),
          { wide: true, columns: 4 }],
        ["Arabic and RTL", "Steps run right to left and bars fill from the right. Rings and numbers never mirror. Amounts keep the Riyal sign and Western digits.",
          [[both("en"), "English", "Fills from the left"], [arabic(both("ar")), "العربية", "Fills from the right"]], { wide: true, stack: true }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The phones on Usage are whole screens, in English and in Arabic, and each spend meter has the name of its card."],
        ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Docs", "New Accessibility cards, a drawn Do and don’t, what each status means, Arabic for every meter and step status, default values with iOS and Android names, and every size checked against Figma."],
        ["2026-12-24", "Code", "The checklist title is bold, the title of a step that has not started is text/tertiary, only the current step has a green time, and the horizontal checklist has 16 between steps. All as in Figma."],
        ["2026-12-24", "Code", "With Reduce motion on, bars and rings jump to their value and no longer slide."],
        ["2026-12-24", "Code", "The icon of a meter that is near its limit is amber, like its words. Same change in Figma."],
        ["2026-12-23", "Code", "The empty parts of the phone stepper use border/default, so they show on every background. Same change in Figma."],
        ["2026-12-23", "Code", "The check mark on a finished step reads in the dark theme. Same change in Figma."],
        ["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
        ["2026-12-22", "Code", "The title of the current step is 15, like the other steps."],
        ["2026-12-14", "Code", "Added Progress ring, the Scheduled step status, the horizontal checklist and the Tablet stepper, all from Figma."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and Arabic under each group."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Empty states */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createEmptyState) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    size: "page",
    icon: "on",
    action: "on",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  function snippets() {
    const size = state.size;
    const icon = state.icon === "on";
    const action = state.action === "on";
    return {
      web: [
        "createEmptyState({",
        `  size: "${size}",`,
        '  title: "No transactions yet",',
        '  body: "Payments and transfers show up here as they happen.",',
        icon ? '  icon: "arrow-left-right",' : "  showIcon: false,",
        action ? '  action: "Send money",' : "  showAction: false,",
        action ? "  onAction: () => sendMoney()," : null,
        "});",
      ].filter(Boolean).join("\n"),
      ios: [
        'HalaEmptyState("No transactions yet",',
        '  message: "Payments and transfers show up here as they happen.",',
        icon ? "  icon: .transfers," : null,
        `  size: .${size}`,
        action ? ') {\n  HalaButton("Send money") { sendMoney() }\n}' : ")",
      ].filter(Boolean).join("\n"),
      android: [
        "HalaEmptyState(",
        '  title = "No transactions yet",',
        '  message = "Payments and transfers show up here as they happen.",',
        icon ? "  icon = R.drawable.transfers," : null,
        `  size = HalaEmptySize.${size === "page" ? "Page" : "Inline"},`,
        action ? '  action = { HalaButton(text = "Send money", onClick = onSendMoney) },' : null,
        ")",
      ].filter(Boolean).join("\n"),
    };
  }

  const codeNotes = {
    web: "Real API from components/empty-states/empty-states.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "empty-states",
    title: "Empty states",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4245-29065`,
    source: `${REPO}/components/empty-states`,
    fill(panes, api) {
      lightReset();

      function prop(label, items, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: "choice",
          size: "sm",
          label,
          options: items.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }

      function props() {
        api.props.replaceChildren(
          prop("Size", [["inline", "Inline"], ["page", "Page"]], "size"),
          prop("Show icon", [["on", "On"], ["off", "Off"]], "icon"),
          prop("Show action", [["on", "On"], ["off", "Off"]], "action"),
        );
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      const draw = atWork("empty-states", state, api, () => codeTab.refresh());

      const when = section("When to use");
      when.append(rowList([
        ["Use", "A list, table, chart or page has nothing to show: empty tables, filtered results, new dashboards, Activity, Updates, Cards before the first card."],
        ["Write", "Say what will appear and how to get it. One main action that creates the first item, and a second, quiet button only if it helps; for no search results offer “Clear filters” instead."],
        ["Where it goes", "Web: Inline inside a card, a list or a table body, and Page when the whole page is empty. Mobile: the same component, and Page fills the width of the screen."],
        ["Anatomy", "An icon tile, a title, one sentence and one main action. The tile is 40 inline and 56 on a page. The action is a small secondary button inline and a primary button on a page. The icon and the action can be off. The tile is neutral; when the state is a problem, it can take its status colour: red when loading failed, amber when access is missing, blue when offline."],
        ["Use something else", "Still loading: skeleton rows, and decide between empty and error only after the response. A value that failed to load: “—” with an error, never 0. Nothing the user can do: the same empty state without the action."],
      ]));
      const dodont = section("Do and don't", "Habits that make an empty screen useful.");
      const small = (options) => panel(window.createEmptyState({ lang: "en", ...options }));
      const bare = small({ title: "No data", showIcon: false, showAction: false });
      bare.querySelector(".es-state-body").remove();
      dodont.append(doDont(
        ["Say what will appear here and how to get it.", small()],
        ["Write only “No data” or leave a blank table.", bare]
      ));
      const ddList = el("div", "bd-dd");
      [
        ["Offer one main action that creates the first item. A second button is optional and quiet.", "Add two or three competing buttons."],
        ["For empty search or filter results, offer “Clear filters”.", "Show the first-use empty state when filters hid everything."],
      ].forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "bd-dd-item");
          const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          ddList.append(item);
        });
      });
      dodont.append(ddList);
      panes.overview.append(when, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      mapping.append(table(
        ["Figma property", "Values", "Default", "Web (createEmptyState)", "iOS", "Android"],
        [
          ["Size", "Inline, Page", "Inline", code("size: inline | page"), code("size:"), code("size =")],
          ["Title", "Text", "No transactions yet", code("title"), code("first value"), code("title =")],
          ["Title (Arabic)", "Text", "لا توجد عمليات بعد", code('title, lang: "ar"'), code("localized"), code("stringResource")],
          ["Body", "Text", "Payments and transfers show up here as they happen.", code("body"), code("message:"), code("message =")],
          ["Body (Arabic)", "Text", "\u200fستظهر هنا المدفوعات والتحويلات عند حدوثها.\u200f", code('body, lang: "ar"'), code("localized"), code("stringResource")],
          ["Show icon", "On, Off", "On", code("showIcon, icon"), code("icon:"), code("icon =")],
          ["Show action", "On, Off", "On", code("showAction, action, onAction"), code("HalaButton in the block"), code("action =")],
          ["Tile colour", "Neutral. The three problem colours are only in the code", "Neutral", code("tone: neutral | error | warning | info"), "Not named yet", "Not named yet"],
          ["Direction", "LTR, RTL", "LTR", code('lang: "ar"'), code("layoutDirection"), code("LayoutDirection")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Inline spacing", "gap 12, padding 24", code("--space-12, --space-24"), ok],
          ["Page spacing", "gap 16, padding 48", code("--space-16, --space-48"), ok],
          ["Title and sentence", "gap 4, centred", code("--space-4"), ok],
          ["Icon tile inline", "Nav, 40, radius 12, tile/neutral", code("--size-icon-tile-nav, --tile-neutral"), ok],
          ["Icon tile page", "Feature, 56, radius 16, tile/neutral", code("--size-icon-tile-feature, --tile-neutral"), ok],
          ["Inline text", "Label/Medium title, Body/Small body", code("--type-label-medium-size, --type-body-small-size"), ok],
          ["Page text", "Title/Medium title, Body/Regular body", code("--type-title-medium-size, --type-body-regular-size"), ok],
          ["Text colour", "title text/primary, body text/secondary", code("--text-primary, --text-secondary"), ok],
          ["Action inline", "Button Secondary S, 36 high", code('variant: "secondary", size: "sm"'), ok],
          ["Action page", "Button Primary M, 44 high", code('variant: "primary", size: "md"'), ok],
        ]
      ));
      panes.specs.append(specs);

      const act = (label, extra) => window.createButton({ label, variant: "secondary", size: "sm", ...extra });
      panes.accessibility.append(access("What an empty screen must do for everyone.", [
        ["Screen readers", "They read the title, the sentence, then the action. The icon is hidden, because the words already say it.",
          [[small(), "Reading order", "Title, sentence, action"]]],
        ["Why it is empty", "The words carry the reason, not the icon or its colour. No results, a first use and an error each have their own title and their own action.",
          [[small({ icon: "search", title: "No results", body: "Try another word, or clear the filters.", action: "Clear filters" }), "Filters hid everything", "Clear filters"]]],
        ["Action", "A real button with a clear verb. The label says what happens next, so it makes sense when it is read alone.",
          [[act("Send money"), "First use", "“Send money”"], [act("Clear filters"), "No results", "“Clear filters”"]]],
        ["Touch target", "The page action is 44 high. The inline action is 36, so on phones give each action a tap area of 44 × 44 pt on iOS and 48 × 48 dp on Android.",
          [[act("Send money", { variant: "primary", size: "md" }), "Page", "44 high"], [act("Send money"), "Inline", "36 high"]]],
        ["Focus (web)", "Tab goes straight to the action, and Enter or Space presses it. The icon and the words take no focus.",
          [[act("Send money", { variant: "primary", size: "md", state: "focus" }), "Focus ring", "2 px, always visible"]]],
        ["Arabic and RTL", "The layout is centred, so only the text changes. The action uses its RTL form.",
          [[arabic(panel(window.createEmptyState({ lang: "ar" }))), "العربية", "Same layout, Arabic words"]]],
        ["Contrast", "Measured from the tokens on a card. The title and the sentence need 4.5\u00a0:\u00a01, and the icon on its tile needs 3\u00a0:\u00a01.",
          ["light", "dark"].flatMap((theme) => [["Title", "--text-primary", "--background-primary", 4.5], ["Sentence", "--text-secondary", "--background-primary", 4.5], ["Icon", "--text-secondary", "--tile-neutral", 3]].map(([name, text, fill, need]) =>
            contrast({ text, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: name }))),
          { wide: true, columns: 3 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The mobile samples are whole phones with the real component, and every group has an Arabic sample. A second button is optional and quiet. The page says when the icon tile takes a status colour, and the large error codes are easier to read."],
       ["2026-12-24", "Docs", "Both sizes now show in a whole screen: Recent activity on Home, and Transactions on the first day."],
       ["2026-12-24", "Docs", "Accessibility is shown with real empty states. Do and don't has pictures. The property table has the Figma defaults and the iOS and Android names, and Specs shows what matches Figma."],
        ["2026-12-24", "Docs", "The button after an error says Try again everywhere. Same change in Figma."],
        ["2026-12-14", "Code", "Added the Empty state component from Figma; examples use the real Button and the Riyal sign."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and Inline and Page sizes."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Accordions */
(function () {
  const { build, el, atWork, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createAccordion) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    style: "card",
    icon: "on",
    subtitle: "on",
    meta: "on",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  const names = { divided: "Divided", card: "Card", compact: "Compact", grouped: "Grouped", detail: "Detail" };
  function snippets() {
    const style = names[state.style];
    const on = (key) => state.style === "card" && state[key] === "on";
    const [title, body] = { card: ["Card limits", ""], compact: ["Status", ""], detail: ["Details", ""] }[state.style] || ["How long do transfers take?", "Between Hala accounts: instantly. …"];
    const extra = (mark) => `${on("subtitle") ? `, subtitle${mark}"Daily, monthly, per payment"` : ""}${on("meta") ? `, meta${mark}"3 set"` : ""}${state.style === "detail" ? `, meta${mark}"Today, 12:41"` : ""}`;
    const inside = {
      card: `lines: [\n    { label: "Daily", amount: 5000 },\n    { label: "Monthly", amount: 20000 },\n    { label: "Per transaction", amount: 2500 },\n  ]`,
      compact: `options: [\n    { label: "Settled", checked: true },\n    { label: "Pending" },\n    { label: "Refunded" },\n    { label: "Declined" },\n  ]`,
      detail: `lines: [\n    { label: "From", value: "Main account •• 7519" },\n    { label: "Bank", value: "Al Rajhi Bank" },\n    { label: "Reference", value: "TRF-88213" },\n  ]`,
    }[state.style] || `body: "${body}"`;
    return {
      web: `createAccordion({ variant: "${state.style}", items: [{\n  title: "${title}"${extra(": ")}${on("icon") ? `, icon: "cards"` : ""}, open: true,\n  ${inside},\n}] });`,
      ios: `HalaAccordion(style: .${state.style}, title: "${title}"${extra(": ")}${on("icon") ? ", icon: .cards" : ""}) { … }`,
      android: `HalaAccordion(style = HalaAccordionStyle.${style}, title = "${title}"${extra(" = ")}${on("icon") ? ", icon = R.drawable.cards" : ""}) { … }`,
    };
  }

  const codeNotes = {
    web: "Real API from components/accordions/accordions.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  function rowList(rows) {
    const list = el("div", "studio-rows");
    rows.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      list.append(row);
    });
    return list;
  }

  build({
    page: "accordions",
    title: "Accordions",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4165-14`,
    source: `${REPO}/components/accordions`,
    fill(panes, api) {
      lightReset();

      function prop(label, list, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: "choice",
          size: "sm",
          label,
          options: list.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; if (key === "style") props(); draw(true); },
        }));
        return row;
      }

      function props() {
        const onOff = [["on", "On"], ["off", "Off"]];
        const rows = [prop("Style", Object.entries(names), "style")];
        if (state.style === "card") rows.push(prop("Show icon", onOff, "icon"), prop("Show subtitle", onOff, "subtitle"), prop("Show meta", onOff, "meta"));
        api.props.replaceChildren(...rows);
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      const draw = atWork("accordions", state, api, () => codeTab.refresh());

      const when = section("When to use", "Accordions hide content. Use them only when hiding helps people scan.");
      when.append(rowList([
        ["FAQs and help", "Many questions where people look for one answer. Divided style, one open at a time."],
        ["Settings groups", "Related controls behind a clear summary. Card style, several open."],
        ["Filters", "Long filter lists in a drawer or bottom sheet. Compact style with counts."],
        ["Secondary details", "Fees, approvals and references in transaction details. Main facts stay visible above."],
        ["Where it goes", "Web: Divided on help pages, Card in settings and forms, Compact in filter drawers and sidebars. Mobile: Grouped for help, Detail for transaction details."],
        ["Anatomy", "A header with a title and a chevron, and a panel that opens under it. A Card header can also have an icon tile, a subtitle and a meta badge."],
        ["Use something else", "Moving between pages is Tabs or the Sidebar. One or two short items need no accordion, so just show them."],
      ]));
      const dodont = section("Do and don't", "Four habits for accordions.");
      const inner = window.createAccordion({ variant: "card", items: [{ title: "Online", open: true, content: window.createAccordion({ variant: "card", items: [{ title: "Per payment", lines: [{ label: "Limit", amount: 2500 }] }] }) }] });
      const rules = [
        ["Write titles people scan for: “Card limits”, not “More”. Summarise in the subtitle or meta.", "Hide the primary action or required fields inside a collapsed section."],
        ["Open the most relevant section by default, e.g. the one with an error.", "Nest accordions more than one level."],
        ["Keep the open state when the user leaves and comes back.", "Use an accordion for 1–2 short items; just show them."],
        ["Pick one style per page: Divided, Card or Compact.", "Use accordions as navigation between pages; use tabs or the sidebar."],
      ];
      dodont.append(doDont(
        [rules[1][0], window.createAccordion({ variant: "card", items: [
          { title: "Card limits", open: true, lines: [{ label: "Daily", amount: 5000 }, { label: "Monthly", amount: 20000 }] },
          { title: "Where it works", lines: [{ label: "Online", value: "On" }] },
        ] })],
        [rules[1][1], window.createAccordion({ variant: "card", items: [{ title: "Card limits", open: true, content: inner }] })],
      ));
      const ddList = el("div", "bd-dd");
      rules.filter((rule) => rule !== rules[1]).forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "bd-dd-item");
          const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          ddList.append(item);
        });
      });
      dodont.append(ddList);
      panes.overview.append(when, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      mapping.append(table(
        ["Figma property", "Values", "Default", "Web (createAccordion, items[])", "iOS", "Android"],
        [
          ["Style", "Divided, Card, Compact, Grouped, Detail", "Divided", code("variant"), code("style:"), code("style =")],
          ["State", "Collapsed, Hover, Focus, Expanded, Loading, Disabled", "Collapsed", code("open, loading, disabled"), code(".disabled(), isLoading"), code("enabled, loading")],
          ["Title", "Text", "How long do transfers take?", code("title"), code("title:"), code("title =")],
          ["Body", "Text", "Between Hala accounts: instantly.", code("body, lines, options"), code("content closure"), code("content lambda")],
          ["Show subtitle + Subtitle", "On / Off, text", "On", code("subtitle"), code("subtitle:"), code("subtitle =")],
          ["Show meta + Meta", "On / Off, text", "On", code("meta"), code("meta:"), code("meta =")],
          ["Aside", "Text (Detail)", "Today, 09:30", code("meta"), code("meta:"), code("meta =")],
          ["Show icon", "On / Off", "On", code("icon"), code("icon:"), code("icon =")],
          ["Title, Body, Subtitle, Aside (Arabic)", "Text", "كم تستغرق التحويلات؟", code("the same, when lang is ar"), code("localized string"), code("stringResource")],
          ["Direction", "LTR, RTL", "LTR", code("dir on the page"), code("layoutDirection"), code("LayoutDirection")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values. Web and mobile use the same parts at different sizes.");
      const ok = { text: "✓", className: "studio-ok" };
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Header height", "56 (Divided, Card, Grouped, Detail), 44 (Compact)", code("--space-56, --size-control"), ok],
          ["Header padding", "Divided space/4, Card space/12, Compact 0, Grouped 0, Detail space/16", code("--space-4, --space-12, --space-16"), ok],
          ["Header gap", "space/12 (space/8 in Compact)", code("--space-12, --space-8"), ok],
          ["Title, closed", "Divided and Grouped: Body/Medium 16. Card and Detail: Label/Medium 15 SemiBold (16 on mobile). Compact: Overline 11, capitals", code("--type-body-medium-size, --type-label-medium-size, --type-overline-size"), ok],
          ["Title, open", "Divided and Grouped change to Label/Medium 15 SemiBold (16 on mobile)", code("--type-label-medium-size"), ok],
          ["Subtitle", "Caption 13, text/secondary (Card only)", code("--type-caption-size"), ok],
          ["Icon tile", "36, radius 12, icon 20 (Card only)", code("--size-icon-tile-default, --size-icon-default"), ok],
          ["Meta badge and count", "20 high on background/sunken. Padding space/8 on the badge, space/4 on the count", code("--space-20, --background-sunken"), ok],
          ["Chevron", "18. Compact 16. Grouped 16 on a 28 circle that is background/inverse when open", code("--size-icon-small, --size-icon-inline, --size-icon-feature"), ok],
          ["Corner radius", "Card 16, Detail 20", code("--radius-16, --radius-20"), ok],
          ["Card border", "border/default, border/strong when open", code("--border-default, --border-strong"), ok],
          ["Open panel", "Padding top, right, bottom, left: Divided 0/4/16/4, Card 4/16/16/56, Compact 0/0/12/0, Grouped 0/0/20/0, Detail 0/16/8/16", code("--space-4, --space-16, --space-56"), ok],
          ["Rows inside", "Padding space/12, border/quiet line between rows, Body/Small 14", code(".accordion-line"), ok],
          ["Focus", "Focus/Ring: 2 px ring, 4 px gap", code("--focus-ring, offset --space-4"), ok],
          ["Loading", "Ring 12, before the chevron", code("--space-12"), ok],
          ["Disabled", "The whole row at opacity/45", code("--opacity-45"), ok],
        ]
      ));
      const moves = section("Motion and layout", "How the panel opens, and the space around the accordion on a phone.");
      moves.append(table(
        ["Property", "Web", "Mobile"],
        [
          ["Opening and closing", "350 ms, height and chevron together", "350 ms and a light haptic"],
          ["Screen padding", "Follows the page", "16"],
        ]
      ));
      panes.specs.append(specs, moves);

      const limits = (more = {}) => ({ title: "Card limits", subtitle: "Daily and monthly", icon: "cards", lines: [{ label: "Daily", amount: 5000 }, { label: "Monthly", amount: 20000 }], ...more });
      const limitsAr = (more = {}) => ({ title: "حدود البطاقة", subtitle: "يومي وشهري", icon: "cards", lines: [{ label: "يومي", amount: 5000 }, { label: "شهري", amount: 20000 }], ...more });
      const question = (more = {}) => ({ title: "How long do transfers take?", body: "Between Hala accounts: instantly.", ...more });
      const one = (variant, item) => window.createAccordion({ variant, items: [item] });
      const header = (node) => node.querySelector(".accordion-trigger");
      const closed = one("card", limits());
      const opened = one("card", limits({ open: true }));
      const busy = one("divided", question({ state: "loading" }));
      const mark = (inverse) => {
        const node = window.drawAccordionIcon("expand");
        if (inverse) node.style.color = "inherit";
        return node;
      };
      const pairs = [["Title", "--text-primary", "--background-primary", 4.5], ["Subtitle", "--text-secondary", "--background-primary", 4.5], ["Badge", "--text-secondary", "--background-sunken", 4.5], ["Chevron", "--text-secondary", "--background-sunken", 3, true]];
      panes.accessibility.append(access("What the header must do for everyone.", [
        ["Touch target", "The whole header is one button, so a finger can hit any part of it. A Compact header is 44 high. Give it 48 dp in an Android app.",
          [[panel(one("divided", question())), "Header", "56 high, full width"], [panel(one("compact", { title: "Status" })), "Compact header", "44 high, full width"]], { stack: true }],
        ["Focus (web)", "Tab reaches each header. Enter or Space opens and closes it. Arrow Up and Arrow Down move between headers. The ring sits outside the row, 4 px away from it.",
          [[one("card", limits({ state: "focus" })), "Focus ring", "2 px, on the whole card"]]],
        ["Screen readers", "The header is a button that says if the section is open, and it controls its panel. The panel is a region named after the title.",
          [[closed, "Closed", `aria-expanded="${header(closed).getAttribute("aria-expanded")}"`], [opened, "Open", `aria-expanded="${header(opened).getAttribute("aria-expanded")}"`]], { stack: true }],
        ["Loading and disabled", "A loading header says it is busy and still opens. A disabled header cannot be reached or pressed, and the whole row fades. Say why in the subtitle.",
          [[panel(busy), "Loading", `aria-busy="${header(busy).getAttribute("aria-busy")}"`], [panel(one("divided", question({ state: "disabled" }))), "Disabled", "disabled, 45% opacity"]], { stack: true }],
        ["Closed content", "Nothing inside a closed panel can be focused or read, so nobody lands on a hidden control. Never hide a required field there.",
          [[panel(one("compact", { title: "Status", options: [{ label: "Settled", checked: true }] })), "Panel", 'inert, aria-hidden="true"'], [panel(one("compact", { title: "Status", open: true, options: [{ label: "Settled", checked: true }] })), "Open panel", "Its checkbox can be reached"]], { stack: true }],
        ["Arabic and RTL", "The chevron moves to the left and the icon tile to the right. Card content is indented from the right. Amounts keep the riyal sign on the left.",
          [[one("card", limits({ open: true })), "English", "Tile left, chevron right"], [arabic(one("card", limitsAr({ open: true }))), "العربية", "Tile right, chevron left"]], { stack: true }],
        ["Contrast", "Words need 4.5 : 1 and the chevron needs 3 : 1. Measured from the tokens.",
          ["light", "dark"].flatMap((theme) => pairs.map(([name, text, fill, need, icon]) =>
            contrast({ text, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: icon ? mark(true) : "Aa" }))),
          { wide: true, columns: 4 }],
        ["Reduce Motion", "The panel and the chevron move for 350 ms. With Reduce Motion on, the section opens at once. The loading ring keeps turning, because it says that something is happening.",
          [[panel(one("divided", question({ open: true }))), "Normal", "350 ms"], [panel(one("divided", question({ open: true }))), "Reduce Motion", "Opens at once"], [panel(one("divided", question({ state: "loading" }))), "Loading ring", "Keeps turning"]], { wide: true, stack: true }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "A narrow Card keeps the 12 gap, with the badge and the chevron in the middle of the row, like Figma. A long subtitle takes a second line."],
        ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Docs", "Accessibility is now shown with the real component: touch, focus, screen readers, contrast, Arabic and Reduce Motion. A drawn Do and Don't, the default of every Figma property with its iOS and Android name, and specs checked against Figma."],
        ["2026-12-24", "Code", "Compact follows Figma: no side padding on the header, a round count for one digit, and 8 between a checkbox and its label."],
        ["2026-12-24", "Code", "A loading header tells screen readers that it is busy."],
        ["2026-12-23", "Code", "The loading ring keeps turning with Reduce Motion. Text inside a Card item lines up with its title."],
        ["2026-12-23", "Code", "The loading ring is the same one as in Loading, like Figma."],
        ["2026-12-22", "Code", "Focus is the 2 px green ring with a 4 px gap, like Figma."],
        ["2026-12-14", "Code", "Sizes, type, meta badge and rows follow the Figma Accordion item; amounts use the Riyal sign."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and a states matrix."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Lists */
(function () {
  const { build, el, atWork, codeBlock, table, section, access, target, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createProductRow) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    component: "item",
    lines: "2",
    flow: "out",
    density: "default",
    kind: "select",
    quantity: "more",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  function snippets() {
    const c = state.component;
    if (c === "item") {
      const web = state.platform === "web";
      const [name, sub, meta] = web ? ["Nour Trading Co", "Al Rajhi Bank · •• 6080", "Last paid 12 Oct"] : ["Approve transfer to Almarai", "Faisal A. needs your approval · 2 min", "Today"];
      const more = (join) => `${state.lines === "1" ? "" : `, ${join("subtitle")}"${sub}"`}${state.lines === "3" ? `, ${join("meta")}"${meta}"` : ""}`;
      const line = (key, value) => (value ? `\n  ${key} = "${value}",` : "");
      return {
        web: `createListItem({ title: "${name}"${more((key) => `${key}: `)}, leading: ${web ? `{ initials: "NT", tone: 3 }` : `{ icon: "notifications" }`}, onClick });`,
        ios: `NavigationLink(value: Route.${web ? "payee" : "approval"}) {\n  HalaListItem(title: "${name}"${more((key) => `${key}: `)}, ${web ? `initials: "NT"` : "icon: .notifications"})\n}`,
        android: `HalaListItem(\n  title = "${name}",${line("subtitle", state.lines !== "1" && sub)}${line("meta", state.lines === "3" && meta)}\n  ${web ? `initials = "NT"` : "icon = R.drawable.notifications"},\n  onClick = ${web ? "onPickPayee" : "onOpenApproval"},\n)`,
      };
    }
    if (c === "tx") {
      const [label, tone] = { in: ["Settled", "settled"], out: ["Pending", "pending"], declined: ["Declined", "declined"] }[state.flow];
      return {
        web: `createTransactionRow({\n  merchant: "Al Baik", detail: "12:41 · mada •• 3301", amount: 86.25,\n  flow: "${state.flow}", density: "${state.density}",\n  status: { label: "${label}", tone: "${tone}" },\n});`,
        ios: `HalaTransactionRow(\n  merchant: "Al Baik",\n  detail: "12:41 · mada •• 3301",\n  amount: 86.25,\n  flow: .${state.flow},\n  density: .${state.density}\n)`,
        android: `HalaTransactionRow(\n  merchant = "Al Baik",\n  detail = "12:41 · mada •• 3301",\n  amount = "86.25".toBigDecimal(),\n  flow = HalaFlow.${state.flow[0].toUpperCase() + state.flow.slice(1)},\n  density = HalaDensity.${state.density[0].toUpperCase() + state.density.slice(1)},\n)`,
      };
    }
    if (c === "stepper") {
      const [count, min, max] = { one: [1], more: [2], min: [1, 1], max: [10, undefined, 10] }[state.quantity];
      return {
        web: `createQuantityStepper({ quantity: ${count}${min ? `, min: ${min}` : ""}${max ? `, max: ${max}` : ""}, label: "Smart POS", onChange, onRemove });`,
        ios: `HalaQuantityStepper(value: $quantity, in: ${min ?? 0}...${max ?? 99})`,
        android: `HalaQuantityStepper(\n  value = quantity,\n  range = ${min ?? 0}..${max ?? 99},\n  onValueChange = { quantity = it },\n)`,
      };
    }
    const cart = state.kind === "cart";
    return {
      web: `createProductRow({ kind: "${state.kind}", name: "Smart POS", sub: "Prints receipts", ${cart ? `price: 198, unitPrice: 99, unitLabel: "per month", quantity: 2` : "price: 99, selected: true"} });`,
      ios: `HalaProductRow(kind: .${state.kind}, name: "Smart POS", sub: "Prints receipts", price: ${cart ? "198, unitPrice: 99" : "99"})`,
      android: `HalaProductRow(\n  kind = HalaProductKind.${cart ? "Cart" : "Select"},\n  name = "Smart POS",\n  sub = "Prints receipts",\n  price = ${cart ? "198" : "99"}.toBigDecimal(),${cart ? "\n  unitPrice = 99.toBigDecimal()," : ""}\n)`,
    };
  }

  const codeNotes = {
    web: "Real API from components/lists/lists.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  function rowList(rows) {
    const list = el("div", "studio-rows");
    rows.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      list.append(row);
    });
    return list;
  }

  build({
    page: "lists",
    title: "Lists",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4319-41029`,
    source: `${REPO}/components/lists`,
    fill(panes, api) {
      lightReset();

      function prop(label, list, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: "choice",
          size: "sm",
          label,
          options: list.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; if (key === "component") props(); draw(true); },
        }));
        return row;
      }

      function props() {
        const rows = [prop("Component", [["item", "List item"], ["tx", "Transaction row"], ["product", "Product row"], ["stepper", "Quantity stepper"]], "component")];
        if (state.component === "item") rows.push(prop("Lines", [["1", "1"], ["2", "2"], ["3", "3"]], "lines"));
        if (state.component === "tx") rows.push(prop("Flow", [["in", "In"], ["out", "Out"], ["declined", "Declined"]], "flow"), prop("Density", [["default", "Default"], ["compact", "Compact"]], "density"));
        if (state.component === "product") rows.push(prop("Kind", [["select", "Select"], ["cart", "Cart"]], "kind"));
        if (state.component === "stepper") rows.push(prop("Quantity", [["one", "One"], ["more", "More"], ["min", "Min"], ["max", "Max"]], "quantity"));
        api.props.replaceChildren(...rows);
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      const draw = atWork("lists", state, api, () => codeTab.refresh());

      const which = section("Which one to use", "Seven parts cover every list.");
      which.append(table(
        ["Component", "When", "Where"],
        [
          ["List item", "Settings, menus, accounts, inbox: any row that opens something or shows a value.", "Mobile lists and web cards, panels and drawers."],
          ["Transaction row", "Money movement in activity feeds.", "Home recent activity, Transactions, card detail."],
          ["Day header", "Above each day’s group of transactions.", "Transaction lists, web and mobile."],
          ["Detail row", "Key and value pairs inside a detail sheet, drawer or receipt.", "Transaction detail, card details, receipts."],
          ["Transaction detail", "The content of a transaction once it is opened.", "A bottom sheet on mobile, the Read drawer on web."],
          ["Product row and card", "A product in a list, cart or grid.", "Lite Mode products, Sales Channels catalogue, POS."],
          ["Quantity stepper", "How many of one product.", "Inside Product row and card, or on its own next to a price."],
        ]
      ));
      const place = section("When to use", "The same rows work on web and mobile. Only the container changes.");
      place.append(rowList([
        ["Where it goes", "Web: in cards, panels and drawers. A row opens its details beside the list or in the Read drawer. Mobile: edge to edge under the top bar. A row opens a bottom sheet or a new screen."],
        ["Anatomy", "An icon tile or avatar, a title with up to two lines under it, and one thing at the end: a value, a status, an amount, a button, a chevron or a check."],
        ["Use something else", "Many columns to compare is a Data table. Sections that open in place are an Accordion. Actions for one item are a Row menu or an Action sheet."],
      ]));
      const dodont = section("Do and don't", "Habits that keep lists easy to scan.");
      const pay = (merchant, detail, amount, flow = "out") => window.createTransactionRow({ merchant, detail, amount, flow });
      const rules = [
        ["Group transactions by day and show the day's total in the header.", "Mix dates inside one long ungrouped list."],
        ["Show the amount with the Riyal sign and its + / − sign at the end of the row.", "Write the currency as letters, colour-code without a sign, or mirror the digits in Arabic."],
        ["Use Compact rows for dense feeds and Default when status matters.", "Hide a Declined status in a Compact row; it must stay visible."],
        ["Build rows from List item. Transaction row and settings rows are presets of it.", "Draw a one-off row with its own padding and type for a single screen."],
      ];
      dodont.append(doDont(
        [rules[0][0], panel(window.createList({ label: "Transactions", items: [
          window.createListHeader({ label: "Today · 19 Oct", total: -8163.75 }),
          pay("Almarai Supply Co.", "10:05 · Transfer", 8250),
          pay("Al Baik · Olaya", "12:41 · mada •• 3301", 86.25, "in"),
          window.createListHeader({ label: "Yesterday · 18 Oct", total: -38.5 }),
          pay("Careem", "08:44 · mada •• 3301", 38.5),
        ] }))],
        [rules[0][1], panel(window.createList({ label: "Transactions", items: [
          pay("Al Baik · Olaya", "19 Oct · mada •• 3301", 86.25, "in"),
          pay("Careem", "18 Oct · mada •• 3301", 38.5),
          pay("Almarai Supply Co.", "19 Oct · Transfer", 8250),
          pay("STC Pay top-up", "17 Oct · Visa •• 3399", 300),
        ] }))],
      ));
      const ddList = el("div", "bd-dd");
      rules.slice(1).forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "bd-dd-item");
          const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          ddList.append(item);
        });
      });
      dodont.append(ddList);
      panes.overview.append(which, place, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma properties and the code that sets them.");
      mapping.append(table(
        ["Figma component", "Figma property", "Values", "Default", "Web (createX)", "iOS", "Android"],
        [
          ["List item", "Lines", "1, 2, 3", "1", code("title, subtitle, meta"), code("title:, subtitle:, meta:"), code("title =, subtitle =")],
          ["", "State", "Default, Hover, Pressed, Focus, Disabled", "Default", code("disabled"), code(".disabled()"), code("enabled =")],
          ["", "Show leading + Leading", "On / Off. Icon tile, Avatar, Logo", "On, Icon tile", code("leading: { icon }"), code("icon:"), code("icon =")],
          ["", "Show card", "On / Off. A small bank card in place of the icon", "Off", code("leadingNode"), code("leading:"), code("leading =")],
          ["", "Show value + Value", "On / Off, text", "Off", code("value"), code("value:"), code("value =")],
          ["", "Show status", "On / Off. Status badge", "Off", code("status"), code("status:"), code("status =")],
          ["", "Show amount", "On / Off. Amount text", "Off", code("amount, masked"), code("amount:"), code("amount =")],
          ["", "Show action", "On / Off. Icon button", "Off", code("action"), code("action:"), code("action =")],
          ["", "Show trailing", "On / Off. Chevron", "On", code("trailing"), code("NavigationLink"), code("onClick =")],
          ["Transaction row", "Flow", "In, Out, Declined", "In", code("flow"), code("flow:"), code("flow =")],
          ["", "Density", "Default, Compact", "Default", code("density"), code("density:"), code("density =")],
          ["", "State", "Default, Hover, Pressed, Focus, Disabled", "Default", code("disabled"), code(".disabled()"), code("enabled =")],
          ["", "Merchant, Detail", "Text", "Al Baik · Olaya", code("merchant, detail"), code("merchant:, detail:"), code("merchant =, detail =")],
          ["", "Show status", "On / Off. Status badge", "On", code("status"), code("status:"), code("status =")],
          ["", "Leading", "Avatar, Icon tile", "Avatar", code("initials, icon"), code("initials:, icon:"), code("initials =, icon =")],
          ["Day header", "Sticky", "On / Off", "Off", code("sticky"), code(".listStyle(.plain)"), code("stickyHeader")],
          ["", "Label", "Text", "TODAY · 19 OCT", code("label"), code("Section title"), code("text =")],
          ["", "Show total", "On / Off", "On", code("total"), code("total:"), code("total =")],
          ["Detail row", "Style", "Text, Mono, Amount, Total", "Text", code("style"), code("style:"), code("style =")],
          ["", "Label, Value", "Text", "Date", code("label, value"), code("label:, value:"), code("label =, value =")],
          ["Transaction detail", "Merchant", "Text", "Al Baik · Olaya", code("merchant"), code("merchant:"), code("merchant =")],
          ["", "Show actions", "On / Off", "On", code("actions"), code("actions:"), code("actions =")],
          ["Product row", "Kind", "Select, Cart", "Select", code("kind"), code("kind:"), code("kind =")],
          ["", "Selected", "On / Off", "Off", code("selected"), code("isSelected:"), code("selected =")],
          ["", "Name, Show sub + Sub", "Text", "Croissant, Butter", code("name, sub"), code("name:, sub:"), code("name =, sub =")],
          ["", "Show image", "On / Off", "On", "Always on", code("image:"), code("image =")],
          ["", "Price changed", "On / Off. The old price, struck through", "Off", code("oldPrice"), code("oldPrice:"), code("oldPrice =")],
          ["", "Show unit price + Unit label", "On / Off, text", "Off, each", code("unitPrice, unitLabel"), code("unitPrice:"), code("unitPrice =")],
          ["", "Show status", "On / Off. Status badge", "Off", code("status"), code("status:"), code("status =")],
          ["Product card", "State", "Default, In cart, Unavailable", "Default", code("state: default | cart"), code("state:"), code("state =")],
          ["", "Name, Show sub + Sub", "Text", "Croissant, Butter", code("name, sub"), code("name:, sub:"), code("name =, sub =")],
          ["Quantity stepper", "Quantity", "One, More, Min, Max", "One", code("quantity, min, max"), code("value:, in:"), code("value =, range =")],
          ["", "Count", "Text", "1", code("quantity"), code("value:"), code("value =")],
          ["", "Surface", "Raised, Sunken", "Raised", code("surface (sunken if empty)"), code("surface:"), code("surface =")],
          ["All", "Every text property (Arabic)", "Text", "إعدادات البطاقة", code("same option, Arabic text"), code("localized string"), code("stringResource")],
          ["", "Direction", "LTR, RTL", "LTR", code("dir on the page"), code("layoutDirection"), code("LayoutDirection")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(
        ["Spec", "Figma (HALA DNA)", "Code", "Match"],
        [
          ["Row", "At least 56 high, padding 12 / 16, gap 12, radius 12", code("--space-56, --space-12, --space-16, --radius-12"), ok],
          ["Row height", "68 with two lines, 86 with three", code("--gap-list-lines"), ok],
          ["Compact row", "48 high, padding 8 / 16, avatar 32", code("--space-48, --space-8"), ok],
          ["Leading", "Icon tile 36, radius 12, icon 20. Avatar 38, Compact 32", code("--size-list-tile, --size-avatar-m"), ok],
          ["Title, subtitle, meta", "Body/Medium 16, Body/Small 14, Caption 13. 2 between the lines", code("--type-body-medium-size, --type-body-small-size"), ok],
          ["Chevron", "20, text/tertiary", code("--text-tertiary"), ok],
          ["Focus", "2 px line inside the row, action/primary", code("--focus-ring, --action-primary"), ok],
          ["Disabled", "Words at text/disabled. The icon tile, avatar and badge at opacity/45", code("--text-disabled, --opacity-45"), ok],
          ["Transaction end", "Amount S, badge S under it, gap 4. Amount XS in Compact", code("--space-4"), ok],
          ["Declined", "Amount in text/secondary, struck through", code('kind: "muted"'), ok],
          ["Day header", "Overline 11, padding 16 / 16 / 8. Total is Amount XS", code("--type-overline-size"), ok],
          ["Sticky day header", "Padding 8 / 16 on background/canvas, border/default line under it", code("--background-canvas, --border-default"), ok],
          ["Detail row", "Padding 12, gap 16, border/quiet line", code("--space-12, --border-quiet"), ok],
          ["Total row", "Padding 16 / 0 / 12, Title/Small 18, Amount M, no line", code("--type-title-small-size"), ok],
          ["Transaction detail", "Padding 8 / 20 / 20, gap 20, avatar 56, Title/Medium 20, Amount L, buttons 52", code("--size-avatar-l, --type-title-medium-size"), ok],
          ["Product row", "Padding 12 / 16, gap 12, checkbox 18, image 48 with radius 12", code("--size-check, --space-48"), ok],
          ["Product row corners", "None", code("--radius-12"), ""],
          ["Product card", "Radius 16, image 128 high, padding 12, name Label/Medium 15, add button 36", code("--radius-16, --size-list-tile"), ok],
          ["Product card width", "165", code("--space-56 × 3 = 168"), ""],
          ["Product card in cart", "1.5 line, action/primary", code("--stroke-focus, --action-primary"), ok],
          ["Product card unavailable", "Image at 48%, words at text/secondary", code("--opacity-45, --text-secondary"), ""],
          ["Quantity stepper", "Pill 36, buttons 28, gap 8, padding 4. Raised has Shadow/Floating", code("--space-28, --space-8, --shadow-2"), ok],
          ["Stepper button at its limit", "opacity/45, no shadow", code("--opacity-45, --shadow-0"), ok],
        ]
      ));
      const platforms = section("Platforms", "Same names and anatomy on Web, iOS and Android. Interaction follows the platform.");
      platforms.append(table(
        ["Platform", "Components", "Notes"],
        [
          ["Web", "List, List item, Transaction row, List header, Detail row", "44 px min target · hover and focus ring · ul/li with role list · rows are buttons or links · Detail rows are dl/dt/dd"],
          ["iOS", "List (.plain / .insetGrouped), same component names", "44 pt min target · swipe actions with .swipeActions · Section headers pin on scroll"],
          ["Android", "LazyColumn with ListItem, same component names", "48 dp min target (Compact stays 48) · stickyHeader for days · ripple on press"],
        ]
      ));
      panes.specs.append(specs, platforms);

      const badges = { pending: { label: "Pending", tone: "pending", icon: true }, settled: { label: "Settled", tone: "settled", icon: true }, declined: { label: "Declined", tone: "declined", icon: true } };
      const tx = (more = {}) => window.createTransactionRow({ merchant: "Nour", detail: "09:30", amount: 25000, flow: "out", status: badges.pending, ...more });
      const setting = (more = {}) => window.createListItem({ title: "Cards", subtitle: "Limits and PIN", leading: { icon: "cards" }, ...more });
      const more = () => window.createQuantityStepper({ quantity: 1 }).querySelector(".list-step-more");
      /* What a screen reader says for a row: hidden parts are skipped, and an amount is read by its label. */
      const spoken = (node) => [...node.children].flatMap((child) => {
        if (child.getAttribute("aria-hidden") === "true") return [];
        if (child.hasAttribute("aria-label")) return [child.getAttribute("aria-label")];
        const inside = spoken(child);
        return inside.length ? inside : [child.textContent];
      }).filter(Boolean);
      const opens = setting({ onClick() {} });
      const facts = setting({ value: "On" });
      const read = tx();
      const hidden = window.createListItem({ title: "Main", leading: { icon: "wallet" }, amount: 25000, masked: true });
      const tick = window.createProductRow({ name: "Croissant", price: 18, selected: true }).querySelector(".list-check");
      const steps = window.createQuantityStepper({ quantity: 2 });
      const stepName = (index) => steps.querySelectorAll(".list-step")[index].getAttribute("aria-label");
      const pairs = [["Title", "--text-primary", "--background-primary"], ["Subtitle", "--text-secondary", "--background-primary"], ["Money in", "--text-selected", "--background-primary"], ["Selected title", "--text-selected", "--background-selected"], ["Title on hover", "--text-primary", "--background-hover"]];
      panes.accessibility.append(access("What a list must do for everyone.", [
        ["Touch target", "The whole row takes the tap: 56 high or more, and 48 in Compact. The stepper buttons and the checkbox look small, so their tap area is larger than the drawing.",
          [[target(more(), "ios"), "iOS", "44 × 44 pt"], [target(more(), "android"), "Android", "48 × 48 dp"]]],
        ["Focus (web)", "Tab moves between rows and Enter opens one. The ring sits inside the row, so a list never cuts it. A disabled row cannot be focused.",
          [[panel(setting({ state: "focus" })), "Focus ring", "2 px, inside the row"]]],
        ["Screen readers", "The rows sit in a list with role list. A row that opens something is a button or a link. A row that only shows a value is plain text.",
          [[panel(opens), "Opens something", `role ${opens.tagName.toLowerCase()}`], [panel(facts), "Only shows a value", "Plain text"]], { stack: true }],
        ["Reading order", "VoiceOver reads title, subtitle, amount, then status. TalkBack merges the row into one item. The avatar is skipped.",
          [[panel(read), "Screen readers say", `“${spoken(read).join(", ")}”`]]],
        ["Hidden amounts", "When the balance is hidden, the digits turn into dots, and screen readers do not say the amount.",
          [[panel(hidden), "Screen readers say", `“${spoken(hidden).join(", ")}”`]]],
        ["Checkbox and stepper", "The checkbox is named after the product. The stepper is a group, each button has a name, and a new number is read out.",
          [[tick, `Checkbox “${tick.getAttribute("aria-label")}”`, `aria-checked="${tick.getAttribute("aria-checked")}"`], [steps, steps.getAttribute("aria-label"), `“${stepName(0)}”, “${stepName(1)}”`]]],
        ["Not by colour alone", "Money in has a plus, money out has a minus. A declined payment is struck through and keeps its badge.",
          [[panel(tx({ merchant: "Al Baik", detail: "12:41", amount: 86.25, flow: "in", status: badges.settled })), "In", "Plus sign"], [panel(tx()), "Out", "Minus sign"], [panel(tx({ merchant: "Jarir", amount: 1249, flow: "declined", status: badges.declined })), "Declined", "Line and badge"]], { wide: true, stack: true }],
        ["Arabic and RTL", "The row starts from the right and the chevron flips. Amounts keep Latin digits, left to right, with the sign before the number.",
          [[panel(setting({ onClick() {} }), tx()), "English", "Starts on the left"], [arabic(panel(
            setting({ title: "البطاقات", subtitle: "الحدود", onClick() {} }),
            tx({ merchant: "نور للتجارة", status: { label: "معلّق", tone: "pending", icon: true } }),
          )), "العربية", "Starts on the right"]], { wide: true, stack: true }],
        ["Contrast", "Every word needs 4.5 : 1. Measured from the tokens. Disabled rows are faded on purpose.",
          ["light", "dark"].flatMap((theme) => pairs.map(([name, text, fill]) =>
            contrast({ text, fill, theme, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}` }))),
          { wide: true, columns: 5 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "A hidden card number keeps its dots before the digits in an Arabic row."],
       ["2026-12-24", "Code", "A day header with a negative total shows its minus. A compact row keeps its status and amount on one line. The dots and digits of a card stay together."],
        ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Docs", "Accessibility is now shown with real rows: touch, focus, reading order, hidden amounts, contrast and Arabic. A drawn Do and Don't, where lists go, every Figma property with its default and its iOS and Android name, specs checked against Figma, and more states in Arabic."],
        ["2026-12-24", "Code", "The checkbox in a Product row has a 44 tap area. It looks the same."],
        ["2026-12-24", "Code", "A row with a hidden amount takes maskedLabel, so an Arabic row is read in Arabic."],
        ["2026-12-24", "Docs", "The STC Pay row is Settled, like the list in Figma."],
        ["2026-12-23", "Code", "Names in Arabic lists show one Arabic letter in the avatar."],
        ["2026-12-23", "Code", "The check mark on a selected row reads in the dark theme. Same change in Figma."],
        ["2026-12-23", "Code", "Dark icons in the Quantity stepper have a lighter second tone, like Figma."],
        ["2026-12-22", "Code", "Quantity stepper matches Figma: 28 buttons, a green plus, and a lowest and highest value. It can be used on its own. Product card: 12 from the edges, and in Arabic the stepper sits on the left."],
        ["2026-12-14", "Code", "Added Transaction detail, Product row and Product card from Figma; status, hidden amount and action on List item."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, and one row per component."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Navigation */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createNavPart) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    component: "tabbar",
    item: "default",
    layout: "docked",
    type: "standard",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  const pick = (value) => value[0].toUpperCase() + value.slice(1);
  function snippets() {
    if (state.component === "sidebar") return {
      web: "createNavShell();",
      ios: "HalaSidebar(selection: $page)",
      android: "HalaNavigationRail(selected = page, onSelect = { page = it })",
    };
    if (state.component === "tabbar") return {
      web: 'createNavMobile({ layout: "' + state.layout + '" });',
      ios: "HalaTabBar(selection: $tab, layout: ." + state.layout + ")",
      android: "HalaNavigationBar(selected = tab, onSelect = { tab = it }, layout = HalaTabBarLayout." + pick(state.layout) + ")",
    };
    return {
      web: 'createNavMobile({ type: "' + state.type + '" });',
      ios: 'HalaTopBar("Cards", type: .' + state.type + ")",
      android: 'HalaTopBar(title = "Cards", type = HalaTopBarType.' + pick(state.type) + ")",
    };
  }

  const codeNotes = {
    web: "Real API from components/navigation/navigation.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  build({
    page: "navigation",
    title: "Navigation",
    updated: "26 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4260-31044`,
    source: `${REPO}/components/navigation`,
    fill(panes, api) {
      lightReset();

      function prop(label, list, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", label));
        row.append(group({
          kind: "choice", size: "sm", label,
          options: list.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; if (key === "component") props(); draw(true); },
        }));
        return row;
      }

      function props() {
        const rows = [prop("Component", [["tabbar", "Tab bar"], ["topbar", "Top bar"], ["sidebar", "Sidebar item"]], "component")];
        if (state.component === "sidebar") rows.push(prop("State", [["default", "Default"], ["hover", "Hover"], ["focus", "Focus"]], "item"));
        if (state.component === "tabbar") rows.push(prop("Layout", [["docked", "Docked"], ["floating", "Floating"]], "layout"));
        if (state.component === "topbar") rows.push(prop("Type", [["standard", "Standard"], ["large", "Large title"], ["modal", "Modal"]], "type"));
        api.props.replaceChildren(...rows);
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      const draw = atWork("navigation", state, api, () => codeTab.refresh());

      const which = section("Which navigation to use", "Pick by where the person is.");
      which.append(table(["Context", "Web", "Mobile", "Notes"], [
        ["Hala Business app", "Sidebar + web top bar", "Tab bar (4) + mobile top bar", "Sidebar becomes the rail on tablet"],
        ["Marketing site", "Marketing header + full footer", "Header with menu sheet", "Products in a mega menu"],
        ["Task flow", "Flow header, no sidebar", "Modal top bar: close, title, Done", "Remove all other navigation"],
        ["Object detail", "Breadcrumb + Tabs (Hug)", "Back + Tabs (Fill)", "Tabs for sibling views only"],
        ["Forms", "Sticky action footer", "Action bar above the keyboard", "Appears with unsaved changes"],
        ["Long app page", "Slim app footer", "None", "Legal links and status only"],
      ]));
      const rowList = el("div", "studio-rows");
      [["Where it goes", "Web: the sidebar on the starting side, the web top bar above the page. Mobile: the top bar above the content, the tab bar at the bottom of the screen."],
        ["Anatomy", "Sidebar: logo, main items, a Business section, Help and Settings, the account. Item: icon, label, optional counter. Top bar: back, title, actions. Tab bar: 4 or 5 icons with one word each."],
        ["Use something else", "Views of the same thing are Tabs. The way back through levels is Breadcrumbs. Search and jump is the Command menu. Main actions sit in a Button, not in navigation."]].forEach(([h, p]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", p));
        rowList.append(row);
      });
      which.append(rowList);
      const dodont = section("Do and don't", "Habits that keep navigation steady.");
      const phone = (type, title) => {
        const frame = el("div", "nv-bar-frame nv-example");
        frame.dataset.platform = "ios";
        frame.append(window.createNavPart("topbar", { type, title, platform: "ios" }), window.createNavPart("tabbar"));
        return frame;
      };
      dodont.append(doDont(
        ["Keep labels identical across sidebar, tab bar, page titles and breadcrumbs.", phone("standard", "Cards")],
        ["Show app navigation inside task flows; use the flow header or a modal top bar.", phone("modal", "New card")],
      ));
      const ddList = el("div", "bd-dd");
      [
        ["Keep 4 tabs in the mobile tab bar, 5 at most, and 5 to 8 main items in the sidebar.", "Add a sixth tab or nest menus inside the sidebar."],
        ["Collapse to the rail on tablet and show labels as tooltips.", "Hide the sidebar completely on tablet or truncate labels in the rail."],
        ["Put the sidebar on the right in Arabic and mirror back arrows.", "Mirror the logo, counters, close icons or amounts."],
      ].forEach(([yes, no]) => {
        [[true, yes], [false, no]].forEach(([ok, text]) => {
          const item = el("div", "bd-dd-item");
          const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
          mark.dataset.ok = ok ? "true" : "false";
          mark.setAttribute("aria-label", ok ? "Do" : "Don't");
          item.append(mark, el("span", "", text));
          ddList.append(item);
        });
      });
      dodont.append(ddList);
      panes.overview.append(which, dodont);

      codeSection.append(codeTab);
      /* Code in a table cell. A long list wraps between its parts, never inside a name. */
      const code = (text) => {
        const cell = el("span");
        text.split(", ").forEach((part, index, parts) => cell.append(el("code", "", index < parts.length - 1 ? `${part},` : part), " "));
        return cell;
      };
      const mapping = section("Figma → code properties", "The Figma properties and the code that sets them.");
      /* New nodes for each row: one node can only sit in one place. */
      const direction = () => [code("layoutDirection"), code("LayoutDirection")];
      const onlyWeb = ["Web only", "Web only"];
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web", "iOS", "Android"], [
        ["Sidebar", "Mode", "Expanded, Rail", "Expanded", code("createNavShell()"), code("HalaSidebar"), code("HalaNavigationRail")],
        ["Sidebar", "Direction", "LTR, RTL", "LTR", code('locale: "ar"'), ...direction()],
        ["Sidebar item", "Label, Icon", "Text, any library icon", "Dashboard, category", "The menu list in navigation.js", code("selection:"), code("selected =")],
        ["Sidebar item", "Show counter", "On / Off", "Off", code("count"), code(".badge()"), code("badge =")],
        ["Sidebar item", "Show shortcut", "On / Off", "On", "Not drawn, G then a letter works", ...onlyWeb],
        ["Sidebar item", "State", "Default, Hover, Active, Focus, Disabled", "Default", code("page (Active)"), code("selection:"), code("selected =")],
        ["Web top bar", "What", "Web Header, Mobile Header Web", "Mobile Header Web", code("createNavWebTopBar(), createNavMobileWeb()"), ...onlyWeb],
        ["Web top bar", "Direction", "LTR, RTL", "LTR", code("createNavWebTopBar({ locale })"), ...onlyWeb],
        ["Web top bar", "Show Notifications, Show Company title", "On / Off", "On", "Always on", ...onlyWeb],
        ["Web top bar", "Show Breadcrumbs, Show back button", "On / Off", "On", "Not in this bar. Breadcrumbs sit in the page", ...onlyWeb],
        ["Web top bar", "Show Button, Show actions, Show left align", "On / Off", "On", "Not in this bar. Actions sit beside the page title", ...onlyWeb],
        ["Web top bar", "Show X button", "On / Off", "On", "Not in this bar. The flow header has it", ...onlyWeb],
        ["Web top bar", "Show logo", "On / Off", "On", "In the bar on phones, in the sidebar on wide screens", ...onlyWeb],
        ["Mobile top bar", "Type", "Standard, Large title, Modal", "Standard", code("type"), code("type:"), code("type =")],
        ["Mobile top bar", "Style", "Solid, Glass", "Solid", code("style"), code("style:"), "Glass is iOS only"],
        ["Mobile top bar", "State", "Top, Scrolled, Over media", "Top", code("follows the scroll"), code("follows the scroll"), code("follows the scroll")],
        ["Mobile top bar", "Title, Show back", "Text, On / Off", "Cards, On", code("title, back"), code("first value, showsBack:"), code("title =, showBack =")],
        ["Mobile top bar", "Title (Arabic)", "Text", "البطاقات", code('locale: "ar"'), code("localized title"), code("stringResource")],
        ["Tab bar", "Layout", "Docked, Floating", "Docked", code("layout"), code("layout:"), code("layout =")],
        ["Tab bar", "Style", "Solid, Glass", "Solid", code("style"), code("style:"), "Glass is iOS only"],
        ["Tab bar", "Count", "4, 5", "4", "Always 4", "One tab for each item", "One tab for each item"],
        ["Tab bar item", "State", "Default, Active, Pressed", "Default", code("aria-current"), code("selection:"), code("selected =")],
        ["Tab bar item", "Show counter", "On / Off", "Off", code("count"), code(".badge()"), code("badge =")],
        ["App shell", "Breakpoint, Platform", "Desktop, Tablet, Mobile; iOS, Android", "Desktop, iOS", code("createNavShell, createNavMobile"), "Follows the device", "Follows the device"],
        ["App shell", "Content", "Slot", "Empty", "The page area", "The screen content", "The screen content"],
        ["App shell", "Direction, Lang", "LTR, RTL; ENG", "LTR, ENG", code('locale: "ar"'), ...direction()],
        ["App shell", "Background", "Canvas, Primary", "Canvas", code("--background-canvas, --background-primary"), "Background of the screen", "Background of the screen"],
        ["App shell", "Show tab bar, Docked fill", "On / Off", "On", code("layout"), code("layout:"), code("layout =")],
        ["App shell", "Show footer, Footer", "On / Off, slot", "On", "Your action bar under the content", "Your action bar under the content", "Your action bar under the content"],
        ["App shell", "Show scrim, Show overlay, Overlay", "On / Off, slot", "Off", code("createOverlay()"), "Opened by the sheet or the dialog", "Opened by the sheet or the dialog"],
      ]));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Sidebar", "272 wide, padding 16, gap 4", code("--layout-sidebar, --space-16, --space-4"), ok],
        ["Sidebar item", "44 high, radius/12, padding 12, gap 12, icon 20, Label/Small 14", code("--target-web, --radius-12, --space-12, --size-icon-default"), ok],
        ["Active item", "background/selected, icon text/selected, label SemiBold", code("--background-selected, --text-selected"), ok],
        ["Counter", "20, background/sunken. Red with a ring of 2 on the rail and on tabs", code("--size-tab-counter, --count, --stroke-focus"), ok],
        ["Rail", "80 wide, padding 12, item 56 × 48, symbol 28", code("--layout-sidebar-rail, --size-rail-item, --space-48"), ok],
        ["Focus", "Ring 2 in text/primary, inside the item", code("--stroke-focus, --text-primary"), ok],
        ["Web top bar", "72 high, padding 32, gap 24, search 360 × 40, bell 44, avatar 38, switcher 28", code("createNavWebTopBar()"), ok],
        ["Mobile top bar", "iOS 52, large title 96. Android 64, large title 112. Controls 44", code("--size-topbar-ios, --size-topbar-large-ios, --size-topbar-android, --size-topbar-large-android"), ok],
        ["Mobile title", "Label/Medium 15 SemiBold. Large title 34 Bold", code("--type-label-medium-size, --type-title-xlarge-size"), ok],
        ["Tab bar, docked", "iOS 58, Android 80. Icon 22, Label/2XSmall 11, gap 4", code("--size-tabbar-ios, --size-tabbar-android, --size-icon-nav, --type-overline-size"), ok],
        ["Tab bar, floating", "Pill 60, padding 6, gap 4. Item 48, the active one is an ink pill with padding 16", code("--space-48, --background-inverse, --space-16"), ok],
        ["Glass controls", "Circles of 44, two or more share one capsule", code("--glass-fill, --glass-stroke"), ok],
      ]));
      const pages = section("Web pages and phones", "Sizes of the pages around the shell. The breakpoints and the top bar on phones come from Figma, the other parts exist only in the code.");
      pages.append(table(["Part", "Size", "Notes"], [
        ["Breakpoints", "Rail on 600 to 1023, 1024 and up expanded", "Below 600 the sidebar is a drawer"],
        ["Web on phones", "Top bar 72. Drawer 86% wide, 320 at most", "Rows 44, menu button 44"],
        ["Marketing header", "72 tall", "4 to 5 links, sign in and one call to action"],
        ["Flow header", "72 tall", "Only close, steps and help"],
        ["App footer", "48 tall", "Legal links and status only"],
        ["Sticky action footer", "72 tall", "Appears with unsaved changes"],
      ]));
      const glass = section("iOS Liquid Glass", "iOS only. Android keeps the Material top bar.");
      glass.append(table(["Part", "Value"], [
        ["Bar", "No fill and no hairline at any scroll position. 52 tall, padding 0 16. Title SemiBold, centred."],
        ["Controls", "44 glass circles: glass fill, 1 px glass stroke, top highlight, blur 16. Two or more actions share one capsule."],
        ["Scroll edge", "A blur 24 layer fades out below the bar when content is under it. Nothing shows at the top of the list."],
        ["Sheets", "Close is a glass circle. Confirm is a tinted circle in action primary with a white check."],
        ["Accessibility", "Reduce Transparency swaps glass for surface card. Each control has a VoiceOver label."],
      ]));
      const platforms = section("Platforms", "Same parts, each platform's habits.");
      platforms.append(table(["Platform", "Notes"], [
        ["iOS", "Centred title, chevron back. VoiceOver reads \"Payments, 4, tab, 3 of 4\"."],
        ["Android", "Title at the start, arrow back. contentDescription \"Payments, 4 new\"."],
        ["Scrolling", "At the top the bar has no fill. Once the list scrolls it gets the surface and a hairline, and a large title moves into the bar."],
        ["Web on phones", "Same sidebar items, groups and order as desktop, no nesting. Closes on item tap, scrim tap, close or Escape; focus returns to the menu button. The bottom bar is optional, hidden while typing."],
      ]));
      const motion = section("Motion", "Every open, close and selection uses the motion tokens. With Reduce Motion on, movement becomes a short fade.");
      motion.append(table(["Moment", "Web", "iOS", "Android"], [
        ["Select a sidebar item", "Mint fill slides to the new item, 320 ms spring", "iPad sidebar selection, spring 0.32", "Rail indicator grows from the icon, 320 ms"],
        ["Collapse or expand the sidebar", "Width 300 ms; labels fade in after 100 ms", "System sidebar transition", "Rail to drawer, 300 ms"],
        ["Open a popover or menu", "Zoom from 0.95 and fade, 200 ms; closes in 150 ms", "System popover and menu", "Menu scales and fades, 200 / 150 ms"],
        ["Open the menu drawer", "Slides in 380 ms, rows stagger 25 ms; closes in 250 ms", "Sheet with system spring and detents", "Modal drawer, 380 ms in, 250 ms out"],
        ["Change page", "Content rises 6 px and fades in, 300 ms", "System push", "Shared axis X, 300 ms"],
        ["Pick a tab", "Active icon bounces to 1.15, 350 ms", "Symbol bounce; content cross-fades", "Indicator pill expands, icon fills, 300 ms"],
        ["Scroll under the top bar", "Scroll-edge blur fades in; inline title rises, 200 ms", "Liquid Glass scroll edge", "Top bar takes the scrolled colour, 200 ms"],
        ["Press", "Scale to 0.97 in 100 ms", "Glass controls scale up to 1.08", "Ripple plus the pressed layer"],
        ["Reduce Motion", "Slides and springs become a 200 ms fade", "Cross-fade instead of slide", "Skip transitions, keep state changes"],
      ]));
      panes.specs.append(specs, pages, glass, platforms, motion);

      const label = (node) => `“${node.getAttribute("aria-label") || node.textContent}”`;
      const side = (find, state) => {
        const item = [...window.createNavPart("sidebar", { state: state || "default" }).children].find(find);
        const box = panel(item);
        box.classList.add("nv-example-side");
        return [box, item];
      };
      const [counted, countedItem] = side((node) => (node.getAttribute("aria-label") || "").includes(","));
      const [focused] = side((node) => node.dataset.state === "focus", "focus");
      const [resting] = side((node) => node.dataset.on === "false" && !node.dataset.state);
      const [current, currentItem] = side((node) => node.dataset.on === "true");
      const bars = [...window.createNavTopBars().querySelectorAll(".nv-bar-frame")];
      const [topBar, arabicBar] = [bars[2], bars[12]];
      const glassBar = el("div", "nv-bar-frame");
      glassBar.append(window.createNavLiquidBars().querySelectorAll(".nv-appbar")[3]);
      const nav = window.createNavPart("tabbar");
      const countedTab = window.createNavPart("tabbar").querySelector('[aria-label*=","]');
      const mobileBar = (type) => window.createNavPart("topbar", { type });
      const back = () => mobileBar("standard").querySelector("button");
      const named = [back(), mobileBar("modal").querySelector("button"), [...mobileBar("standard").querySelectorAll("button")].pop()];
      const glassNote = window.matchMedia("(prefers-reduced-transparency: reduce)").matches ? "Solid on this device" : "Clear glass";
      panes.accessibility.append(access("What navigation must do for everyone.", [
        ["Landmarks", "The sidebar and the tab bar are navigation landmarks with a name, and the current item has aria-current.",
          [[panel(nav), `Navigation, ${label(nav)}`, `aria-current="${nav.querySelector("[aria-current]").getAttribute("aria-current")}" on ${nav.querySelector("[aria-current]").getAttribute("aria-label")}`]], { stack: true }],
        ["Counts", "Counters are read with their label, in the sidebar, on the rail and in the tab bar.",
          [[counted, "Sidebar item", label(countedItem)], [countedTab, "Tab", label(countedTab)]], { stack: true }],
        ["Focus and keyboard (web)", "Tab moves through the items. Escape closes drawers, menus and the notifications panel, and focus goes back to the button that opened them. G then a letter jumps in the web shell.",
          [[focused, "Focus ring", "2 px, always visible"]], { stack: true }],
        ["Touch target", "The back button is 44 pt on iOS. On Android its tap area grows to 48 dp. Tabs are wider and taller than that.",
          [[target(back(), "ios"), "iOS", "44 × 44 pt"], [target(back(), "android"), "Android", "48 × 48 dp"]]],
        ["Icon buttons", "Buttons that show only an icon have a name for screen readers.",
          named.map((node, index) => [node, ["Back", "Close", "Bell"][index], label(node)]), { stack: true }],
        ["The open page", "It has a mint fill, a green icon and a stronger label, so colour is not the only signal.",
          [[resting, "Default", "Regular fill and label"], [current, "Active", `aria-current="${currentItem.getAttribute("aria-current")}"`]], { stack: true }],
        ["Arabic and RTL", "The sidebar moves to the right and back arrows mirror. The logo, counters, close icons and amounts do not.",
          [[topBar, "English", "Back on the left"], [arabicBar, "العربية", "Back on the right, mirrored"]], { stack: true }],
        ["Glass", "On iOS, Reduce Transparency swaps the glass for a solid surface. Android bars are always solid.",
          [[glassBar, "Glass", glassNote], [window.createNavTopBars().querySelectorAll(".nv-bar-frame")[2], "Solid", "Surface and hairline"]], { stack: true }],
        ["Contrast", "The words of each part on their own fill, measured from the tokens. They need 4.5 : 1.",
          ["light", "dark"].flatMap((theme) => [["Sidebar item", "--text-secondary", "--background-primary"], ["Active item", "--text-primary", "--background-selected"], ["Active tab", "--text-selected", "--background-primary"], ["Red counter", "--text-on-action", "--count"]].map(([name, text, fill]) =>
            contrast({ text, fill, theme, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: name === "Red counter" ? "4" : "Cards" }))),
          { wide: true, columns: 4 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-26", "Code", "The round buttons of the top bars have the Pressed colour of Figma."],
        ["2026-12-24", "Docs", "Every page of the shell and the phones shows real rows. On the web a row opens its own page, with breadcrumbs. The app bars, the web app on a phone, the headers and the footers also show in Arabic."],
        ["2026-12-24", "Docs", "The bars and the sidebar now show in whole screens. The top bar has Large title too, as in Figma."],
       ["2026-12-24", "Code", "With Android chosen at the top of the page, the iOS top bars keep their centred title."],
        ["2026-12-24", "Docs", "The accessibility rules are cards with real bars and items, there is one drawn Do and Don't, and the code table shows defaults and the names for iOS and Android. Usage adds Arabic top bars and items, and what each state means."],
        ["2026-12-24", "Code", "The sidebar has the Figma paddings: 16 around, 4 between items, the collapse button is round, and the account avatar is 32. Rail items are 48 high, and a rail counter sits 6 from the corner."],
        ["2026-12-24", "Code", "The large title on Android is 112 with its bar, like Figma."],
        ["2026-12-24", "Code", "Sidebar counters are read with their label, such as Payments, 4."],
        ["2026-12-24", "Code", "The dots before a card number stay on the left of the number in Arabic. Same change in Figma."],
        ["2026-12-23", "Code", "Payroll has its own calendar icon, and the Arabic menu shows Arabic letters in the avatars. Same icon in Figma."],
        ["2026-12-23", "Code", "The backdrop of the menu drawer fades in 200 ms and out 130 ms, like Figma."],
        ["2026-12-23", "Code", "Logo sizes: wordmark 22 in the open sidebar and 24 in a header, symbol 28 in the closed sidebar."],
        ["2026-12-23", "Code", "The icon of the open page in the sidebar is green, like Figma. Other dark icons have a lighter second tone."],
        ["2026-12-22", "Code", "The red counter is darker, so its number reads. Same change in Figma."],
        ["2026-12-14", "Code", "Sidebar matches Figma: flush panel, selected fill without a side bar, dark focus ring, neutral counters, search moved to the web top bar, sans account line. Plain close icon and Android arrow back."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, a device, state tables; guide, motion and sizes moved into the tabs."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Breadcrumbs */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createBreadcrumbs) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    count: "3",
    home: "off",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  /* The same paths as on the screen, which shows one transfer. */
  const NAMES = {
    2: ["Home", "TRF-88213"], 3: ["Home", "Transfers", "TRF-88213"], 4: ["Home", "Transfers", "Local transfers", "TRF-88213"],
    collapsed: ["Home", "Transfers", "Local transfers", "Almarai Supply Co.", "TRF-88213"], back: ["Home", "Transfers", "TRF-88213"],
  };
  const items = () => NAMES[state.count].map((label, index, all) => `    { label: "${label}"${index === 0 && state.home === "on" ? ", home: true" : ""}${index < all.length - 1 ? ", onClick" : ""} },`);

  const snippets = () => ({
    web: ["createBreadcrumbs({", "  items: [", ...items(), "  ],", ...(state.count === "back" ? ["  back: true, // narrow web: only the parent"] : []), "});"].join("\n"),
    ios: '// No breadcrumbs on iOS: the top bar back button goes up.\nHalaTopBar("Transfer", type: .standard)',
    android: '// No breadcrumbs on Android: the top bar back button goes up.\nHalaTopBar(title = "Transfer", type = HalaTopBarType.Standard)',
  });
  const codeNotes = {
    web: "Real API from components/breadcrumbs/breadcrumbs.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  const okMark = { text: "✓", className: "studio-ok" };
  const code = (text) => ({ text, code: true });
  const spec = (name, figma, tokens) => [name, figma, code(tokens), okMark];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "breadcrumbs",
    title: "Breadcrumbs",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=7870-5387`,
    source: `${REPO}/components/breadcrumbs`,
    fill(panes, api) {
      lightReset();

      function prop(name, list, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", name));
        row.append(group({
          kind: "choice", size: "sm", label: name,
          options: list.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      const draw = atWork("breadcrumbs", state, api, () => codeTab.refresh());

      api.props.replaceChildren(
        prop("Count", [["2", "2"], ["3", "3"], ["4", "4"], ["collapsed", "Collapsed"], ["back", "Back"]], "count"),
        prop("Home icon", [["off", "Off"], ["on", "On"]], "home"),
      );

      const when = section("When to use", "Show where a web page sits and let people go back up one or more levels.");
      when.append(table(["Where", "Use"], [
        ["Web pages two or more levels deep", "Breadcrumbs, at the top of the page header above the title"],
        ["Narrow web", "Back: a chevron and the parent only"],
        ["iOS and Android apps", "The top bar back button, not breadcrumbs"],
      ]), rowList([
        ["Anatomy", "Optional home icon, links to the levels above, chevrons between them, and the current page at the end."],
        ["Long paths", "After 4 levels the middle becomes “…”, which opens a menu. Names of earlier levels are cut at 200."],
        ["Use something else", "Views of one page are Tabs. The steps of a flow are in Progress & steppers."],
      ]));
      const dodont = section("Do and don't", "Habits that keep pages easy to follow.");
      const trail = (...names) => names.map((label, index) => ({ label, onClick: index < names.length - 1 ? () => {} : null }));
      dodont.append(doDont(
        ["Make every crumb a link except the current page.", window.createBreadcrumbs({ items: trail("Dashboard", "Cards", "Marketing card") })],
        ["Truncate the current page name.", window.createBreadcrumbs({ items: trail("Dashboard", "Cards", "Market…") })],
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Use on web pages two or more levels deep: detail pages, settings sub-pages."],
        [false, "Start from the company name; start from Home or Dashboard."],
        [true, "Use the same names as the sidebar and page titles."],
        [false, "Use breadcrumbs for steps in a flow; use a progress bar."],
        [true, "Collapse the middle with \"…\" after 4 levels."],
        [false, "Show breadcrumbs on top-level pages; the sidebar already says where you are."],
        [true, "On narrow web, show only the parent as a back link."],
        [false, "Add breadcrumbs in the mobile app; use the back button."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(when, dodont);

      codeSection.append(codeTab);
      const mapping = section("Figma → code properties", "The Figma properties and the code that sets them.");
      mapping.append(table(["Figma component", "Property", "Values", "Default", "Web (createBreadcrumbs)", "iOS", "Android"], [
        ["Breadcrumbs", "Count", "2, 3, 4, Collapsed, Back", "2", code("items, back: true"), "Web only. The top bar back button", "Web only. The top bar back button"],
        ["Breadcrumbs", "Direction", "LTR, RTL", "LTR", code('locale: "ar", dir on the page'), "Web only", "Web only"],
        ["Breadcrumb item", "Label", "Text", "Payments", code("items[].label"), "Web only", "Web only"],
        ["Breadcrumb item", "Label (Arabic)", "Text", "المدفوعات", code("items[].label when the page is Arabic"), "Web only", "Web only"],
        ["Breadcrumb item", "Show home icon", "On, Off", "Off", code("items[].home"), "Web only", "Web only"],
        ["Breadcrumb item", "State", "Default, Hover, Current, Focus", "Default", "The last item is Current. Hover and Focus come from the browser", "Web only", "Web only"],
        ["Breadcrumb item", "Direction", "LTR, RTL", "LTR", code("dir on the page"), "Web only", "Web only"],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        spec("Item", "24 high, padding 2 and 4, gap 4, radius 4", "--gap-input-label, --space-4, --radius-4"),
        spec("Label", "Label/Small 14 on 20 Medium, text/secondary", "--type-compact-size, --font-weight-medium, --text-secondary"),
        spec("Hover", "background/hover, text/primary", "--background-hover, --text-primary"),
        spec("Current", "Label/Small Strong 14 SemiBold, text/primary", "--font-weight-semibold, --text-primary"),
        spec("Focus", "2 ring in text/primary", "--stroke-focus, --text-primary"),
        spec("Separator", "Chevron 16, gap 4. It mirrors in Arabic", "--size-icon-inline, --space-4"),
        spec("Home icon", "16, gap 4, on the first step only", "--size-icon-inline, home"),
        spec("Longest name", "200, for earlier levels only, with a tooltip", "title on the label"),
        spec("Collapsed", "More than 4 levels: first, …, last two", "MAX_LEVELS"),
        spec("Back", "Chevron 16 and the parent, under 600", "back: true"),
      ]));
      const place = section("In the page", "Where the path sits.");
      place.append(table(["Part", "Size", "Notes"], [
        ["Page header", "12 above the title", "Breadcrumbs sit first"],
      ]));
      panes.specs.append(specs, place);

      const item = window.createBreadcrumbItem;
      const more = () => window.createBreadcrumbs({ items: trail("Home", "Payments", "Local", "Transfers", "Review") }).querySelector(".bc-more");
      const separator = window.createBreadcrumbs({ items: trail("Home", "Review") }).querySelector(".bc-sep");
      const number = el("span", "", "بطاقة التسويق ");
      const digits = el("bdi", "", "•• 4417");
      digits.dir = "ltr";
      number.append(digits);
      const english = el("span", "", "Marketing card •• 4417");
      const pairs = [["Link", "--text-secondary", "--background-primary"], ["Current page", "--text-primary", "--background-primary"]];
      panes.accessibility.append(access("What breadcrumbs must do for everyone.", [
        ["Touch target", "A link is 24 high, but the area that can be pressed is 48 high. In the apps, the back button of the top bar does this job.",
          [[target(more(), "android"), "Web, also on a tablet", "48 high"]]],
        ["Keyboard (web)", "Tab moves from link to link, and Enter opens one. The ring is always visible.",
          [[item({ label: "Cards", state: "focus" }), "Focus ring", "2 px, always visible"]]],
        ["Landmark and separators", "The path is a navigation landmark named Breadcrumb, so people can jump to it. Chevrons are hidden from screen readers.",
          [[window.createBreadcrumbs({ items: trail("Home", "Transfers", "Review") }), "Path", "“Breadcrumb, navigation”"], [separator, "Chevron", 'aria-hidden="true"']]],
        ["Current page", "The last step says it is the current page, and it is not a link.",
          [[item({ label: "Marketing card", state: "current" }), "Current page", 'aria-current="page"']]],
        ["Collapsed", "“…” is a button named “Show hidden levels”, and it says if the menu is open. Arrow keys move in the menu and Escape closes it.",
          [[window.createBreadcrumbs({ items: trail("Home", "Payments", "Local", "Transfers", "Review") }), "Name of “…”", "“Show hidden levels”"]]],
        ["Long names", "A name that is cut keeps its full text for screen readers and in a tooltip.",
          [[item({ label: "Khamis Arabia Trading and Contracting Company" }), "Cut at 200", "Full name is read"]]],
        ["Contrast", "Measured from the tokens. Words need 4.5 : 1.",
          pairs.flatMap(([name, text, fill]) => ["light", "dark"].map((theme) => contrast({ text, fill, theme, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: "Cards" }))), { wide: true, columns: 4 }],
        ["Arabic and RTL", "The path starts from the right and chevrons point left. Numbers stay left to right.",
          [[window.createBreadcrumbs({ items: [...trail("Home", "Cards", ""), { label: english }].filter((step) => step.label) }), "English", "Starts on the left"],
            [arabic(window.createBreadcrumbs({ items: [...trail("الرئيسية", "البطاقات", ""), { label: number }].filter((step) => step.label), locale: "ar" })), "العربية", "Starts on the right"]], { wide: true, stack: true }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "A path starts from Home or Dashboard, as in the samples. The rules have Do on the left and Don't on the right."],
       ["2026-12-24", "Docs", "The phone samples use the real top bar and the shared phone frame, and the page header and the phones also show in Arabic."],
        ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Docs", "New Accessibility cards, a drawn Do and don’t, more Arabic examples, default values for every Figma property, and every size checked against Figma."],
        ["2026-12-24", "Code", "Arrow keys move in the menu of hidden levels, and the “…” button tells screen readers that it opens a menu."],
        ["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
        ["2026-12-14", "Code", "Breadcrumbs match Figma: secondary links with a soft hover fill, dark focus ring, 14 on 20 labels, plain … step, Back form in secondary text."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, path depth examples, rules and sizes moved into the tabs."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Pagination */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createPagination) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    pattern: scroll?.dataset.platform && scroll.dataset.platform !== "web" ? "scroll" : "table",
    end: "loading",
    tone: "brand",
    page: 5,
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };

  /* Page numbers, steps and Load more are for the web. On a phone the list scrolls on, and the web choice waits. */
  const WEB_ONLY = ["table", "step", "more"];
  let onWeb = state.pattern === "scroll" ? "table" : "";

  /* Failed and Filtered have a button. */
  const END = { loading: [".loading", "Loading"], failed: [".failed, onRetry: loadMore", "Failed, onRetry = onRetry"], end: [".end", "End"], filtered: [".filtered, onClear: clearFilters", "Filtered, onClear = onClear"] };
  const web = () => {
    const size = state.size || 10;
    const pages = Math.ceil(63 / size);
    return {
      table: `createPagination({ page: ${Math.min(state.page, pages)}, pages: ${pages}, total: 63, size: ${size}, sizes: [10, 25, 50], onPage, onSize });`,
      step: `createPagination({ kind: "step", page: ${state.page}, pages: 63, total: 63, size: 1, onPage });`,
      more: 'createPagination({ kind: "more", page: 1, total: 248, size: 4, onMore });',
      dots: `createPagination({ kind: "dots", page: ${((state.page - 1) % 4) + 1}, pages: 4, ${state.tone === "neutral" ? 'tone: "neutral", ' : ""}onPage });`,
      scroll: `createListEnd({ state: "${state.end}"${{ failed: ", onRetry", filtered: ", onClear" }[state.end] || ""} });`,
    }[state.pattern];
  };
  const snippets = () => ({
    web: web(),
    ios: state.pattern === "dots"
      ? `HalaPageDots(count: 4, current: $page${state.tone === "neutral" ? ", tone: .neutral" : ""})`
      : `// No page numbers on iOS. Load the next batch near the end.\nList {\n  ForEach(items) { HalaTransactionRow($0) }\n  HalaListEnd(state: ${END[state.end][0]})\n}`,
    android: state.pattern === "dots"
      ? `HalaPageDots(count = 4, current = pagerState.currentPage${state.tone === "neutral" ? ", tone = HalaPageDotsTone.Neutral" : ""})`
      : `// No page numbers on Android. Load the next batch near the end.\nLazyColumn {\n  items(transactions, key = { it.id }) { HalaTransactionRow(it) }\n  item { HalaListEnd(state = HalaListEndState.${END[state.end][1]}) }\n}`,
  });
  const codeNotes = {
    web: "Real API from components/pagination/pagination.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  build({
    page: "pagination",
    title: "Pagination",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4175-14`,
    source: `${REPO}/components/pagination`,
    fill(panes, api) {
      lightReset();

      function prop(name, list, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", name));
        row.append(group({
          kind: "choice", size: "sm", label: name,
          options: list.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      const draw = atWork("pagination", state, api, () => { codeTab.refresh(); props(); });
      /* The screen is drawn again, so the focus goes back to where it was: the page that is now open, or the same button. */
      state.onPage = (next) => {
        const forward = next > state.page;
        state.page = next;
        draw();
        const steps = [...api.stage.querySelectorAll(".pgz-step button:not(:disabled)")];
        const target = steps.length ? (forward ? steps.at(-1) : steps[0]) : api.stage.querySelector('.scr-stage [class*="pgz"] [aria-current="page"]');
        target?.focus({ preventScroll: true });
      };
      state.onSize = (size) => {
        state.size = size;
        state.page = 1;
        draw();
        api.stage.querySelector('.pgz-sizes [aria-selected="true"]')?.focus({ preventScroll: true });
      };

      /* Each pattern shows only the choices that change it. Phones have no page numbers, so they offer the two patterns they have. */
      let shown = "";
      function props() {
        const list = state.platform !== "web" || state.pattern === "scroll";
        const now = `${state.platform === "web"}-${list}-${state.pattern === "dots"}`;
        if (now === shown) return;
        shown = now;
        const inside = api.props.contains(document.activeElement);
        api.props.replaceChildren(...[
          prop("Pattern", [["table", "Numbered"], ["step", "Previous / next"], ["more", "Load more"], ["dots", "Page dots"], ["scroll", "Infinite scroll"]].filter(([value]) => state.platform === "web" || !WEB_ONLY.includes(value)), "pattern"),
          state.pattern !== "dots" && list ? prop("List end", [["loading", "Loading"], ["failed", "Failed"], ["end", "End"], ["filtered", "Filtered"]], "end") : null,
          state.pattern === "dots" ? prop("Dots tone", [["brand", "Brand"], ["neutral", "Neutral"]], "tone") : null,
        ].filter(Boolean));
        if (inside) api.props.querySelector('[aria-checked="true"]')?.focus();
      }

      const which = section("Which pattern to use", "Pick by how people move through the list.");
      which.append(table(["Pattern", "When", "Use it for"], [
        ["Numbered pages", "Tables on web. Users jump, compare and come back to page 7.", "Transactions, statements, users"],
        ["Load more", "Short feeds where totals matter less. Button at the end.", "Dashboard activity, comments"],
        ["Infinite scroll", "Mobile lists. Loads the next batch before the end.", "Mobile activity, notifications"],
        ["Previous / next", "Step through items one by one.", "Transaction detail, receipts"],
        ["Steps", "Not pagination. Use a progress bar for flows.", "Onboarding, card request"],
      ]));
      const when = section("When to use");
      const facts = el("div", "studio-rows");
      [["Where it goes", "Web: under the table, inside a card or a drawer, and in a detail view. Mobile: no page numbers. The list loads more as it scrolls, and page dots sit under a carousel."],
        ["Anatomy", "The range and the total at the start, the arrows and page numbers in the middle, and rows per page at the end. On a narrow table rows per page goes first, then the page numbers."],
        ["Use something else", "Moving through a task, such as onboarding, is a progress bar. More than five slides, or a carousel on web, is a Card pager, not page dots."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        facts.append(row);
      });
      when.append(facts);
      const dodont = section("Do and don't", "Habits for paging.");
      const pager = () => window.createPagination({ kind: "card", lang: "en", page: 1, size: 4, total: 12, pages: 3 });
      const hidden = pager();
      hidden.querySelector(".pgz-total").remove();
      hidden.querySelector(".pgz-arrow:disabled").remove();
      dodont.append(doDont(
        ["Show the range and total, and disable the arrow on the first or last page.", panel(pager())],
        ["Hide the arrow on the first or last page, or leave out the total.", panel(hidden)]
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Keep the page in the URL so Back and shared links work."],
        [false, "Use infinite scroll for web tables that people export or audit."],
        [true, "Reset to page 1 when filters or search change."],
        [false, "Put pagination above and below the same table."],
        [true, "On mobile, prefetch before the end and show skeleton rows. Keep the first visible row in view when rows per page changes."],
        [false, "Lose scroll position when someone opens a row and comes back."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(which, when, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma properties and the code that sets them.");
      const web = "Web only";
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web", "iOS", "Android"], [
        ["Page button", "State", "Default, Hover, Current, Focus, Gap", "Default", code("createPageButton({ state })"), web, web],
        ["Page button", "Number", "Text", "4", code("number"), web, web],
        ["Page arrow", "Arrow", "Previous, Next", "Previous", code("createPageArrow({ direction })"), web, web],
        ["Page arrow", "State", "Default, Hover, Focus, Disabled", "Default", code("state"), web, web],
        ["Table pagination", "Size", "Full, Medium, Compact", "Full", code("layout, or the width"), web, web],
        ["Table pagination", "Shown, Total", "Text", "41–50, of 248", code("page, size, total"), web, web],
        ["Table pagination", "Label", "Text", "Rows per page", code("written from lang"), web, web],
        ["Card pager", "Shown, Total", "Text", "1–4, of 12", code('kind: "card"'), web, web],
        ["Previous / next", "Current, Total", "Text", "1, 248", code('kind: "step", page, total'), web, web],
        ["Page dots", "Tone", "Brand, Neutral", "Brand", code('kind: "dots", tone'), code("tone:"), code("tone =")],
        ["Page dots", "Count", "3, 4, 5", "3", code("pages"), code("count:"), code("count =")],
        ["Page dots", "Current", "1 to 5", "1", code("page"), code("current:"), code("current =")],
        ["List end state", "State", "Loading, Failed, End, Filtered", "Loading", code("createListEnd({ state })"), code("state:"), code("state =")],
        ["List end state", "Message", "Text", "Couldn’t load more.", code("message, or from state"), code("message:"), code("message =")],
        ["All with text", "Arabic text", "Text", "من 248, لكل صفحة", code('lang: "ar"'), code("localized"), code("stringResource")],
        ["All but Page button", "Direction", "LTR, RTL", "LTR", code('lang: "ar"'), code("layoutDirection"), code("LayoutDirection")],
      ]));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Page button and arrow", "36 × 36, radius 8, gap 4", code("--size-icon-tile-default, --radius-8, --space-4"), ok],
        ["Page number", "Number/Medium 15, text/secondary", code("--font-mono, --type-body-regular-size"), ok],
        ["Current page", "background/inverse, text/on-inverse", code("--background-inverse, --text-on-inverse"), ok],
        ["Hover", "background/hover", code("--background-hover"), ok],
        ["Arrow", "background/primary, control/border 1, icon 16", code("--control-border, --size-icon-inline"), ok],
        ["Disabled arrow", "opacity/45, the whole arrow", code("--opacity-45"), ok],
        ["Focus", "Focus/Ring: 2 px ring, 4 px gap", code("--focus-ring, offset --space-4"), ok],
        ["Range", "Label/Small text/primary, Body/Small text/tertiary, gap 4", code("--type-body-small-size, --text-tertiary"), ok],
        ["Table padding", "8 above and below", code("--space-8"), ok],
        ["Previous / next", "Button Secondary S, numbers 15 mono, “of” Body/Small", code('variant: "secondary", size: "sm"'), ok],
        ["Page dots", "6, active 18 × 6, gap 6, row 44 tall", code("--gap-day, --target-ios"), ok],
        ["Dots tone", "Brand action/primary, Neutral text/primary, others border/strong", code("--action-primary, --text-primary, --border-strong"), ok],
        ["List end", "radius 12, padding 12, gap 12, background/subtle, 56 tall", code("--radius-12, --space-12, --background-subtle"), ok],
        ["List end action", "Button Secondary XS, 28 high", code('variant: "secondary", size: "xs"'), ok],
        ["List end loading rows", "avatar 36, bars 10", code("createSkeleton: avatar 38, bars 12 and 10"), ""],
      ]));
      const paging = section("Paging rules", "How many rows, how many pages, and when the layout changes.");
      paging.append(table(["Part", "Size", "Notes"], [
        ["Tap area", "36 × 44", "Around the 36 × 36 page button and arrow on web"],
        ["Page slots", "7 at most", "Gaps included"],
        ["Table layout", "900 and up, 600 to 899, under 600", "Full, Medium, Compact"],
        ["Web page size", "10, 25, 50", "10 by default"],
        ["Mobile batch", "20 rows", "Prefetch 5 rows before the end"],
        ["Mobile row", "64 or taller", ""],
        ["URL", "?page=5&size=25", "So Back and shared links work"],
      ]));
      panes.specs.append(specs, paging);

      const current = window.createPageButton({ number: 5, state: "current" });
      const [before, after] = ["previous", "next"].map((direction) => window.createPageArrow({ direction, state: direction === "previous" ? "disabled" : "" }));
      const said = (node) => `“${node.getAttribute("aria-label")}”`;
      const rail = pager();
      const failed = window.createListEnd({ state: "failed" });
      const ended = window.createListEnd({ state: "filtered" });
      const dots = window.createPagination({ kind: "dots", page: 2, pages: 4 });
      panes.accessibility.append(access("What pagination must do for everyone.", [
        ["Landmark", "Each pager is a navigation landmark with a name, so a screen reader can jump to it.",
          [[panel(rail), `<${rail.tagName.toLowerCase()}>`, said(rail)]]],
        ["Current page", `Each number is read as a page. The open one also has aria-current="${current.getAttribute("aria-current")}".`,
          [[window.createPageButton({ number: 4 }), "Page", said(window.createPageButton({ number: 4 }))], [current, "Current page", `${said(current)}, current page`]]],
        ["Arrows", "They have no text, so each one has a name. On the first or last page the arrow stays in place and is disabled.",
          [[before, "First page", `${said(before)}, disabled`], [after, "Can be pressed", said(after)]]],
        ["Keyboard", "Every page and arrow is a button. Previous / next also takes J / K or the arrow keys while it has focus.",
          [[window.createPagination({ kind: "step", page: 2, pages: 9, total: 9, size: 1 }), "One item at a time", "J / K or arrow keys"]]],
        ["Focus (web)", "Tab goes from one page to the next and skips the gap. Enter or Space opens the page.",
          [[window.createPageButton({ number: 4, state: "focus" }), "Page", "2 px ring"], [window.createPageArrow({ direction: "next", state: "focus" }), "Arrow", "2 px ring"]]],
        ["Touch target", "On web the button looks 36 high and its tap area is 44. On phones there are no page numbers. The dots sit in a row 44 tall, and people can also swipe.",
          [[window.createPageButton({ number: 5, state: "hover" }), "Page button", "44 high"], [dots, "Page dots", "44 high"]]],
        ["List end", "Failed is announced as an alert. The other states are a status, so they wait their turn.",
          [[failed, "Failed", `role="${failed.getAttribute("role")}"`], [ended, "Filtered", `role="${ended.getAttribute("role")}"`]], { stack: true }],
        ["Arabic and RTL", "Page 1 sits on the right and Previous points right. Numbers stay left to right.",
          [[arabic(panel(window.createPagination({ lang: "ar", page: 5, pages: 25, total: 248, size: 10, layout: "medium" }))), "العربية", "Page 1 on the right"]]],
        ["Contrast", "Measured from the tokens. Words and numbers need 4.5\u00a0:\u00a01. The border of an arrow and the active dot need 3\u00a0:\u00a01.",
          ["light", "dark"].flatMap((theme) => [["Page", "--text-secondary", "--background-primary", 4.5], ["Current", "--text-on-inverse", "--background-inverse", 4.5], ["Total", "--text-tertiary", "--background-primary", 4.5], ["Failed", "--status-error-text", "--background-subtle", 4.5], ["Border", "--control-border", "--background-primary", 3], ["Active dot", "--action-primary", "--background-primary", 3]].map(([name, text, fill, need]) =>
            contrast({ text, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: name }))),
          { wide: true, columns: 6 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The code follows List end, Dots tone and the page on the screen."],
        ["2026-12-24", "Docs", "Every pattern now shows in a whole screen: Transactions, one transaction, Home and Cards."],
        ["2026-12-24", "Docs", "Numbered pages, Previous / next and Load more show on web only. The table has 7 pages of 10 rows, and Rows per page changes it."],
       ["2026-12-24", "Docs", "Accessibility is shown with real pagers. Do and don't has pictures. The property table has the Figma defaults and the iOS and Android names, and Specs shows what matches Figma."],
        ["2026-12-24", "Docs", "Usage explains each state, and has Arabic for Medium, Load more and Loading."],
        ["2026-12-24", "Code", "A disabled arrow fades as a whole, border included. The focus ring has a 4 px gap. The numbers in Previous / next are 15 and mono. The page dots row starts 8 from the edge."],
        ["2026-12-24", "Code", "The list end takes its own message."],
        ["2026-12-24", "Code", "After an error, the button says Try again. Same change in Figma."],
        ["2026-12-13", "Figma", "Page dots got a Neutral tone for payment cards."],
        ["2026-12-14", "Code", "Pagination matches Figma: ink current page, outlined arrows, segmented rows per page, three table layouts, card pager, Newer / Older and four list end states."],
        ["2026-12-14", "Docs", "New page layout: Figma properties at the top, rules and sizes moved into the tabs."]].sort((a, b) => b[0].localeCompare(a[0])).forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        if (platform !== "web" && WEB_ONLY.includes(state.pattern)) {
          onWeb = state.pattern;
          state.pattern = "scroll";
        } else if (platform === "web" && onWeb) {
          state.pattern = onWeb;
          onWeb = "";
        }
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Overlays */
(function () {
  const { build, atWork, el, codeBlock, table, section, lightReset, access, target, panel, contrast, doDont, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createOverlay) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    pattern: "modal",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const WEB = {
    modal: 'createOverlay({ kind: "modal", type: "medium", onSubmit });',
    drawer: 'createOverlay({ kind: "drawer", mode: "read" }); // "edit"',
    menu: 'const menu = createOverlay({ kind: "menu", open: false, onSelect });\nbutton.addEventListener("click", () => menu.toggle(button));',
    tooltip: 'createOverlay({ kind: "tooltip", text: "Balance minus pending card holds." });',
    sheet: 'createOverlay({ kind: "sheet", state: "half", pay: true, accounts });',
    action: 'createOverlay({ kind: "action", title: "Purchase card •• 3399" });',
    fullscreen: 'createOverlay({ kind: "fullscreen", step: "details" });',
    alert: 'createOverlay({ kind: "alert", type: "destructive" });',
  };
  const IOS = {
    sheet: 'content.sheet(isPresented: $show) {\n  HalaSheet("Pay from") { AccountChoices() }\n    .presentationDetents([.medium, .large])\n}',
    action: 'content.confirmationDialog("Purchase card •• 3399", isPresented: $show, titleVisibility: .visible) {\n  Button("Freeze card", action: freeze)\n  Button("Cancel card", role: .destructive, action: cancelCard)\n}',
    fullscreen: 'content.fullScreenCover(isPresented: $show) {\n  NewTransferFlow()\n}',
    alert: 'content.alert("Leave without saving?", isPresented: $show) {\n  Button("Discard changes", role: .destructive, action: discard)\n  Button("Keep editing", role: .cancel) { }\n}',
  };
  const ANDROID = {
    sheet: 'ModalBottomSheet(onDismissRequest = onClose) {\n  HalaSheet(title = "Pay from") { AccountChoices() }\n}',
    action: 'ModalBottomSheet(onDismissRequest = onClose) {\n  HalaActionSheet(title = "Purchase card •• 3399", actions = actions)\n}',
    fullscreen: 'Dialog(\n  onDismissRequest = onClose,\n  properties = DialogProperties(usePlatformDefaultWidth = false),\n) {\n  NewTransferFlow()\n}',
    alert: 'AlertDialog(\n  onDismissRequest = onKeepEditing,\n  title = { Text("Leave without saving?") },\n  confirmButton = { TextButton(onClick = onDiscard) { Text("Discard changes") } },\n  dismissButton = { TextButton(onClick = onKeepEditing) { Text("Keep editing") } },\n)',
  };
  const webOnly = "// Web pattern. On mobile use a bottom sheet, action sheet or full-screen modal.";
  const snippets = () => ({
    web: WEB[state.pattern],
    ios: IOS[state.pattern] || webOnly,
    android: ANDROID[state.pattern] || webOnly,
  });
  const codeNotes = {
    web: "Real API from components/overlays/overlays.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  build({
    page: "overlays",
    title: "Overlays",
    updated: "25 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4182-17`,
    source: `${REPO}/components/overlays`,
    fill(panes, api) {
      lightReset();

      function prop(name, list, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", name));
        row.append(group({
          kind: "choice", size: "sm", label: name,
          options: list.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }

      const codeSection = section("Code", "The snippet follows the pattern at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      const draw = atWork("overlays", state, api, () => codeTab.refresh());

      api.props.replaceChildren(
        prop("Pattern", [["modal", "Modal"], ["drawer", "Drawer"], ["menu", "Row menu"], ["tooltip", "Tooltip"], ["sheet", "Bottom sheet"], ["action", "Action sheet"], ["fullscreen", "Full-screen modal"], ["alert", "Alert dialog"]], "pattern"),
      );

      const still = (node) => {
        node.querySelectorAll("button, input, textarea").forEach((control) => { control.tabIndex = -1; });
        return node;
      };

      const which = section("Which one to use", "Start from the least interruptive option. Only block the page when the user must decide before doing anything else.");
      which.append(table(["Component", "Use when", "Blocks page", "Closes by", "Platform"], (window.overlayGuide || []).map(([name, use, block, , close, platform]) => [name, use, block, close, platform])));
      const decide = section("Quick decision", "Answer in order.");
      decide.append(table(["Question", "Use"], [
        ["Must the user decide before continuing?", "Modal or confirmation"],
        ["Is it irreversible or about money above a limit?", "Confirmation"],
        ["Do they need the list in view while reading?", "Drawer"],
        ["Is it 2–5 actions on one row or card?", "Menu (web) · action sheet (mobile)"],
        ["Is it a choice on mobile?", "Bottom sheet"],
        ["Is it reversible?", "No dialog: snackbar with Undo"],
      ]));
      const place = section("Where it goes", "The platform, the parts and what to use instead.");
      const placeRows = el("div", "studio-rows");
      [["Web", "Modal, confirmation, drawer, row menu and tooltip. The first three dim the page. A menu and a tooltip hang from the part that opened them and dim nothing."],
        ["Mobile", "Bottom sheet, action sheet, full-screen modal and alert dialog. Sheets rise from the bottom edge, within reach of the thumb."],
        ["Anatomy", "A title that names the task, one short line, the body, then the buttons. A sheet has a handle on top. A full-screen modal has × and the step count on top. A row menu is only a list of actions."],
        ["Use something else", "A result is a toast or a success screen, never a modal. An action people can take back needs no dialog, only a snackbar with Undo. A message about one field goes under that field."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        placeRows.append(row);
      });
      place.append(placeRows);
      const perLayer = section("How each one behaves", "The rules that belong to one layer.");
      perLayer.append(table(["Layer", "Topic", "Rule"], [
        ["Modal", "Structure", "Title and a one-line description, body, then a footer with Cancel before the primary."],
        ["Modal", "Scrolling", "Only the body scrolls. The header and the footer stay in place."],
        ["Modal", "Errors", "Keep the modal open, show an inline alert on top and the field error."],
        ["Modal", "Loading", "The primary shows a spinner and keeps its width. Cancel stays enabled."],
        ["Drawer", "Closing", "Clicking the backdrop closes it, unless there are unsaved changes."],
        ["Drawer", "Footer", "Fixed at the bottom, primary at the end. Disabled until something changes."],
        ["Drawer", "One at a time", "Opening another row replaces the content; never stack drawers."],
        ["Tooltip", "Trigger", "Shows on hover or keyboard focus, one or two lines. Never put links or buttons in it."],
        ["Bottom sheet", "Height", "Opens at the height its content needs. Tap the handle to resize, or drag it in the apps; × is there too."],
        ["Bottom sheet", "Action", "Primary button fixed at the bottom, above the home indicator."],
        ["Bottom sheet", "Keyboard", "The sheet moves up with the keyboard and never covers the focused field."],
        ["Action sheet", "Close", "Always present, in its own block, in bold. Android back does the same."],
        ["Action sheet", "Not for", "Choosing values. Use a bottom sheet with radios instead."],
        ["Full-screen modal", "Header", "× at the start and the step count beside it, with the title above the fields."],
        ["Full-screen modal", "Leaving", "× with typed data asks before discarding."],
        ["Full-screen modal", "Steps", "Each step is a screen inside the modal; Back goes to the previous one."],
        ["Full-screen modal", "Motion", "Slides up in 480 ms with a light spring, and down in 310 ms."],
        ["Alert dialog", "Buttons", "Stacked full width, the action on top and Cancel below."],
        ["Alert dialog", "Copy", "The title is the question; one sentence says what happens."],
        ["Alert dialog", "Not for", "Forms, lists or more than two buttons."],
        ["Alert dialog", "Backdrop", "Tapping outside does nothing; the user must choose."],
      ]));
      const dodont = section("Do and don't", "Four habits that keep overlays calm and recoverable.");
      const naming = (action) => {
        const [title, text] = ["Add beneficiary", "We check the IBAN with the bank before saving."];
        const buttons = [window.createButton({ label: "Cancel", variant: "secondary" }), window.createButton({ label: action })];
        return still(window.createOverlay({ kind: "modal", type: "small", inline: true, title, text, content: [window.createInput({ label: "Full name", value: "Khalid Al-Harbi" })], actions: buttons }));
      };
      dodont.append(doDont(
        ["Name the primary by its result: “Add beneficiary”.", naming("Add beneficiary")],
        ["Use “OK” or “Submit” as the primary label.", naming("OK")],
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Use the least interruptive layer that works; most actions need none."],
        [false, "Open a modal from a modal, or a sheet from a sheet."],
        [true, "Keep typed data when an error happens and show it inline."],
        [false, "Close the modal on failure."],
        [true, "Use a toast or success screen after it’s done."],
        [false, "Use a modal just to show a success message."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(which, decide, place, perLayer, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma properties and the code that sets them.");
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web (createX)", "iOS", "Android"], [
        ["Modal", "Type", "Small, Medium, Large, Error, Submitting, Confirm", "Small", code("type"), "Web only", "Web only"],
        ["", "Title, Description", "Text", "Rename card", code("title, text, content"), "Web only", "Web only"],
        ["", "Message", "Text", "The bank rejected this IBAN. Check it and try again.", code('type: "error"'), "Web only", "Web only"],
        ["Drawer", "Mode", "Read, Edit", "Read", code("mode"), "Web only", "Web only"],
        ["", "Title, Description", "Text", "Al Baik · Olaya", code("title"), "Web only", "Web only"],
        ["Row menu", "Direction", "LTR, RTL", "LTR", code('kind: "menu", items'), "Web only", "Web only"],
        ["Tooltip", "Placement", "Top, Bottom", "Top", code("placement"), "Web only", "Web only"],
        ["", "Label", "Text", "Balance minus pending card holds.", code("text"), "Web only", "Web only"],
        ["Bottom sheet", "Type", "Standard, Web view", "Standard", code('type: "web"'), "Your web view inside", "Your web view inside"],
        ["", "State", "Peek, Half, Full", "Peek", code("state"), code(".presentationDetents"), code("sheetState =")],
        ["", "Title, Description", "Text", "Transfer to Khalid Al-Harbi", code("title, text"), code('HalaSheet("Pay from")'), code("title =")],
        ["", "Body", "Slot", "Empty", code("content"), "The sheet content", "The sheet content"],
        ["", "Show footer", "True, False", "True", code("actions"), "Part of the content", "Part of the content"],
        ["", "Show description", "True, False", "True", "Leave text out", "Part of the content", "Part of the content"],
        ["", "Domain", "Text", "noon.com", code('type: "web"'), "Part of the content", "Part of the content"],
        ["Action sheet", "Heading, Sub", "Text", "Marketing card •• 4417", code('kind: "action"'), code(".confirmationDialog"), code("title =, actions =")],
        ["Full-screen modal", "Step", "Details, Review", "Details", code("step"), "A screen inside", "A screen inside"],
        ["", "Title, Description, Label, Available", "Text", "New transfer", "Set by the step", "Part of the content", "Part of the content"],
        ["Alert dialog", "Type", "Default, Destructive", "Default", code("type"), code("role: .destructive"), "The button colour"],
        ["", "Title, Description", "Text", "Turn on notifications?", code("copy, actions"), code(".alert(_:isPresented:)"), code("title =, text =")],
        ["All", "Every text property (Arabic)", "Text", "إعادة تسمية البطاقة", code('lang: "ar"'), code("localized string"), code("stringResource")],
        ["", "Direction", "LTR, RTL", "LTR", code('lang: "ar"'), code("layoutDirection"), code("LayoutDirection")],
      ]));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs · web", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Modal width", "Small 400, Medium 560, Large 720, Confirm 420", code("--size-modal-small, -medium, -large, -confirm"), ok],
        ["Modal panel", "Radius 20, Shadow/Modal, background/primary", code("--radius-20, --shadow-modal"), ok],
        ["Modal header", "Padding 20 / 20 / 14, Title/Small 18, Body/Small 14, 4 between them", code("--space-20, --space-4"), ok],
        ["Modal body", "Padding 4 / 20 / 16, gap 12", code("--space-20, --space-12"), ok],
        ["Modal footer", "Padding 14 / 20 / 18, gap 8, buttons 44 high", code("--space-8, size: md"), ok],
        ["Close button", "36, secondary", code("--size-icon-tile-default"), ok],
        ["Error message", "40 high, radius 12, status/error/tint", code("--radius-12, --status-error-tint"), ok],
        ["Drawer width", "Read 480, Edit 640", code("--size-drawer, --size-drawer-edit"), ok],
        ["Drawer panel", "Radius 20 on the inner corners, Shadow/Drawer", code("--radius-20, --shadow-drawer-stage"), ok],
        ["Drawer body", "Padding 20, gap 16. Settled badge with its icon", code("--space-20, --space-16"), ok],
        ["Row menu", "210 wide, radius 12, padding 8, gap 2, Shadow/Menu", code("--size-popover, --shadow-menu"), ok],
        ["Row menu item", "44 high, radius 8, icon 16, gap 12, Body/Regular 15", code("--target-web, --size-icon-inline"), ok],
        ["Tooltip", "240 wide at most, padding 8 / 10, radius 8, Caption 13", code("--size-tooltip, --radius-8"), ok],
        ["Tooltip arrow", "12 × 6, background/inverse", code("--background-inverse"), ok],
      ]));
      const mobileSpecs = section("Specs · mobile", "iOS and Android share one layout.");
      mobileSpecs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Bottom sheet height", "Peek 38%, Half 58%, Full 92%", code("--sheet-peek, --sheet-half, --sheet-full"), ok],
        ["Bottom sheet panel", "Radius 28 on top, Shadow/Overlay", code("--radius-28, --shadow-3"), ok],
        ["Bottom sheet header", "Padding 8 / 20 / 12", code("--space-8, --space-20, --space-12"), ok],
        ["Bottom sheet, peek", "No close button", "× in the header", ""],
        ["Bottom sheet footer", "Padding 12 / 20 / 32, button 52 high, full width", code("--space-32, size: lg"), ok],
        ["Partner page", "Radius 12, background/subtle", code("--radius-12, --background-subtle"), ok],
        ["Action sheet", "Radius 16, rows 44 high, 8 above Close, 32 under it", code("--radius-16, --space-8, --space-32"), ok],
        ["Full-screen modal", "32 from the top, radius 24", code("--space-32, --radius-24"), ok],
        ["Full-screen amount", "Radius 16, padding 20", code("--radius-16, --space-20"), ok],
        ["Full-screen summary", "Line border/default, radius 16, padding 4 / 16", code("--border-default, --radius-16"), ok],
        ["Alert dialog", "320 wide, radius 20, two stacked buttons, 52 high", code("--radius-20, size: lg"), ok],
        ["Backdrop", "Modal and alert 45%, drawer 22%, sheets and full-screen 42%", code("--overlay-scrim-modal, -drawer, -sheet"), ok],
      ]));
      const notes = section("Good to know", "The rules behind the sizes.");
      notes.append(table(["Part", "Rule"], [
        ["Modal width", "Small for one field, Medium by default, Large for 4 fields or more"],
        ["Confirmation", "Closes only by a button"],
        ["Drawer", "Full height, attached to the end edge"],
        ["Tooltip", "Appears after 300 ms"],
        ["Sheet handle", "iOS 36 × 5, Android 32 × 4. The size comes from the platform tokens"],
        ["Full-screen modal", "The page behind still shows above it"],
      ]));
      const layers = section("Backdrop and motion", "Shared by every overlay.");
      layers.append(table(["Layer", "Value"], [
        ["Modal backdrop", "45% ink. 60% black in Dark"], ["Drawer backdrop", "22% ink. 40% black in Dark"], ["Sheet backdrop", "42% ink. 55% black in Dark"],
        ["Backdrop motion", "Fades in 200 ms and out 130 ms. The panel follows 50 ms later."],
        ["Modal and alert motion", "In 320 ms, fade and scale 96 to 100%. Out 200 ms."], ["Drawer motion", "In 380 ms. Out 250 ms."], ["Sheet and full-screen motion", "In 480 ms, light spring. Out 310 ms."],
        ["Tooltip motion", "Fades in and rises 4 px, 200 ms"],
      ]));
      panes.specs.append(specs, mobileSpecs, notes, layers);

      /* One part of the real overlay: its header, its body or its footer. */
      const part = (options, ...keep) => {
        const node = still(window.createOverlay({ inline: true, ...options }));
        [...node.panel.children].forEach((child) => { if (!keep.some((name) => child.classList.contains(`overlay-${name}`))) child.remove(); });
        return node;
      };
      const scrim = (kind) => {
        const page = el("div", "ov-scrim");
        page.dataset.kind = kind;
        page.append(el("span", "", "Al Baik"), el("span", "", "Careem"));
        return page;
      };
      const closeIcon = (extra) => still(window.createButton({ variant: "secondary", size: "sm", iconOnly: true, icon: "x", ariaLabel: "Close", ...extra }));
      const dialog = part({ kind: "modal", type: "small" }, "head");
      const alert = part({ kind: "alert" }, "head");
      const [dialogName, alertName] = [dialog, alert].map((node) => node.querySelector(".overlay-title").textContent);
      const ask = still(window.createOverlay({ kind: "drawer", mode: "edit", inline: true })).querySelector(".overlay-ask-card");
      const menu = still(window.createOverlay({ kind: "menu", inline: true }));
      const tip = still(window.createOverlay({ kind: "tooltip", open: true, placement: "bottom" }));
      const tipBox = el("div", "ov-ax-tip");
      tipBox.append(tip);
      const rejected = part({ kind: "modal", type: "error" }, "body").querySelector(".overlay-alert");
      const busy = part({ kind: "modal", type: "submitting" }, "foot");
      const handle = still(window.createOverlay({ kind: "sheet", state: "peek", inline: true })).querySelector(".overlay-handle");
      const pairs = [["Title", "--text-primary", "--background-primary", 4.5], ["Description", "--text-secondary", "--background-primary", 4.5], ["Destructive action", "--status-error-text", "--background-primary", 4.5], ["Error message", "--status-error-text", "--status-error-tint", 4.5], ["Tooltip", "--text-on-inverse", "--background-inverse", 4.5]];
      panes.accessibility.append(access("Behaviour that applies to every overlay.", [
        ["Touch target", "The × is 36, so in the apps give it a tap area of 44 pt on iOS and 48 dp on Android. Buttons in a sheet are 52 high and take the full width.",
          [[target(closeIcon(), "ios"), "Close", "36 inside 44 pt"], [target(closeIcon(), "android"), "Close", "36 inside 48 dp"]]],
        ["Focus (web)", "Opening moves the focus to the first control inside, and Tab stays inside. Closing gives the focus back to the button that opened it.",
          [[closeIcon({ state: "focus" }), "On open", "The focus is on ×"], [still(window.createButton({ label: "Add beneficiary", state: "focus" })), "On close", "Back on the button"]], { stack: true }],
        ["Screen readers", "A layer is a dialog, named by its title and described by the line under it. aria-modal keeps the page behind out of reach. An alert dialog says that it needs an answer.",
          [[panel(dialog), `“${dialogName}”`, `role="${dialog.panel.getAttribute("role")}"`], [panel(alert), `“${alertName}”`, `role="${alert.panel.getAttribute("role")}"`]], { stack: true }],
        ["Closing", "Esc closes modals, drawers, sheets and menus, and so does a click outside. Android back does the same. A confirmation and an alert dialog wait for a button.",
          [[part({ kind: "modal", type: "small" }, "foot"), "Rename card", "Esc closes it"], [part({ kind: "modal", type: "confirm" }, "foot"), "Delete beneficiary?", "Only a button closes it"]], { stack: true }],
        ["The page behind", "It gets darker and never blurs. It doesn’t scroll while a modal, a drawer or a sheet is open.",
          [[scrim("modal"), "Modal", "Darkest"], [scrim("drawer"), "Drawer", "Still readable"], [scrim("sheet"), "Sheet", "Nearly as dark"]]],
        ["Leaving", "Closing with unsaved changes asks first. In a drawer the question opens inside the drawer, and the focus moves to Keep editing.",
          [[ask, "Changes not saved", "Asks before it closes"]]],
        ["Order of actions", "Most used first, destructive last, after a line. Arrow Up, Arrow Down, Home and End move through the menu.",
          [[menu, `“${menu.getAttribute("aria-label")}”`, `role="${menu.getAttribute("role")}"`]]],
        ["Tooltip", "It opens on hover and on keyboard focus, after 300 ms. Esc hides it. A screen reader reads it as the description of the button.",
          [[tipBox, `“${tip.querySelector("button").getAttribute("aria-label")}”`, "Name of the button"]]],
        ["Errors and waiting", "The error message is read at once, and the typed data stays. While it sends, the primary shows a spinner, keeps its width and says that it is busy.",
          [[rejected, "Error message", `role="${rejected.getAttribute("role")}"`], [busy, "Submitting", `aria-busy="${busy.querySelector(".button[aria-busy]")?.getAttribute("aria-busy")}"`]], { stack: true }],
        ["Motion", "Smooth springs, no overshoot. With Reduce Motion, every overlay fades in and out in place. A tap on the handle resizes a sheet, so nobody has to drag.",
          [[panel(handle), `“${handle.getAttribute("aria-label")}”`, "A button, not only a drag"]]],
        ["Arabic and RTL", "The close button and the drawer edge move to the left, and actions read right to left. Amounts keep the Riyal sign before the number.",
          [[part({ kind: "drawer", mode: "read" }, "head", "body"), "English", "× on the right"], [part({ kind: "drawer", mode: "read", lang: "ar" }, "head", "body"), "العربية", "× on the left"]], { wide: true, stack: true }],
        ["Contrast", "Words need 4.5 : 1. Measured from the tokens.",
          ["light", "dark"].flatMap((theme) => pairs.map(([name, text, fill, need]) =>
            contrast({ text, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}` }))),
          { wide: true, columns: 5 }],
      ], "Behaviour and accessibility"));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-25", "Code", "The Freeze icon in the row menu is as dark as the icons beside it. Same change in Figma."],
       ["2026-12-24", "Docs", "The phones show their bottom bar over a sheet and a full-screen modal. The layer keeps its corners when it is highlighted."],
       ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Code", "An action sheet takes your own title and line, and the Pay from sheet takes your own accounts."],
        ["2026-12-24", "Docs", "Accessibility is now shown with the real layers: touch, focus, screen readers, closing, the page behind, menus, tooltips, contrast and Arabic. Where each one goes, a drawn Do and Don't, every Figma property with its default and its iOS and Android name, specs checked against Figma, and every type in Arabic."],
        ["2026-12-24", "Code", "The page behind no longer scrolls while a modal, a drawer or a sheet is open. A row menu moves with the arrow keys, Home and End."],
        ["2026-12-24", "Code", "The Settled badge in a drawer has its icon, the review step of a full-screen modal has a box with a line, the partner page has radius 12 and an action sheet sits 32 above the bottom edge. All four follow Figma."],
        ["2026-12-24", "Code", "The drawer tabs are in Arabic in an Arabic drawer. A row menu is named Actions, and the line under a title is read with it."],
        ["2026-12-24", "Code", "In Dark, a drawer has a thin light edge, so it stands out from the page. Same change in Figma."],
        ["2026-12-23", "Code", "Overlays leave with their own shorter motion, the panel starts 50 ms after the backdrop, and Reduce Motion gives a fade. Tooltips rise 4 px."],
        ["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
        ["2026-12-14", "Code", "Overlays match Figma: modal, drawer, row menu, tooltip, sheet, action sheet, full-screen modal and alert dialog, with Arabic."],
        ["2026-12-14", "Docs", "New page layout: rules and sizes moved into the tabs."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Command menu */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createCommandMenu) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    web: "empty",
    mobile: "suggested",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const WEB_STATES = [["empty", "Empty query"], ["typing", "Typing"], ["scoped", "Scoped"], ["loading", "Loading"], ["none", "No results"]];
  const MOBILE_STATES = [["suggested", "Suggested"], ["results", "Results"]];

  const options = () => ({
    empty: {},
    typing: { query: state.lang === "ar" ? "نور" : "nour" },
    scoped: { scope: "Cards" },
    loading: { query: "SA44", loading: true },
    none: { query: "zzz" },
  })[state.web];
  /* The menu in the state that is picked. The screen adds what a result does. */
  state.menu = (more) => window.createCommandMenu({
    lang: state.lang,
    ...(state.platform === "web" ? options() : { variant: "mobile", query: state.mobile === "results" ? (state.lang === "ar" ? "نور" : "nour") : "" }),
    ...more,
  });

  const WEB_CODE = {
    empty: 'createCommandMenu({ shortcut: true, onRun });\ncreateSearchEntry({ type: "web", onClick: openMenu });',
    typing: 'createCommandMenu({ query: "nour" });',
    scoped: 'createCommandMenu({ scope: "Cards" });',
    loading: 'createCommandMenu({ query: "SA44", loading: true });',
    none: 'createCommandMenu({ query: "zzz" });',
  };
  const snippets = () => ({
    web: WEB_CODE[state.web],
    ios: 'content.searchable(text: $query, prompt: "Search Hala")\n  .searchScopes($scope) {\n    ForEach(HalaSearchScope.allCases, id: \\.self) { Text($0.title).tag($0) }\n  }',
    android: 'HalaSearchScreen(\n  query = query,\n  scope = scope,\n  onQueryChange = { query = it },\n  onScopeChange = { scope = it },\n  onClose = onBack,\n)',
  });
  const codeNotes = {
    web: "Real API from components/command-menu/command-menu.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  build({
    page: "command-menu",
    title: "Command menu",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4216-15`,
    source: `${REPO}/components/command-menu`,
    fill(panes, api) {
      lightReset();

      function prop(name, list, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", name));
        row.append(group({
          kind: "choice", size: "sm", label: name,
          options: list.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }

      const codeSection = section("Code", "The web snippet follows the state at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      /* The window and the phone have their own states. */
      let shown;
      const draw = atWork("command-menu", state, api, () => {
        const web = state.platform === "web";
        if (shown !== web) api.props.replaceChildren(web ? prop("State", WEB_STATES, "web") : prop("State", MOBILE_STATES, "mobile"));
        shown = web;
        codeTab.refresh();
      });

      const when = section("When to use", "One place to find anything, start an action or jump to a page.");
      const whenRows = el("div", "studio-rows");
      [["When", "People know what they want: a name, an amount, a card, a page or an action such as New transfer."],
        ["Where it goes", "Web: over any page, from the search field in the top bar or with ⌘K or Ctrl K. Mobile: full screen, from the Home search field or the search icon on top screens."],
        ["Anatomy", "A field, results in groups, and a footer with key hints and the result count. Each row has a tile or avatar, a title, a second line, then an amount or shortcut keys. On a phone, Cancel and scope chips take the place of the footer."],
        ["Use something else", "Narrowing a table or a list is Filters. Moving between the main pages is the sidebar or the tab bar. Actions for one item are a Row menu or an Action sheet."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        whenRows.append(row);
      });
      when.append(whenRows);

      const behaviour = section("How it behaves", "What happens from opening to running.");
      behaviour.append(table(["Moment", "Rule"], [
        ["Open", "⌘K or Ctrl K anywhere, or the search field in the top bar. It opens from the top, so results grow downward."],
        ["Empty query", "Recent items, top actions and Go to with shortcuts. Never a blank box."],
        ["Typing", "Results filter on every key and the matched text is highlighted. The first result is pre-selected."],
        ["Scoped", "Tab picks a scope (Transactions, People, Cards, Documents). Backspace on an empty field removes it."],
        ["Loading", "A spinner in the field while server results load. Local results show at once."],
        ["No results", "Says what was searched, suggests what to try and offers support."],
        ["Running", "Enter runs the action and closes the menu. Actions with a form open it pre-filled."],
        ["Mobile", "Opens full screen from the Home search field or the search icon on top screens. The keyboard is up and its return key reads “Search”."],
        ["Mobile scopes", "Chips under the field replace Tab. One at a time; tap again to clear."],
        ["Mobile results", "Swipe a result for quick actions."],
        ["Android", "The Back button closes search. Same layout as iOS."],
      ]));
      const dodont = section("Do and don't", "Habits that keep the command menu fast and safe.");
      const wrongCard = window.createCommandRow({ type: "card" });
      wrongCard.querySelector(".command-menu-sub").textContent = "Virtual · 5210 3344 8890 4417 · Active";
      dodont.append(doDont(
        ["Search names, IBANs, amounts and the last 4 card digits.", panel(window.createCommandRow({ type: "card" }))],
        ["Show full card numbers or other users’ balances.", panel(wrongCard)],
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Show something useful before typing: recent items and top actions."],
        [false, "Run money actions straight from Enter; open the flow pre-filled."],
        [true, "Keep the same shortcut letters as the sidebar (G + D for Dashboard)."],
        [false, "Centre the menu vertically; it jumps as results change."],
        [true, "Hide results the user’s role can’t open."],
        [false, "Make it the only way to reach a page."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(when, behaviour, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma properties and the code that sets them.");
      mapping.append(table(
        ["Figma component", "Figma property", "Values", "Default", "Web (createX)", "iOS", "Android"],
        [
          ["Command menu", "State", "Empty query, Typing, Scoped, Loading, No results", "Empty query", code("query, scope, loading"), "Web only", "Web only"],
          ["", "Placeholder, Status, Hint", "Text", "Search or type a command…", code("lang"), "Web only", "Web only"],
          ["Command menu mobile", "State", "Suggested, Results", "Suggested", code('variant: "mobile", query'), code(".searchable(text:)"), code("query =")],
          ["Command row", "Type", "Recent, Action, Risky action, Go to, Person, Transaction, Card, Document, Match", "Recent", code("type"), code("type:"), code("type =")],
          ["", "State", "Default, Selected", "Default", code("selected"), "Web only", "Web only"],
          ["", "Title, Subtitle", "Text", "Nour Trading", "From the search result", "From the search result", "From the search result"],
          ["Search entry", "Type", "Web trigger, Mobile field", "Web trigger", code("type: web | mobile"), "Mobile field", "Mobile field"],
          ["", "State", "Default, Focused", "Default", code("state"), "Set by the system", "Set by the system"],
          ["", "Placeholder", "Text", "Search or jump to…", code("placeholder"), code("prompt:"), code("placeholder =")],
          ["Keycap", "Size", "Field, Key", "Field", code(".command-menu-kbd, -key"), "Web only", "Web only"],
          ["", "Key", "Text", "ESC", "The text inside", "Web only", "Web only"],
          ["All", "Every text property (Arabic)", "Text", "ابحث أو اكتب أمراً…", code('lang: "ar"'), code("localized string"), code("stringResource")],
          ["", "Direction", "LTR, RTL", "LTR", code('lang: "ar"'), code("layoutDirection"), code("LayoutDirection")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs · web", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Menu", "640 wide, radius 24, Shadow/Command", code("--size-command, --radius-24, --shadow-command"), ok],
        ["Field", "64 high, padding 18, gap 12, icon 20, Body/Large 17", code("--size-command-field, --pad-command-x"), ok],
        ["Scope chip", "36 high, padding 14, action/primary line on background/selected", code("--size-icon-tile-default, --background-selected"), ok],
        ["Results", "Padding 8, 4 between groups, 2 between rows", code("--space-8, --space-4, --space-2"), ok],
        ["Group label", "Overline 11, padding 10 / 10 / 6", code("--type-overline-size, --icon-gap-default"), ok],
        ["Row", "At least 48 high, radius 8, padding 6 / 10, gap 12", code("--space-48, --radius-8, --space-12"), ok],
        ["Tile", "36, radius 12, icon 20. Avatar 32 for people and transactions", code("--size-icon-tile-default, --size-avatar-s"), ok],
        ["Row text", "Title Label/Small 14, second line Caption 13, 2 between them. Amount at the end", code("--type-body-small-size, --type-caption-size"), ok],
        ["Selected row", "background/sunken with a border/quiet line", code("--background-sunken, --border-quiet"), ok],
        ["Match", "status/success/tint, radius 4, padding 2", code("--status-success-tint, --radius-4"), ok],
        ["Keycap", "Field 22 high, Key 20 high, radius 4, control/border line", code("--size-badge-feature, --space-20, --control-border"), ok],
        ["Footer", "44 high on input/bg-readonly. Key hints, result count at the end", code("--input-bg-readonly"), ok],
        ["No results", "Mark 40, title Label/Medium 15, text Body/Small 14, button 36", code(".command-menu-empty"), ok],
        ["Search entry, web", "40 high, radius 12, icon 16, Body/Small 14 on background/sunken", code("--space-40, --radius-12"), ok],
        ["Search entry, focused", "2 px line inside, action/primary", code("--action-primary"), ok],
      ]));
      const place = section("Placement", "Where the web menu opens, and what limits it.");
      place.append(table(["Part", "Rule", "Notes"], [
        ["Position", "56 from the top", "Not centred"],
        ["Height", "At most 70% of the screen height", "The results scroll inside the menu"],
        ["Backdrop", "35% ink", "--overlay-scrim-command"],
        ["Groups", "12 rows at most", "Recent, Actions, Go to, Transactions, People, Cards, Documents"],
      ]));
      const mobileSpecs = section("Specs · mobile", "iOS and Android share one layout.");
      mobileSpecs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Screen", "Full screen, 16 at the sides, 12 between the parts", code("--space-16, --space-12"), ok],
        ["Field", "48 high, pill, icon 18, border/quiet line, Cancel 12 after it", code("--space-48, --size-icon-small"), ok],
        ["Scope chip", "28 high, padding 12, 4 between chips", code("--space-28, --space-12, --space-4"), ok],
        ["Scope chips", "Transactions, People, Cards, Documents", "The same four, and Actions", ""],
        ["Row", "At least 48 high. The same row as web, with no shortcut keys", code("--space-48"), ok],
        ["Search entry", "48 high, pill, icon 18, Body/Regular 15", code("--space-48, --size-icon-small"), ok],
      ]));
      panes.specs.append(specs, place, mobileSpecs);

      const quiet = (node) => {
        node.querySelectorAll("button, input").forEach((control) => { control.tabIndex = -1; });
        return node;
      };
      /* One part of the real menu: the field, the results or the footer. */
      const part = (menuOptions, ...keep) => {
        const node = quiet(window.createCommandMenu({ label: "Command menu example", ...menuOptions }));
        [...node.children].forEach((child) => { if (!keep.some((name) => child.classList.contains(`command-menu-${name}`))) child.remove(); });
        return node;
      };
      /* A narrow card has room for the chip, not for the words after it. */
      const chipOnly = () => {
        const node = part({ scope: "Cards" }, "field");
        node.querySelector(".command-menu-input").placeholder = "";
        return node;
      };
      const line = (type, selected) => window.createCommandRow({ type, selected });
      const find = window.createSearchEntry({ type: "web", state: "focus" });
      find.tabIndex = -1;
      const scoped = chipOnly();
      const box = scoped.querySelector(".command-menu-input");
      const drop = scoped.querySelector(".command-menu-scope");
      const picked = line("person", true);
      const count = part({ query: "nour" }, "foot");
      const chip = quiet(window.createCommandMenu({ variant: "mobile", scope: "Cards" })).querySelector('.command-menu-chip[aria-pressed="true"]');
      const pairs = [["Title", "--text-primary", "--background-primary", 4.5], ["Second line", "--text-tertiary", "--background-primary", 4.5], ["Selected line", "--text-tertiary", "--background-sunken", 4.5], ["Group label", "--text-label", "--background-primary", 4.5],
        ["Search words", "--text-placeholder", "--background-primary", 4.5], ["Match", "--text-primary", "--status-success-tint", 4.5], ["Result count", "--text-selected", "--input-bg-readonly", 4.5], ["Keycap line", "--control-border", "--background-primary", 3]];
      panes.accessibility.append(access("Keyboard, screen readers and Arabic.", [
        ["Touch target", "On a phone the field and every row are at least 48 high. The scope chips are 28 high, so give each one a 44 pt or 48 dp tap area in the app.",
          [[panel(line("person")), "Row", "48 or higher, full width"], [window.createSearchEntry({ type: "mobile" }), "Search field", "48 high"]], { stack: true }],
        ["Focus (web)", "Tab reaches the search entry. In the menu the focus stays in the field, and the highlighted row shows what Enter will open.",
          [[find, "Search entry", "2 px line, inside"], [panel(line("goto", true)), "Highlighted row", "What Enter opens"]], { stack: true }],
        ["Screen readers", "The field is a combobox and the results are a listbox. aria-activedescendant follows the highlight, so the row is read while the focus stays in the field.",
          [[part({ query: "nour" }, "field"), `“${box.getAttribute("aria-label")}”`, `role="${box.getAttribute("role")}"`], [panel(picked), "Highlighted row", `role="${picked.getAttribute("role")}", selected`]], { stack: true }],
        ["Keyboard", "Arrow Up and Arrow Down move, and Enter runs. Tab picks a scope, and Shift + Tab leaves the field. Esc clears the text and then the scope.",
          [[chipOnly(), "After Tab", "The scope is Cards"], [part({ query: "nour" }, "field"), "Before Esc", "Esc clears “nour”"]], { stack: true }],
        ["Scopes", "The scope chip is a button, and its name says that it removes the scope. On a phone each chip says if it is on.",
          [[scoped, "Web chip", `“${drop.getAttribute("aria-label")}”`], [chip, "Mobile chip", `aria-pressed="${chip.getAttribute("aria-pressed")}"`]], { stack: true }],
        ["Status", "The result count and what Enter started are announced on web, without moving the focus. While server results load, it says Searching…",
          [[count, `role="${count.querySelector(".command-menu-status").getAttribute("role")}"`, `“${count.querySelector(".command-menu-status").textContent}”`]]],
        ["Money", "Enter never moves money on its own. It opens the flow pre-filled, and people confirm there.",
          [[panel(line("action", true)), "Enter on New transfer", "Opens the form"]]],
        ["Motion", "Only the loading spinner moves. It keeps turning with Reduce Motion, so loading stays visible.",
          [[part({ query: "SA44", loading: true }, "field"), "Spinner", "Keeps turning"]]],
        ["Arabic and RTL", "The menu mirrors: the search icon sits on the right, ESC and the result count on the left, tiles on the right of each row. Keycaps and amounts stay Latin and mono.",
          [[part({ scope: "Cards" }, "field", "results", "foot"), "English", "Starts on the left"], [part({ scope: "Cards", lang: "ar", label: "مثال لقائمة الأوامر" }, "field", "results", "foot"), "العربية", "Starts on the right"]], { wide: true, stack: true }],
        ["Contrast", "Words need 4.5 : 1 and the keycap line needs 3 : 1. Measured from the tokens.",
          ["light", "dark"].flatMap((theme) => pairs.map(([name, text, fill, need]) =>
            contrast({ text, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: need === 3 ? "ESC" : "Aa" }))),
          { wide: true, columns: 4 }],
      ], "Behaviour and accessibility"));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "The dots and digits of a card or an account stay on one line. The scoped menu keeps the normal placeholder in both languages, like Figma."],
        ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Code", "Every sample result has its Arabic words."],
        ["2026-12-24", "Docs", "Accessibility is now shown with the real menu: touch, focus, screen readers, keyboard, status, contrast and Arabic. When to use it, a drawn Do and Don't, every Figma property with its default and its iOS and Android name, specs checked against Figma, and every state in Arabic."],
        ["2026-12-24", "Code", "Keycaps have the darker control line, the search icon on a phone is 18, and a focused search entry has a 2 px line. All three follow Figma."],
        ["2026-12-24", "Code", "The Arabic menu has an Arabic name and says in Arabic what Enter started. On a phone the return key says Search."],
        ["2026-12-24", "Code", "The loading state uses the Spinner, and says جارٍ البحث… in Arabic. The search words use text/placeholder. Same change in Figma."],
        ["2026-12-24", "Code", "On a phone, New transfer has the send icon, and each action has its own short words. Same change in Figma."],
        ["2026-12-23", "Code", "The spinner turns once a second, and keeps turning with Reduce Motion."],
        ["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
        ["2026-12-22", "Code", "Arabic avatars show one letter. On phones a long subtitle ends in … before the amount."],
        ["2026-12-14", "Code", "Command menu matches Figma: menu, rows, keycaps, search entry and the mobile search screen, with Arabic."],
        ["2026-12-14", "Docs", "New page layout: rules and sizes moved into the tabs."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Filters */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createTransactionFilters) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    web: "applied",
    mobile: "list",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const WEB_STATES = [["default", "Default"], ["applied", "Applied"], ["empty", "No results"]];
  const MOBILE_STATES = [["list", "List"], ["sheet", "Sheet"]];

  const snippets = () => ({
    web: `createTransactionFilters({ preset: "${state.web}" });`,
    ios: 'content.sheet(isPresented: $showFilters) {\n  HalaFilterSheet(filters: $draft, results: count, onApply: apply)\n}',
    android: 'HalaFilterSheet(\n  filters = draft,\n  results = count,\n  onApply = onApply,\n  onDismissRequest = onClose,\n)',
  });
  const codeNotes = {
    web: "Real API from components/filters/filters.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  build({
    page: "filters",
    title: "Filters",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4194-14`,
    source: `${REPO}/components/filters`,
    fill(panes, api) {
      lightReset();

      function prop(name, list, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", name));
        row.append(group({
          kind: "choice", size: "sm", label: name,
          options: list.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }

      const codeSection = section("Code", "The web snippet follows the state at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      const draw = atWork("filters", state, api, () => codeTab.refresh());

      /* The web and the phone have states of their own. */
      function props() {
        api.props.replaceChildren(state.platform === "web" ? prop("State", WEB_STATES, "web") : prop("State", MOBILE_STATES, "mobile"));
      }

      const behaviour = section("Web and mobile", "The same filters, applied differently.");
      behaviour.append(table(["Moment", "Web", "Mobile"], [
        ["Apply", "Instantly on every change", "Collected in the sheet, one Apply button"],
        ["Entry", "Filter pills + More filters drawer", "Chip row + filter button with count"],
        ["Applied", "Tags under the bar + Clear all", "The button turns ink, chips are highlighted"],
        ["Result count", "Next to the tags", "In the Apply button: \"Show 5 results\""],
        ["Empty", "Empty state with \"Clear all filters\"", "Inline message with \"Reset filters\""],
      ]));
      const when = section("When to use");
      const facts = el("div", "studio-rows");
      [["Use", "People narrow down transactions, chart data or cards. Every filtered view has a way back to “All”."],
        ["Where it goes", "Web: above the list or table, or in the header of a chart card. The bar holds search and the three most used filters, and the rest is in the More filters drawer. Mobile: a chip row under the search, and a filter button that opens the sheet."],
        ["Anatomy", "Search, filter pills and More filters. A pill opens a popover. When a filter is set, tags show under the bar with Clear all and the result count."],
        ["Use something else", "One or two filters that people use most are chips or a segmented control, always visible, with no popover. A choice in a form is a Dropdown."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        facts.append(row);
      });
      when.append(facts);
      const dodont = section("Do and don't", "Four habits that keep filtered views honest and easy to undo.");
      dodont.append(doDont(
        ["Always show applied filters, the result count and Clear all.", panel(window.createAppliedFilters())],
        ["Show “0 results” without a way out.", panel(el("p", "flt-muted flt-ax-count", "0 results"))]
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Show at most 3 filters in the bar; put the rest in More filters."],
        [false, "Use a dropdown for a filter with 2–4 options; use chips or segments."],
        [true, "Put the value in the label once set: “Status: Settled”, or a count for several."],
        [false, "Reset filters when the search text changes."],
        [true, "Let series toggles double as the chart legend."],
        [false, "Turn the last chart series off silently; say why the chart is empty."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(when, behaviour, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      const web = "Web only";
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web", "iOS", "Android"], [
        ["Filter pill", "Label", "Text", "Status", code("createFilterPill({ label })"), web, web],
        ["Filter pill", "State", "Default, Hover, Open, Applied one, Applied many, Disabled", "Default", code("state, count"), web, web],
        ["Multi-select popover", "Summary", "Text", "2 selected", code("createBranchMenu, counted"), web, web],
        ["Amount range popover", "Note", "Text", "Presets first; slider and fields stay in sync.", code("createAmountMenu"), web, web],
        ["Applied filters", "Count", "Text", "3 of 8 transactions", code("createAppliedFilters"), web, web],
        ["Filter bar", "State", "Default, Applied, No results", "Default", code("preset"), web, web],
        ["Filter bar", "Title, Body", "Text", "No transactions match these filters", code("createTransactionFilters"), web, web],
        ["More filters drawer", "Title", "Text", "More filters", code("createFilterDrawer"), web, web],
        ["Chart filter header", "Direction", "LTR, RTL", "LTR", code("createSalesFilters({ lang })"), web, web],
        ["Card list filter", "Direction", "LTR, RTL", "LTR", code("createCardFilters({ lang })"), web, web],
        ["Mobile filter row", "State", "Default, Applied", "Default", code("createFilterRow({ applied })"), code("filters:"), code("filters =")],
        ["Filter sheet", "State", "Results, No results", "Results", code("createFilterSheet({ results })"), code("results:"), code("results =")],
        ["Filter sheet", "Title", "Text", "Filters", code("written from lang"), code("in the sheet"), code("in the sheet")],
        ["All with text", "Arabic text", "Text", "الحالة، الفلاتر", code('lang: "ar"'), code("localized"), code("stringResource")],
        ["All ten", "Direction", "LTR, RTL", "LTR", code('lang: "ar"'), code("layoutDirection"), code("LayoutDirection")],
      ]));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs · web", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Filter pill", "44 tall, pill, padding 14 and 12, gap 6", code("--size-control-fixed, --space-14, --space-12"), ok],
        ["Pill label", "Label/Small 14; Label/Medium 15 when applied", code("--type-compact-size, --type-label-medium-size"), ok],
        ["Pill open", "text/primary border, Focus/Soft", code("--text-primary, --shadow-focus"), ok],
        ["Pill applied", "background/selected, action/primary border, text/selected", code("--background-selected, --action-primary"), ok],
        ["More filters", "Button Secondary M: 44 tall, padding 20, icon 20", code("--space-20, --size-icon-default"), ok],
        ["Search", "48 tall, pill, 358 wide, gap 12 to the pills", code("--space-48, --space-12"), ok],
        ["Multi-select popover", "320 wide, radius 12, padding 8, rows 40, checkbox 18", code("--radius-12, --space-40, --size-check"), ok],
        ["Amount range popover", "340 wide, radius 12, padding 16, chips 36, knobs 20", code("--radius-12, --space-16"), ok],
        ["Applied tag", "28 tall, status/success/tint, gap 8", code("--space-28, --status-success-tint"), ok],
        ["More filters drawer", "400 wide, radius 20 on the open side, header, groups, footer", code("--radius-20, --shadow-drawer-stage"), ok],
        ["Drawer title", "Title/Small 18", code("--type-title-small-size"), ok],
        ["Period switch", "Segmented control S, in the chart header", code('kind: "segment", size: "sm"'), ok],
        ["Empty message", "padding 40 and 24, gap 8", code("Empty state: --space-24, --space-12"), ""],
      ]));
      const mobileSpecs = section("Specs · mobile", "iOS and Android share one layout.");
      mobileSpecs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Search", "48 tall, pill, gap 8 to the filter button", code("--space-48, --space-8"), ok],
        ["Filter button", "44, round. Ink once a filter is set, count with a 2 ring", code("Button md: secondary, ink"), ok],
        ["Chip", "36 tall, gap 8, the row scrolls", code('Button sm, role: "filter"'), ok],
        ["Sheet", "radius 28 on top, handle 40 × 5, title 18, Reset", code("--radius-28, --type-title-small-size"), ok],
        ["Apply button", "52 tall, full width. Disabled when nothing matches", code('Button lg, block: true'), ok],
      ]));
      panes.specs.append(specs, mobileSpecs);

      const live = window.createTransactionFilters({ preset: "applied" });
      live.querySelector('[data-key="status"]').click();
      const menu = live.querySelector(".flt-pop");
      menu.classList.add("flt-ax-pop");
      const counted = live.querySelector(".flt-count-text");
      const announced = counted.getAttribute("aria-live");
      const tag = window.createBadge({ variant: "tag", key: "Status", label: "Settled", dismissible: true });
      const tagRow = el("div", "flt-tags");
      tagRow.append(tag);
      const sheet = window.createFilterSheet({ results: false }).querySelector(".flt-sheet");
      const focusPill = window.createToolbarPill("en", { key: "ax", label: "Status" });
      focusPill.classList.add("flt-ax-focus");
      const arabicBar = window.createTransactionFilters({ preset: "applied", lang: "ar" });
      arabicBar.querySelector(".flt-table").remove();
      const filterButton = () => window.createFilterRow().querySelector(".flt-filter-btn");
      panes.accessibility.append(access("Keyboard, screen readers and Arabic.", [
        ["Popover", "A pill opens a listbox with a name. Each choice says if it is selected, so the check mark is not the only sign.",
          [[menu, `“${menu.getAttribute("aria-label")}”`, `role="${menu.getAttribute("role")}"`]]],
        ["Drawer and sheet", "Both are dialogs named by their title, and Tab stays inside. With Reduce Motion, popovers, the drawer and the sheet fade instead of moving.",
          [[panel(sheet.querySelector(".flt-sheet-head")), "“Filters”", `role="${sheet.getAttribute("role")}"`]]],
        ["Keyboard", "Arrow down opens a popover, and the up and down arrows move between options. Escape closes it and returns focus to the pill.",
          [[window.createFilterPill({ state: "open" }), "Arrow down", "Opens the list"], [window.createFilterPill({}), "Escape", "Closes it"]]],
        ["Focus (web)", "Tab goes from the search to each pill, then to More filters. The × of a pill is its own stop.",
          [[focusPill, "Focus ring", "2 px, always visible"]]],
        ["Result count", "The count is announced when it changes, so a person hears what a filter did.",
          [[panel(counted), "Live message", `aria-live="${announced}"`]]],
        ["Remove", `Every × has its own name, such as “${tag.querySelector(".badge-remove").getAttribute("aria-label")}”.`,
          [[tagRow, "Name of the ×", `“${tag.querySelector(".badge-remove").getAttribute("aria-label")}”`]]],
        ["No results", "The button is disabled and says so in words. On web the empty message has Clear all filters, so nobody gets stuck.",
          [[sheet.querySelector(".flt-sheet-foot .button"), "Apply in the sheet", "Disabled, with the reason"]]],
        ["Touch target", "The filter button is 44 and Apply is 52 tall. Chips look 36 tall, so leave room around them on a phone.",
          [[target(filterButton(), "ios"), "iOS", "44 × 44 pt"], [target(filterButton(), "android"), "Android", "48 × 48 dp"]]],
        ["Arabic and RTL", "Filters mirror: search on the start (right), pills read right to left, More filters and the result count move to the left. Tags keep “label: value” order. Amounts stay Latin and mono.",
          [[arabic(panel(arabicBar)), "العربية", "Starts on the right"]], { wide: true }],
        ["Contrast", "Measured from the tokens. Words need 4.5\u00a0:\u00a01. The empty checkbox and the active border need 3\u00a0:\u00a01.",
          ["light", "dark"].flatMap((theme) => [["Pill", "--text-primary", "--background-primary", 4.5], ["Applied", "--text-selected", "--background-selected", 4.5], ["Count", "--text-tertiary", "--background-primary", 4.5], ["Tag", "--text-primary", "--status-success-tint", 4.5], ["Checkbox", "--control-border", "--background-primary", 3], ["Border", "--action-primary", "--background-primary", 3]].map(([name, text, fill, need]) =>
            contrast({ text, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: name }))),
          { wide: true, columns: 6 }],
      ], "Behaviour and accessibility"));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "The sample tags and the drawer count their results from the same eight transactions."],
        ["2026-12-24", "Docs", "The filters now sit on the whole Transactions screen, on the web and on the phone."],
        ["2026-12-24", "Code", "The Arabic filters say معلّق, مُسترد, الوارد and الصادر, the same words as the rows."],
       ["2026-12-24", "Docs", "Accessibility is shown with real filters. Do and don't has pictures, and When to use says where filters go. The property table has the Figma defaults and the iOS and Android names, and Specs shows what matches Figma."],
        ["2026-12-24", "Code", "More filters is a Medium button, an applied pill has a 15 label, and the titles of the drawer and the sheet are 18. The drawer is round on its open side only. The count on the filter button has a ring."],
        ["2026-12-24", "Code", "The result count stays in the page, so screen readers hear it change. In Arabic the backdrop has an Arabic name."],
        ["2026-12-24", "Code", "The ready amounts have the Riyal sign, and show whole numbers: 500 – 5,000 and > 5,000. Same change in Figma."],
        ["2026-12-23", "Code", "The search field fills the row, from 240 to 358 wide. Same change in Figma."],
        ["2026-12-23", "Code", "The check mark in a menu reads in the dark theme. Same change in Figma."],
        ["2026-12-23", "Code", "The drawer and the sheet start 50 ms after the backdrop, and fade with Reduce Motion."],
        ["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
        ["2026-12-22", "Code", "The filter sheet uses Shadow/Overlay, like Figma."],
        ["2026-12-14", "Code", "Filters match Figma: pills, popovers, applied tags, filter bar, drawer, chart and card headers, mobile row and sheet, with Arabic."],
        ["2026-12-14", "Docs", "New page layout: rules and sizes moved into the tabs."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        props();
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Data tables */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createDataTable) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    web: "default",
    mobile: "rows",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const WEB_STATES = [["default", "Default"], ["bulk", "Bulk"], ["loading", "Loading"], ["empty", "Empty"], ["error", "Error"]];
  const MOBILE_STATES = [["rows", "Transaction rows"], ["table", "Data table"], ["loading", "Loading"]];
  const PICKED = ["albaik-0", "stc-2", "careem-4"];

  const webOptions = () => (state.web === "bulk" ? { selected: PICKED } : state.web === "default" ? {} : { state: state.web });
  const snippets = () => ({
    web: state.web === "bulk" ? 'createDataTable({ selected: ["albaik-0", "stc-2"] });' : state.web === "default" ? "createDataTable();" : `createDataTable({ state: "${state.web}" });`,
    ios: 'List {\n  ForEach(days) { day in\n    Section(day.title) {\n      ForEach(day.rows) { HalaTransactionRow($0) }\n    }\n  }\n}',
    android: 'LazyColumn {\n  items(rows, key = { it.id }) { row ->\n    HalaResponsiveRow(row, selected = row.id in picked)\n  }\n}',
  });
  const codeNotes = {
    web: "Real API from components/tables/data-table.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  build({
    page: "data-tables",
    title: "Data tables",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4330-47702`,
    source: `${REPO}/components/tables`,
    fill(panes, api) {
      lightReset();

      function prop(name, list, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", name));
        row.append(group({
          kind: "choice", size: "sm", label: name,
          options: list.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }

      const codeSection = section("Code", "The web snippet follows the state at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      const draw = atWork("data-tables", state, api, () => codeTab.refresh());

      /* The web and the phone have states of their own. */
      function props() {
        api.props.replaceChildren(state.platform === "web" ? prop("State", WEB_STATES, "web") : prop("State", MOBILE_STATES, "mobile"));
      }

      const when = section("When to use");
      const facts = el("div", "studio-rows");
      [["Use", "People compare, search or act on many rows with the same facts: transactions, approvals, reports."],
        ["Where it goes", "Web: inside a page, under the filters, as wide as the content. Mobile: Transaction rows for a simple list, and the Data table when the screen needs filters or pages."],
        ["Anatomy", "Table filters on top, then the header row, the rows and the pagination. A row has a checkbox, the merchant, the date, the method, the status, the amount and a row menu."],
        ["Use something else", "A short list to read is a List. The facts of one payment are Detail rows. Numbers over time are a chart."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        facts.append(row);
      });
      when.append(facts);
      const parts = section("The seven parts", "When to use each one, where it goes and how it behaves.");
      parts.append(table(["Part", "When", "Where", "How"], [
        ["Table header cell", "Top of every Table column.", "Web tables at 600 px and wider.", "Overline label. Sorted shows the arrow; one sorted column at a time. Align End for amounts. Height and padding follow Table density."],
        ["Table cell", "Inside a Table column, one per row.", "Web tables.", "Type sets the content: Text, Two-line, Avatar, Date, Amount, Status, Checkbox, Actions or Slot. State (Default, Hover, Selected) is set per row."],
        ["Slot", "Custom content inside a Table cell (Type = Slot).", "Any column that needs a control.", "Prefer Amount, Status badge, Avatar, Button, Toggle or Icon button. Any HALA DNA component works."],
        ["Table column", "Custom web-only tables: admin, reports, settings.", "Side by side in a row.", "Add a column, set its Type, then its Breakpoint (priority in code), so it can hide at Tablet. Tables that must work on mobile use Responsive rows instead."],
        ["Responsive row", "Data tables that also ship on mobile: Transactions, Cards, Payroll.", "Inside the Data table preset.", "Below 800 the date and method move under the merchant and the status moves under the amount. The header, the checkbox and the row menu hide. The merchant and the amount stay aligned."],
        ["Bulk bar", "While one or more rows are selected.", "Replaces the filters, at the top of the table.", "Count first, then actions; Destructive goes last, Clear ends the bar. Keep to three actions."],
        ["Table filters", "Above every Data table.", "Web pages and phone screens.", "Built from Filters: search, filter pills, applied tags with Clear all, and the result count. On Mobile it becomes the Mobile filter row."],
      ]));
      const dodont = section("Do and don't", "Habits that keep tables readable.");
      const sample = (columns) => window.createColumnTable({ label: "Transactions", rows: window.halaSample.rows.slice(0, 3), columns: [{ type: "avatar", label: "Merchant" }, columns] });
      const wrong = sample({ type: "slot", label: "Amount", render: (row) => el("span", "", String(Math.abs(row.amount))) });
      wrong.classList.add("dtd-ax-centre");
      dodont.append(doDont(
        ["End-align amounts in mono with the Riyal sign and their + / − sign.", panel(sample({ type: "amount", label: "Amount" }))],
        ["Centre amounts, drop the sign, or mirror the digits in Arabic.", panel(wrong)]
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Build from Table columns and change Type, Breakpoint or Content."],
        [false, "Detach the table or draw cells by hand: you lose density, breakpoints and updates."],
        [true, "Set the Breakpoint of every column and switch to Transaction rows under 600 px."],
        [false, "Squeeze or horizontally scroll the full table on a phone."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(when, parts, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      const web = "Web only";
      const types = "Text, Two-line, Avatar, Date, Amount, Status, Checkbox, Actions, Slot";
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web", "iOS", "Android"], [
        ["Data table", "State", "Default, Bulk, Loading, Empty, Error", "Default", code("state, selected"), code("List"), code("LazyColumn")],
        ["Table filters", "State", "Default, Applied", "Default", code("applied: true"), "Filters page", "Filters page"],
        ["Responsive row", "Merchant, Detail, Date, Method", "Text", "Al Baik · Olaya", "from the row", code("HalaTransactionRow"), code("HalaResponsiveRow")],
        ["Responsive row", "Status", "Settled, Pending, Processing, Scheduled, Declined, Refunded", "Declined", code("row.status"), "from the row", "from the row"],
        ["Responsive row", "State", "Default, Hover, Selected, Focus", "Default", code("selected: [ids]"), code("EditMode"), code("selected =")],
        ["Responsive row", "Layout", "Wrap, Truncate", "Truncate", "Follows the width", "Wraps", "Wraps"],
        ["Responsive header row", "Value", "None, Some, All", "None", "Follows the ticked rows", web, web],
        ["Table column", "Type", types, "Avatar", code("columns: [{ type }]"), web, web],
        ["Table column", "Breakpoint", "Always, Tablet+, Desktop only", "Always", code('priority: "tablet"'), web, web],
        ["Table column", "Show rows 1–5, Show rows 6–10", "True, False", "True, False", code("rows"), web, web],
        ["Table column", "Show header, Show footer", "True, False", "True, False", code("label, footer"), web, web],
        ["Table header cell", "Label", "Text", "AMOUNT", code("createHeaderCell({ label })"), web, web],
        ["Table header cell", "Sort", "None, Sorted", "None", code('sort: "asc"'), web, web],
        ["Table header cell", "State", "Default, Hover, Focus", "Default", code("state"), web, web],
        ["Table header cell", "Align", "Start, End", "Start", code("align"), web, web],
        ["Table cell", "Type", types, "Text", code("createTableCell({ type })"), web, web],
        ["Table cell", "State", "Default, Hover, Selected", "Default", code("state"), web, web],
        ["Table cell", "Value, Subtext", "Text", "mada •• 3301", code("row"), web, web],
        ["Table cell", "Slot", "Any component", "Swap content", code("node, render"), web, web],
        ["Bulk bar", "Scope", "Selected, Page, All results", "Selected", code("scope, every"), "with EditMode", "in the top app bar"],
        ["Bulk bar", "Count", "Text", "3 selected", code("createBulkBar({ count })"), "with EditMode", "in the top app bar"],
        ["Bulk bar", "Info text", "Text", "All 25 transactions on this page are selected.", code("pageCount, total"), "with EditMode", "in the top app bar"],
        ["All with text", "Arabic text", "Text", "التاجر، المبلغ", code('lang: "ar"'), code("localized"), code("stringResource")],
        ["All eight", "Direction", "LTR, RTL", "LTR", code('lang: "ar"'), code("layoutDirection"), code("LayoutDirection")],
      ]));
      const platforms = section("Platforms", "One component, three implementations.");
      platforms.append(table(["Platform", "Parts", "Notes"], [
        ["Web", "Data table, Table column, Table header cell, Table cell, Responsive row, Bulk bar, Table filters", "Rows 44 / 56 / 64 by Table density · 44 px targets for checkbox and row menu, 44 tall for pages · role table, row, columnheader with aria-sort · container queries restack below 800 and drop the outline at 600"],
        ["iOS", "Same names · List with Transaction rows, Table on iPad", "44 pt rows minimum · swipe actions replace the row menu · EditMode for bulk selection · VoiceOver reads merchant, amount, status, then date"],
        ["Android", "Same names · LazyColumn with Responsive rows", "48 dp rows minimum (Compact stays 48) · long-press starts selection and shows the bulk bar in the top app bar · contentDescription merges the row"],
      ]));
      panes.code.append(codeSection, mapping, platforms);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Row", "44, 56, 64 tall: Compact, Default, Comfortable", code("--table-row-height"), ok],
        ["Header", "32, 40, 44 tall, follows Table density, border/default under it", code("--table-header-height"), ok],
        ["Cell padding", "12, 16, 20, follows Table density", code("--table-cell-padding-x"), ok],
        ["Column widths", "Checkbox 48, date 140, method 120, status 110, amount 150, row menu 56", code("--space-48, --table-amount-col-width"), ok],
        ["Header label", "Overline 11, text/tertiary. Sorted: text/primary, arrow 14", code("--type-overline-size, --size-icon-badge-large"), ok],
        ["Header hover", "background/hover, text/secondary, radius 4", code("--background-hover, --radius-4"), ok],
        ["Header focus", "2 ring inside the cell, text/primary", code("--stroke-focus, --text-primary"), ok],
        ["Merchant", "Avatar 32, gap 12, Label/Small 14, Caption 13", code("--size-avatar-s, --space-12"), ok],
        ["Date and method", "Body/Small 14, text/secondary and text/primary", code("--type-body-small-size"), ok],
        ["Status", "Status badge S with its icon, 20 tall", code('createBadge size: "sm"'), ok],
        ["Amount", "Number/Medium 15, on the end side", code('createAmount size: "s"'), ok],
        ["Row menu", "36, round, icon 16", code("--size-icon-tile-default"), ok],
        ["Hover and selected", "background/hover, background/selected", code("--background-hover, --background-selected"), ok],
        ["Row focus", "2 ring around the row", "Focus goes to the checkbox and the row menu", ""],
        ["Empty Slot", "Dashed border/strong, radius 4, padding 4 and 12", code("--border-strong, --radius-4"), ok],
        ["Total row", "background/subtle, border/default above, Body/Small 14", code("--background-subtle, --border-default"), ok],
        ["Bulk bar", "56 tall, padding 16, gap 8, buttons 36. The info line adds 36", code("--space-16, --space-8"), ok],
        ["Skeleton row", "52 tall, padding 16, gap 24", code("--space-16, --space-24"), ok],
        ["Skeleton order", "Checkbox, date, merchant, method, status, amount", "Merchant before date, like the columns", ""],
        ["Empty and error", "Empty state Page: tile 56, title 20, padding 48", code('createEmptyState size: "page"'), ok],
        ["Empty action", "No button", "Clear filters, when the table is live", ""],
        ["Pagination", "56 tall. Below 800: compact, 52 tall", code("createPagination"), ok],
        ["Table outline", "border/default 1, radius 16. No outline on Mobile", code("--border-default, --radius-16"), ok],
        ["Row on small screens", "Padding 8, gap 2 between lines, 4 above the status", code("--space-8, --space-4"), ok],
        ["Skeleton on phones", "62 tall, avatar 38, lines 12 and 10", code("--size-avatar-m, --space-12"), ok],
      ]));
      panes.specs.append(specs);

      const live = window.halaSample.table({ filters: false });
      const pick = (selector) => live.querySelector(selector).cloneNode(true);
      const row = live.querySelector(".dt-body .dt-row");
      const rowBox = row.querySelector(".choice");
      const rowMenu = row.querySelector(".dt-icon-btn");
      const sorted = live.querySelector("[aria-sort]");
      const say = live.querySelector(".dt-say");
      const bulkCount = window.createBulkBar({}).querySelector(".dt-bulk-count");
      const message = (kind) => window.createDataTable({ state: kind, filters: false }).querySelector(".dt-message");
      const [failed, nothing] = [message("error"), message("empty")];
      const headerCell = (options) => {
        const cell = window.createHeaderCell({ label: "Date", ...options });
        cell.classList.add("dtd-ax-head");
        return cell;
      };
      const arabicTable = window.createColumnTable({
        lang: "ar", label: "العمليات", rows: window.halaSample.rows.slice(0, 3),
        columns: [
          { type: "checkbox", priority: "tablet" },
          { type: "avatar", label: "التاجر" },
          { type: "date", label: "التاريخ", sort: "desc", priority: "tablet" },
          { type: "status", label: "الحالة", priority: "tablet" },
          { type: "amount", label: "المبلغ" },
          { type: "actions", priority: "tablet" },
        ],
      });
      panes.accessibility.append(access("Keyboard, screen readers and Arabic.", [
        ["Roles", "The table has role table, row and columnheader. The sorted column carries aria-sort, so the arrow is not the only sign.",
          [[headerCell({ sort: "desc" }), `role="${sorted.getAttribute("role")}"`, `aria-sort="${sorted.getAttribute("aria-sort")}"`]]],
        ["Names", "Every box and every row menu says which row it belongs to.",
          [[pick(".dt-body .choice"), "Checkbox", `“${rowBox.getAttribute("aria-label")}”`], [pick(".dt-body .dt-icon-btn"), "Row menu", `“${rowMenu.getAttribute("aria-label")}”`]]],
        ["Focus (web)", "Tab reaches the header box, the sort, the row boxes, the row menus and the pages. Space ticks a box. After a page change the focus stays on the arrow.",
          [[headerCell({ state: "focus" }), "Focus ring", "2 px, inside the cell"]]],
        ["Touch target", "Checkbox and row menu take 44 to tap, and page buttons are 44 tall. The sort is as tall as the header: 32, 40 or 44.",
          [[target(pick(".dt-body .dt-icon-btn"), "ios"), "iOS", "44 × 44 pt"], [target(pick(".dt-body .dt-icon-btn"), "android"), "Android", "48 × 48 dp"]]],
        ["Counts", "The selected count and the result count are announced when they change.",
          [[el("span", "dt-count", say.textContent), "Result count", `role="${say.getAttribute("role")}"`], [bulkCount, "Selected count", `role="${say.getAttribute("role")}"`]]],
        ["Empty and error", "An error is read out at once. An empty result waits for a pause.",
          [[failed.querySelector(".button"), "Error", `role="${failed.getAttribute("role")}"`], [nothing.querySelector(".button"), "Empty", `role="${nothing.getAttribute("role")}"`]]],
        ["More than colour", "A status has an icon and a word. Money in has a plus, and a declined amount has a line through it.",
          [[pick('.badge[data-tone="declined"]'), "Declined", "Icon and word"], [pick('.list-amount[data-kind="declined"]'), "Declined", "Line through it"]]],
        ["Motion", "Rows rise in on a page change. Nothing moves with reduced motion.",
          [[pick('[data-key="page-next"]'), "Next page", "Rows fade with Reduce Motion"]]],
        ["Arabic and RTL", "Columns mirror: the checkbox is on the right and the row menu on the left. The sort arrow follows the label. Amounts keep Latin digits, left to right, at the column’s end.",
          [[arabic(panel(arabicTable)), "العربية", "Starts on the right"]], { wide: true }],
        ["Contrast", "Measured from the tokens. Words need 4.5\u00a0:\u00a01. The empty checkbox needs 3\u00a0:\u00a01.",
          ["light", "dark"].flatMap((theme) => [["Merchant", "--text-primary", "--background-primary", 4.5], ["Date", "--text-secondary", "--background-primary", 4.5], ["Header", "--text-tertiary", "--background-subtle", 4.5], ["Selected", "--text-secondary", "--background-selected", 4.5], ["Money in", "--text-selected", "--background-primary", 4.5], ["Checkbox", "--control-border", "--background-primary", 3]].map(([name, text, fill, need]) =>
            contrast({ text, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: name }))),
          { wide: true, columns: 6 }],
      ], "Behaviour and accessibility"));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "Applied filters use the same mint tag as Filters."],
        ["2026-12-24", "Docs", "The table now sits on the whole Transactions screen, on the web and on the phone."],
        ["2026-12-24", "Code", "The count says 0 when nothing matches, and hides when the list can't load."],
       ["2026-12-24", "Docs", "Accessibility is shown with real parts of the table. Do and don't has pictures, and When to use says where a table goes. The property table has the Figma defaults and the iOS and Android names, and Specs shows what matches Figma."],
        ["2026-12-24", "Code", "The table uses the Pagination and Empty state components. The outline, the column widths, the 32 avatar, the 36 row menu and the header hover and focus are like Figma. Compact rows keep the line under the merchant."],
        ["2026-12-24", "Code", "Screen readers hear the result count and the selected count change, and the focus stays on the arrow when you turn pages. In Arabic, Declined is مرفوض and Scheduled is مجدول, like Figma."],
        ["2026-12-24", "Code", "After an error, the button says Try again, and أعد المحاولة in Arabic. Same change in Figma."],
        ["2026-12-23", "Code", "The search field is 240 to 358 wide, with 12 between the controls and 8 between two rows of them. The box in the bulk bar is ticked when all rows are selected, and shows a dash only for some. Its second line is centred, with an underlined link, like Figma."],
        ["2026-12-23", "Code", "The check mark in a selected row reads in the dark theme. Same change in Figma."],
        ["2026-12-22", "Code", "The row menu uses Shadow/Menu, like Figma."],
        ["2026-12-14", "Code", "Data table follows Figma: Bulk bar scopes, Skeleton rows, Empty and Error states, and Table filters from the Filters parts."],
        ["2026-12-14", "Docs", "New page layout: rules, parts and platforms moved into the tabs."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        props();
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Date pickers */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createDatePicker) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    web: "single",
    mobile: "sheet",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const WEB = [["single", "Single date"], ["range", "Date range"]];
  const MOBILE = [["sheet", "Date sheet"], ["wheel", "Date wheel"]];

  const snippets = () => ({
    web: state.web === "range" ? "createDateRange({ start: [2026, 8, 20], end: [2026, 9, 19], today: [2026, 9, 19] });" : "createDatePicker({ value: [2026, 9, 20], today: [2026, 9, 19] });",
    ios: 'DatePicker(\n  "Transfer date",\n  selection: $date,\n  in: Date.now...,\n  displayedComponents: .date\n)\n.datePickerStyle(.graphical)',
    android: 'val dateState = rememberDatePickerState()\n\nDatePickerDialog(\n  onDismissRequest = onClose,\n  confirmButton = {\n    TextButton(onClick = { onPick(dateState.selectedDateMillis) }) { Text("Done") }\n  },\n  dismissButton = { TextButton(onClick = onClose) { Text("Cancel") } },\n) {\n  DatePicker(state = dateState)\n}',
  });
  const codeNotes = {
    web: "Real API from components/date-pickers/date-pickers.js.",
    ios: "Suggested: the system picker, styled with Hala tokens. Not confirmed by the iOS developer.",
    android: "Suggested: Material 3, styled with Hala tokens. Not confirmed by the Android developer.",
  };

  const okMark = { text: "✓", className: "studio-ok" };
  const code = (text) => ({ text, code: true });
  const spec = (name, figma, tokens) => [name, figma, code(tokens), okMark];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "date-pickers",
    title: "Date pickers",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4205-14`,
    source: `${REPO}/components/date-pickers`,
    fill(panes, api) {
      lightReset();

      function prop(name, list, key) {
        const row = el("div", "studio-prop");
        row.append(el("span", "", name));
        row.append(group({
          kind: "choice", size: "sm", label: name,
          options: list.map(([value, text]) => ({ value, label: text })),
          value: state[key],
          onChange: (value) => { state[key] = value; draw(true); },
        }));
        return row;
      }

      const codeSection = section("Code", "The web snippet follows the picker chosen at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      const draw = atWork("date-pickers", state, api, () => codeTab.refresh());

      function props() {
        const web = state.platform === "web";
        api.props.replaceChildren(web ? prop("Picker", WEB, "web") : prop("Picker", MOBILE, "mobile"));
      }

      const which = section("Which picker to use", "Choose by how far away the date is.");
      which.append(table(["Case", "Web", "Mobile", "Example"], [
        ["One date, near future", "Popover calendar", "Sheet calendar + quick chips", "Schedule transfer, invoice due date"],
        ["Date range", "Presets + two months", "Preset chips, then sheet calendar", "Transaction filter, statement period"],
        ["Far past date", "Typed field with mask", "Wheel in a sheet", "Date of birth, CR issue date"],
        ["Month only", "Month grid popover", "Month wheel", "Statements, payroll month"],
        ["Exact known date", "Typed field", "Typed field, numeric keyboard", "ID expiry from a document"],
      ]), rowList([
        ["Where it goes", "Web: the calendar opens under the field, and the range panel opens under its button. Mobile: a sheet from the bottom of the screen."],
        ["Anatomy", "Field or range button, month name with two arrows, weekday row, day cells, then the quick picks or presets and the buttons."],
        ["Use something else", "The time of day is a Time picker. A date copied from a document only needs the typed field."],
      ]));
      const dodont = section("Do and don't", "Four habits that keep dates easy to pick and hard to get wrong.");
      const list = el("div", "bd-dd");
      const birth = (options) => {
        const box = el("div", "dp-dodont");
        box.append(window.createInput({ label: "Date of birth", trailingIcon: "calendar", mono: true, ...options }));
        return box;
      };
      const calendarOnly = birth({ value: "20/10/2026", state: "filled" });
      calendarOnly.append(window.createDatePicker({ inline: true, today: window.halaSample.today }).querySelector(".date-popover"));
      dodont.append(doDont(
        ["Allow typing as well as picking. Format DD/MM/YYYY.", birth({ value: "12/12/1991", hint: "Type or pick", state: "focus" })],
        ["Use a calendar for a date of birth; it takes dozens of taps.", calendarOnly],
      ));
      [
        [true, "Disable dates that can’t work and say why in the helper text."],
        [false, "Make people pick a range when a preset covers it."],
        [true, "Mark today with a ring, not a fill, so it doesn’t look selected."],
        [false, "Mix Hijri and Gregorian in one picker; show Hijri as a secondary line."],
        [true, "Show the weekday next to the chosen date: “Tuesday, 20 October”."],
        [false, "Close the range picker after the first click."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(which, dodont);

      codeSection.append(codeTab);
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Default", "Web", "iOS", "Android"], [
        ["Day cell", "Day", "Text", "12", code("createDateCell(state, day, size)"), "Drawn by DatePicker", "Drawn by DatePicker"],
        ["Day cell", "State", "Default, Hover, Today, Selected, Focus, In range, Range start, Range end, Past, Unavailable", "Default", "Set by the calendar", "Set by DatePicker", "Set by DatePicker"],
        ["Day cell", "Size", "Web, Mobile", "Web", "Web in the popover and panel, Mobile in the sheet", "Mobile", "Mobile"],
        ["Date field", "State", "Empty, Typing, Filled, Error, Disabled, Read-only", "Empty", code('createInput({ trailingIcon: "calendar", state })'), code("HalaTextField"), code("HalaTextField")],
        ["Calendar popover", "Month, Month (Arabic)", "Text", "October 2026, أكتوبر 2026", code("createDatePicker({ value, lang })"), "Web only", "Web only"],
        ["Range trigger", "Label, Label (Arabic)", "Text", "1 Oct – 14 Oct, 1 أكتوبر – 14 أكتوبر", code("createDateRange({ start, end, lang })"), "Web only", "Web only"],
        ["Range trigger", "State", "Closed, Open", "Closed", code("createDateRange({ open })"), "Web only", "Web only"],
        ["Date range panel", "Days, Days (Arabic)", "Text", "14 days, 14 يوماً", "Counted from start and end", "Web only", "Web only"],
        ["Date sheet", "Title, Title (Arabic)", "Text", "Send on, الإرسال في", code("createDateSheet({ lang })"), "Localized string", code("title = { Text(stringResource(…)) }")],
        ["Date sheet", "Value", "Text", "18/10/2026", code("value"), code("selection:"), code("initialSelectedDateMillis =")],
        ["Date sheet", "Month, Month (Arabic)", "Text", "October 2026, أكتوبر 2026", "Follows the value", "Follows the selection", code("initialDisplayedMonthMillis =")],
        ["Date wheel", "Title, Title (Arabic)", "Text", "Date of birth, تاريخ الميلاد", code("createDateWheel({ lang })"), code(".datePickerStyle(.wheel)"), "Material 3 has no date wheel"],
        ["Date wheel", "Note, Note (Arabic)", "Text", "Age 34. Must be 18 or older to own a business account.", "Worked out from the value", "Localized string", code("stringResource")],
        ["All except Day cell", "Direction", "LTR, RTL", "LTR", code('lang: "ar"'), code("layoutDirection"), code("LayoutDirection")],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        spec("Day cell, web", "40 × 40, radius 8", "--size-md, --radius-8"),
        spec("Day cell, mobile", "44 × 44, radius/pill", "--target-web, --radius-pill"),
        spec("Day number", "Number/Medium 15 Medium, text/primary", "--type-label-medium-size, --font-weight-medium, --text-primary"),
        spec("Hover and In range", "status/success/tint. In range words are text/selected", "--status-success-tint, --text-selected"),
        spec("Today", "background/primary, 2 ring in action/primary", "--background-primary, --stroke-focus, --action-primary"),
        spec("Selected", "background/inverse, text/on-inverse", "--background-inverse, --text-on-inverse"),
        spec("Focus", "2 ring in text/primary", "--stroke-focus, --text-primary"),
        spec("Range start and end", "background/inverse, radius 12 on web and pill on mobile", "--background-inverse, --radius-12, --radius-pill"),
        spec("Past", "input/border-quiet, struck through", "--input-border-quiet"),
        spec("Unavailable", "input/border-quiet", "--input-border-quiet"),
        spec("Date field", "60 high, padding 14, gap 10, radius 8, border/input 1. Helper 6 under it, Caption/Regular 13", "createInput"),
        spec("Calendar popover", "328 wide, padding 16, gap 12, radius 20, border/default 1, Shadow/Date", "--size-calendar, --space-16, --space-12, --radius-20, --shadow-date"),
        spec("Month arrows", "36 on web, 44 in the sheet. Pill, background/sunken, icon 16 on web and 20 in the sheet", "--background-sunken, --target-web, --size-icon-inline, --size-icon-default"),
        spec("Month name", "Label/Medium 15 SemiBold", "--type-label-medium-size, --font-weight-semibold"),
        spec("Weekday row", "Overline/Regular 11, text/label. 28 high in the popover, 26 in the panel, 24 in the sheet", "--type-overline-size, --text-label, --space-28, --size-switch, --space-24"),
        spec("Between weeks", "2", "--gap-day"),
        spec("Popover buttons", "Ghost S and Ink S, 8 under a border/quiet line", "--space-8, --border-quiet"),
        spec("Range trigger", "40 high, padding 14 and 12, gap 8, border/button 1, Label/Small 14. Calendar 16, chevron 14", "--size-md, --border-button, --size-icon-inline, --size-icon-badge-large"),
        spec("Range trigger, open", "2 border in text/primary", "--text-primary"),
        spec("Date range panel", "802 wide, radius 20, border/default 1, Shadow/Date-range", "--radius-20, --shadow-date-range"),
        spec("Presets", "180 wide, padding 12, gap 2, input/bg-readonly. Each 38 high, radius 8, Body/Small 14", "--size-date-presets, --input-bg-readonly, --size-avatar-small"),
        spec("Two months", "280 each, 24 between them, header 44, padding 16 and 18", "--space-24, --space-16, --pad-command-x"),
        spec("Start and end boxes", "120 × 40, radius 8, border/input 1, Number/Medium 15", "--size-md, --border-input"),
        spec("Panel footer", "12 under a border/quiet line, gap 12, buttons M 44. Days Body/Small 14, text/tertiary", "--space-12, --text-tertiary"),
        spec("Sheet", "Padding 12, 16 and 24, gap 12, radius 28 on top, Shadow/Overlay", "--space-12, --radius-28, --shadow-3"),
        spec("Sheet title and date", "Title/Small 18 Bold. Date Number/Medium 15, text/selected", "--type-title-small-size, --text-selected"),
        spec("Quick picks", "28 high, padding 12, gap 8, Label/Small 14. Chosen background/inverse", "createButton, role chip, size sm"),
        spec("Confirm and Done", "Button L 52, full width", 'size: "lg"'),
        spec("Wheel", "Rows 44, five shown. Band radius 12, background/sunken", "--target-web, --radius-12, --background-sunken"),
        spec("Wheel rows", "Chosen text/primary, next to it text/tertiary, the rest control/border", "--text-primary, --text-tertiary, --control-border"),
        spec("Wheel month", "Body/Large 17. Chosen Label/Medium 15 SemiBold", "--type-body-large-size, --type-label-medium-size"),
        spec("Wheel note", "Caption/Regular 13, text/tertiary", "--type-caption-size, --text-tertiary"),
      ]));
      panes.specs.append(specs);

      const cell = window.createDateCell;
      const field = (options) => window.createInput({ label: "Transfer date", trailingIcon: "calendar", mono: true, ...options });
      const week = (lang) => {
        const wrap = el("div", "date-picker");
        if (lang) wrap.lang = lang;
        wrap.append(window.createDatePicker({ inline: true, today: window.halaSample.today, lang }).querySelector(".date-week"));
        return panel(wrap);
      };
      const weeks = el("div", "dp-weeks");
      weeks.append(week(), arabic(week("ar")));
      const pairs = [["Chosen day", "--text-on-inverse", "--background-inverse"], ["In a range", "--text-selected", "--status-success-tint"], ["Weekday", "--text-label", "--background-primary"], ["Today ring", "--action-primary", "--background-primary", 3]];
      panes.accessibility.append(access("What date pickers must do for touch, keyboard and screen reader users.", [
        ["Touch target", "Day cells are at least 44 on mobile. On Android, keep a tap area of 48 around each day.",
          [[target(cell("selected", "20", "mobile"), "ios"), "iOS", "44 × 44 pt"], [target(cell("selected", "20", "mobile"), "android"), "Android", "48 × 48 dp"]]],
        ["Keyboard (web)", "Arrow keys move between days and weeks, and on to the next month. Escape closes the calendar and goes back to the button that opened it.",
          [[cell("focus", "22", "web"), "Focus ring", "2 px, always visible"]]],
        ["Screen readers", "Each day is a button that says its number and month. It also says which day is today and which one is chosen.",
          [[cell("today", "19", "web"), "Today", 'aria-current="date"'], [cell("selected", "20", "web"), "Chosen day", 'aria-pressed="true"']]],
        ["Typing", "Slashes are added as people type. The format is DD/MM/YYYY.",
          [[field({ value: "20/10/2026", state: "focus" }), "People type 20102026", "20/10/2026"]]],
        ["Days that can’t be picked", "The line under the field says why, so the red border is never the only sign. In the calendar, these days can’t be pressed.",
          [[field({ value: "24/10/2026", hint: "Saturday: banks are closed. Pick Sun–Thu.", state: "error", fill: "error" }), "Error", "Read with the field"]]],
        ["Weeks", "Weeks start on Sunday, as in Saudi Arabia. In Arabic, Sunday is on the right.",
          [[weeks, "English and العربية", "Sunday first"]]],
        ["Contrast", "Measured from the tokens. Words need 4.5 : 1 and the ring around today needs 3 : 1.",
          pairs.flatMap(([name, text, fill, need = 4.5]) => ["light", "dark"].map((theme) => contrast({ text, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: need === 3 ? "◯" : "20" }))),
          { wide: true, columns: 4 }],
        ["Arabic and RTL", "The calendar mirrors: Sunday sits on the right and Friday and Saturday on the left. In the range panel the first month is on the right. “Previous” points right. Dates stay DD/MM/YYYY in mono.",
          [[window.createDatePicker({ inline: true, today: window.halaSample.today }), "English", "Sunday on the left"], [arabic(window.createDatePicker({ inline: true, today: window.halaSample.today, lang: "ar" })), "العربية", "Sunday on the right"]], { wide: true, stack: true }],
        ["Date wheel", "Each column says its name and value, and the up and down arrow keys change it.",
          [[window.createDateWheel(), "Month column", "“Month, December”"], [arabic(window.createDateWheel({ lang: "ar" })), "العربية", "“الشهر، ديسمبر”"]], { wide: true, stack: true }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The phones in Usage show the form behind the picker. Today is 19 October in the screens, so the range, the filter and the rows agree. The Arabic help line has the whole date."],
       ["2026-12-24", "Docs", "Every picker now opens over the screen that asks for the date: Send money, Transactions and Owner details."],
       ["2026-12-24", "Docs", "New Accessibility cards, a drawn Do and don’t, default values with iOS and Android names, and every size checked against Figma."],
        ["2026-12-24", "Code", "The weekday row sits 2 above the days, the chevron of the range button is 14, sheet arrows have a 20 icon, hover and range days use status/success/tint, and the sheet and wheel have the overlay shadow. All as in Figma."],
        ["2026-12-24", "Code", "Screen readers hear today, the chosen day and the value of each wheel column. Arrow keys also work in the range panel and the sheet, and Escape goes back to the calendar button."],
        ["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
        ["2026-12-14", "Code", "Date pickers follow Figma: day cell, popover, range panel, sheet and wheel sizes, the range trigger opens and closes, and Arabic copy."],
        ["2026-12-14", "Docs", "New page layout: which picker and do and don’t moved into the tabs."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        props();
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Time picker */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createTimeSlots) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    web: "slots",
    mobile: scroll?.dataset.platform === "android" ? "dial" : "wheel",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const WEB = [["slots", "Slot list"], ["columns", "Columns"]];

  const snippets = () => ({
    web: state.web === "columns" ? "createTimeColumns();" : "createTimeSlots({ value: 10 * 60 });",
    ios: 'DatePicker(\n  "Run at",\n  selection: $time,\n  displayedComponents: .hourAndMinute\n)\n.datePickerStyle(.wheel)',
    android: "// 12 or 24 hours follows the setting of the phone.\nval time = rememberTimePickerState(initialHour = 16)\n\nTimePicker(state = time)",
  });
  const codeNotes = {
    web: "Real API from components/time-picker/time-picker.js.",
    ios: "Suggested: the system wheel, styled with Hala tokens. Not confirmed by the iOS developer.",
    android: "Suggested: Material 3, styled with Hala tokens. Not confirmed by the Android developer.",
  };

  const okMark = { text: "✓", className: "studio-ok" };
  const code = (text) => ({ text, code: true });
  const spec = (name, figma, tokens) => [name, figma, code(tokens), okMark];

  function rowList(items) {
    const rows = el("div", "studio-rows");
    items.forEach(([h, p]) => {
      const row = el("div");
      row.append(el("b", "", h), el("span", "", p));
      rows.append(row);
    });
    return rows;
  }

  build({
    page: "time-picker",
    title: "Time picker",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=6083-134221`,
    source: `${REPO}/components/time-picker`,
    fill(panes, api) {
      lightReset();

      const codeSection = section("Code", "The web snippet follows the picker chosen at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      const draw = atWork("time-picker", state, api, () => codeTab.refresh());

      /* The web offers two pickers; each phone has one. */
      function props() {
        api.props.replaceChildren();
        if (state.platform !== "web") return;
        const row = el("div", "studio-prop");
        row.append(el("span", "", "Picker"), group({
          kind: "choice", size: "sm", label: "Picker",
          options: WEB.map(([value, text]) => ({ value, label: text })),
          value: state.web,
          onChange: (value) => { state.web = value; draw(true); },
        }));
        api.props.append(row);
      }

      const which = section("Which picker to use", "Pick by how exact the time needs to be and where it is entered.");
      which.append(table(["Case", "Web", "Mobile", "Example"], [
        ["Fixed steps (15–60 min)", "Slot list under the field", "Same list in a bottom sheet", "Schedule transfer, appointment"],
        ["Exact minutes", "Hour / minute columns", "iOS wheel · Android dial", "Payroll run, report schedule"],
        ["Opening hours", "Day toggle + From–To rows", "Same rows, stacked", "Branch and POS hours"],
        ["Filter by time", "Time range in the date range panel", "Preset chips, then sheet", "Transactions after 6 PM"],
        ["Known exact time", "Typed field with mask hh:mm", "Typed field, numeric keyboard", "Time printed on a receipt"],
      ]), rowList([
        ["Where it goes", "Web: the slot list or the columns open under the field. iOS: a wheel in a sheet from the bottom. Android: a clock dial in a dialog."],
        ["Anatomy", "Field with a clock button, then quick picks and a slot list, or hour, minute and AM/PM columns. Opening hours is a card with one row for each day."],
        ["Use something else", "A duration is a number field with units. A date is a Date picker."],
      ]));
      const dodont = section("Do and don't", "Four habits that keep times easy to pick and hard to get wrong.");
      const slot = (time, options = {}) => {
        const row = el("span", "tp-option");
        row.setAttribute("role", "img");
        row.setAttribute("aria-label", [time, options.reason || options.next].filter(Boolean).join(", "));
        const copy = el("span", "tp-option-copy");
        copy.append(el("span", "", time));
        if (options.reason) copy.append(el("small", "", options.reason));
        row.append(copy);
        if (options.next) row.append(el("span", "tp-next", options.next));
        if (options.state) row.dataset.state = options.state;
        return row;
      };
      const slots = (...rows) => {
        const menu = el("div", "tp-menu");
        menu.append(...rows);
        return menu;
      };
      dodont.append(doDont(
        ["Mark times that change the outcome: “Next day” after the cut-off, “+1” past midnight.", slots(slot("03:30 PM"), slot("04:00 PM", { next: "Next day" }), slot("04:30 PM", { next: "Next day" }))],
        ["Mix 12-hour and 24-hour on one screen, or hide AM/PM in 12-hour.", slots(slot("03:30"), slot("16:00"), slot("04:30 PM"))],
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Show the time zone once on the page: “Riyadh time (GMT+3)”."],
        [false, "Use minute steps of 1 when 5 or 30 is enough."],
        [true, "Let people type the time as well as pick it, and offer quick picks (Now, 9:00 AM) first."],
        [false, "Accept a closing time before the opening time; validate the range."],
        [true, "Use Hala Mono for times so digits align in lists and columns."],
        [false, "Use a time picker for a duration; use a number field with units."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(which, dodont);

      codeSection.append(codeTab);
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Default", "Web", "iOS", "Android"], [
        ["Time field", "State", "Empty, Typing, Filled, Error, Disabled, Read-only", "Empty", code('createInput({ trailingIcon: "clock", state })'), code("HalaTextField"), code("HalaTextField")],
        ["Time slot list", "Note, Note (Arabic)", "Text", "Transfers after 4:00 PM go out the next business day.", code("createTimeSlots({ value, lang })"), "Localized string", code("stringResource")],
        ["Time columns", "Title, Title (Arabic)", "Text", "Payroll run time, وقت تشغيل الرواتب", code("createTimeColumns({ lang })"), "Web only", "Web only"],
        ["Opening hours row", "State", "Open, Closed, Split shift, Past midnight", "Open", "Set by the times of the day", code("Toggle, DatePicker"), code("Switch, TimePicker")],
        ["Opening hours row", "Day, Closed (and Arabic)", "Text", "Sunday, Closed, الأحد, مغلق", code("createOpeningHours({ lang })"), "Localized string", code("stringResource")],
        ["Opening hours card", "Title, Summary, Note (and Arabic)", "Text", "Olaya branch · opening hours, Open 6 days · closed 1", code("createOpeningHours({ lang })"), "Localized string", code("stringResource")],
        ["Time wheel", "Title, Title (Arabic)", "Text", "Run at, وقت التشغيل", code("createTimeWheel({ lang })"), code('DatePicker("Run at", selection:)'), "iOS only"],
        ["Time wheel", "Note, Note (Arabic)", "Text", "Salaries arrive the same day.", code("createTimeWheel({ lang })"), "Localized string", "iOS only"],
        ["Time dial", "Title, Title (Arabic)", "Text", "Select time, اختر الوقت", code("createTimeDial({ lang })"), "Android only", code("stringResource")],
        ["All", "Direction", "LTR, RTL", "LTR", code('lang: "ar"'), code("layoutDirection"), code("LayoutDirection")],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        spec("Time field", "60 high, padding 14, gap 10, radius 8, border/input 1. Helper 6 under it, Caption/Regular 13", "createInput"),
        spec("Slot list", "328 wide, gap 12", "--space-12"),
        spec("Quick picks", "28 high, padding 12, gap 8, Label/Small 14", "createButton, role chip, size sm"),
        spec("Menu", "Padding 6, gap 2, radius 12, input/border-muted 1, Shadow/Menu", "--space-6, --gap-day, --radius-12, --input-border-muted, --shadow-menu"),
        spec("Option", "44 high, 48 with a reason. Padding 6 and 12, gap 12, radius 8, Number/Medium 15", "--target-web, --space-6, --space-12, --radius-8"),
        spec("Option, chosen and hover", "background/selected, background/sunken", "--background-selected, --background-sunken"),
        spec("Option, off", "Time text/disabled, reason Caption/Regular 13 text/label", "--text-disabled, --text-label"),
        spec("Next day", "Caption/Regular 13, text/label", "--type-caption-size, --text-label"),
        spec("Note under the list", "Caption/Regular 13, text/hint", "--type-caption-size, --text-hint"),
        spec("Columns panel", "328 wide, padding 16, gap 12, radius 20, border/default 1, Shadow/Date", "--space-16, --radius-20, --border-default, --shadow-date"),
        spec("Column names", "Overline/Regular 11, text/label, 28 high", "--type-overline-size, --text-label, --space-28"),
        spec("Column cells", "40 × 40, gap 4, radius 8, six rows shown. Chosen background/inverse", "--space-40, --space-4, --background-inverse"),
        spec("Panel footer", "8 under a border/quiet line. Ghost S and Ink S", "--space-8, --border-quiet"),
        spec("Opening hours card", "Padding 20 and 24, radius 20, border/default 1. Title/Medium 20 SemiBold", "--space-20, --space-24, --radius-20, --type-title-medium-size"),
        spec("Summary and note", "Caption/Regular 13, text/label. The note is 12 under the days", "--type-caption-size, --text-label, --space-12"),
        spec("Day row", "Padding 10, gap 16, with a border/quiet line", "--space-10, --space-16, --border-quiet"),
        ["Day name", "120 wide, Body/Medium 16", code("140 wide, so “Thursday · today” fits"), ""],
        spec("Time button", "36 high, padding 12, gap 8, radius 8, border/button 1", "--size-field-small, --space-12, --radius-8, --border-button"),
        spec("Time button words", "From and To Body/Small 14 text/tertiary. Time Hala Mono Medium 14", "--type-compact-size, --font-mono, --text-tertiary"),
        spec("Split shift", "Label/Small 14 Medium, text/selected, underlined", "--type-compact-size, --font-weight-medium, --text-selected"),
        spec("Wheel sheet", "Padding 12, 16 and 24, gap 12, radius 28 on top, Shadow/Overlay. Title/Small 18 Bold", "--radius-28, --shadow-3, --type-title-small-size"),
        spec("Wheel", "Rows 44, five shown. Band radius 12, background/sunken", "--target-web, --radius-12, --background-sunken"),
        spec("Wheel rows", "Chosen text/primary, next to it text/tertiary, the rest control/border", "--text-primary, --text-tertiary, --control-border"),
        spec("Dial dialog", "328 wide, padding 24, gap 20, radius 20, Shadow/Date", "--space-24, --space-20, --radius-20, --shadow-date"),
        spec("Hour and minute boxes", "72 high, radius 12, Number/Large 32 SemiBold. Active action/soft with action/primary, other background/sunken", "--type-number-large-size, --action-soft, --action-primary, --background-sunken"),
        spec("AM and PM", "Track 52, padding 4, background/pressed. Each 44, Label/Medium 15 SemiBold", "--background-pressed, --space-4, --target-web"),
        spec("Dial face", "256, background/sunken. Hand 2, chosen number 40, center dot 8, all action/primary", "--background-sunken, --stroke-focus, --space-40, --space-8"),
        spec("Keyboard button", "36, background/sunken, icon 16", "--size-icon-tile-default, --size-icon-inline"),
      ]));
      panes.specs.append(specs);

      const field = (options) => window.createInput({ label: "Opening time", trailingIcon: "clock", mono: true, ...options });
      const wheelRow = el("span", "tp-wheel-item tp-ax-row", "09");
      wheelRow.dataset.on = "true";
      const dial = (lang) => window.createTimeDial({ lang }).querySelector(".tp-dial");
      const numbers = [dial("en").querySelector('[aria-pressed="true"]'), window.createTimeDial().querySelector(".tp-big")];
      numbers.forEach((node) => { node.tabIndex = -1; });
      numbers[0].removeAttribute("style");
      const chosen = slot("10:00 AM");
      chosen.dataset.state = "selected";
      const columns = (lang) => {
        const node = window.createTimeColumns({ lang });
        node.querySelector(".input-field, .input")?.remove();
        return node;
      };
      const pairs = [["Chosen slot", "--text-primary", "--background-selected"], ["Next day", "--text-label", "--background-primary"], ["Hour being set", "--action-primary", "--action-soft", 3], ["Chosen number", "--text-on-action", "--action-primary"]];
      panes.accessibility.append(access("What time pickers must do for touch, keyboard and screen reader users.", [
        ["Touch target", "A row of the wheel is 44 high on iOS. A number on the dial is 40, so keep a tap area of 48 around it on Android.",
          [[target(wheelRow, "ios"), "iOS", "44 × 44 pt"], [target(numbers[0], "android"), "Android", "48 × 48 dp"]]],
        ["Keyboard (web)", "Arrow keys move through slots, columns and wheels. Escape closes the list or the columns, and the focus stays with the field.",
          [[slots(slot("09:30 AM"), slot("10:00 AM", { state: "focus" })), "Focus ring", "1.5 px, always visible"]]],
        ["Screen readers", "The slot list says which time is chosen. Buttons on the dial say Hour or Minute and the number. Each wheel says its name and value.",
          [[slots(chosen), "Chosen slot", 'aria-selected="true"'], [numbers[1], "Hour on the dial", "“Hour 4”"]]],
        ["Typing", "The colon is added as people type, and typing filters the slot list.",
          [[field({ value: "09:30", state: "focus" }), "People type 0930", "09:30"]]],
        ["Time zone", "Times are Riyadh time (GMT+3). Say it once, under the field or at the end of the card.",
          [[field({ value: "09:30 AM", hint: "Riyadh time (GMT+3)", state: "filled" }), "Line under the field", "Read with the field"]]],
        ["Words, not only colour", "A time after the cut-off says “Next day”. A time that is off says why, and it can’t be pressed.",
          [[slots(slot("04:30 PM", { next: "Next day" }), slot("05:00 PM", { reason: "Outside transfer hours", state: "off" })), "Slots", "The reason is in words"]]],
        ["Contrast", "Measured from the tokens. Words need 4.5 : 1 and the large hour needs 3 : 1. The chosen number on the dial is below that, so the same number also shows in the large boxes above the dial.",
          pairs.flatMap(([name, text, fill, need = 4.5]) => ["light", "dark"].map((theme) => contrast({ text, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: "04" }))),
          { wide: true, columns: 4 }],
        ["Arabic and RTL", "Layouts mirror. Digits stay Western and in Hala Mono, read left to right. AM and PM become ص and م.",
          [[columns("en"), "English", "Hour on the left"], [arabic(columns("ar")), "العربية", "Hour on the right"]], { wide: true, stack: true }],
        ["The dial does not mirror", "A clock goes the same way in every language, so the numbers stay in place in Arabic.",
          [[dial("en"), "English", "3 is on the right"], [arabic(dial("ar")), "العربية", "3 is on the right"]], { wide: true, stack: true }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The phones in Usage show the payroll form behind the picker, and the dial has the time of its field."],
       ["2026-12-24", "Docs", "Every picker now opens over the screen that asks for the time: Send money and Schedule payroll."],
       ["2026-12-24", "Docs", "New Accessibility cards, a drawn Do and don’t, the four states of an opening hours row in English and Arabic, default values with iOS and Android names, and every size checked against Figma."],
        ["2026-12-24", "Code", "Menu, column names, opening hours rows, wheel and dial have the Figma sizes and colours: time buttons are 36, the hour on the dial is 32, and the wheel fades towards its edges."],
        ["2026-12-24", "Code", "Screen readers hear the hour and the minute on the dial and the value of each wheel. The keyboard stays on the chosen number."],
        ["2026-12-24", "Code", "A time that is off says Outside transfer hours. In Arabic, +1 keeps its plus on the left. Same change in Figma."],
        ["2026-12-23", "Code", "The note in the opening hours card has 12 more space above it, and Next day uses text/label. Same change in Figma."],
        ["2026-12-22", "Code", "Closed, the summary and the note of the opening hours card use text/label. Same change in Figma."],
        ["2026-12-15", "Code", "Time picker follows Figma: field, slot list, columns, opening hours, wheel and dial, with Arabic copy."],
        ["2026-12-15", "Docs", "New page layout: which picker and do and don’t moved into the tabs."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        props();
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* File upload */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createDropzone) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    part: "dropzone",
    value: { dropzone: "default", compact: "default", row: "uploading", slot: "required", stat: "fix" },
    layout: "inline",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const PARTS = [["dropzone", "Dropzone"], ["compact", "Compact dropzone"], ["row", "File row"], ["slot", "Document slot"], ["stat", "Import check"]];
  const STATES = {
    dropzone: [["default", "Default"], ["drag", "Drag over"], ["error", "Error"], ["disabled", "Disabled"]],
    compact: [["default", "Default"], ["drag", "Drag over"], ["error", "Error"], ["disabled", "Disabled"]],
    row: [["uploading", "Uploading"], ["uploaded", "Uploaded"], ["failed", "Failed"]],
    slot: [["required", "Required"], ["uploading", "Uploading"], ["review", "In review"], ["approved", "Approved"], ["rejected", "Rejected"]],
    stat: [["ready", "Ready"], ["fix", "Fix"], ["skipped", "Skipped"]],
  };

  /* The words of each state, the same as in the screen: at-work.js. */
  const CODE = {
    dropzone: { default: "", drag: 'title: "Drop to upload", ', error: 'title: "This is a .docx file", hint: "Upload a PDF, JPG or PNG.", ', disabled: 'title: "5 of 5 files added", hint: "Remove one to add another." ' },
    compact: {
      default: 'title: "Drop CR document or browse", dragTitle: "Drop CR document to upload", hint: "PDF, JPG · up to 10 MB"', drag: 'state: "drag", title: "Drop CR document to upload", hint: "PDF, JPG · up to 10 MB"',
      error: 'state: "error", title: "This is a .docx file", dragTitle: "Drop CR document to upload", hint: "Upload a PDF or JPG."', disabled: 'state: "disabled", title: "CR already added", hint: "Remove it to upload another."',
    },
    row: { uploading: "2.1 MB · 3 s left", uploaded: "2.1 MB · Uploaded", failed: "Too large · 14.2 MB. Max 10 MB." },
    slot: { required: "PDF, JPG or PNG · up to 10 MB", uploading: "owner-id.jpg · 60%", review: "owner-id.jpg · 1.4 MB · Usually within 1 business day", approved: "owner-id.jpg · 1.4 MB · approved 12 Oct", rejected: "The photo is not clear. Upload a new one." },
    stat: { ready: [42, "Ready to pay"], fix: [3, "Need fixing"], skipped: [3, "Skipped"] },
  };
  const now = () => state.value[state.part];

  const snippets = () => ({
    web: {
      dropzone: () => `createDropzone({ state: "${now()}", ${CODE.dropzone[now()]}${now() === "disabled" ? "" : "onFiles: (files) => upload(files) "}});`,
      compact: () => `createDropzone({ size: "compact", ${CODE.compact[now()]} });`,
      row: () => `createFileRow({ name: "CR-2346041544.pdf", meta: "${CODE.row[now()]}", state: "${now()}"${now() === "uploading" ? ", progress: 60" : ""} });`,
      slot: () => `createDocumentSlot({ title: "Owner ID / Iqama", detail: "${CODE.slot[now()]}", status: "${now()}"${state.layout === "stacked" ? ', layout: "stacked"' : ""}${now() === "uploading" ? ", progress: 60" : ""} });`,
      stat: () => `createImportStat({ tone: "${now()}", count: ${CODE.stat[now()][0]}, label: "${CODE.stat[now()][1]}" });`,
    }[state.part](),
    ios: [
      "// Files, such as a PDF",
      'Button("Choose a file") { isImporting = true }',
      "  .fileImporter(",
      "    isPresented: $isImporting,",
      "    allowedContentTypes: [.pdf, .jpeg, .png],",
      "    allowsMultipleSelection: true",
      "  ) { result in",
      "    upload(result)",
      "  }",
      "",
      "// Photos",
      "PhotosPicker(selection: $items, matching: .images) {",
      '  Label("Add photo", image: "upload")',
      "}",
    ].join("\n"),
    android: [
      "// Files, such as a PDF",
      "val pickFiles = rememberLauncherForActivityResult(",
      "  ActivityResultContracts.OpenMultipleDocuments(),",
      ") { uris -> onUpload(uris) }",
      "",
      'pickFiles.launch(arrayOf("application/pdf", "image/jpeg", "image/png"))',
      "",
      "// Photos",
      "val pickPhotos = rememberLauncherForActivityResult(",
      "  ActivityResultContracts.PickMultipleVisualMedia(),",
      ") { uris -> onUpload(uris) }",
      "",
      "pickPhotos.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))",
    ].join("\n"),
  });
  const codeNotes = {
    web: "Real API from components/upload/upload.js.",
    ios: "The system file and photo pickers. Call startAccessingSecurityScopedResource() before you read a picked file. Not confirmed by the iOS developer.",
    android: "The system file and photo pickers. The app needs no storage permission. Not confirmed by the Android developer.",
  };

  build({
    page: "file-upload",
    title: "File upload",
    updated: "26 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4147-14`,
    source: `${REPO}/components/upload`,
    fill(panes, api) {
      lightReset();

      const codeSection = section("Code", "The web snippet follows the part chosen at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function props() {
        /* A finger does not drag files. */
        const app = state.platform !== "web";
        if (app && now() === "drag") state.value[state.part] = "default";
        const choose = (label, options, current, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange }));
          return row;
        };
        api.props.replaceChildren(
          choose("Part", PARTS, state.part, (value) => { state.part = value; props(); draw(true); }),
          choose("State", STATES[state.part].filter(([id]) => !app || id !== "drag"), now(), (value) => { state.value[state.part] = value; draw(true); }),
          /* A phone is always Stacked. */
          ...(state.part === "slot" && !app ? [choose("Layout", [["inline", "Inline"], ["stacked", "Stacked"]], state.layout, (value) => { state.layout = value; draw(true); })] : []),
        );
      }

      const draw = atWork("file-upload", state, api, () => codeTab.refresh());

      const lineList = (items) => {
        const list = el("div", "studio-rows");
        items.forEach(([head, text]) => {
          const row = el("div");
          row.append(el("b", "", head), el("span", "", text));
          list.append(row);
        });
        return list;
      };

      const when = section("When to use");
      when.append(lineList([
        ["Dropzone", "Several files at once on web, such as receipts and invoices. Compact is for one document inside a form."],
        ["Document slot", "A fixed list of documents, such as company checks (KYB). One slot for each document, so a missing one is easy to see. Inline on web, Stacked on phones."],
        ["Import check", "A spreadsheet, such as a payroll file. It shows what is ready, what to fix and what was skipped, before anything is paid."],
        ["Where it goes", "Web: the dropzone on the page, or compact in a form. Mobile: a tap on upload opens a sheet with the camera first, then photos, then files."],
        ["Anatomy", "Dropzone: icon tile, title, a hint with the limits, and Browse files. File row: file type, name, progress, details and actions. Document slot: status tile, title, status badge, details and one action."],
        ["Use something else", "Progress with no file is a Progress bar. A list with nothing in it yet is an Empty state. A short message after the upload is Feedback."],
      ]));

      const limits = window.createDropzone({ size: "compact" });
      const vague = window.createFileRow({ state: "failed", name: "Delivery-note-scan.jpg", type: "jpg", meta: "Upload failed" });
      const dodont = section("Do and don't", "Four habits for uploads.");
      dodont.append(doDont(
        ["State types, size and count limits before the user chooses a file.", limits],
        ["Write “Upload failed”. Say why and what to do.", vague],
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Show progress and time left for anything over 1 MB, and let users cancel."],
        [false, "Clear other files when one fails, or drop the failed one silently."],
        [true, "Use one slot per required document so missing items are obvious."],
        [false, "Start payroll or transfers from a file until every row is checked."],
        [true, "On mobile, offer the camera first for receipts and IDs."],
        [false, "Write the currency as letters in totals. Use the Riyal sign with mono numbers."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(when, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const text = { ios: "localized string", android: code("stringResource") };
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it. The iOS and Android names are suggested.");
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web", "iOS", "Android"], [
        ["Dropzone", "Title", "Text, English and Arabic", "Drag files here", code("createDropzone({ title })"), text.ios, text.android],
        ["Dropzone", "Hint", "Text, English and Arabic", "PDF, JPG or PNG · up to 10 MB each · max 5 files", code("createDropzone({ hint })"), text.ios, text.android],
        ["Dropzone", "Size", "Full, Compact", "Full", code("size: full | compact"), code("size:"), code("size =")],
        ["Dropzone", "State", "Default, Drag over, Error, Disabled", "Default", code("state: default | drag | error | disabled"), code("state:"), code("state =")],
        ["File row", "File name", "Text, English and Arabic", "Contract-signed-final-v3.pdf", code("createFileRow({ name })"), code("name:"), code("name =")],
        ["File row", "Progress", "Text, English and Arabic", "60%", code("progress: 60"), code("progress:"), code("progress =")],
        ["File row", "Bar → Value", "0 to 100, in tens", "60", "The same progress", "The same progress", "The same progress"],
        ["File row", "Meta", "Text, English and Arabic", "2.1 MB", code("meta"), text.ios, text.android],
        ["File row", "Show image preview", "On, Off", "Off", code('preview: "logo.png"'), code("showPreview:"), code("showPreview =")],
        ["File row", "State", "Uploading, Uploaded, Failed", "Uploading", code("state: uploading | uploaded | failed"), code("state:"), code("state =")],
        ["Document slot", "Title, Detail", "Text, English and Arabic", "Owner ID / Iqama, PDF, JPG or PNG · up to 10 MB", code("createDocumentSlot({ title, detail })"), text.ios, text.android],
        ["Document slot", "Status", "Required, Uploading, In review, Approved, Rejected", "Required", code("status: required | uploading | review | approved | rejected"), code("status:"), code("status =")],
        ["Document slot", "Layout", "Inline, Stacked", "Inline", code("layout: inline | stacked"), code("layout:"), code("layout =")],
        ["Document slot", "Bar → Value", "0 to 100, in tens", "60", code("progress: 60"), code("progress:"), code("progress =")],
        ["Import stat", "Count", "Text, English and Arabic", "39", code("createImportStat({ count })"), code("count:"), code("count =")],
        ["Import stat", "Label", "Text, English and Arabic", "Ready to pay", code("label"), text.ios, text.android],
        ["Import stat", "Tone", "Ready, Fix, Skipped", "Ready", code("tone: ready | fix | skipped"), code("tone:"), code("tone =")],
        ["Import issue", "Row", "Text, English and Arabic", "#7", code("createImportIssue({ row: 7 })"), code("row:"), code("row =")],
        ["Import issue", "Name, Reason", "Text, English and Arabic", "Fahad Al-Qahtani, IBAN is 22 characters. Saudi IBANs have 24.", code("name, reason"), text.ios, text.android],
        ["File type", "Type", "PDF, JPG, PNG, CSV", "PDF", code('createFileType("pdf")'), code("type:"), code("type =")],
        ["All but File type", "Direction", "LTR, RTL", "LTR", code('lang: "ar", or dir on the page for Import stat'), code("layoutDirection"), code("LayoutDirection")],
      ]));
      panes.code.append(codeSection, mapping);

      const same = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Dropzone, full", "Padding 32 / 24, gap 12, radius 16, tile 40 with radius 12 and icon 22. Title and hint 2 apart", code("--space-32, --space-24, --radius-16, --size-icon-tile-nav, --size-icon-nav"), same],
        ["Dropzone, compact", "Padding 12, gap 12, radius 8, tile 36. For one document inside a form", code("--space-12, --radius-8, --size-icon-tile-default"), same],
        ["Dropzone, border", "Dashed 1.5 in input/border-quiet, on background/subtle. Compact is on input/bg-readonly", code("--border-width-step, --input-border-quiet, --background-subtle, --input-bg-readonly"), same],
        ["Dropzone, icon tile", "Full: background/primary in Default. Compact: status/success/tint in Default. While dragging, both are background/primary. Disabled is tile/neutral", code("--background-primary, --status-success-tint, --tile-neutral"), same],
        ["Dropzone, button", "Browse files, Secondary S, only in Default", code('createButton({ variant: "secondary", size: "sm" })'), same],
        ["Drag over", "Border action/primary, fill status/success/tint, icon tile background/primary", code("--action-primary, --status-success-tint, --background-primary"), same],
        ["Error", "Border status/error/border, fill input/bg-error, words and icon status/error/text, icon tile status/error/tint", code("--status-error-border, --input-bg-error, --status-error-text, --status-error-tint"), same],
        ["File row", "Padding 12 / 14, gap 12, radius 12, file type 32 with radius 8, track 4, actions 28", code("--space-12, --space-14, --radius-12, --size-avatar-s, --space-4"), same],
        ["Document slot, Inline", "Padding 12 / 16, gap 12, radius 12, status tile 36, 66 high (74 while uploading), one action at the end", code("--space-12, --space-16, --radius-12, --size-icon-tile-default"), same],
        ["Document slot, Stacked", "Same padding and tile. The badge is in the top corner, the button is 8 under it, and the title and the details wrap beside them. For phones, and by itself under 460 wide. Under 296 the words and the button each get a line of their own", code("--space-8, --space-12"), same],
        ["Document slot, bar", "Progress bar S, 4 high, 300 wide at most", code("--space-4, --input-border-muted, --action-primary"), same],
        ["Titles", "Label/Medium 15 SemiBold in Dropzone and Document slot. Compact is Label/Small 14 Medium, 15 in Arabic. The Arabic line is 24 high", code("--type-label-medium-weight, --type-label-medium-line, --font-weight-medium"), same],
        ["Import stat", "Padding 12 / 14, radius 12, count in Hala Mono 28 / 32", code("--space-12, --space-14, --radius-12, --type-number-drawer-size"), same],
        ["Import issue", "Padding 10 / 14, gap 12, radius 8, row number in Hala Mono, Fix and Skip at the end", code("--space-10, --space-14, --radius-8"), same],
        ["File type", "PDF status/error, JPG and PNG status/info, CSV status/success: tint and text", code("--status-error-tint, --status-info-tint, --status-success-tint"), same],
      ]));
      panes.specs.append(specs);

      const rowNode = (state, extra) => window.createFileRow({ state, ...extra });
      const drop = (extra) => window.createDropzone({ size: "compact", title: "Drop CR document or browse", hint: "PDF, JPG · up to 10 MB", ...extra });
      const focused = drop();
      focused.classList.add("upl-ax-focus");
      const small = (label, icon) => window.createButton({ label, icon, iconOnly: true, variant: "quiet", size: "xs" });
      const pairs = [["Hint", "--text-tertiary", "--background-subtle", "10 MB"], ["Error", "--status-error-text", "--input-bg-error", "Too large"],
        ["PDF", "--status-error-text", "--status-error-tint", "PDF"], ["JPG and PNG", "--status-info-text", "--status-info-tint", "JPG"], ["CSV", "--status-success-text", "--status-success-tint", "CSV"]];
      panes.accessibility.append(access("What an upload must do for everyone.", [
        ["Choosing files", "Browse files opens the file chooser, and so does the whole Compact dropzone. Dragging a file over either one shows Drag over. After an error the next file can be dropped at once.",
          [[drop(), "Compact", "The whole area is one button"], [drop({ state: "drag", title: "Drop CR document to upload" }), "While dragging", "The words change too"]], { stack: true }],
        ["Focus (web)", "Tab reaches Browse files, or the whole Compact dropzone. Enter or Space opens the file chooser.",
          [[focused, "Focus ring", "2 px, always visible"]], { stack: true }],
        ["Progress", "The bar has the role progressbar, the name of the file and its value. The check mark is read as Uploaded.",
          [[rowNode("uploading", { name: "VAT-certificate.pdf", meta: "0.8 MB · 2 s left" }), "Screen readers say", "“VAT-certificate.pdf, 60%”"],
            [rowNode("uploaded", { name: "VAT-certificate.pdf", meta: "0.8 MB · Uploaded" }), "Check mark", "“Uploaded”"]], { stack: true }],
        ["Errors", "A failed file stays in the list with the reason and Try again. The words say what went wrong, so red is never the only sign.",
          [[rowNode("failed", { name: "Delivery-note.jpg", type: "jpg", meta: "Too large. Max 10 MB." }), "Failed file", "Reason and Try again"],
            [drop({ state: "error", title: "This is a .docx file", hint: "Upload a PDF or JPG." }), "Wrong type", "Icon, reason, next step"]], { stack: true }],
        ["Actions", "Cancel, Try again and Remove are buttons with names, so each one works from the keyboard.",
          [[small("Cancel", "close"), "Accessible name", "“Cancel”"], [window.createButton({ label: "Try again", variant: "secondary", size: "xs" }), "Accessible name", "“Try again”"], [small("Remove", "trash"), "Accessible name", "“Remove”"]]],
        ["Touch target", "Cancel and Remove are 28 high. In the apps each one keeps a larger tap area. The dashed box is the area a finger can hit.",
          [[target(small("Cancel", "close"), "ios"), "iOS", "44 × 44 pt"], [target(small("Remove", "trash"), "android"), "Android", "48 × 48 dp"]]],
        ["Document status", "Each slot says its status in words, with an icon in the badge. The colour only helps. Screen readers hear the title and the status first.",
          [[window.createDocumentSlot({ status: "review", title: "VAT certificate", detail: "Usually within 1 business day" }), "In review", "Badge with icon and words"],
            [window.createDocumentSlot({ status: "rejected", title: "National address", detail: "The address is cut off." }), "Rejected", "Reason and Upload again"]], { stack: true }],
        ["Arabic and RTL", "Rows mirror: file type on the right, actions on the left, and progress fills right to left. File names and numbers stay in Latin.",
          [[rowNode("uploading", { name: "VAT-certificate.pdf", meta: "0.8 MB · 2 s left" }), "English", "Fills left to right"],
            [arabic(rowNode("uploading", { lang: "ar", name: "VAT-certificate.pdf", meta: "0.8 ميجابايت · بقي 2 ث" })), "العربية", "Fills right to left"]], { stack: true }],
        ["Contrast", "The small words on their own fills, measured from the tokens. Words need 4.5 : 1.",
          ["light", "dark"].flatMap((theme) => pairs.map(([name, ink, fill, sample]) =>
            contrast({ text: ink, fill, theme, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample }))),
          { wide: true, columns: 5 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-26", "Figma", "Document slot has a second layout, Stacked, for phones: the badge is in the top corner and the button is under it, so long words wrap and nothing is covered. The bar while uploading is our Progress bar."],
        ["2026-12-26", "Code", "createDocumentSlot takes layout: inline or stacked. Inline changes to Stacked by itself under 460 wide. The title and the details wrap, and a file name moves to the next line whole when it fits there. In a slot under 296 wide the words and the button each get a line of their own."],
        ["2026-12-26", "Code", "A dropzone with an error takes the next file you drop, and a disabled one ignores it. Before, the browser opened the file and the form was lost."],
        ["2026-12-26", "Code", "While a real file is held over a dropzone, the title says to drop it. dragTitle sets your own words. The box never gets smaller while the file is held."],
        ["2026-12-26", "Code", "Arabic titles have a 24 line and the icon in a full dropzone is 22, like Figma."],
        ["2026-12-26", "Code", "File row follows Figma more closely: the check mark and Remove are 12 apart, Arabic names are 15 on a 24 line, an image that failed shows the grey image tile, and a size never leaves its unit."],
        ["2026-12-26", "Code", "File row shows the picture somebody picked: preview takes its address. Before, it could only show the image icon."],
        ["2026-12-26", "Figma", "The box behind the logo can be seen in the logo sheet, and the zoom bar has its Dark colour. Download the template is our Link. The Arabic board also shows a document that is uploading."],
        ["2026-12-26", "Docs", "The company logo keeps its green in Dark, because a logo does not change with the theme. The image icon is the one of Figma. Two documents need action in the sample, not three. Same number in Figma."],
        ["2026-12-26", "Docs", "The samples follow the Figma boards: the same files and sizes, Need fixing on the import check, the amounts in the strong text colour, and the logo sheet and the camera screen drawn as in Figma."],
        ["2026-12-26", "Figma", "The default line under a file name is only the size, so a finished file never says that time is left. Type the time left or the reason yourself."],
        ["2026-12-26", "Docs", "The Company logo and the Store logo have their own hints again, like Figma. The form shows one document, and the round button of the camera screen is in the middle."],
        ["2026-12-26", "Figma", "The bar in an uploading File row is our Progress bar, so it shows the right percentage at any width. In Figma, pick the Value under Bar and type the same number in Progress. In code, progress sets both. The samples show 60%."],
        ["2026-12-25", "Code", "The icon tile of a dropzone can be seen on its grey or green fill: it is white, and near black in Dark. While a file moves over the dropzone, the look stays steady. Same tile in Figma."],
        ["2026-12-25", "Code", "Arabic hints start with an Arabic word, so they read from right to left. Same change in Figma."],
        ["2026-12-25", "Figma", "The reason on a failed file wraps, so it never runs under Try again, and the Arabic hint stays inside its dropzone. The code already did both."],
        ["2026-12-25", "Code", "In a dropzone with an error the warning triangle and its tile are red, in both sizes, like a rejected document. Same change in Figma."],
        ["2026-12-24", "Docs", "The import check has one rule: the good rows go on, and the others are saved as a draft."],
        ["2026-12-24", "Docs", "One rule for every logo, one size for each sample file, and the camera screen is dark in both themes."],
        ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Docs", "Accessibility is now a set of cards with real parts, and there is a drawn do and don't. When to use, the Figma defaults, iOS and Android names, and a check of each size against Figma are new."],
        ["2026-12-24", "Code", "Titles are SemiBold, the title and hint sit closer, and the uploading slot is 74 high, like Figma. A disabled dropzone fades its icon too, and a disabled Compact one has a grey tile."],
        ["2026-12-24", "Code", "The Compact dropzone shows its focus ring, and screen readers hear which file a progress bar belongs to. In a narrow space the actions of a row move under the name."],
        ["2026-12-24", "Code", "In Arabic rows the file name starts next to the file type, on the right, like Figma."],
        ["2026-12-24", "Code", "After an error, the button says Try again. Same change in Figma."],
        ["2026-12-23", "Code", "The check mark on an uploaded file reads in the dark theme. Same change in Figma."],
        ["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
        ["2026-12-15", "Code", "File upload follows Figma: dropzone, file row, document slot, import check, with Arabic copy."],
        ["2026-12-15", "Docs", "New page layout: do and don't moved into the tabs, phone screens added."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        props();
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Charts */
(function () {
  const { build, el, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createChartCard) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    part: "card",
    value: { card: "default", bar: "7", share: "inline", rank: "bar", spark: "rising" },
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const PARTS = [["card", "Chart card"], ["bar", "Bar chart"], ["share", "Share bar"], ["rank", "Ranked row"], ["spark", "Sparkline"]];
  const OPTIONS = {
    card: [["default", "Default"], ["empty", "Empty"]],
    bar: [["6", "6"], ["7", "7"], ["12", "12"], ["24", "24"]],
    share: [["inline", "Inline"], ["list", "List"]],
    rank: [["bar", "Bar"], ["sparkline", "Sparkline"], ["stacked", "Sparkline stacked"]],
    spark: [["rising", "Rising"], ["falling", "Falling"], ["flat", "Flat"]],
  };
  const LABEL = { card: "State", bar: "Count", share: "Legend", rank: "Style", spark: "Shape" };

  const snippets = () => ({
    web: {
      card: `createChartCard({ platform: "${state.platform === "web" ? "web" : "app"}", state: "${state.value.card}", selected: 6 });`,
      bar: `createBarChart({ count: ${state.value.bar}, series: "single"${state.value.bar === "7" ? ", selected: 6" : ""} });`,
      share: `createShareBar({ legend: "${state.value.share}", segments: [{ label: "mada", value: 38.8, tone: "1" }, …] });`,
      rank: state.value.rank === "bar"
        ? `createRankedRow({ style: "bar", label: "Olaya, Riyadh", amount: 83400, share: 100 });`
        : `createRankedRow({ style: "${state.value.rank}", label: "Nour Trading Co", amount: 25000, trend: "19%", trendTone: "down", trendDirection: "up", tone: "negative", values: [12, 18, 15, 22, 25, 21, 25] });`,
      spark: `createSparkline({ shape: "${state.value.spark}", tone: "${{ rising: "positive", falling: "negative", flat: "neutral" }[state.value.spark]}" });`,
    }[state.part],
    ios: nativePart().ios[state.part],
    android: nativePart().android[state.part],
  });
  /* The same part and the same option as the web snippet. */
  function nativePart() {
    const { card, bar, share, rank, spark } = state.value;
    const [many, one, Name] = { 24: ["hours", "hour", "Hour"], 7: ["days", "day", "Day"] }[bar] || ["months", "month", "Month"];
    const up = (value) => value.charAt(0).toUpperCase() + value.slice(1);
    const tone = { rising: "positive", falling: "negative", flat: "neutral" }[spark];
    return {
      ios: {
        card: `HalaChartCard(\n  sales: sales,\n  average: average,\n  state: .${card}\n)`,
        bar: `Chart(${many}) { ${one} in\n  BarMark(\n    x: .value("${Name}", ${one}.name),\n    y: .value("Sales", ${one}.total)\n  )\n  .foregroundStyle(Color(.chart1))\n}\n.chartXSelection(value: $selected${Name})`,
        share: `HalaShareBar(\n  segments: schemes,\n  legend: .${share}\n)`,
        rank: rank === "bar" ? 'HalaRankedRow(\n  label: "Olaya, Riyadh",\n  amount: 83400,\n  share: 1,\n  style: .bar\n)'
          : `HalaRankedRow(\n  label: "Nour Trading Co",\n  amount: 25000,\n  trend: 0.19,\n  tone: .negative, // more money out\n  values: lastSevenMonths,\n  style: .${rank}\n)`,
        spark: `HalaSparkline(shape: .${spark}, tone: .${tone})`,
      },
      android: {
        card: `HalaChartCard(\n  sales = sales,\n  average = average,\n  state = HalaChartState.${up(card)},\n)`,
        bar: `HalaBarChart(\n  values = ${many}.map { it.total },\n  selected = selectedIndex,\n  onSelect = { selectedIndex = it },\n)`,
        share: `HalaShareBar(\n  segments = schemes,\n  legend = HalaShareLegend.${up(share)},\n)`,
        rank: rank === "bar" ? 'HalaRankedRow(\n  label = "Olaya, Riyadh",\n  amount = 83400.toBigDecimal(),\n  share = 1f,\n  style = HalaRankStyle.Bar,\n)'
          : `HalaRankedRow(\n  label = "Nour Trading Co",\n  amount = 25000.toBigDecimal(),\n  trend = 0.19f,\n  tone = HalaTone.Negative, // more money out\n  values = lastSevenMonths,\n  style = HalaRankStyle.${up(rank)},\n)`,
        spark: `HalaSparkline(\n  shape = HalaSparkShape.${up(spark)},\n  tone = HalaTone.${up(tone)},\n)`,
      },
    };
  }
  const codeNotes = {
    web: "Real API from components/charts/charts.js.",
    ios: "Suggested: Swift Charts inside, styled with Hala tokens. Not confirmed by the iOS developer.",
    android: "Suggested: a Compose chart, styled with Hala tokens. Not confirmed by the Android developer.",
  };

  /* Where each part lives in the product: the screen, what it is asked for, and the component in it. */
  const AT_WORK = {
    card: (value) => ({ id: "sales", state: value, show: { selected: 6 }, find: ".ch-card" }),
    bar: (value) => ({ id: "sales", show: { count: Number(value) }, find: ".ch-bars" }),
    share: (value) => (value === "list" ? { id: "flow", show: {}, find: ".ch-share" } : { id: "sales", show: {}, find: ".ch-share" }),
    rank: (value) => (value === "bar" ? { id: "sales", show: {}, find: ".db-rows" } : { id: "flow", show: { rank: value }, find: ".db-rows" }),
    spark: (value) => ({ id: "flow", show: { shape: value }, find: `${state.platform === "web" ? ".db-tiles > :nth-child(2)" : ".db-two"} .ch-spark` }),
  };
  const ADDRESS = { sales: "business.hala.com/sales", flow: "business.hala.com/cash-flow" };

  build({
    page: "charts",
    title: "Charts",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4403-109583`,
    source: `${REPO}/components/charts`,
    fill(panes, api) {
      lightReset();

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(true); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(true); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "Each snippet follows the part chosen at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      /* The stage outlives a choice, so the screen keeps its place. */
      const shot = el("div", "studio-stage scr-stage");

      /* mark: draw the line round the component, after a choice of the reader. */
      function draw(mark = false) {
        api.props.replaceChildren();
        const choose = (label, options, current, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange }));
          api.props.append(row);
        };
        choose("Part", PARTS, state.part, (value) => { state.part = value; draw(true); });
        choose(LABEL[state.part], OPTIONS[state.part], state.value[state.part], (value) => { state.value[state.part] = value; draw(true); });
        const { lang, theme, platform } = state;
        const spot = AT_WORK[state.part](state.value[state.part]);
        /* The range in the screen and the Count above it are one choice. */
        const onCount = (count) => {
          state.value.bar = String(count);
          draw();
          shot.querySelector('.scr-content .button-group [aria-selected="true"]')?.focus({ preventScroll: true });
        };
        api.stage.replaceChildren(stageBar(), shot);
        window.halaScreens.stage(shot, {
          screen: window.halaScreens.examples[spot.id]({ lang, theme, platform, state: spot.state, show: { ...spot.show, onCount } }),
          find: spot.find, key: `${platform}/${spot.id}`, address: ADDRESS[spot.id], mark,
        });
        codeTab.refresh();
      }

      const lineList = (items) => {
        const rows = el("div", "studio-rows");
        items.forEach(([head, text]) => {
          const row = el("div");
          row.append(el("b", "", head), el("span", "", text));
          rows.append(row);
        });
        return rows;
      };
      const bullets = (title, sub, items) => {
        const block = section(title, sub);
        block.append(lineList(items));
        return block;
      };

      const dodont = section("Do and don't", "Habits for charts: six pairs from the Figma board, and one pair kept from the earlier page.");
      const trendRow = () => window.createRankedRow({ style: "stacked", label: "Nour Trading Co", amount: 25000, trend: "19%", tone: "negative", trendTone: "down", trendDirection: "up" });
      const bare = trendRow();
      bare.querySelector(".list-amount").remove();
      dodont.append(doDont(
        ["Show the number next to every chart, and colour a change by whether it is good for the business.", panel(trendRow())],
        ["Show a sparkline or a percentage without the amount.", panel(bare)],
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Start bars at zero, keep one colour for past periods, and highlight only the latest or tapped bar."],
        [false, "Cut the axis or colour every bar differently."],
        [true, "Group small shares into Other, five or fewer."],
        [false, "Use ten thin segments."],
        [true, "Show the value on hover or tap, in Riyal and mono, with the same total in the header."],
        [false, "Make people estimate a value from the bar height."],
        [true, "Use Share bar with the list legend for parts of one total, up to five, the last one Other."],
        [false, "Use a pie or donut for more than three parts."],
        [true, "Give a chart a loading skeleton, an empty state, and an error with Try again. Animate it on first appearance."],
        [false, "Use more than two series colours plus the threshold, or animate every update."],
        [true, "Pair money in with money out in the same month, and keep out on inverse, not a second brand green. (Earlier page, not in Figma.)"],
        [false, "Stack income and spend as one mint column or invent a new chart colour. (Earlier page, not in Figma.)"],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);

      const which = section("Which chart?", "Pick the chart from the question.");
      which.append(table(["The question", "Use"], [
        ["Compare money in and out for a period", "Bar chart · Pair"],
        ["A balance changing over time", "Line chart"],
        ["A trend inside a tile or a row", "Sparkline"],
        ["Parts of one total", "Share bar · List"],
        ["One number against a limit", "Progress bar"],
      ]), lineList([
        ["Where it goes", "Web: a Chart card across the page, with the range, compare and series in its header, then Share bar and Ranked rows under it. Mobile: the small Chart card under a range switch, on phone and iPad."],
        ["Anatomy", "Chart card: title, total, change, the filters on web, a Bar chart and the key numbers. Bar chart: two grid lines, a baseline, the bars, an average line and the labels."],
        ["Use something else", "One figure alone is a Key stat. Single payments are a List or a Table. A number against a limit is a Progress bar."],
      ]));
      const mobile = bullets("Mobile chart rules", "On phones and the iPad app.", [
        ["Range", "Show 6 months on phones and 12 on web."],
        ["Tap", "Tap a bar to show its value; tap outside to close it."],
        ["Size", "Keep a chart at least 160 high, and labels at least 11 pt."],
        ["Total", "Pair every chart with its total, so it can be read without the chart."],
        ["Scroll", "Swipe a chart sideways only when it does not fit. Don't pinch to zoom."],
      ]);
      panes.overview.append(which, mobile, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const text = ["localized string", code("stringResource")];
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it. The iOS and Android names are suggested.");
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web", "iOS", "Android"], [
        ["Chart card", "Caption", "Text, English and Arabic", "Total sales value", code("createChartCard({ title })"), ...text],
        ["Chart card", "Trend caption", "Text, English and Arabic", "vs previous period", "Follows lang", ...text],
        ["Chart card", "Platform", "Web, App", "Web", code("platform: web | app"), "App only", "App only"],
        ["Chart card", "State", "Default, Empty", "Default", code("state: default | empty"), code("state:"), code("state =")],
        ["Bar chart", "Bars", "Slot", "6 bars", code("createBarChart({ values })"), code("Chart(days)"), code("values =")],
        ["Bar chart", "Count", "6, 7, 12, 24", "6 (7 in the code)", code("count: 6 | 7 | 12 | 24"), "Number of days", "Number of values"],
        ["_Bar", "Series", "Single, Pair", "Single", code("series: single | pair"), code("series:"), code("series =")],
        ["_Bar", "State", "Default, Current, Selected, Muted", "Default", code("createBar({ state })"), code("chartXSelection(value:)"), code("selected =")],
        ["Share bar", "Segments", "Slot, up to 5", "4 segments", code("createShareBar({ segments })"), code("segments:"), code("segments =")],
        ["Share bar", "Legend", "Inline, List", "Inline", code("legend: inline | list"), code("legend:"), code("legend =")],
        ["_Legend item", "Label", "Text, English and Arabic", "mada", code("createLegendItem({ label, labelAr })"), ...text],
        ["Ranked row", "Label", "Text, English and Arabic", "Olaya, Riyadh", code("createRankedRow({ label, labelAr })"), ...text],
        ["Ranked row", "Style", "Bar, Sparkline, Sparkline stacked", "Bar", code("style: bar | sparkline | stacked"), code("style:"), code("style =")],
        ["Sparkline", "Shape", "Rising, Falling, Flat", "Rising", code("createSparkline({ shape })"), code("shape:"), code("shape =")],
        ["Sparkline", "Tone", "Positive, Negative, Neutral", "Positive", code("tone: positive | negative | neutral"), code("tone:"), code("tone =")],
        ["Line chart", "Show threshold", "On, Off", "On", code("createLineChart({ threshold })"), code("threshold:"), code("threshold =")],
        ["Line chart", "Threshold label", "Text, English and Arabic", "Payroll due", code("thresholdLabel"), ...text],
        ["Line chart", "Amount text", "Text in the nested Amount", "340,000", code("threshold: 340000"), code("threshold:"), code("threshold =")],
        ["Line chart", "Show crosshair", "On, Off", "Off", code("crosshair: true"), code("showCrosshair:"), code("showCrosshair =")],
        ["All but Sparkline", "Direction", "LTR, RTL", "LTR", code('lang: "ar"'), code("layoutDirection"), code("LayoutDirection")],
        ["Not in Figma", "Kept from the earlier page", "Cash flow with a hover tip, balance line, spark rows, category meter", "", code("createCashFlowChart(), createBalanceLine(), createSparkRows(), createCategoryMeter()"), "Web only", "Web only"],
        ["Not in Figma", "Options on Bar chart", "Mute the other bars on select, values on the grid lines, In / Out / Net tip on a pair bar", "Off, off, on", code("createBarChart({ muteOthers, axisAmounts, flow })"), "Web only", "Web only"],
      ]));
      panes.code.append(codeSection, mapping);

      const same = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Bar chart", "Plot 160 high, chart/grid at the top and the middle, border/default baseline at the bottom", code("--chart-plot, --chart-grid, --border-default"), same],
        ["Space between bars", "12 for 7 bars, 8 for 6 and 12, 4 for 24", code("--space-12, --space-8, --space-4"), same],
        ["Labels under the bars", "All of 6 and 7. Every third month of 12, counted back from the last. 00, 06, 12 and 18 of 24", code("labelEvery"), same],
        ["Bar, Single", "Online (chart/2) on top, POS (chart/1) under. Corners 6 on top and 2 below", code("--chart-1, --chart-2, --chart-bar-radius"), same],
        ["Bar, Pair", "Money in (chart/1) and money out (background/inverse) side by side, 4 apart", code("--chart-1, --background-inverse, --space-4"), same],
        ["Bar, Selected and Muted", "Selected pair on background/subtle with radius 4. Muted is chart/bar-muted, or a pair at 35%", code("--background-subtle, --radius-4, --chart-bar-muted"), same],
        ["Average line", "Dashed 1.5 in chart/average", code("--border-width-step, --chart-average"), same],
        ["Chart card, web", "Padding 24, gap 24, radius 16, border/default", code("--space-24, --radius-16, --border-default"), same],
        ["Chart card, web header", "Segmented control 40 high, series chips 36 high, Compare to previous as a chip after the series", "Range buttons 36 high, series buttons 32 high, Compare beside the range", ""],
        ["Chart card, app", "Padding 20, gap 16, radius 20, no border", code("--space-20, --space-16, --radius-20"), same],
        ["Chart card, empty", "Receipt icon and two lines of text in a space 220 high on web and 200 in the app", code("--chart-empty"), same],
        ["Share bar", "Segments 10 high with a 3 gap, radius 5. 14 to the legend", code("--chart-share-height, --chart-share-gap, --chart-share-radius"), same],
        ["Legend swatch", "8 dot", code("--chart-swatch"), same],
        ["Ranked row, Bar", "Label and amount, then a Progress bar 4 high, 8 apart. 58 high", code("--space-10, --space-8"), same],
        ["Ranked row, Sparkline", "Label, sparkline, amount and trend, 60 high. Stacked is 83 high. A border/quiet line on top", code("--size-input, --space-16, --border-quiet"), same],
        ["Sparkline", "Area at 16% under a 2 line, in chart/1, error or text/tertiary", code("--chart-1, --error, --text-tertiary"), same],
        ["Line chart", "Plot 160 high, area at 18% under a 2 line", code("--chart-plot, --chart-1"), same],
        ["Threshold and crosshair", "Dashed 1 in status/warning/solid with a label at the end. Crosshair 1 with a 12 dot", code("--status-warning-solid, --text-tertiary"), same],
      ]));
      panes.specs.append(specs);

      const week = (lang, extra) => window.createBarChart({ count: 7, lang, average: false, ...extra });
      const pickable = week("en", { selected: 6 });
      const thursday = pickable.querySelector('.ch-bar[data-state="selected"]').getAttribute("aria-label");
      const ringed = week("en");
      ringed.querySelectorAll(".ch-bar")[3].classList.add("chd-ax-focus");
      const reach = week("en");
      reach.classList.add("chd-ax-hit");
      const day = (index) => `${index + 20 > 30 ? `${index - 10} October` : `${index + 20} September`}`;
      const line = window.createLineChart({ crosshair: true, labels: window.halaSample.days.en, label: "Balance", describe: (index, value) => `${day(index)}: ${Math.round(value).toLocaleString("en-US")} riyals` });
      const badge = (label, tone, icon) => window.createBadge({ variant: "trend", tone, icon, label });
      const dot = () => el("span", "chd-ax-dot");
      const colours = [["Colour 1", "--chart-1", 3], ["Colour 2", "--chart-2", 3], ["Colour 3", "--chart-3", 3], ["Money out", "--background-inverse", 3], ["Labels", "--text-tertiary", 4.5]];
      panes.accessibility.append(access("What a chart must do for everyone.", [
        ["Screen readers", "Each bar is a button named with its day and value. The chosen bar is announced as pressed, with aria-pressed.",
          [[panel(pickable), "Accessible name of the last bar", `“${thursday}”`]], { stack: true }],
        ["Focus (web)", "Tab goes from bar to bar, and Enter or Space shows the value. The focus ring is always visible.",
          [[panel(ringed), "Focus ring", "2 px, always visible"]], { stack: true }],
        ["Line chart", "With a label, the line works as a slider. The arrow keys move along it, and each day is read with its amount.",
          [[panel(line), "Screen readers say", `“Balance, ${line.querySelector('[role="slider"]').getAttribute("aria-valuetext")}”`]], { stack: true }],
        ["Touch target", "The whole column is the button, as high as the chart, so a short bar is as easy to tap as a tall one.",
          [[panel(reach), "Tap area of a bar", "160 high"]], { stack: true }],
        ["Colour", "A change is never colour alone. The trend badge carries an arrow and the percent.",
          [[badge("6.2%", "up", "arrow-up-right"), "Good news", "Green, arrow up"], [badge("5.4%", "down", "arrow-up-right"), "Bad news", "Red, arrow up"], [badge("0%", "flat", "minus"), "No change", "Grey, a dash"]]],
        ["Totals", "Every chart sits next to its total, so the numbers can be read without the chart. The small trend line is hidden from screen readers.",
          [[panel(trendRow()), "Read out", "Name, amount and percent"]], { stack: true }],
        ["Arabic and RTL", "Time runs right to left, so the latest period sits on the left, and share segments start on the right. Amounts and percentages stay left to right.",
          [[arabic(panel(week("ar"))), "العربية", "The last day is on the left"]], { stack: true }],
        ["Motion", "Animate a chart once, when it first appears, and never on every update. On web only the colour of a chosen bar fades. With Reduce Motion on, nothing may move.",
          [[window.createBar({ solo: true, state: "default" }), "Before", "Default"], [window.createBar({ solo: true, state: "muted" }), "Another bar is chosen", "Fades to Muted"]]],
        ["Contrast", "Shapes need 3 : 1 and words 4.5 : 1. In Light, colours 2 and 3 are below 3 : 1, so a Share bar always writes the name and the percent of each part.",
          ["light", "dark"].flatMap((theme) => colours.map(([name, ink, need]) =>
            contrast({ text: ink, fill: "--background-primary", theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: need === 3 ? dot() : "Thu" }))),
          { wide: true, columns: 5 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The iOS and Android snippets follow the part chosen at the top. The change for Nour Trading is red, because it is money out."],
        ["2026-12-24", "Code", "The value of a tapped bar stands above the bars beside it and the average line. Net always shows its sign, and a narrow line chart shows fewer dates."],
       ["2026-12-24", "Docs", "Accessibility is now a set of cards with real charts, and there is a drawn do and don't. Where charts go, the Figma defaults, iOS and Android names, and a check of each size against Figma are new."],
        ["2026-12-24", "Code", "Bar chart writes every third month of 12 and 00, 06, 12 and 18 of a day, like Figma. A year now ends in October."],
        ["2026-12-24", "Code", "The line of a Ranked row is on top, its name is Medium, the average line is 1.5, and the area of a Sparkline is 16%, like Figma."],
        ["2026-12-24", "Code", "Chart card writes the total without 00, and the empty card has the receipt icon and is 20 higher on web, like Figma."],
        ["2026-12-24", "Docs", "Every chart now shows inside a whole screen, Sales or Cash flow, with example data that adds up. The browser window and each phone keep one size."],
        ["2026-12-24", "Code", "The bars of the cash flow chart have corners of 6 on top and 2 below. Same change in Figma."],
        ["2026-12-24", "Docs", "The Arabic line on the chart says الرواتب المستحقة, and the branch is Al Malqa. Same change in Figma."],
        ["2026-12-23", "Code", "The threshold label is words and a real amount with the Riyal sign. With no sales, the total is grey. Same change in Figma."],
        ["2026-12-22", "Code", "Other in a Share bar uses chart/average, so it shows on the card. Same change in Figma."],
        ["2026-12-15", "Code", "Charts follow Figma: single and pair bars, Bar chart counts, Chart card web and app, Share bar legends, three Ranked row styles, Sparkline shapes and tones, Line chart."],
        ["2026-12-15", "Docs", "New page layout: do and don't moved into the tabs, phone screens added, Arabic as a row in each group."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Amounts */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createAmount || !window.createKeyStat) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    part: "amount",
    value: { amount: "plain", stat: "default" },
    size: { amount: "m", stat: "m" },
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const PARTS = [["amount", "Amount text"], ["stat", "Key stat"]];
  const OPTIONS = {
    amount: [["plain", "Plain"], ["credit", "Credit"], ["debit", "Debit"], ["muted", "Muted"], ["declined", "Declined"], ["masked", "Masked"], ["usd", "USD"], ["eur", "EUR"]],
    stat: [["default", "Default"], ["loading", "Loading"], ["empty", "Empty"], ["error", "Error"]],
  };
  const SIZES = { amount: [["xs", "XS"], ["s", "S"], ["m", "M"], ["l", "L"], ["xl", "XL"]], stat: [["s", "S"], ["m", "M"], ["l", "L"]] };
  const LABEL = { amount: "Kind", stat: "State" };

  const amountValue = () => ({ debit: -8250, declined: -1249, muted: 1249, usd: -1240, eur: -8250 }[state.value.amount] ?? 1240);
  const amountOptions = () => {
    const v = state.value.amount;
    const opts = { size: state.size.amount };
    if (["credit", "debit", "muted", "declined"].includes(v)) opts.kind = v;
    if (["credit", "debit", "declined", "usd", "eur"].includes(v)) opts.signed = true;
    if (v === "masked") opts.masked = true;
    if (v === "usd" || v === "eur") opts.currency = v;
    return opts;
  };

  /* The screen takes the amount as it is made here. */
  state.amount = () => window.createAmount(amountValue(), { ...amountOptions(), lang: state.lang });

  const Name = (text) => text[0].toUpperCase() + text.slice(1);
  /* The same amount in the names of iOS and Android. kind, masked and currency are written only when they are set. */
  const more = (join) => {
    const { kind, masked, currency } = amountOptions();
    return [kind && join("kind", Name(kind)), masked && join("masked", true), currency && join("currency", currency.toUpperCase())].filter(Boolean).map((text) => `, ${text}`).join("");
  };
  const snippets = () => (state.part === "amount" ? {
    web: `createAmount(${amountValue()}, ${JSON.stringify(amountOptions()).replace(/"(\w+)":/g, "$1: ").replace(/,/g, ", ")});`,
    ios: `HalaAmountText(${amountValue()}, size: .${state.size.amount}${more((name, value) => (value === true ? `${name}: true` : `${name}: .${value.toLowerCase()}`))})`,
    android: `HalaAmountText(${amountValue() < 0 ? `(${amountValue()})` : amountValue()}.toBigDecimal(), size = HalaAmountSize.${state.size.amount.toUpperCase()}${more((name, value) => (value === true ? `${name} = true` : `${name} = HalaAmount${Name(name)}.${value}`))})`,
  } : {
    web: `createKeyStat({ label: "Money in", value: 612000, size: "${state.size.stat}", state: "${state.value.stat}", trend: "3.7%", caption: "October · vs September", sparkline: { values: lastSevenMonths } });`,
    ios: `HalaKeyStat("Money in", value: 612000, size: .${state.size.stat}, state: .${state.value.stat}, trend: "3.7%", caption: "vs Sep")`,
    android: `HalaKeyStat(\n  label = "Money in",\n  value = 612000.toBigDecimal(),\n  size = HalaKeyStatSize.${state.size.stat.toUpperCase()},\n  state = HalaKeyStatState.${Name(state.value.stat)},\n  trend = "3.7%",\n  caption = "vs Sep",\n)`,
  });
  const codeNotes = {
    web: "Real API from components/lists/lists.js and components/key-stat/key-stat.js.",
    ios: "Suggested: not confirmed by the iOS developer. HalaAmountText draws the riyal mark from the Hala font. The system currency format can print letters instead.",
    android: "Suggested: not confirmed by the Android developer.",
  };

  build({
    page: "amounts",
    title: "Amounts",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4245-28607`,
    source: `${REPO}/components/lists`,
    fill(panes, api) {
      lightReset();

      const codeSection = section("Code", "The web snippet follows the part chosen at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function props() {
        const choose = (label, options, now, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: now, onChange: (value) => { onChange(value); draw(true); } }));
          return row;
        };
        api.props.replaceChildren(
          choose("Part", PARTS, state.part, (value) => { state.part = value; props(); }),
          choose("Size", SIZES[state.part], state.size[state.part], (value) => { state.size[state.part] = value; }),
          choose(LABEL[state.part], OPTIONS[state.part], state.value[state.part], (value) => { state.value[state.part] = value; }),
        );
      }

      const draw = atWork("amounts", state, api, () => codeTab.refresh());
      /* The eye next to the balance hides and shows every amount, like the Masked kind. */
      state.onMasked = (on) => {
        state.value.amount = on ? "masked" : "plain";
        props();
        draw();
      };

      const bullets = (title, sub, items) => {
        const block = section(title, sub);
        const rows = el("div", "studio-rows");
        items.forEach(([head, text]) => {
          const row = el("div");
          row.append(el("b", "", head), el("span", "", text));
          rows.append(row);
        });
        block.append(rows);
        return block;
      };

      const when = bullets("When to use", "One way to write money, everywhere it is shown.", [
        ["Amount text", "Every amount people read: a balance, a total, or the end of a row. Five sizes, from XS in a caption to XL on Send money."],
        ["Key stat", "One figure that matters, with its label, trend and caption, such as Total sales or Available balance. Inline puts the label and the figure on one line."],
        ["Where it goes", "Web: cards at the top of a page, and the end of activity rows and table rows. Mobile: XL under the recipient in Send money, and a Key stat above the Activity list."],
        ["Anatomy", "Amount text is the Riyal sign, then + or − when there is one, then the digits. Key stat is a label, an amount, an optional sparkline, a trend and a caption."],
        ["Use something else", "An amount people type is Amount entry in Money entry. Many amounts to compare go in Data tables. A figure over time with an axis is a chart."],
      ]);

      const sums = (stat, card) => {
        const node = panel(
          window.createKeyStat({ label: "Available balance", value: window.halaSample.balance, size: "m", ...stat }),
          window.createListItem({ title: "Purchase card", subtitle: "Visa •• 3399", leading: { icon: "cards" }, side: window.createAmount(8000, { size: "s", ...card }), trailing: "none" }),
        );
        node.classList.add("amd-sums");
        return node;
      };
      const dodont = section("Do and don't", "Habits for amounts, from the Figma board.");
      dodont.append(doDont(
        ["Hide every amount at once with Masked when the balance is hidden.", sums({ amount: { masked: true } }, { masked: true })],
        ["Hide the balance but leave the trend or card balances visible.", sums({ amount: { masked: true }, trend: "10.4%", caption: "vs 30 days ago" })],
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Use Amount text for every amount: the Riyal sign and mono digits."],
        [false, "Type the currency as letters, or an amount by hand, in a text layer."],
        [true, "Put amounts at the end of the row: right in English, left in Arabic."],
        [false, "Flip the sign to the right of the number in Arabic."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(when, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const localized = [code("localized string"), code("stringResource")];
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web (createAmount, createKeyStat)", "iOS", "Android"], [
        ["Amount text", "Amount", "Text", "1,240.00", code("first value, a number"), code("first value"), code("first value")],
        ["Amount text", "Size", "XS, S, M, L, XL", "XS", code('size: "xs" | "s" | "m" | "l" | "xl"'), code("size:"), code("size =")],
        ["Amount text", "Kind", "Plain, Credit, Debit, Muted, Declined", "Plain", code("kind, with signed: true for the sign"), code("kind:"), code("kind =")],
        ["Amount text", "Masked", "Off, On", "Off", code("masked"), code("masked:"), code("masked =")],
        ["Amount text", "Show currency", "On, Off", "On", code("showCurrency"), code("showCurrency:"), code("showCurrency =")],
        ["Amount text", "Currency", "SAR, USD, EUR", "SAR", code('currency: "usd" | "eur"'), code("currency:"), code("currency =")],
        ["Key stat", "Label", "Text", "Total sales", code("label"), code("first value"), code("label =")],
        ["Key stat", "Size", "S, M, L", "S", code('size: "s" | "m" | "l"'), code("size:"), code("size =")],
        ["Key stat", "Layout", "Stack, Inline", "Stack", code('layout: "stack" | "inline"'), code("layout:"), code("layout =")],
        ["Key stat", "State", "Default, Loading, Empty, Error", "Default", code('state: "loading" | "empty" | "error"'), code("state:"), code("state =")],
        ["Key stat", "Show trend", "On, Off", "On", code("trend, leave out to hide"), code("trend:"), code("trend =")],
        ["Key stat", "Show caption, Caption", "On, Off; text", "On, vs previous period", code("caption, leave out to hide"), code("caption:"), code("caption =")],
        ["Key stat", "Show sparkline", "On, Off", "Off", code("sparkline"), code("sparkline:"), code("sparkline =")],
        ["Key stat", "Empty text, Error text", "Text", "No sales in this period. Couldn't load this figure", code("emptyText, errorText"), code("emptyText:, errorText:"), code("emptyText =, errorText =")],
        ["Key stat", "Arabic text", "Text", "إجمالي المبيعات", code("labelAr, captionAr, emptyTextAr, errorTextAr"), ...localized],
        ["Key stat", "Direction", "LTR, RTL", "LTR", code('lang: "ar" sets dir'), code("layoutDirection"), code("LayoutDirection")],
        ["Not in Figma", "Currency as letters", "The bank code instead of the Riyal sign, for text channels", "Off", code('currency: "code"'), "Web only", "Web only"],
      ]));
      panes.code.append(codeSection, mapping);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Amount text XS", "Digits Mono/Caption 13, sign 15", code("--type-mono-caption-size, --type-body-regular-size"), ok],
        ["Amount text S", "Digits Number/Medium 15, sign 17", code("--type-number-medium-size, --type-body-large-size"), ok],
        ["Amount text M", "Digits Number/Drawer 28, sign 34", code("--type-number-drawer-size, --type-title-xlarge-size"), ok],
        ["Amount text L", "Digits Number/Large 32, sign 34, tracking", code("--type-number-large-size, --type-number-large-tracking"), ok],
        ["Amount text XL", "Digits Number/Transfer 38, sign 48", code("--type-number-transfer-size, --type-display-size"), ok],
        ["Credit and Debit", "Credit adds + in text/selected, Debit uses the true minus (−) in text/primary", code("--text-selected, --text-primary"), ok],
        ["Muted and Declined", "text/tertiary, Declined struck through", code("--text-tertiary"), ok],
        ["Key stat", "Gap 6 (S: 2), chart padding 6 (S: 10), sparkline 44 high", code("--space-6, --space-10, --space-4"), ok],
        ["Key stat loading", "Skeleton blocks for label, value, chart and footer", code("--space-4"), ok],
      ]));
      panes.specs.append(specs);

      const shown = (value, options) => window.createAmount(value, { size: "m", ...options });
      const stat = (options) => {
        const box = el("div", "amd-stat");
        box.append(window.createKeyStat({ label: "Total sales", value: 1240, size: "s", caption: "vs previous period", ...options }));
        return panel(box);
      };
      const trend = (options) => window.createKeyStat({ label: "", value: 0, trend: "12.4%", ...options }).querySelector(".badge");
      const tap = target(window.createButton({ label: "Try again", variant: "secondary", size: "sm" }), "ios");
      tap.style.width = "fit-content";
      const quoted = (node) => `“${node.getAttribute("aria-label")}”`;
      const reads = (node, label) => [node, label, quoted(node)];
      const reading = (node, label) => [arabic(node), label, quoted(node)];
      const pairs = [["Plain", "--text-primary", "--background-primary"], ["Credit", "--text-selected", "--background-primary"], ["Muted, caption", "--text-tertiary", "--background-primary"],
        ["Error message", "--status-error-text", "--background-primary"], ["Trend, good", "--text-selected", "--status-success-tint"], ["Trend, bad", "--danger", "--status-error-tint"]];
      panes.accessibility.append(access("Screen readers, masked values and Arabic.", [
        ["Screen readers", "An amount is read as one phrase with its unit. The Riyal sign itself is hidden from screen readers.",
          [reads(shown(1240), "Plain"), reads(shown(-8250, { signed: true }), "Debit")], { stack: true }],
        ["Masked", "A masked amount is read as hidden, not as dots.",
          [reads(shown(1240, { masked: true }), "Masked")]],
        ["Colour", "Credit and debit are never colour alone. The sign (+ or −) carries the meaning, and a declined amount has a line through it.",
          [[shown(1240, { signed: true, size: "s" }), "Credit", "Plus"], [shown(-8250, { signed: true, size: "s" }), "Debit", "Minus"], [shown(-2150, { signed: true, kind: "declined", size: "s" }), "Declined", "Line through it"]], { stack: true }],
        ["Trend", "The arrow gives the direction and the colour says if it is good. Screen readers hear the direction in words.",
          [reads(trend({ trendTone: "up" }), "Good"), reads(trend({ trendTone: "down" }), "Bad"), reads(trend({ trendTone: "down", trendDirection: "up" }), "Spent more")]],
        ["Errors", "Key stat Error announces the message at once and offers Try again.",
          [[stat({ state: "error" }), 'role="alert"', "Message and a way out"]]],
        ["Empty", "A sentence says why there is no figure. The dash is hidden from screen readers.",
          [[stat({ state: "empty" }), "Empty", "Reason and Change period"]]],
        ["Loading", "The skeleton keeps the place of the figure, and the stat is marked as busy until it is ready.",
          [[stat({ state: "loading" }), "Loading", 'aria-busy="true"']]],
        ["Keyboard and touch", "An amount is text, so it takes no focus. Only the button in Empty and Error does. It is 36 high, so keep clear space around it to make a tap area of 44.",
          [[tap, "Try again", "36 high in an area of 44"]]],
        ["Arabic and RTL", "The sign stays on the left of the digits, in one left-to-right run. Labels and rows flip, amounts do not.",
          [reading(shown(1240, { signed: true, lang: "ar" }), "Credit"), reading(shown(-8250, { signed: true, lang: "ar" }), "Debit"),
            [arabic(stat({ lang: "ar", label: "إجمالي المبيعات", caption: "مقارنة بالفترة السابقة", trend: "12.4%" })), "Key stat", "Label and footer flip"]],
          { wide: true, stack: true }],
        ["Contrast", "Every amount and message needs 4.5 : 1, measured from the tokens.",
          ["light", "dark"].flatMap((theme) => pairs.map(([name, text, fill]) =>
            contrast({ text, fill, theme, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}` }))),
          { wide: true, columns: 6 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "A payment has the same date and amount in the list, the table and the drawer. The Key stat states no longer cover each other on a narrow page."],
       ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Docs", "Accessibility is now pictures of the real parts, with a drawn do and don't, when to use it, every Figma property with its iOS and Android names, and Figma next to code in Specs."],
        ["2026-12-24", "Code", "Screen readers read an amount as one phrase, in Arabic too, and hear if a trend is up or down."],
        ["2026-12-24", "Docs", "The example amounts, shops and days are the ones on the Figma board."],
        ["2026-12-23", "Code", "The IBAN of each sample matches its bank, and names in Arabic show one letter."],
        ["2026-12-15", "Code", "Amount text sizes follow Figma (M is 28, XS and S boxes are taller), Declined kind, USD and EUR currency, Show currency off. New Key stat component with Stack, Inline, Loading, Empty and Error."],
        ["2026-12-15", "Docs", "New page layout: do and don't moved into the tabs, phone screens added, Arabic as a row in each group."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Money entry */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createAmountEntry || !window.createKeypad) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    part: "entry",
    value: { entry: "filled", pad: "amount", strip: "on", key: "digit" },
    style: { pad: "plain", key: "plain" },
    keyState: "default",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const PARTS = [["entry", "Amount entry"], ["pad", "Keypad"], ["strip", "Recipient strip"], ["key", "Key"]];
  const OPTIONS = {
    entry: [["empty", "Empty"], ["filled", "Filled"], ["warning", "Warning"], ["error", "Error"]],
    pad: [["amount", "Amount"], ["pin", "PIN"], ["phone", "Phone"], ["code", "Code"]],
    strip: [["on", "Shown"], ["off", "Hidden"]],
    key: [["digit", "Digit"], ["decimal", "Decimal"], ["delete", "Delete"], ["empty", "Empty"], ["biometric", "Biometric"]],
  };
  const LABEL = { entry: "State", pad: "Type", strip: "Account", key: "Kind" };
  const RECIPIENTS = [
    { name: "Almarai", nameAr: "المراعي", initials: "AS", initialsAr: "م", tone: 1, account: "SA44 8000 •••• 8812 · Al Rajhi", accountAr: "الراجحي · SA44 8000 •••• 8812" },
    { name: "STC", nameAr: "إس تي سي", initials: "ST", initialsAr: "س", tone: 2 },
    { name: "Khamis", nameAr: "خميس", initials: "KT", initialsAr: "خ", tone: 3 },
  ];

  /* One key is part of a keypad, so the apps name the keypad that has it. */
  const KEYPAD_OF = { empty: "phone", biometric: "pin" };
  const nativeCode = () => {
    const at = state.part;
    const value = state.value[at];
    const amount = { empty: "0", error: "1_500_000" }[value] || "1_250";
    const type = at === "key" ? KEYPAD_OF[value] || "amount" : state.value.pad;
    const style = state.style[at] || "plain";
    const big = (name) => name.charAt(0).toUpperCase() + name.slice(1);
    const note = at === "key" ? `// ${OPTIONS.key.find(([key]) => key === value)[1]} is a key of HalaKeypad.${state.keyState === "pressed" ? " Pressed comes from the touch." : ""}\n` : "";
    const off = at === "key" && state.keyState === "disabled";
    return {
      entry: [
        `@State private var amount: Decimal = ${amount}\n\nHalaAmountEntry(value: $amount, balance: 1_284_530.20${value === "warning" ? ", state: .warning" : ""}) {\n  HalaKeypad(type: .amount, value: $amount)\n}`,
        `var amount by remember { mutableStateOf("${amount.replace(/_/g, "")}".toBigDecimal()) }\n\nHalaAmountEntry(\n  value = amount,\n  balance = "1284530.20".toBigDecimal(),\n${value === "warning" ? "  state = HalaAmountState.Warning,\n" : ""}) {\n  HalaKeypad(type = HalaKeypadType.Amount, onKey = onKey)\n}`,
      ],
      pad: [
        `HalaKeypad(type: .${type}, style: .${style}, value: $${type})`,
        `HalaKeypad(\n  type = HalaKeypadType.${big(type)},\n  style = HalaKeypadStyle.${big(style)},\n  onKey = onKey,\n)`,
      ],
      strip: [
        `HalaRecipientStrip(recipients, selected: $recipient, showAccount: ${value === "on"})`,
        `HalaRecipientStrip(\n  recipients = recipients,\n  selected = recipient,\n  onSelect = { recipient = it },\n  showAccount = ${value === "on"},\n)`,
      ],
      key: [
        `${note}HalaKeypad(type: .${type}, style: .${style}, value: $${type})${off ? "\n  .disabled(true)" : ""}`,
        `${note}HalaKeypad(\n  type = HalaKeypadType.${big(type)},\n  style = HalaKeypadStyle.${big(style)},\n  onKey = onKey,\n${off ? "  enabled = false,\n" : ""})`,
      ],
    }[at];
  };

  const snippets = () => ({
    web: {
      entry: `createAmountEntry({ value: ${state.value.entry === "empty" ? '""' : state.value.entry === "error" ? 1500000 : 1250}, balance: 1284530.2${state.value.entry === "warning" ? ', state: "warning"' : ""} });`,
      pad: `createKeypad({ type: "${state.value.pad}", style: "${state.style.pad}", onKey: (kind, digit) => entry.press(kind, digit) });`,
      strip: `createRecipientStrip({ recipients, selected: "Almarai", showAccount: ${state.value.strip === "on"} });`,
      key: `createKey({ kind: "${state.value.key}", digit: "2", style: "${state.style.key}", state: "${state.keyState}" });`,
    }[state.part],
    ios: nativeCode()[0],
    android: nativeCode()[1],
  });
  const codeNotes = {
    web: "Real API from components/money/money-entry.js.",
    ios: "Suggested: not confirmed by the iOS developer.",
    android: "Suggested: not confirmed by the Android developer.",
  };

  /* The screens take these two from here. */
  state.strip = () => window.createRecipientStrip({ recipients: RECIPIENTS, selected: "Almarai", showAccount: state.value.strip === "on", lang: state.lang });
  state.code = () => {
    const ar = state.lang === "ar";
    return window.createOtp({
      length: 6, value: "482", active: 3, interactive: false,
      title: ar ? "أدخل الرمز" : "Enter the code", description: ar ? "أُرسل برسالة نصية إلى +966 50 ••• •• 26" : "Sent by SMS to +966 50 ••• •• 26",
      prompt: ar ? "لم يصلك الرمز؟" : "Didn't get it?", resendLabel: ar ? "إعادة الإرسال" : "Resend code", resendIn: ar ? "إعادة الإرسال خلال" : "Resend in",
    });
  };

  build({
    page: "money-entry",
    title: "Money entry",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4391-93323`,
    source: `${REPO}/components/money`,
    fill(panes, api) {
      lightReset();

      const codeSection = section("Code", "The snippet follows the part chosen at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      const draw = atWork("money-entry", state, api, () => codeTab.refresh());

      function props() {
        api.props.replaceChildren();
        const choose = (label, options, current, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange }));
          api.props.append(row);
        };
        choose("Part", PARTS, state.part, (value) => { state.part = value; props(); draw(true); });
        choose(LABEL[state.part], OPTIONS[state.part], state.value[state.part], (value) => { state.value[state.part] = value; draw(true); });
        if (state.part === "pad") choose("Style", [["plain", "Plain"], ["keys", "Keys"]], state.style.pad, (value) => { state.style.pad = value; draw(true); });
        if (state.part === "key") {
          choose("Style", [["plain", "Plain"], ["keys", "Keys"]], state.style.key, (value) => { state.style.key = value; draw(true); });
          choose("State", [["default", "Default"], ["pressed", "Pressed"], ["disabled", "Disabled"]], state.keyState, (value) => { state.keyState = value; draw(true); });
        }
      }

      const bullets = (title, sub, items) => {
        const block = section(title, sub);
        const rows = el("div", "studio-rows");
        items.forEach(([head, text]) => {
          const row = el("div");
          row.append(el("b", "", head), el("span", "", text));
          rows.append(row);
        });
        block.append(rows);
        return block;
      };

      const parts = bullets("When to use", "When, where and how each part is used.", [
        ["Amount entry", "When: entering how much to send, pay or request. Where: app, top of Send money above the Keypad; web, inside the transfer form card. How: Empty shows a grey 0; Filled; Error when it exceeds the balance (red and the reason). The caption shows the available balance; quick amounts use the existing amount Chip. The number never mirrors."],
        ["Keypad", "When: in-app number entry on phone and iPad. Where: under Amount entry (Amount, Plain), PIN screens (PIN, Keys), phone number entry (Phone, Keys), a code from a text message (Code, Keys). How: Western digits only. Never mirrors in Arabic, like the system keypads. Fills the screen width."],
        ["Recipient strip", "When: picking who to send to in the app. Where: top of Send money, under the mobile top bar. How: New and recent recipients (set names, mark one Selected) and the chosen account in mono. On web use the Dropdown field (Combobox) with Contact options instead."],
        ["Key", "Internal part, don't place it directly. Digit, Decimal, Delete, Empty and Biometric × Default, Pressed and Disabled × Plain and Keys. Used inside Keypad."],
        ["Where it goes", "Web: Amount entry in the transfer form card, under a Dropdown field for the recipient. Mobile: the strip on top of Send money, the amount under it and the Keypad at the bottom."],
        ["Anatomy", "Amount entry is the Riyal sign, the digits, a caption with the balance and three quick amounts. Keypad is twelve places in three columns. The strip is a label, New, the recent people and the account of the one picked."],
        ["Use something else", "An amount people only read is Amount text in Amounts. Any other number, such as a reference, is an Input field. A code from an SMS on web is the code boxes in Inputs."],
      ]);

      const paying = (options, blocked) => {
        const box = el("div", "med-pay");
        const next = window.createButton({ label: "Continue", variant: "primary", size: "md" });
        next.disabled = blocked;
        const typed = window.createAmountEntry({ balance: window.halaSample.balance, showQuick: false, ...options });
        typed.setValue("1500000");
        box.append(typed, next);
        return box;
      };

      const dodont = section("Do and don't", "Habits that keep money entry calm and safe, from the Figma board.");
      dodont.append(doDont(
        ["Show the available balance under the amount and turn it red only when the amount is over it.", paying({}, true)],
        ["Let people continue with an amount over the balance, or hide the reason.", paying({ showCaption: false }, false)],
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Keep the keypad in Western digits and the same layout in Arabic."],
        [false, "Mirror the keypad or switch to Arabic-Indic digits. It breaks muscle memory."],
        [true, "Pick the recipient first; show their account in mono under the strip."],
        [false, "Ask for the amount before people can see who receives it."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(parts, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const localized = [code("localized string"), code("stringResource")];
      const direction = [code("layoutDirection"), code("LayoutDirection")];
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web (money-entry.js)", "iOS", "Android"], [
        ["Amount entry", "State", "Empty, Filled, Error, Warning", "Empty", { text: 'From value and balance; state: "warning"', code: true }, code("value:, balance:, state:"), code("value =, balance =, state =")],
        ["Amount entry", "Show quick amounts", "On, Off", "On", code("showQuick, quickAmounts"), code("showQuick:"), code("showQuick =")],
        ["Amount entry", "Show caption", "On, Off", "On", code("showCaption"), code("showCaption:"), code("showCaption =")],
        ["Amount entry", "Caption text, Error text", "Text", "Available, More than your available balance", "Built in, English and Arabic", "Built in", "Built in"],
        ["Amount entry", "Direction", "LTR, RTL", "LTR", code('lang: "ar" sets dir'), ...direction],
        ["Keypad", "Type", "Amount, PIN, Phone, Code", "Amount", code('type: "amount" | "pin" | "phone" | "code"'), code("type:"), code("type =")],
        ["Keypad", "Style", "Plain, Keys, POS", "Plain", code('style: "plain" | "keys"'), code("style:"), code("style =")],
        ["_Key", "Kind", "Digit, Decimal, Delete, Empty, Biometric", "Digit", code("kind"), "Inside HalaKeypad", "Inside HalaKeypad"],
        ["_Key", "Digit, Show letters, Letters", "Text; On, Off; text", "1; Off; ABC", code("digit, letters"), "Inside HalaKeypad", "Inside HalaKeypad"],
        ["_Key", "State, Style", "Default, Pressed, Disabled; Plain, Keys, POS", "Default, Plain", code("state, style"), "Inside HalaKeypad", "Inside HalaKeypad"],
        ["Recipient strip", "Label", "Text", "TO", code("label"), code("label:"), code("label =")],
        ["Recipient strip", "Show account, Account", "On, Off; text", "On", code("showAccount, account on a recipient"), code("showAccount:"), code("showAccount =")],
        ["Recipient item", "Name, Kind", "Text; Contact, New", "Almarai, Contact", code("name, kind"), code("first value"), code("recipients =")],
        ["Recipient item", "State", "Default, Hover, Pressed, Selected, Focus, Disabled", "Default", code("selected; the rest from the browser"), code("selected:"), code("selected =")],
        ["All", "Arabic text", "Text", "المتاح, إلى", code('lang: "ar", nameAr, initialsAr, accountAr'), ...localized],
        ["Not in code yet", "Keypad and _Key Style = POS", "Used for amounts on HALA PLUS", "", "Not built: waiting for a decision", "Not built", "Not built"],
        ["Not in code yet", "Amount entry with your own Caption text or Error text", "Text, Arabic text", "", "Not built: the caption reads Available", "Not built", "Not built"],
      ]));
      const platforms = bullets("Platform notes", "Kept from the earlier page. Suggested, not confirmed by the iOS or Android developers.", [
        ["Web", "Amount entry is a text input with inputmode decimal, aria-invalid and the caption as its description. Quick amounts are the amount Chip with aria-pressed. The web uses a Combobox for recipients and the system keyboard; Keypad and Recipient strip are for the app."],
        ["iOS", "TextField with .keyboardType(.decimalPad) hidden behind a custom Keypad, ScrollView strip. Keys are 56 pt pill buttons with .sensoryFeedback(.selection). VoiceOver reads “1,250.00 Saudi riyals, more than your available balance”. The keypad keeps its layout in Arabic. Press scale on --motion-instant."],
        ["Android", "BasicTextField with a custom Keypad, LazyRow strip. Keys are 56 dp with ripple and HapticFeedbackType.TextHandleMove. contentDescription on Delete and Face ID. The keypad sets layoutDirection Ltr in Arabic. Honours the animator duration scale."],
      ]);
      panes.code.append(codeSection, mapping, platforms);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Amount entry", "Amount text XL (232 × 52 for 1,250.00), gap 12, padding 16 top and bottom", code("--type-display-size, --type-number-transfer-size, --space-12, --space-16"), ok],
        ["Caption", "Body/Small, with the balance as Amount text XS", code("--type-body-small-size, --type-mono-caption-size"), ok],
        ["Quick amount chip", "36 high, padding 14, gap 8, pill, Amount text S", code("--type-number-medium-size, --space-8, --background-sunken"), ok],
        ["Error", "Amount and caption in status/error/text", code("--status-error-text"), ok],
        ["Warning", "Caption and balance in status/warning/text, amount in text/primary", code("--status-warning-text, --text-primary"), ok],
        ["Keypad Plain", "Keys 56 high in three columns, rows 4 apart, padding 16 on the sides", code("--size-key, --space-4, --space-16"), ok],
        ["Keypad Keys", "Keys 48 high, radius 8, gap 6 and 8, on a sunken tray", code("--size-key-compact, --gap-keys, --background-sunken"), ok],
        ["Key", "Digit Number/Keypad 26, letters 11, Pressed fills hover, Disabled uses the disabled text", code("--type-number-keypad-size, --background-hover, --text-disabled"), ok],
        ["Key letters", "Tracking 1.5", { text: "--type-overline-tracking, 1.32", code: true }, ""],
        ["Recipient strip", "Item 76 wide, ring 64, gap 12, label Overline, name Label/XSmall, account Mono/Caption, strip gap 10", code("--width-recipient, --size-recipient-ring, --space-10, --space-12"), ok],
      ]));
      panes.specs.append(specs);

      const entry = (options) => window.createAmountEntry({ value: 1250, balance: window.halaSample.balance, showQuick: false, ...options });
      const over = entry();
      over.setValue("1500000");
      const key = (kind, options) => {
        const box = el("div", "med-one-key");
        const node = window.createKey({ kind, digit: "2", ...options });
        node.tabIndex = -1;
        box.append(node);
        return box;
      };
      const quoted = (node) => `“${(node.querySelector("button") || node).getAttribute("aria-label")}”`;
      const labelled = (kind, name) => {
        const node = key(kind, { style: "keys" });
        return [node, name, quoted(node)];
      };
      const strip = (options) => panel(window.createRecipientStrip({ recipients: RECIPIENTS.slice(0, 2), selected: "Almarai", ...options }));
      const person = (state) => window.createRecipientItem({ initials: "AS", name: "Almarai", state });
      const focused = (node) => { node.classList.add("med-focused"); return node; };
      const quick = window.createAmountEntry({ value: 1000, balance: window.halaSample.balance });
      const chip = (index) => {
        const box = el("div", "me-amount");
        const row = el("div", "me-quick");
        const button = quick.querySelectorAll(".me-quick button")[index].cloneNode(true);
        button.tabIndex = -1;
        row.append(button);
        box.append(row);
        return [box, `aria-pressed="${button.getAttribute("aria-pressed")}"`, quoted(box)];
      };
      const pairs = [["Amount", "--text-primary", "--background-primary", 4.5], ["Caption, letters", "--text-secondary", "--background-primary", 4.5], ["Empty 0", "--text-tertiary", "--background-primary", 3],
        ["Error", "--status-error-text", "--background-primary", 4.5], ["Warning", "--status-warning-text", "--background-primary", 4.5], ["Selected amount", "--text-selected", "--background-selected", 4.5]];
      panes.accessibility.append(access("Keyboard, screen readers and Arabic.", [
        ["Touch target", "Keys and people are bigger than a finger. A quick amount is 36 high, so keep clear space around it to make a tap area of 44.",
          [[key("digit"), "Plain key", "56 high"], [key("digit", { style: "keys", letters: "ABC" }), "Keys key", "48 high"], [person(), "Recipient", "76 × 90"]]],
        ["Focus", "A key and the amount get a green ring. A person gets a ring in the text colour around the picture.",
          [[focused(key("digit")), "Key", "Green, 2 wide"], [person("focus"), "Recipient", "Text colour, 2 wide"]]],
        ["Amount", "The input is named Amount in Saudi riyals, and its caption is read as its description.",
          [[entry(), "Name", "“Amount in Saudi riyals”"]]],
        ["Errors", "Error announces the reason at once and marks the input as invalid. Warning only turns the caption amber.",
          [[over, 'role="alert"', 'aria-invalid="true"'], [entry({ state: "warning" }), "Warning", "Not an error"]], { stack: true, columns: 1 }],
        ["Keypad", "Every key is a button, and a key with a picture or a point has a name in words.",
          [labelled("delete", "Delete"), labelled("biometric", "Biometric"), labelled("decimal", "Decimal")]],
        ["Quick amounts", "Each chip reads its amount with the unit, and says whether it is the one picked.",
          [chip(0), chip(1)], { stack: true }],
        ["Recipient strip", "The people are one radio group, named by its label. Arrow keys move the selection, and the chosen account is announced politely.",
          [[strip(), "Try it", "Arrow keys, then the account"]]],
        ["Motion", "The amount and the check on a person pop once. With reduced motion they only fade in.",
          [[window.createAmountEntry({ value: 1250, balance: window.halaSample.balance, quickAmounts: [1000, 5000] }), "Try it", "Pick a quick amount"]]],
        ["Arabic and RTL", "The digits stay Western and the keypad keeps its layout. The amount keeps its sign on the left, and people start from the right.",
          [[arabic(entry({ lang: "ar" })), "Amount entry", "Sign on the left"], [arabic(window.createKeypad({ type: "amount", style: "keys", lang: "ar" })), "Keypad", "Never mirrors"], [arabic(strip({ lang: "ar" })), "Recipient strip", "New on the right"]],
          { wide: true, stack: true }],
        ["Contrast", "Words need 4.5 : 1 and the large 0 needs 3 : 1, measured from the tokens.",
          ["light", "dark"].flatMap((theme) => pairs.map(([name, text, fill, need]) =>
            contrast({ text, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}` }))),
          { wide: true, columns: 6 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "Continue is off when the amount is empty or over the balance, and the iOS and Android code follows the chosen part."],
        ["2026-12-24", "Docs", "The code from a text message uses the Code keypad, and Code is a type at the top of the page."],
       ["2026-12-24", "Docs", "Every part now sits in Send money, Verify and the mobile number step, on the phone and on the web."],
       ["2026-12-24", "Docs", "Accessibility is now pictures of the real parts, with a drawn do and don't, where each part goes, every Figma property with its iOS and Android names, and Figma next to code in Specs."],
        ["2026-12-24", "Code", "Keypad has the Code type from Figma, quick amounts have Arabic names for screen readers, and the focus ring shows on the keys and the amount."],
        ["2026-12-24", "Docs", "STC is إس تي سي in the Arabic list of people. Same change in Figma."],
        ["2026-12-23", "Code", "Recipients can have their own Arabic letter: initialsAr. The Face ID key uses the face from Figma."],
        ["2026-12-23", "Code", "The Face ID key uses the Figma keypad icon, and the icons on the keys are 24."],
        ["2026-12-15", "Code", "Amount entry follows Figma sizes (Amount text XL, chip padding, caption) and gets the Warning state. Recipient strip item height and gaps follow Figma."],
        ["2026-12-15", "Docs", "New page layout: do and don't, parts and platform notes moved into the tabs, phone screens use the Figma Close, title, Done bar, Arabic as a row in each group."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        props();
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Payment cards */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createPaymentCard) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    part: "card",
    product: "purchase",
    size: "full",
    cardState: "active",
    side: "front",
    ribbon: false,
    contactless: false,
    miniSize: "m",
    carousel: "carousel",
    option: "default",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const PRODUCTS = [["purchase", "Purchase"], ["expense", "Expense"], ["corporate", "Corporate"], ["cash", "Cash"], ["platinum", "Platinum"], ["sdb", "SDB"], ["hurr-sadu", "Hurr Sadu"], ["hurr-najdi", "Hurr Najdi"], ["hurr-nafud", "Hurr Nafud"], ["hurr-asiri", "Hurr Asiri"]];
  const STATES = ["active", "frozen", "inactive", "expired", "placeholder", "locked", "shipped", "cancelled", "replaced"];
  const STATE_LABEL = { inactive: "Not activated" };
  const PARTS = [["card", "Payment card"], ["mini", "Card mini"], ["carousel", "Card carousel"], ["option", "Design option"], ["offer", "Card offer summary"]];
  const WALLET = [{ product: "purchase", last4: "3399", state: "active" }, { product: "expense", last4: "7710", state: "frozen" }, { product: "hurr-sadu", last4: "5842", state: "active" }];
  const cap = (value) => (STATE_LABEL[value] || value[0].toUpperCase() + value.slice(1));

  const snippet = () => ({
    card: state.cardState === "placeholder" ? `createPaymentCard({ size: "${state.size}", state: "placeholder", onAdd: orderCard });` : `createPaymentCard({ product: "${state.product}", last4: "${window.halaScreens?.last4?.[state.product] || "3399"}", size: "${state.size}", state: "${state.cardState}"${state.side === "details" ? ', side: "details"' : ""}${state.ribbon ? ', ribbon: "Virtual"' : ""}${state.contactless ? ", contactless: true" : ""} });`,
    mini: `createCardMini({ product: "${state.product}", size: "${state.miniSize}" });`,
    carousel: `createCardCarousel({ cards, style: "${state.carousel}" });`,
    option: `createDesignOption({ title, subtitle, product: "hurr-sadu", state: "${state.option}" });`,
    offer: "createCardOfferSummary({ product, name, type, facts, reference, fees });",
  }[state.part]);
  /* The same part in the names of iOS and Android. */
  const Name = (value) => value.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join("");
  const dot = (value) => `.${Name(value)[0].toLowerCase()}${Name(value).slice(1)}`;
  const appSnippets = () => {
    const { part, product, size, cardState, side, ribbon, contactless, miniSize, carousel } = state;
    const at = (name, value) => `${name}: ${value}`;
    if (part === "mini") return { ios: `HalaCardMini(product: ${dot(product)}, size: .${miniSize})`, android: `HalaCardMini(HalaCardProduct.${Name(product)}, HalaCardMiniSize.${miniSize.toUpperCase()})` };
    if (part === "carousel") return { ios: ["TabView {", "    ForEach(cards) { card in", "        HalaPaymentCard(card: card)", "    }", "}", ".tabViewStyle(.page)"].join("\n"), android: ["HorizontalPager(state = rememberPagerState { cards.size }) { page ->", "    HalaPaymentCard(cards[page])", "}"].join("\n") };
    if (part === "option") return {
      ios: ['Picker("Card design", selection: $design) {', "    ForEach(designs) { item in", "        Label { Text(item.title) } icon: { HalaCardMini(product: item.product, size: .m) }", "            .tag(item)", "    }", "}", ".pickerStyle(.inline)"].join("\n"),
      android: ["Row(Modifier.selectable(selected = design == chosen, role = Role.RadioButton, onClick = { onPick(design) })) {", "    HalaCardMini(design.product, HalaCardMiniSize.M)", "    Text(design.title, Modifier.weight(1f))", "    RadioButton(selected = design == chosen, onClick = null)", "}"].join("\n"),
    };
    if (part === "offer") return { ios: "HalaCardOfferSummary(name: offer.name, type: offer.type, facts: offer.facts, reference: offer.reference, fees: offer.fees)", android: ["HalaCardOfferSummary(", "    name = offer.name,", "    type = offer.type,", "    facts = offer.facts,", "    reference = offer.reference,", "    fees = offer.fees,", ")"].join("\n") };
    const set = [["product", product], ["size", size], ["state", cardState], ...(side === "details" ? [["side", side]] : [])];
    const type = { product: "HalaCardProduct", size: "HalaCardSize", state: "HalaCardState", side: "HalaCardSide" };
    const extra = [...(ribbon ? [["ribbon", '"Virtual"']] : []), ...(contactless ? [["contactless", "true"]] : [])];
    return {
      ios: `HalaPaymentCard(${[...set.map(([name, value]) => at(name, dot(value))), ...extra.map(([name, value]) => at(name, value))].join(", ")})`,
      android: `HalaPaymentCard(\n${[...set.map(([name, value]) => `  ${name} = ${type[name]}.${Name(value)},`), ...extra.map(([name, value]) => `  ${name} = ${value},`)].join("\n")}\n)`,
    };
  };
  const snippets = () => ({ web: snippet(), ...appSnippets() });
  const codeNotes = {
    web: "Real API from components/cards/payment-cards.js.",
    ios: "Suggested: not confirmed by the iOS developer.",
    android: "Suggested: not confirmed by the Android developer.",
  };

  /* The screen takes the part as it is made here. */
  Object.assign(state, {
    card: (last4) => window.createPaymentCard({
      product: state.product, last4, size: state.size, state: state.cardState, side: state.side, ribbon: state.ribbon ? "Virtual" : undefined, contactless: state.contactless, lang: state.lang,
      details: { number: `${window.PAYMENT_CARD_PRODUCTS[state.product].scheme === "mada" ? "4406 4712" : "4847 2911"} 0283 ${last4}`, name: "SARA AL OTAIBI" }, onHide: () => state.onSide("front"),
    }),
    mini: () => window.createCardMini({ product: state.product, size: state.miniSize }),
    carouselNode: () => window.createCardCarousel({ cards: WALLET, style: state.carousel, lang: state.lang }),
  });

  build({
    page: "payment-cards",
    title: "Payment cards",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4386-80495`,
    source: `${REPO}/components/cards`,
    fill(panes, api) {
      lightReset();

      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function props() {
        api.props.replaceChildren();
        /* again: the choice changes other controls too. */
        const choose = (label, options, current, onChange, again) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange: (value) => { onChange(value); if (again) props(); draw(true); } }));
          api.props.append(row);
        };
        choose("Part", PARTS, state.part, (value) => { state.part = value; }, true);
        if (state.part === "card" || state.part === "mini") choose("Product", PRODUCTS, state.product, (value) => { state.product = value; });
        if (state.part === "card") {
          /* Details exists only on a Full card that is Active, as in Figma. */
          choose("Size", [["full", "Full"], ["medium", "Medium"]], state.size, (value) => { state.size = value; if (value !== "full") state.side = "front"; }, true);
          choose("State", STATES.map((value) => [value, cap(value)]), state.cardState, (value) => { state.cardState = value; if (value !== "active") state.side = "front"; }, true);
          choose("Side", [["front", "Front"], ["details", "Details"]], state.side, (value) => { state.side = value; if (value === "details") Object.assign(state, { size: "full", cardState: "active" }); }, true);
          choose("Show ribbon", [["off", "Off"], ["on", "On"]], state.ribbon ? "on" : "off", (value) => { state.ribbon = value === "on"; });
          choose("Show contactless", [["off", "Off"], ["on", "On"]], state.contactless ? "on" : "off", (value) => { state.contactless = value === "on"; });
        }
        if (state.part === "mini") choose("Size", [["s", "S"], ["m", "M"], ["l", "L"]], state.miniSize, (value) => { state.miniSize = value; });
        if (state.part === "carousel") choose("Style", [["carousel", "Carousel"], ["fanned", "Fanned"]], state.carousel, (value) => { state.carousel = value; });
        if (state.part === "option") choose("State", [["default", "Default"], ["selected", "Selected"]], state.option, (value) => { state.option = value; });
      }

      const draw = atWork("payment-cards", state, api, () => codeTab.refresh());
      /* What the reader does in the screen changes the control above it too. */
      const follow = (change) => { Object.assign(state, change); props(); draw(); };
      state.onFreeze = (frozen) => follow({ cardState: frozen ? "frozen" : "active", side: "front" });
      state.onSide = (side) => follow({ side });
      state.onPick = (product) => { state.option = product === "hurr-sadu" ? "selected" : "default"; props(); codeTab.refresh(); };

      const rows = (title, sub, items) => {
        const block = section(title, sub);
        const list = el("div", "studio-rows");
        items.forEach(([head, text]) => {
          const row = el("div");
          row.append(el("b", "", head), el("span", "", text));
          list.append(row);
        });
        block.append(list);
        return block;
      };

      const parts = rows("Parts", "When, where and how each part is used.", [
        ["Payment card", "When: showing one company card with its real artwork and status. Where: card detail, the cards grid on web, the carousel on mobile. How: pick Product, Size (Full or Medium) and State. Only the last four digits change. Frozen, Not activated, Expired, Locked, Shipped, Cancelled and Replaced add the status badge; Placeholder is the Add a card button."],
        ["Card mini", "When: a card in a row, picker or summary where space is under 120. Where: list rows (S), Design option and Card offer summary (M), empty states (L). How: artwork only, no number, label or badge. Pair it with a title that names the card."],
        ["Card carousel", "When: more than one card on mobile. Where: top of the Cards tab on iOS and Android. How: Carousel shows one card with neighbours peeking; Fanned stacks them. Dots follow reading direction and are buttons with names."],
        ["Design option", "When: choosing a card design before ordering. Where: Choose a design step on mobile and in the web order panel. How: a radio row with Card mini M, title and subtitle. One option is always selected."],
        ["Card offer summary", "When: the last step before ordering a card. Where: Review request on mobile, order side panel on web. How: Card mini, facts, reference number in mono, fee lines and a Total. Discounts use the success text colour with a minus sign."],
        ["Where it goes", "Web: the cards grid, the side panel of a card, and rows with Card mini. Mobile: the carousel at the top of the Cards tab, Choose a design and Review request."],
        ["Anatomy", "Network mark top-left, Hala logo and product line top-right, last four digits bottom-left, card type bottom-right. A Hurr card has the Hurr mark top-right and HALA bottom-right, and no card type."],
        ["Use something else", "Under 120 wide, use Card mini. For Show details, Add a card and the wallet file, follow the Bank card page."],
      ]);

      const dodont = section("Do and don't", "Habits that keep cards recognisable and trustworthy, from the Figma board.");
      const greyed = window.createPaymentCard({ product: "purchase", size: "medium", state: "frozen" });
      greyed.querySelector(".pay-badge").remove();
      greyed.setAttribute("aria-label", "A greyed card with no label");
      dodont.append(doDont(
        ["Show every state (Frozen, Not activated, Expired, Locked, Shipped, Cancelled, Replaced) with the status badge over the real artwork.", window.createPaymentCard({ product: "purchase", size: "medium", state: "frozen" })],
        ["Hide a frozen card or grey it out with no label. People must see which card is affected.", greyed],
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Keep the chassis identical in Arabic. Only the page around the card mirrors."],
        [false, "Flip the card, move the logo to the left or put the number on the right for RTL."],
        [true, "Edit the last four digits only; use Card mini when space is under 120."],
        [false, "Scale a full card down into a list row or type a full card number."],
        [true, "Use the official network file top-left, 24 high: white on dark art, Visa Blue or colour on light art, mada black on light colour art. Show states with the veil over the whole card."],
        [false, "Grey out, recolour, redraw or stretch the network mark on its own, or move it to the bottom."],
        [true, "Keep the art clean: logo, product line, last 4, card type and the network mark only. When marks share a row, mada comes first and all are the same height."],
        [false, "Draw a chip, cardholder name, full number, expiry, CVV, stripe or hologram on the card."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(parts, dodont);

      const code = (text) => ({ text, code: true });
      const codeSection = section("Code", "The web snippet follows the part chosen at the top of the page.");
      codeSection.append(codeTab);
      const mapping = section("Figma → code properties", "On web, createPaymentCard, createCardMini, createCardCarousel, createDesignOption and createCardOfferSummary build the parts.");
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web", "iOS", "Android"], [
        ["Payment card", "Product", "10 products", "Purchase", code("product"), code("product:"), code("product =")],
        ["Payment card", "Size", "Full, Medium", "Full", code("size: full | medium"), code("size:"), code("size =")],
        ["Payment card", "State", "Active, Frozen, Inactive, Expired, Placeholder, Locked, Shipped, Cancelled, Replaced", "Active", code("state"), code("state:"), code("state =")],
        ["Payment card", "Side", "Front, Details (Full and Active only)", "Front", code("side: front | details"), code("side:"), code("side =")],
        ["Payment card", "Show ribbon, Ribbon", "On, Off; text", "Off, Virtual", code('ribbon: "Virtual"'), code("ribbon:"), code("ribbon =")],
        ["Payment card", "Card number, Expiry, CVV, Name on card", "Text", "4847 2911 0283 3399, 08/29, 482, SARA AL OTAIBI", code("details"), code("details:"), code("details =")],
        ["Payment card", "Placeholder label", "Text", "Add a card", code("addLabel"), code("localized string"), code("stringResource")],
        ["_Card face", "Label, Last four", "Text", "Digital, 3399", code("label, last4"), code("label:, last4:"), code("label =, last4 =")],
        ["_Card face", "Show product identifier, Product identifier", "On, Off; text", "Off, Business", code('tier: "Business"'), code("tier:"), code("tier =")],
        ["_Card face", "Show contactless", "On, Off", "Off", code("contactless"), code("contactless:"), code("contactless =")],
        ["Card mini", "Product, Size", "10 products; S, M, L", "Purchase, S", code("product, size: s | m | l"), code("product:, size:"), code("product =, size =")],
        ["Card carousel", "Style", "Carousel, Fanned", "Carousel", code("style: carousel | fanned"), code("TabView(.page)"), code("HorizontalPager")],
        ["Design option", "Title, Subtitle", "Text", "Sadu · Bedouin weave, السدو · نسيج البادية", code("title, subtitle"), code("Picker row"), code("RadioButton row")],
        ["Design option", "State", "Default, Selected", "Default", code("state: default | selected"), code("selection:"), code("selected =")],
        ["Card offer summary", "Card name, Card type", "Text", "Platinum Purchase Card, Physical · pre-printed", code("name, type"), code("name:, type:"), code("name =, type =")],
        ["All with words", "The same text in Arabic", "Text", "The Arabic pair", code('lang: "ar"'), code("localized string"), code("stringResource")],
        ["Card carousel, Design option, Card offer summary", "Direction", "LTR, RTL", "LTR", code('lang: "ar"'), code("layoutDirection"), code("LayoutDirection")],
        ["Add card", "Live card preview over the form", "Pattern, not a component. See the Bank card page", "", code("createAddCard"), "", ""],
      ]));
      const platforms = rows("Platform notes", "Kept from the earlier page. Suggested, not confirmed by the iOS or Android developers.", [
        ["Web", "Artwork is an image; label and last four are live text; the network mark is the official file from media/networks (createNetworkMark). Aspect ratio var(--card-aspect), corner var(--radius-card). The card is role img with “Purchase card, Visa ending 3399, Frozen”. Design option is a radiogroup with arrow keys. Placeholder is a button. The card stays left to right inside an RTL page."],
        ["iOS", "HalaPaymentCard, HalaCardMini, TabView(.page) carousel, Picker rows. VoiceOver reads the card as one element. The carousel pages with system paging and .spring(duration: 0.32, bounce: 0.2) dots. Frozen uses .ultraThinMaterial under the badge. .aspectRatio(336/212) and a RoundedRectangle of 16 on Full (4.76% of the width). Network marks as PDF vector assets. Targets 44 pt."],
        ["Android", "HalaPaymentCard, HalaCardMini, HorizontalPager, RadioButton rows. contentDescription on the card. The pager snaps with Material 3 emphasized easing and honours the animator duration scale. Ripple on Design option and Placeholder. Modifier.aspectRatio(336f / 212f) with RoundedCornerShape(16.dp) on Full, 4.76% of the width at other sizes. Network marks as VectorDrawables. Targets 48 dp."],
      ]);
      panes.code.append(codeSection, mapping, platforms);

      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      const ok = { text: "✓", className: "studio-ok" };
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Card size", "Full 336 × 212, Medium 264 wide, everything on the card in scale", code("--card-width-full, --card-width-medium, --card-unit"), ok],
        ["Card shape", "Aspect 1.586, corner 16 on Full and in scale on Medium", code("--card-aspect, --radius-card"), ok],
        ["Network mark", "24 high on Full and in scale on Medium, 21 from the edges. mada is never narrower than 60", code("--card-unit, --size-mada-min"), ok],
        ["Product identifier", "Label/XSmall 13 SemiBold, 6 under the mark. White on dark art, card/visa-blue on light art", code("--card-on-dark, --card-visa-blue"), ok],
        ["Card type", "Label/XSmall 13 SemiBold, 22 from the bottom, 20 from the right", code("--card-unit, --card-(product)-text"), ok],
        ["Ribbon", "22 high, 119 from the top, white, words 11 SemiBold. The same size on Full and Medium", code("--card-on-dark, --card-on-light, --radius-pill"), ok],
        ["Contactless", "Icon 24, 94 from the top. On Hurr cards 76", code("--card-unit"), ok],
        ["Light veil", "White: Shipped 18%, Locked 22%, Frozen 38%, Expired 55%, Replaced 55%", code("--card-tint-frozen, --card-tint-expired, --card-on-dark"), ok],
        ["Dark veil", "Ink: Cancelled 42%, Not activated 45%", code("--card-tint-inactive, --card-on-light"), ok],
        ["Badge", "32 high pill, white, icon 16, Label/Small SemiBold. The same size on Full and Medium", code("--card-on-dark, --card-on-light, --radius-pill"), ok],
        ["Show details", "Glass on media button, size S, 88 from the top, 20 from the right", code("--glass-media-fill"), ok],
        ["Details side", "Dark veil. Number, Valid thru and CVV with a copy button each (28), the name, and Hide", code("--card-on-light, --card-on-dark"), ok],
        ["Placeholder", "Dashed line 1 in border/strong, background/subtle, icon 24, Label/Small in text/secondary", code("--border-strong, --background-subtle, --text-secondary"), ok],
        ["Number type", "Card/Number: Hala DS Font Regular 15, spacing 1.5. Reference number: Card/Offer value", code("--font-mono, --card-unit"), "Mono in code, see Figma vs code"],
        ["Card mini", "S 48, M 88 and L 120 wide, artwork only, same 1.586 ratio", code("--card-mini-s, --card-mini-m, --card-mini-l, --radius-card"), ok],
        ["Card carousel", "Card 336 wide on a phone of 390, 12 between cards, neighbours peek 14 at 60%. Dots 6 and 18 wide in a row of 44", code("--card-peek, --opacity-60, --card-dot, --card-dot-active"), ok],
        ["Fanned", "Fan step 14, each card behind 8% smaller, at 85% and 70%", code("--card-fan-step, --card-fan-scale"), ok],
        ["Design option", "Padding 8 and 12, gap 14, radius/16, Label/Medium over Caption. Selected: border/strong, background/subtle", code("--space-8, --space-12, --space-14, --radius-16"), ok],
        ["Card offer summary", "Padding 20, gap 14, radius/20, border/default. Two facts in a row, total in Label/Medium", code("--space-20, --space-14, --radius-20, --border-default"), ok],
      ]));
      panes.specs.append(specs);

      const hold = (card) => {
        const box = el("div", "pcd-ax-card");
        box.append(card);
        return box;
      };
      const medium = (options) => hold(window.createPaymentCard({ size: "medium", ...options }));
      const frozen = window.createPaymentCard({ product: "purchase", state: "frozen" });
      /* The front with Show details, and the details side with Hide. The keyboard stays on the button that takes its place. */
      const flip = el("div", "pcd-ax-card");
      const turn = (side, focus) => {
        const card = window.createPaymentCard({ product: "purchase", side, onShowDetails: side === "front" ? () => turn("details", true) : undefined, onHide: () => turn("front", true) });
        flip.replaceChildren(card);
        if (focus) card.querySelector(side === "front" ? ".pay-show" : ".pay-hide").focus();
      };
      turn("front");
      const copyButton = () => window.createPaymentCard({ product: "purchase", side: "details" }).querySelector(".pay-copy");
      const fan = window.createCardCarousel({ cards: WALLET, style: "fanned", label: "Your cards" });
      const picker = window.createDesignOptions({
        options: [["hurr-sadu", "Sadu · Bedouin weave", "السدو · نسيج البادية"], ["hurr-najdi", "Najdi parapet · Diriyah", "الدرعية"], ["hurr-asiri", "Al-Qatt Al-Asiri · Asir", "القط العسيري"]].map(([product, title, subtitle]) => ({ product, title, subtitle })),
        selected: "hurr-sadu",
      });
      const add = window.createPaymentCard({ state: "placeholder", size: "medium" });
      /* The lowest contrast of the last four digits and of the card type against the art under them. */
      const onArt = [["purchase", "12.1", "5.3"], ["expense", "7.8", "6.4"], ["corporate", "9.4", "14.6"], ["cash", "4.8", "6.4"], ["platinum", "8.1", "9.6"], ["sdb", "15.8", "3.4"], ["hurr-sadu", "14.3"], ["hurr-najdi", "11.1"], ["hurr-nafud", "5.6"], ["hurr-asiri", "13.9"]];
      panes.accessibility.append(access("What a card must do for everyone.", [
        ["Screen readers", "The card is one image with one name. The badge text is part of that name, so the state is heard as well as seen.",
          [[hold(frozen), `role="${frozen.getAttribute("role")}"`, `“${frozen.getAttribute("aria-label")}”`]]],
        ["Buttons on the card", "With Show details, copy or Hide on it, the card becomes a group with the same name, so each button can be reached. Press Show details to see both sides.",
          [[flip, "Card with buttons", `role="${flip.firstChild.getAttribute("role")}"`]]],
        ["State", "The veil never says the state alone. A white badge with an icon and a word says it too.",
          [["frozen", "Snowflake and a word"], ["cancelled", "Cross and a word"]].map(([name, value]) => [medium({ product: "purchase", state: name }), cap(name), value]), { stack: true }],
        ["Arabic and RTL", "The card never mirrors. The page around it does, and the badge and the name are in Arabic.",
          [[medium({ product: "expense", state: "frozen" }), "English", "Mark on the left, logo on the right"], [arabic(medium({ product: "expense", state: "frozen", lang: "ar" })), "العربية", "The same card, Arabic badge"]], { stack: true }],
        ["Carousel", "Dots are named buttons that follow the reading direction, and the arrow keys move between them. With Reduce Motion the cards change place without moving.",
          [[fan, "First dot", `“${fan.querySelector(".pay-dot").getAttribute("aria-label")}”`]]],
        ["Design options", "The picker is a radio group. Tab stops once, on the chosen design. The arrow keys move and choose, and one option is always selected.",
          [[picker, "The list", `role="${picker.getAttribute("role")}", “${picker.getAttribute("aria-label")}”`]]],
        ["Touch target", "The copy and Hide buttons on the card look small. In the app each keeps a tap area of 44 pt on iOS and 48 dp on Android. The dots are 44 high on web.",
          [[target(copyButton(), "ios"), "iOS", "44 × 44 pt"], [target(copyButton(), "android"), "Android", "48 × 48 dp"]]],
        ["Add a card", "The placeholder is a real button the size of a card. Tab reaches it, and the focus ring goes around the whole card.",
          [[hold(add), "Placeholder", `Button, “${add.textContent}”`]]],
        ["Contrast", "The last four digits and the card type, measured at the weakest point of the art under them. Small words need 4.5 : 1. The product line is 4.5 : 1 on Platinum. For this, the SDB teal wave and the lower Nafud dune moved out from under the number, and the Najdi product line changed from foil (3.8 : 1) to ink.",
          onArt.map(([product, number, type]) => [medium({ product }), PRODUCTS.find(([key]) => key === product)[1], type ? `Number ${number}, type ${type}` : `Number ${number}`, [number, type].every((value) => !value || Number(value) >= 4.5) ? "pass" : "fail"]),
          { wide: true, columns: 5 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "Confirm request waits for the box with the card terms. An expired card has See new card, and the card number is listed as Mono in the code."],
       ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Docs", "Accessibility is shown on real cards, one picture per rule. Usage says what each state means and shows Medium, the Arabic badges and the RTL carousel. The Code tab has the Figma defaults and the iOS and Android names."],
        ["2026-12-24", "Code", "The numbers on the details side have the font and the spacing from Figma. Choosing a design and reviewing a request have no tab bar."],
        ["2026-12-24", "Code", "The card type, the Visa product identifier, the ribbon, the badge, the tap icon and Show details have the place and size from Figma. The badge and the ribbon keep their size on Medium."],
        ["2026-12-24", "Code", "The carousel card is 336 wide on a phone and its neighbours are quieter. Design option and Card offer summary have the sizes, gaps and lines from Figma, with each fact under its name."],
        ["2026-12-24", "Code", "Screen readers hear the carousel in Arabic on an Arabic page, and a card without a number leaves the number out of its name."],
        ["2026-12-24", "Docs", "The Hurr cards have the names from Figma, and the example is the Sadu design with 5842. Same change in Figma."],
        ["2026-12-23", "Code", "The badge on a card has no blur, because it is solid white. Same change in Figma."],
        ["2026-12-22", "Code", "Corner 16 on Full and network mark 24 high, like Figma. mada stays 60 wide on Medium. The copy buttons on the details side copy."],
        ["2026-12-15", "Code", "Card art re-exported from Figma (Corporate now grey, Hurr cards with HALA bottom-right, mada black on Cash). States Locked, Shipped, Cancelled and Replaced, Show contactless, Side Details and Show details added. Corporate no longer shows Business by default."],
        ["2026-12-15", "Docs", "Page rebuilt in Figma order: Anatomy first, Card details, phones with the Figma bar and Tab bar. Old Components, Platforms and Use / Don't moved into the tabs."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Balance & receipts */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createBalanceHero) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    part: "hero",
    style: "card",
    masked: false,
    onHold: false,
    actions: false,
    header: "greeting",
    layout: "inline",
    receipt: "review",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
    /* The eye in the screen and Masked above it are one choice. */
    onMasked: () => {},
  };
  const PARTS = [["hero", "Balance hero"], ["account", "Account header"], ["header", "Balance header"], ["receipt", "Receipt card"], ["divider", "Perforated divider"]];
  const snippets = () => {
    const { style, masked, onHold, actions, header, layout, receipt } = state;
    const name = (value) => value[0].toUpperCase() + value.slice(1);
    const RECEIPT = {
      web: "amount: 1250, recipient, bank, iban, date, reference, fee: 0",
      ios: "HalaReceiptCard(state: ." + receipt + ", transfer: transfer)",
      android: "HalaReceiptCard(state = HalaReceiptState." + name(receipt) + ", transfer = transfer)",
    };
    return {
      hero: {
        web: `createBalanceHero({ style: "${style}", balance: 1284530.2, received: 124.75${masked ? ", masked: true" : ""}${onHold && style !== "plain" ? ", showOnHold: true" : ""}${actions && style !== "plain" ? ", showActions: true" : ""} });`,
        ios: `HalaBalanceHero(style: .${style}, balance: 1_284_530.20, isHidden: $isHidden)`,
        android: `HalaBalanceHero(\n  style = HalaBalanceStyle.${name(style)},\n  balance = 1_284_530.20.toBigDecimal(),\n  isHidden = isHidden,\n  onToggle = { isHidden = !isHidden },\n)`,
      },
      account: {
        web: `createAccountHeader({ style: "${header}", company: "Khamis Arabia Trading" });`,
        ios: `HalaAccountHeader(style: .${header}, company: company)`,
        android: `HalaAccountHeader(style = HalaAccountHeaderStyle.${name(header)}, company = company)`,
      },
      header: {
        web: `createBalanceHeader({ balance: 1284530.2, trend: 10.4, layout: "${layout}"${masked ? ", masked: true" : ""} });`,
        ios: "// Balance header is for the web dashboard. In the app, use HalaBalanceHero.",
        android: "// Balance header is for the web dashboard. In the app, use HalaBalanceHero.",
      },
      receipt: { ...RECEIPT, web: `createReceiptCard({ state: "${receipt}", ${RECEIPT.web} });` },
      divider: {
        web: "createPerforatedDivider();",
        ios: "// HalaReceiptCard draws the divider.",
        android: "// HalaReceiptCard draws the divider.",
      },
    }[state.part];
  };

  /* The receipt on the Usage and Accessibility tabs. */
  const RECEIPT = { amount: 1250, recipient: "Mohammed Alotaibi", bank: "Al Rajhi Bank", iban: "SA03 8000 •••• 4519", date: "19 Oct 2026, 12:41", reference: "TRX-4471-0938", fee: 0 };
  const RECEIPT_AR = { amount: 1250, recipient: "محمد العتيبي", bank: "مصرف الراجحي", iban: "SA03 8000 •••• 4519", date: "19 أكتوبر 2026، 12:41", reference: "TRX-4471-0938", fee: 0 };
  const codeNotes = {
    web: "Real API from components/balance/balance.js.",
    ios: "Suggested: not confirmed by the iOS developer.",
    android: "Suggested: not confirmed by the Android developer.",
  };

  build({
    page: "balance-receipts",
    title: "Balance & receipts",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4393-100093`,
    source: `${REPO}/components/balance`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function props() {
        api.props.replaceChildren();
        const choose = (label, options, current, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange }));
          api.props.append(row);
        };
        const onOff = (label, key) => choose(label, [["off", "Off"], ["on", "On"]], state[key] ? "on" : "off", (value) => { state[key] = value === "on"; update(); });
        choose("Part", PARTS, state.part, (value) => { state.part = value; update(); });
        if (state.part === "hero") {
          choose("Style", [["plain", "Plain"], ["card", "Card"], ["hero", "Hero"]], state.style, (value) => { state.style = value; update(); });
          onOff("Masked", "masked");
          if (state.style !== "plain") { onOff("Show on hold", "onHold"); onOff("Show actions", "actions"); }
        }
        if (state.part === "account") choose("Style", [["greeting", "Greeting"], ["compact", "Compact"]], state.header, (value) => { state.header = value; update(); });
        if (state.part === "header") {
          choose("Layout", [["inline", "Inline"], ["stacked", "Stacked"]], state.layout, (value) => { state.layout = value; update(); });
          onOff("Masked", "masked");
        }
        if (state.part === "receipt") choose("State", [["review", "Review"], ["success", "Success"], ["pending", "Pending"]], state.receipt, (value) => { state.receipt = value; update(); });
      }
      const draw = atWork("balance-receipts", state, api, () => codeTab.refresh());
      const update = () => { props(); draw(true); };
      state.onMasked = (hidden) => {
        state.masked = hidden;
        props();
        draw();
        api.stage.querySelector(".scr-stage .br-eye")?.focus({ preventScroll: true });
      };

      const rows = (title, sub, items) => {
        const block = section(title, sub);
        const list = el("div", "studio-rows");
        items.forEach(([head, text]) => {
          const row = el("div");
          row.append(el("b", "", head), el("span", "", text));
          list.append(row);
        });
        block.append(list);
        return block;
      };

      const parts = rows("Parts", "When, where and how each part is used.", [
        ["Balance hero", "When: showing the balance at the top of the app Home. Where: App Home, first block under the Account header (Plain on the page, Card on a coloured surface, Hero full width). How: Shown or Hidden toggles masking with the eye. Show trend adds the money received today; Show on hold adds the held amount, and Show actions adds Top up and Transfer. Digits stay LTR in Arabic."],
        ["Account header", "When: the top bar of the app: who is signed in and which company. Where: App Home (Greeting) and inner tabs (Compact). How: the switcher is the existing Chip with chevron. Compact adds support and settings icon buttons."],
        ["Balance header", "When: the top of the web dashboard. Where: Web Desktop, first row of App shell Content. How: Inline puts the actions beside the balance, Stacked puts them under it. Arabic starts from the right; the amount stays LTR."],
        ["Receipt card", "When: reviewing a transfer before confirming it, and the receipt after. Where: App: Content of the success screen. Web: the Overlay drawer. How: Review has Confirm; Success has Share and Download PDF; Pending has Track. Rows are Detail row with Amount and Total styles."],
        ["Perforated divider", "When: separating a receipt header from its details. Where: inside Receipt card, or any ticket-like card. How: stretch to the card width. Notches use the page behind so they look cut out."],
        ["Where it goes", "App Home starts with the Account header, then the Balance hero. The web dashboard starts with the Balance header. The Receipt card fills the review and success screens in the app, and the Drawer on the web."],
        ["Anatomy", "Balance hero: label, eye, amount, trend, then the IBAN with Copy on the Card. Balance header: account switcher, amount, eye, trend badge and two actions. Receipt card: status icon, title, amount, recipient, perforated divider, rows, total and buttons."],
        ["Use something else", "One operation in a list is a Transaction row. Any other label and value is a Detail row. A short result message is a Toast. The user types an amount in the Amount entry."],
      ]);

      const dodont = section("Do and don't", "Habits that keep balances private and receipts trustworthy, from the Figma board.");
      const card = (options) => window.createBalanceHero({ style: "card", balance: window.halaSample.balance, received: window.halaSample.received, iban: window.halaSample.iban, ...options });
      const noEye = card();
      noEye.querySelector(".br-eye").style.visibility = "hidden";
      dodont.append(doDont(
        ["Let people hide the balance with the eye, and keep the choice next time.", card({ masked: true })],
        ["Show the balance with no way to mask it on a shared screen.", noEye],
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Use the same Receipt card for review and for the receipt, rows in the same order."],
        [false, "Reorder or drop rows between review and receipt. People compare them."],
        [true, "Keep amounts, IBAN and reference in mono and left-to-right, also in Arabic."],
        [false, "Mirror the IBAN or switch to Arabic-Indic digits on a receipt."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(parts, dodont);

      /* Code in a table cell. A long list wraps between its parts, never inside a name. */
      const code = (text) => {
        const cell = el("span");
        text.split(", ").forEach((part, index, parts) => cell.append(el("code", "", index < parts.length - 1 ? `${part},` : part), " "));
        return cell;
      };
      const codeSection = section("Code", "The web snippet follows the part chosen at the top of the page.");
      codeSection.append(codeTab);
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web", "iOS", "Android"], [
        ["Balance hero", "Style", "Plain, Card, Hero", "Plain", code("createBalanceHero, style"), code("HalaBalanceHero, style:"), code("HalaBalanceHero, style =")],
        ["Balance hero", "Masked", "On / Off", "Off", code("masked, remember"), code("isHidden:"), code("isHidden =, onToggle =")],
        ["Balance hero", "Direction", "LTR, RTL", "LTR", code('lang: "ar"'), code("layoutDirection"), code("LayoutDirection")],
        ["Balance hero", "Show trend, Trend text", "On / Off, text", "On, “received today”", code("showTrend, received"), code("localized string"), code("stringResource")],
        ["Balance hero", "Show on hold, On hold text", "On / Off, text", "Off, “on hold · 2 card payments”", code("showOnHold, onHold, onHoldText"), code("localized string"), code("stringResource")],
        ["Balance hero", "Show actions", "On / Off", "Off", code("showActions"), "Glass buttons under the balance", "Glass buttons under the balance"],
        ["Balance hero", "Label", "Text", "Hala Business · Muhammad", code("label"), code("localized string"), code("stringResource")],
        ["Balance hero", "IBAN", "Text", "SA57 3010 •••• 1951", code("iban"), "The same in both languages", "The same in both languages"],
        ["Account header", "Style", "Greeting, Compact", "Greeting", code("createAccountHeader, style"), code("HalaAccountHeader"), code("HalaAccountHeader")],
        ["Account header", "Hello", "Text", "Good morning", code("greeting"), code("localized string"), code("stringResource")],
        ["Account header", "Hello (Arabic)", "Text", "صباح الخير", code("greeting"), code("localized string"), code("stringResource")],
        ["Balance header", "Layout", "Inline, Stacked", "Inline", code("createBalanceHeader, layout"), "Web only", "Web only"],
        ["Balance header", "Masked", "On / Off", "Off", code("masked, remember"), "Web only", "Web only"],
        ["Balance header", "Trend caption", "Text", "vs last month", code("trendCaption"), "Web only", "Web only"],
        ["Receipt card", "State", "Review, Success, Pending", "Review", code("createReceiptCard, state, setState()"), code("HalaReceiptCard"), code("HalaReceiptCard")],
        ["Receipt card", "Title", "Text", "Review transfer", "Follows the state", code("localized string"), code("stringResource")],
        ["Receipt card", "Recipient", "Text", "To Mohammed Alotaibi", code("recipient"), code("localized string"), code("stringResource")],
        ["Detail row", "Style", "Text, Mono, Amount, Total", "Text", code("createDetails, style"), "Rows inside the card", "Rows inside the card"],
        ["Perforated divider", "No properties", "", "", code("createPerforatedDivider"), "Drawn by the card", "Drawn by the card"],
      ]));
      const platforms = rows("Platform notes", "Kept from the earlier page. Suggested, not confirmed by the iOS or Android developers.", [
        ["Web", "BalanceHeader, ReceiptCard, PerforatedDivider. Balance header sits in App shell Content. The eye is an icon button with aria-pressed. Receipt card fills the existing Overlay drawer. The printable A4 reuses Receipt card without actions. Amounts use createAmount so digits never mirror."],
        ["iOS", "HalaAccountHeader, HalaBalanceHero, HalaReceiptCard. Account header Greeting on Home, Compact on inner tabs. Balance hero Card on Home, Plain on iPad. The eye is 44 pt including the hit area. VoiceOver reads “1,284,530.20 Saudi riyals” or “Balance hidden”. Notches sample the canvas behind the card."],
        ["Android", "HalaAccountHeader, HalaBalanceHero, HalaReceiptCard. Same hierarchy. 48 dp targets. contentDescription on the eye and Copy IBAN. The confirm button says Confirm with fingerprint. The IBAN and reference set layoutDirection Ltr. Honours the animator duration scale."],
      ]);
      panes.code.append(codeSection, mapping, platforms);

      const ok = { text: "✓", className: "studio-ok" };
      const specs = section("Specs", "Figma values next to the code values. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Hero, Plain", "110 high, gap 8, label 14 text/secondary", code("--space-8, --type-body-small-size, --text-secondary"), ok],
        ["Hero amount", "Riyal sign 48, digits 38 SemiBold", code("--type-display-size, --type-number-transfer-size"), ok],
        ["Eye", "36 with a 16 icon", code("--size-field-small, --size-icon-inline"), ok],
        ["Hero, Card", "358 wide, padding 20, gap 16, radius 24", code("--space-20, --space-16, --radius-24"), ok],
        ["Hero, Card colours", "Balance gradient, label white 72%, divider white 14%", code("--gradient-balance, --card-on-dark-muted, --card-on-dark-line"), ok],
        ["Hero, Card IBAN", "Mono 13, white 80%, Copy IBAN is a Glass button 36 high", code("--type-mono-caption-size, --card-on-dark-soft"), ok],
        ["Hero, Hero", "390 wide, padding 16 / 16 / 24, gap 8, no radius, Dark colours", code("--gradient-balance, --space-16, --space-24, --space-8"), ok],
        ["Hero actions", "36 high, gap 8", code("--size-field-small, --space-8"), ok],
        ["Account header", "Greeting 66 high, Compact 52 high", code("--space-8 above and below"), ok],
        ["Account header parts", "Avatar 38, logo 32, icon buttons 36, switcher 28", code("--size-avatar-m, --size-avatar-s, --size-field-small"), ok],
        ["Balance header", "Inline gap 24, Stacked gap 16, actions 44 high with gap 12", code("--space-24, --space-16, --space-12"), ok],
        ["Trend badge", "24 high", code('size: "md"'), ok],
        ["Receipt card", "Radius 20, head padding 24 / 20 / 16, gap 8", code("--radius-20, --space-24, --space-20, --space-16"), ok],
        ["Receipt status", "Icon tile 56, radius 16, icon 28", code("--size-icon-tile-feature, --icon-tile-radius-feature, --size-icon-feature"), ok],
        ["Receipt head", "Title 16 Medium, riyal sign 34, digits 32, recipient 14", code("--type-body-medium-size, --type-title-xlarge-size, --type-number-large-size, --type-body-small-size"), ok],
        ["Perforated divider", "20 high, notch 20, dash 1.5", code("--size-notch, --border-width-perforation"), ok],
        ["Receipt rows", "Padding 4 / 20, each row 12 above and below", code("--space-4, --space-20, --space-12"), ok],
        ["Receipt total", "Label 18 Bold, digits 28 SemiBold", code("--type-title-small-size, --type-number-drawer-size"), ok],
        ["Receipt total, riyal sign", "34", code("26, --size-amount-sign-m"), ""],
        ["Receipt buttons", "Confirm 52 Ink, Success two at 44, Pending one at 44, gap 12", code("size: lg, size: md, --space-12"), ok],
      ]));
      panes.specs.append(specs);

      const eye = (masked) => card({ masked }).querySelector(".br-eye");
      const bell = window.createAccountHeader({ style: "greeting" }).querySelector(".br-actions > .button");
      const switcher = window.createAccountHeader({ style: "compact" }).querySelector(".br-switcher");
      const name = (part) => `“${part.getAttribute("aria-label")}”`;
      const [shown, hidden] = [eye(false), eye(true)];
      const focused = eye(false);
      const focusedChip = window.createAccountHeader({ style: "compact" }).querySelector(".br-switcher");
      [focused, focusedChip].forEach((part) => { part.dataset.state = "focus"; });
      const masked = card({ masked: true });
      const glyph = (status) => window.createReceiptCard({ state: status }).querySelector(".br-status .hala-icon");
      const short = (lang, status) => {
        const { recipient, iban, reference, fee } = lang === "ar" ? RECEIPT_AR : RECEIPT;
        return window.createReceiptCard({ lang, state: status, amount: 250, recipient, fee, iban: lang === "ar" ? iban : undefined, reference: lang === "ar" ? reference : undefined, onConfirm: (root) => root.setState("success") });
      };
      panes.accessibility.append(access("How balances and receipts work for everyone.", [
        ["Eye", "The eye is an icon button. It is pressed while the balance is hidden, and its label says what the next press does. The choice is remembered.",
          [[shown, "Balance shown", `${name(shown)}, not pressed`], [hidden, "Balance hidden", `${name(hidden)}, pressed`]]],
        ["Touch target", "The eye is drawn at 36. Its tap area is 44 on iOS and on the web, and 48 dp on Android.",
          [[target(eye(false), "ios"), "iOS and web", "44 × 44 pt"], [target(eye(false), "android"), "Android", "48 × 48 dp"]]],
        ["Hidden amounts", "The dots are never read out. A shown amount is read as “1,284,530.20 Saudi riyals”.",
          [[masked, "Read out", name(masked.querySelector(".br-amount .list-amount"))]], { stack: true }],
        ["Copy IBAN", "After a press the button says Copied for two seconds, and the word is read out.",
          [[card(), "Try it", "Copy IBAN, then Copied"]], { stack: true }],
        ["Names", "Icon buttons have a name for screen readers. The account switcher says what it does and which account is open.",
          [[switcher, "Switcher, opens a menu", name(switcher)], [bell, "Icon button", name(bell)]]],
        ["Focus (web)", "In the Balance header, Tab goes to the switcher, the eye, Top up, then Transfer.",
          [[focusedChip, "Switcher", "2 px, always visible"], [focused, "Eye", "2 px, always visible"]]],
        ["Receipt", "The card is named by its title. Confirm moves it to Success and the icon pops once. With reduced motion it changes without animation. Each state has its own icon and title, so colour is not the only signal.",
          [[short("en", "review"), "Try it", "Confirm, then Transfer sent"]], { stack: true }],
        ["Arabic and RTL", "Labels start from the right. Amounts, the IBAN and the reference stay mono and left to right.",
          [[arabic(short("ar", "success")), "العربية", "Values keep their order"]], { stack: true }],
        ["Contrast", "Words need 4.5 : 1 and icons need 3 : 1, measured from the tokens. The first row uses the lightest end of the balance card. In Arabic the IBAN sits on that end.",
          [
            contrast({ text: "--card-on-dark", fill: "--brand-700", label: "Amount on the card", sample: "1,284,530.20" }),
            contrast({ text: "--card-on-dark", fill: "--glass-fill", under: "--brand-700", label: "Copy IBAN", sample: "Copy IBAN" }),
            contrast({ text: "--card-on-dark-soft", fill: "--brand-700", label: "IBAN in Arabic", sample: "SA03 8000" }),
            ...["light", "dark"].flatMap((theme) => {
              const mode = theme === "dark" ? "Dark" : "Light";
              return [
                contrast({ text: "--text-tertiary", fill: "--background-primary", theme, label: `Recipient, ${mode}`, sample: "Recipient" }),
                contrast({ text: "--status-success-text", fill: "--status-success-tint", theme, need: 3, label: `Success icon, ${mode}`, sample: glyph("success") }),
                contrast({ text: "--status-warning-text", fill: "--status-warning-tint", theme, need: 3, label: `Pending icon, ${mode}`, sample: glyph("pending") }),
              ];
            }),
          ], { wide: true, columns: 3 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "On a narrow page the balance and the receipt total step down one size, so nothing passes the edge."],
       ["2026-12-24", "Docs", "Every part now shows in a whole screen, Home or a transfer, with example data that adds up. The code for iOS and Android follows the part."],
       ["2026-12-24", "Docs", "The accessibility rules are cards with real parts, there is one drawn Do and Don't, and the code table shows defaults and the names for iOS and Android. Usage says what each state means."],
        ["2026-12-24", "Code", "The trend badge in the Balance header is 24 high, like Figma. Style Hero shows Top up and Transfer unless showActions is false."],
        ["2026-12-24", "Code", "The logo in the Compact Account header has a 44 tap area."],
        ["2026-12-24", "Code", "The greeting shows MA and م by default. Download PDF is تنزيل PDF in Arabic. Same change in Figma."],
        ["2026-12-23", "Code", "The account button in the Arabic header shows an Arabic letter."],
        ["2026-12-15", "Code", "Balance hero gained Style Hero, Show on hold and Show actions; Copy IBAN is a Glass button. Balance header gained Layout Stacked. Detail row Amount can show a signed success value."],
        ["2026-12-15", "Docs", "Page rebuilt in Figma order with the real App shell sidebar, studio phones and the Drawer read mode. Old Components, Platforms and Use / Don't moved into the tabs."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });
      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* QR & links */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, target, arabic, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createQrCode) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    part: "scan",
    size: "m",
    logo: true,
    pos: false,
    copy: true,
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const PARTS = [["qr", "QR code"], ["scan", "Scan to pay"], ["chip", "Link chip"], ["card", "Payment link card"], ["preview", "Link preview"]];
  const DATA = "https://hala.link/khamis-64";
  const TILE = { s: { code: 112, pad: 12, radius: 16, mark: 23 }, m: { code: 192, pad: 16, radius: 24, mark: 40 }, l: { code: 272, pad: 20, radius: 28, mark: 57 } };

  /* The drawing rules are the Figma ones: dots 0.84 m, eyes 7 / 5 / 3 m with corners 1.8 / 1 / 0.9 m, logo pad 26%. */
  function iosQr() {
    const t = TILE[state.size];
    return [
      "import SwiftUI",
      "import CoreImage.CIFilterBuiltins",
      "",
      "/// The grid of the code, one Bool for each module. Error correction H.",
      "func qrModules(for link: String) -> [[Bool]] {",
      "    let filter = CIFilter.qrCodeGenerator()",
      "    filter.message = Data(link.utf8)",
      '    filter.correctionLevel = "H"',
      "    guard let output = filter.outputImage,",
      "          let image = CIContext().createCGImage(output, from: output.extent) else { return [] }",
      "    let side = image.width // Core Image draws one point for each module",
      "    var pixels = [UInt8](repeating: 255, count: side * side)",
      "    pixels.withUnsafeMutableBytes { buffer in",
      "        let context = CGContext(data: buffer.baseAddress, width: side, height: side,",
      "                                bitsPerComponent: 8, bytesPerRow: side,",
      "                                space: CGColorSpaceCreateDeviceGray(),",
      "                                bitmapInfo: CGImageAlphaInfo.none.rawValue)",
      "        context?.draw(image, in: CGRect(x: 0, y: 0, width: side, height: side))",
      "    }",
      "    // Cut the empty edge: the first dark module is the corner of the first eye.",
      "    guard let first = pixels.firstIndex(where: { $0 < 128 }) else { return [] }",
      "    let edge = first / side",
      "    return (edge..<side - edge).map { row in",
      "        (edge..<side - edge).map { pixels[row * side + $0] < 128 }",
      "    }",
      "}",
      "",
      "struct HalaQRCode: View {",
      "    let link: String",
      `    var showLogo = ${state.logo}`,
      "    @State private var modules: [[Bool]] = []",
      "",
      "    var body: some View {",
      "        Canvas { context, size in",
      "            let n = modules.count",
      "            guard n > 0 else { return }",
      "            let m = size.width / CGFloat(n)",
      "            let pad = CGFloat(n) * 0.26",
      "            let logo = (CGFloat(n) - pad) / 2...(CGFloat(n) + pad) / 2",
      "            func isEye(_ row: Int, _ col: Int) -> Bool {",
      "                (row < 7 && (col < 7 || col >= n - 7)) || (row >= n - 7 && col < 7)",
      "            }",
      "            for row in 0..<n {",
      "                for col in 0..<n where modules[row][col] && !isEye(row, col) {",
      "                    let x = CGFloat(col) + 0.5, y = CGFloat(row) + 0.5",
      "                    if showLogo && logo.contains(x) && logo.contains(y) { continue }",
      "                    let dot = CGRect(x: (x - 0.42) * m, y: (y - 0.42) * m, width: 0.84 * m, height: 0.84 * m)",
      '                    context.fill(Path(ellipseIn: dot), with: .color(Color(.qrModule)))',
      "                }",
      "            }",
      "            for (col, row) in [(0, 0), (n - 7, 0), (0, n - 7)] {",
      "                let eye = CGRect(x: CGFloat(col) * m, y: CGFloat(row) * m, width: 7 * m, height: 7 * m)",
      "                var ring = Path(roundedRect: eye, cornerRadius: 1.8 * m)",
      "                ring.addPath(Path(roundedRect: eye.insetBy(dx: m, dy: m), cornerRadius: m))",
      '                context.fill(ring, with: .color(Color(.qrEye)), style: FillStyle(eoFill: true))',
      "                let centre = Path(roundedRect: eye.insetBy(dx: 2 * m, dy: 2 * m), cornerRadius: 0.9 * m)",
      '                context.fill(centre, with: .color(Color(.qrEyeCentre)))',
      "            }",
      "        }",
      `        .frame(width: ${t.code}, height: ${t.code})`,
      "        .overlay {",
      "            if showLogo {",
      `                Image("HalaMark").resizable().scaledToFit().frame(width: ${t.mark}, height: ${t.mark})`,
      "            }",
      "        }",
      `        .padding(${t.pad})`,
      `        .background(Color(.qrSurface), in: RoundedRectangle(cornerRadius: ${t.radius}))`,
      "        .task(id: link) { modules = qrModules(for: link) }",
      "        .accessibilityElement(children: .ignore)",
      '        .accessibilityLabel(Text("QR code for \\(link)"))',
      "        .accessibilityAddTraits(.isImage)",
      "    }",
      "}",
      "",
      `HalaQRCode(link: "${DATA}")`,
      state.pos ? "    .environment(\\.colorScheme, .light) // a POS scanner reads the light code" : null,
    ].filter((line) => line != null).join("\n");
  }

  function androidQr() {
    const t = TILE[state.size];
    return [
      "// Needs com.google.zxing:core",
      "@Composable",
      `fun HalaQrCode(link: String, modifier: Modifier = Modifier, showLogo: Boolean = ${state.logo}) {`,
      "    val modules = remember(link) { Encoder.encode(link, ErrorCorrectionLevel.H).matrix }",
      "    val label = stringResource(R.string.qr_code_for, link)",
      "    val colors = HalaTheme.colors",
      "    Box(",
      "        modifier = modifier",
      `            .background(colors.qrSurface, RoundedCornerShape(${t.radius}.dp))`,
      `            .padding(${t.pad}.dp)`,
      "            .semantics { contentDescription = label; role = Role.Image },",
      "        contentAlignment = Alignment.Center,",
      "    ) {",
      `        Canvas(Modifier.size(${t.code}.dp)) {`,
      "            val n = modules.width",
      "            val m = size.width / n",
      "            val pad = n * 0.26f",
      "            val logo = (n - pad) / 2..(n + pad) / 2",
      "            fun isEye(row: Int, col: Int) =",
      "                (row < 7 && (col < 7 || col >= n - 7)) || (row >= n - 7 && col < 7)",
      "            for (row in 0 until n) for (col in 0 until n) {",
      "                if (modules.get(col, row).toInt() != 1 || isEye(row, col)) continue",
      "                val x = col + 0.5f",
      "                val y = row + 0.5f",
      "                if (showLogo && x in logo && y in logo) continue",
      "                drawCircle(colors.qrModule, radius = 0.42f * m, center = Offset(x * m, y * m))",
      "            }",
      "            for ((col, row) in listOf(0 to 0, n - 7 to 0, 0 to n - 7)) {",
      "                fun box(inset: Float, corner: Float) = RoundRect(",
      "                    Rect(Offset((col + inset) * m, (row + inset) * m), Size((7 - 2 * inset) * m, (7 - 2 * inset) * m)),",
      "                    CornerRadius(corner * m),",
      "                )",
      "                val ring = Path().apply {",
      "                    fillType = PathFillType.EvenOdd",
      "                    addRoundRect(box(0f, 1.8f))",
      "                    addRoundRect(box(1f, 1f))",
      "                }",
      "                drawPath(ring, colors.qrEye)",
      "                drawPath(Path().apply { addRoundRect(box(2f, 0.9f)) }, colors.qrEyeCentre)",
      "            }",
      "        }",
      `        if (showLogo) Image(painterResource(R.drawable.hala_mark), contentDescription = null, Modifier.size(${t.mark}.dp))`,
      "    }",
      "}",
      "",
      state.pos ? "// A POS scanner reads the light code" : null,
      state.pos ? `HalaTheme(darkTheme = false) { HalaQrCode("${DATA}") }` : `HalaQrCode("${DATA}")`,
    ].filter((line) => line != null).join("\n");
  }

  const IOS = {
    qr: iosQr,
    scan: () => [
      "struct ScanToPay: View {",
      "    let payment: Payment",
      "",
      "    var body: some View {",
      "        VStack(spacing: 16) {",
      '            Image("HalaWordmark").resizable().scaledToFit().frame(height: 40).accessibilityHidden(true)',
      "            VStack(spacing: 2) {",
      '                Text("Scan to pay").font(.halaTitleMedium)',
      '                Text(payment.merchant).font(.halaBodySmall).foregroundStyle(Color(.textSecondary))',
      "            }",
      "            HalaAmountText(payment.amount, size: .large)",
      "            HalaQRCode(link: payment.link.absoluteString) // see QR code",
      `                .overlay(RoundedRectangle(cornerRadius: 24).strokeBorder(Color(.borderDefault)))${state.pos ? "\n                .environment(\\.colorScheme, .light) // a POS scanner reads the light code" : ""}`,
      '            Text(verbatim: "hala.link/khamis-64").font(.halaMonoCaption).foregroundStyle(Color(.textSecondary))',
      "        }",
      "        .padding([.top, .horizontal], 24)",
      "        .padding(.bottom, 20)",
      '        .background(Color(.backgroundPrimary), in: RoundedRectangle(cornerRadius: 28))',
      "    }",
      "}",
    ].join("\n"),
    chip: () => [
      "struct LinkChip: View {",
      "    let link: URL // https://hala.link/trf-88213",
      "    var onCopy: () -> Void // show the Link copied toast",
      "",
      "    var body: some View {",
      "        Button {",
      "            UIPasteboard.general.url = link",
      "            onCopy()",
      "        } label: {",
      "            HStack(spacing: 10) {",
      '                Image("HalaAppIcon").resizable().frame(width: 32, height: 32)',
      '                let domain = Text(verbatim: "\\(link.host() ?? "")/").foregroundStyle(Color(.textSecondary))',
      '                let slug = Text(verbatim: link.lastPathComponent).fontWeight(.medium)',
      '                Text("\\(domain)\\(slug)")',
      state.copy ? '                Image("copy").frame(width: 36, height: 36)' : null,
      "            }",
      "            .font(.halaMonoBody)",
      "            .padding(6)",
      '            .background(Color(.actionSoft), in: Capsule())',
      "        }",
      "        .buttonStyle(.plain)",
      '        .accessibilityLabel("Copy link")',
      "        .accessibilityValue(Text(verbatim: link.absoluteString))",
      "    }",
      "}",
    ].filter((line) => line != null).join("\n"),
    card: () => [
      "// Share opens the system share sheet. ShareLink needs iOS 16.",
      "HStack(spacing: 10) {",
      "    ShareLink(item: link, subject: Text(merchant)) {",
      '        Label("Share link", image: "export")',
      "    }",
      "    .buttonStyle(HalaButtonStyle(variant: .primary, size: .m))",
      "",
      "    Button { showsQR = true } label: {",
      '        Label("Show QR", image: "scan")',
      "    }",
      "    .buttonStyle(HalaButtonStyle(variant: .secondary, size: .m))",
      "}",
      ".sheet(isPresented: $showsQR) {",
      "    ScanToPay(payment: payment)",
      "        .presentationDetents([.large])",
      "}",
    ].join("\n"),
    preview: () => [
      "// Nothing to draw in the app: Messages reads the Open Graph tags of the link.",
      "// The share sheet can show the same title before the link is sent.",
      "ShareLink(",
      "    item: link,",
      '    preview: SharePreview("Pay \\(merchant)", image: Image("HalaAppIcon"))',
      ")",
    ].join("\n"),
  };

  const ANDROID = {
    qr: androidQr,
    scan: () => [
      "@Composable",
      "fun ScanToPay(payment: Payment, modifier: Modifier = Modifier) {",
      "    val colors = HalaTheme.colors",
      "    Column(",
      "        modifier = modifier",
      "            .background(colors.backgroundPrimary, RoundedCornerShape(28.dp))",
      "            .padding(start = 24.dp, top = 24.dp, end = 24.dp, bottom = 20.dp),",
      "        horizontalAlignment = Alignment.CenterHorizontally,",
      "        verticalArrangement = Arrangement.spacedBy(16.dp),",
      "    ) {",
      "        Image(painterResource(R.drawable.hala_wordmark), contentDescription = null, Modifier.height(40.dp))",
      "        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(2.dp)) {",
      "            Text(stringResource(R.string.scan_to_pay), style = HalaTheme.typography.titleMedium)",
      "            Text(payment.merchant, style = HalaTheme.typography.bodySmall, color = colors.textSecondary)",
      "        }",
      "        HalaAmountText(payment.amount, size = HalaAmountSize.L)",
      state.pos ? "        HalaTheme(darkTheme = false) { // a POS scanner reads the light code" : null,
      `${state.pos ? "    " : ""}        HalaQrCode( // see QR code`,
      `${state.pos ? "    " : ""}            payment.link,`,
      `${state.pos ? "    " : ""}            Modifier.border(1.dp, HalaTheme.colors.borderDefault, RoundedCornerShape(24.dp)),`,
      `${state.pos ? "    " : ""}        )`,
      state.pos ? "        }" : null,
      '        Text("hala.link/khamis-64", style = HalaTheme.typography.monoCaption, color = colors.textSecondary)',
      "    }",
      "}",
    ].filter((line) => line != null).join("\n"),
    chip: () => [
      "@Composable",
      "fun LinkChip(domain: String, slug: String, onCopied: () -> Unit) {",
      "    val clipboard = LocalClipboard.current",
      "    val scope = rememberCoroutineScope()",
      "    Surface(",
      "        onClick = {",
      "            scope.launch {",
      '                val clip = ClipData.newPlainText("Hala link", "https://$domain/$slug")',
      "                clipboard.setClipEntry(clip.toClipEntry())",
      "                // Android 13 and later show their own message, so show the toast only before that.",
      "                if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.S_V2) onCopied()",
      "            }",
      "        },",
      "        shape = CircleShape,",
      "        color = HalaTheme.colors.actionSoft,",
      "    ) {",
      "        Row(",
      "            Modifier.padding(6.dp),",
      "            horizontalArrangement = Arrangement.spacedBy(10.dp),",
      "            verticalAlignment = Alignment.CenterVertically,",
      "        ) {",
      "            Image(painterResource(R.drawable.hala_app_icon), contentDescription = null, Modifier.size(32.dp))",
      "            Text(",
      "                buildAnnotatedString {",
      '                    withStyle(SpanStyle(color = HalaTheme.colors.textSecondary)) { append("$domain/") }',
      "                    withStyle(SpanStyle(fontWeight = FontWeight.Medium)) { append(slug) }",
      "                },",
      "                style = HalaTheme.typography.monoBody.copy(textDirection = TextDirection.Ltr),",
      "            )",
      state.copy ? "            Box(Modifier.size(36.dp), contentAlignment = Alignment.Center) {" : null,
      state.copy ? "                Icon(painterResource(R.drawable.copy), stringResource(R.string.copy_link), Modifier.size(16.dp))" : null,
      state.copy ? "            }" : null,
      "        }",
      "    }",
      "}",
    ].filter((line) => line != null).join("\n"),
    card: () => [
      "// Share opens the Android Sharesheet.",
      "val context = LocalContext.current",
      "Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {",
      "    HalaButton(",
      "        text = stringResource(R.string.share_link),",
      "        variant = HalaButtonVariant.Primary,",
      "        leadingIcon = R.drawable.export,",
      "        modifier = Modifier.weight(1f),",
      "        onClick = {",
      "            val send = Intent(Intent.ACTION_SEND).apply {",
      '                type = "text/plain"',
      "                putExtra(Intent.EXTRA_TEXT, link)",
      "                putExtra(Intent.EXTRA_TITLE, merchant)",
      "            }",
      "            context.startActivity(Intent.createChooser(send, null))",
      "        },",
      "    )",
      "    HalaButton(",
      "        text = stringResource(R.string.show_qr),",
      "        variant = HalaButtonVariant.Secondary,",
      "        leadingIcon = R.drawable.scan,",
      "        modifier = Modifier.weight(1f),",
      "        onClick = { showQr = true }, // opens Scan to pay",
      "    )",
      "}",
    ].join("\n"),
    preview: () => [
      "// Nothing to draw in the app: chat apps read the Open Graph tags of the link.",
      "// EXTRA_TITLE gives the Sharesheet the same title before the link is sent.",
      "val send = Intent(Intent.ACTION_SEND).apply {",
      '    type = "text/plain"',
      "    putExtra(Intent.EXTRA_TEXT, link)",
      '    putExtra(Intent.EXTRA_TITLE, "Pay $merchant")',
      "}",
      "context.startActivity(Intent.createChooser(send, null))",
    ].join("\n"),
  };

  const ar = () => (state.lang === "ar" ? ', lang: "ar"' : "");
  const WEB = {
    qr: () => `createQrCode({\n  data: "${DATA}",\n  size: "${state.size}",${state.logo ? "" : "\n  logo: false,"}${state.pos ? "\n  light: true, // a POS scanner reads the light code" : ""}\n});`,
    scan: () => `createScanToPay({\n  merchant: "Khamis Arabia Trading",\n  amount: 64,\n  link: { domain: "hala.link", slug: "khamis-64" },${state.pos ? "\n  light: true, // a POS scanner reads the light code" : ""}${state.lang === "ar" ? '\n  lang: "ar",' : ""}\n});`,
    chip: () => `createLinkChip({ domain: "hala.link", slug: "trf-88213"${state.copy ? "" : ", showCopy: false"}${ar()} });`,
    card: () => `createPaymentLinkCard({\n  merchant: "Khamis Arabia Trading",\n  expiry: "Expires in 24h",\n  domain: "hala.link",\n  slug: "khamis-64",\n  amount: 64,\n  initials: "KT",\n  onShowQr: (link) => openScanToPay(link),${state.lang === "ar" ? '\n  lang: "ar",' : ""}\n});`,
    preview: () => [
      "<!-- On the page behind the link. The image is Link preview exported at 1200 × 630. -->",
      '<meta property="og:title" content="Pay Al Baik · Olaya">',
      '<meta property="og:description" content="Pay securely with Hala">',
      '<meta property="og:url" content="https://hala.link/albaik-64">',
      '<meta property="og:image" content="https://hala.link/albaik-64/preview.png">',
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">',
      '<meta property="og:image:alt" content="Pay Al Baik · Olaya, 64.00 riyals">',
    ].join("\n"),
  };
  const snippets = () => ({ web: WEB[state.part](), ios: IOS[state.part](), android: ANDROID[state.part]() });
  const codeNotes = {
    web: "Real API from components/qr/qr.js. Link preview is an image, so its web code is the Open Graph tags.",
    ios: "Uses Apple's own parts: Core Image, Canvas, ShareLink and UIPasteboard. Names that start with Hala are suggested, not confirmed by the iOS developer.",
    android: "Uses ZXing for the grid, Compose Canvas and the Android Sharesheet. Names that start with Hala are suggested, not confirmed by the Android developer.",
  };

  build({
    page: "qr-links",
    title: "QR & links",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=6205-147645`,
    source: `${REPO}/components/qr`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function props() {
        const choose = (label, options, key, value, read) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([id, text]) => ({ value: id, label: text })), value, onChange: (next) => { state[key] = read ? read(next) : next; if (key === "part") props(); draw(true); } }));
          return row;
        };
        const onOff = (label, key) => choose(label, [["off", "Off"], ["on", "On"]], key, state[key] ? "on" : "off", (next) => next === "on");
        api.props.replaceChildren(...[
          choose("Part", PARTS, "part", state.part),
          state.part === "qr" && choose("Size", [["s", "S"], ["m", "M"], ["l", "L"]], "size", state.size),
          state.part === "qr" && onOff("Show logo", "logo"),
          ["qr", "scan"].includes(state.part) && onOff("Light code for POS", "pos"),
          state.part === "chip" && onOff("Show copy", "copy"),
        ].filter(Boolean));
      }

      const draw = atWork("qr-links", state, api, () => codeTab.refresh());

      const lineList = (items) => {
        const list = el("div", "studio-rows");
        items.forEach(([head, text]) => {
          const row = el("div");
          row.append(el("b", "", head), el("span", "", text));
          list.append(row);
        });
        return list;
      };
      const rows = (title, sub, items) => {
        const block = section(title, sub);
        block.append(lineList(items));
        return block;
      };

      const parts = section("Parts", "When and where each part is used.");
      parts.append(table(["Part", "When", "Where"], [
        ["QR code", "Any time people pay or connect by scanning.", "Inside Scan to pay, payment link screens and receipts. Always on its own tile."],
        ["Scan to pay", "A screen, receipt or printout that asks someone to pay by scanning.", "Success and payment link screens, receipts, POS displays, print (A6 or table tent)."],
        ["Link chip", "Showing a short link that people may copy.", "Receipt card, transaction detail, payment link list rows."],
        ["Payment link card", "After a payment link is created, or when viewing one.", "Payment link success screen, link detail sheet, merchant dashboard."],
        ["Link preview", "The image shown when a payment link is shared on WhatsApp, iMessage or email.", "Open Graph image for hala.link pages."],
      ]), lineList([
        ["Where it goes", "Web: the merchant dashboard, payment link lists and receipts. Mobile: the screen after a payment link is created, then Scan to pay full screen."],
        ["Anatomy", "QR code: tile, dots, three eyes and the Hala mark. Scan to pay: wordmark, title, merchant, amount, code and link. Link chip: app icon, link and copy icon. Payment link card: avatar, merchant, expiry, amount, link with copy, Share link and Show QR."],
        ["Use something else", "A link to another page is a Link. A finished payment is a Receipt. A document to scan is File upload."],
      ]));

      const dodont = section("Do and don't", "Habits that keep codes scannable and links easy to trust.");
      const onTile = el("div", "qrd-poster");
      onTile.append(window.createQrCode({ data: DATA, size: "s" }));
      const noTile = el("div", "qrd-poster");
      noTile.append(window.createQrCode({ data: DATA, size: "s" }));
      noTile.firstChild.classList.add("qrd-no-tile");
      dodont.append(doDont(
        ["Keep the QR on its own tile with the margin around it. In dark mode use the inverted code; at a POS scanner show the light one.", onTile],
        ["Place the code straight on a background without its tile, or invert it by hand instead of using the dark mode tokens.", noTile],
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Keep the Hala mark at most a quarter of the code, with error correction H."],
        [false, "Add gradients, stretch the code, or recolour the modules."],
        [true, "Show links as hala.link/<merchant>-<ref> in Hala Mono, left to right in Arabic too."],
        [false, "Show raw long URLs, or slugs with 0/O and 1/l that people misread."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(parts, dodont);

      const code = (text) => ({ text, code: true });
      const codeSection = section("Code", "The snippet follows the part and the options chosen at the top of the page.");
      codeSection.append(codeTab);
      const text = ["localized string", code("stringResource")];
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it. The iOS and Android names are the ones in the snippets above.");
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web", "iOS", "Android"], [
        ["QR code", "Size", "S, M, L", "S (m in the code)", code("createQrCode({ size: s | m | l })"), code(".frame(width:height:)"), code("Modifier.size()")],
        ["QR code", "Show logo", "On, Off", "On", code("logo: false"), code("showLogo:"), code("showLogo =")],
        ["Scan to pay", "Title", "Text, English and Arabic", "Scan to pay", code("createScanToPay({ title })"), ...text],
        ["Scan to pay", "Merchant", "Text, English and Arabic", "Al Baik · Olaya", code("merchant"), code("payment.merchant"), code("payment.merchant")],
        ["Scan to pay", "Link", "Text", "hala.link/albaik-64", code("link: { domain, slug }"), code("payment.link"), code("payment.link")],
        ["Link chip", "Domain, Slug", "Text", "hala.link/, albaik-64", code("createLinkChip({ domain, slug })"), code("link:"), code("domain =, slug =")],
        ["Link chip", "Show copy", "On, Off", "On", code("showCopy: false"), "Leave the icon out", "Leave the icon out"],
        ["Payment link card", "Merchant", "Text, English and Arabic", "Al Baik · Olaya", code("createPaymentLinkCard({ merchant })"), code("merchant"), code("merchant")],
        ["Payment link card", "Expiry", "Text, English and Arabic", "Expires in 24h", code("expiry"), ...text],
        ["Payment link card", "Domain, Slug", "Text", "hala.link/, albaik-64", code("domain, slug"), code("link"), code("link")],
        ["Link preview", "Title", "Text, English and Arabic", "Pay Al Baik · Olaya", code("createLinkPreview({ title }), or og:title"), code("SharePreview"), code("Intent.EXTRA_TITLE")],
        ["All but QR code", "Direction", "LTR, RTL", "LTR", code('lang: "ar"'), code("layoutDirection"), code("LayoutDirection")],
        ["Not in Figma", "Data, amount", "The full link, a number", "", code("data, amount"), code("link:, payment.amount"), code("link =, payment.amount")],
        ["Not in Figma", "Light code for POS", "On, Off", "Off", code("light: true"), code(".environment(\\.colorScheme, .light)"), code("HalaTheme(darkTheme = false)")],
      ]));
      const platforms = rows("Platform notes", "What each platform does its own way.", [
        ["Web", "Share uses the system share sheet where the browser has one, and copies the link where it does not. Show QR opens Scan to pay under the card, unless onShowQr opens it somewhere else."],
        ["iOS", "Use Core Image only for the grid of modules, then draw it with the Hala rules. Share is ShareLink, so people get the system share sheet. Copy shows the Link copied toast."],
        ["Android", "Use ZXing only for the grid. Share is an ACTION_SEND intent in the system Sharesheet. Android 13 and later confirm a copy themselves, so the toast is only for Android 12L and earlier."],
      ]);
      panes.code.append(codeSection, mapping, platforms);

      const same = { text: "✓", className: "studio-ok" };
      const specs = section("Sizes", "Points on screen. S is for cards and lists, M for Scan to pay, L for full screen and print. Figma is the source of truth.");
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["QR code S", "Tile 136, code 112, padding 12, radius 16", code("--qr-tile-s, --qr-pad-s, --qr-radius-s"), same],
        ["QR code M", "Tile 224, code 192, padding 16, radius 24", code("--qr-tile-m, --qr-pad-m, --qr-radius-m"), same],
        ["QR code L", "Tile 312, code 272, padding 20, radius 28", code("--qr-tile-l, --qr-pad-l, --qr-radius-l"), same],
        ["Scan to pay", "272 wide, padding 24 / 24 / 20, gap 16, radius 28", code("--qr-scan-width, --space-24, --space-16"), same],
        ["Link chip", "48 high, padding 6, gap 10, app icon 32, copy area 36", code("--qr-chip-height, --action-soft"), same],
        ["Payment link card", "360 wide or the width of the phone, padding 20, gap 16, radius 24, link field 48 with radius 14", code("--qr-card-width, --radius-control"), same],
        ["Link preview", "320 × 168, padding 20 / 22, gap 8, radius 12, exported at 1200 × 630", code("--qr-preview-width, --qr-preview"), same],
      ]));
      specs.lastElementChild.classList.add("qrd-spec-parts");
      const drawing = section("How the code is drawn", "All sizes are in modules (m): the width of the code divided by the modules on one side.");
      drawing.append(table(["Piece", "Rule"], [
        ["Data", "Only the short link as a full URL. No payment data and no tracking parameters."],
        ["Encoding", "QR Model 2, error correction H (30%), byte mode. The encoder picks the version and the mask. The sample is version 4, 33 × 33 modules."],
        ["Dots", "Each dark module is a circle of 0.84 m in the centre of its cell. Dots never join."],
        ["Eyes", "Ring 7 m with radius 1.8 m and a 5 m hole with radius 1 m. Centre 3 m with radius 0.9 m."],
        ["Logo", "Pad 26% of the code with a radius of 28% of the pad. The Hala mark is 80% of the pad. No dots under it."],
        ["Quiet zone", "The tile padding. Never less than 2 m."],
        ["Smallest size", "136 on screen, 2.5 cm in print."],
      ]));
      const colours = section("Colours", "The tile, the dots and the eyes change with the theme. The light set is always there for POS scanners.");
      colours.append(table(["Token", "Light", "Dark", "Web", "Match"], [
        ["qr/surface", "#FFFFFF", "#0C1F1A", code("--qr-surface"), same],
        ["qr/module", "#0C1F1A", "#FFFFFF", code("--qr-module"), same],
        ["qr/eye", "#0B8F6E", "#40B39A", code("--qr-eye"), same],
        ["qr/eye-centre", "#0C1F1A", "#40B39A", code("--qr-eye-centre"), same],
      ]));
      panes.specs.append(specs, drawing, colours);

      const small = (extra) => window.createQrCode({ data: DATA, size: "s", ...extra });
      const inked = el("div");
      inked.dataset.theme = "dark";
      inked.append(small());
      const read = (part) => `“${part.getAttribute("aria-label")}”`;
      const chip = window.createLinkChip({});
      const ringed = window.createLinkChip({});
      ringed.classList.add("qrd-ax-focus");
      const copy = () => window.createButton({ variant: "ghost", size: "sm", icon: "copy", iconOnly: true, ariaLabel: "Copy link" });
      const card = window.createPaymentLinkCard({});
      const show = card.querySelector("[aria-expanded]");
      const inks = [["Dots", "--qr-module", "--qr-surface", 3, "●"], ["Eyes", "--qr-eye", "--qr-surface", 3, "●"], ["Domain", "--text-secondary", "--action-soft", 4.5, "hala.link/"], ["Slug", "--text-primary", "--action-soft", 4.5, "albaik-64"]];
      panes.accessibility.append(access("Scanning, copying and screen readers.", [
        ["Screen readers", "The code is one image with a name. The same link is always written under it or beside it, for people who cannot scan.",
          [[small(), "Accessible name", read(small())]]],
        ["Dark mode", "The code inverts: white dots and green eyes on an ink tile. Some POS and older in-app scanners cannot read that, so show the light code when a phone is held up to one.",
          [[inked, "In the dark theme", "Inverted"], [small({ light: true }), "At a POS scanner", "Always light"]], { stack: true }],
        ["Link chip", "The whole chip is one button, 48 high. It says Copy link and the address, then a toast confirms it.",
          [[chip, "Accessible name", read(chip)]], { stack: true }],
        ["Focus (web)", "Tab reaches the chip, and Enter or Space copies the link. The focus ring is always visible.",
          [[ringed, "Focus ring", "2 px, always visible"]], { stack: true }],
        ["Payment link card", "Share link and Show QR are normal buttons, 44 high. Show QR tells screen readers if the code is open.",
          [[card, "Show QR, closed", `aria-expanded="${show.getAttribute("aria-expanded")}"`]], { stack: true }],
        ["Arabic", "The card starts from the right. The code, the amount and the link never mirror.",
          [[arabic(window.createPaymentLinkCard({ lang: "ar" })), "العربية", "The avatar is on the right"]], { stack: true }],
        ["Touch target", "The copy button in the card is 36 wide. In the apps it keeps a larger tap area. The dashed box is the area a finger can hit.",
          [[target(copy(), "ios"), "iOS", "44 × 44 pt"], [target(copy(), "android"), "Android", "48 × 48 dp"]]],
        ["Before release", "Scan every new code with the iPhone camera, an Android camera and a POS scanner, at size S from about 30 cm in low light. It must open the exact link.",
          [[small(), "Smallest size", "136 on screen, 2.5 cm in print"]]],
        ["Contrast", "Measured from the tokens. Words need 4.5 : 1 and the parts of the code 3 : 1.",
          ["light", "dark"].flatMap((theme) => inks.map(([name, ink, fill, need, sample]) =>
            contrast({ text: ink, fill, theme, need, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample }))),
          { wide: true, columns: 4 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The payment link in the screen at the top belongs to Khamis Arabia Trading, the company of the dashboard."],
       ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Docs", "Accessibility is now a set of cards with real parts, and there is a drawn do and don't. Where it goes, the Figma defaults, iOS and Android names, and a check of each size against Figma are new."],
        ["2026-12-24", "Code", "Show QR tells screen readers that the code is closed before the first press."],
        ["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
        ["2026-12-22", "Fix", "The web encoder wrote part of the code in the wrong place, so no camera could read it. Codes now scan in light and dark."],
        ["2026-12-22", "Code", "Link chip and Link preview use the Hala app icon. Payment link card uses the Avatar, the slug stands out from the domain, Share opens the system share sheet and Show QR opens Scan to pay."],
        ["2026-12-22", "Docs", "Page rebuilt with the studio phone, the Figma order and the drawing rules for developers. The iOS and Android code now draws the real Hala code."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Confirm & auth */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createConfirmDialog) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    part: "dialog",
    step: "review",
    approver: true,
    wallet: "apple",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const PARTS = [["dialog", "Confirm dialog"], ["biometric", "Biometric confirm"], ["wallet", "Wallet badge"], ["waiting", "Waiting for approval"]];

  const lines = (list) => list.filter((line) => line != null).join("\n");
  const ar = () => state.lang === "ar";

  const WEB = {
    dialog: () => lines([
      "const dialog = createConfirmDialog({",
      "  contained: false, // over the whole page",
      "  open: false,",
      state.step === "verify" ? '  step: "verify",' : null,
      ar() ? '  recipient: "شركة المراعي للتوريد",' : '  recipient: "Almarai Supply Co.",',
      ar() ? '  from: "الحساب الرئيسي \\u200e•• 7519",' : '  from: "Main account •• 7519",',
      ar() ? '  purpose: "دفعة مورّد",' : '  purpose: "Supplier payment",',
      `  amount: ${state.approver ? 8250 : 3500},`,
      "  fee: 0,",
      state.approver ? "  limit: 5000, // over it, the notice names the approver" : "  limit: 5000, // under it, no notice",
      state.approver ? (ar() ? '  approver: "فيصل أ.",' : '  approver: "Faisal A.",') : null,
      ar() ? '  lang: "ar",' : null,
      "  async onConfirm(box, code) {",
      "    const result = await confirmTransfer(code); // your server checks the code",
      "    if (result.ok) box.setOpen(false);",
      "    else box.showCodeError(result.message);",
      "  },",
      "});",
      "document.body.append(dialog);",
      "",
      "// The Send button opens it. Focus moves in, and goes back when it closes.",
      'send.addEventListener("click", () => dialog.setOpen(true));',
    ]),
    biometric: () => lines([
      "// The web confirms with a code in the Confirm dialog, not with Face ID or fingerprint.",
      "// This button is for screens inside the app:",
      `createBiometricConfirm({ platform: "ios"${ar() ? ', lang: "ar"' : ""}, onConfirm: startFaceId });`,
      `createBiometricConfirm({ platform: "android"${ar() ? ', lang: "ar"' : ""}, onConfirm: startFingerprint });`,
    ]),
    wallet: () => lines([
      "// Placeholder. Before release, swap it for the official button from Apple or Google.",
      `createWalletBadge({ wallet: "${state.wallet}"${ar() ? ', lang: "ar"' : ""}, onAdd: addCard });`,
    ]),
    waiting: () => lines([
      "createWaitingApproval({",
      ar() ? '  approver: "فيصل أ.",' : '  approver: "Faisal A.",',
      "  amount: 8250,",
      ar() ? '  time: "19 أكتوبر، 12:41",' : '  time: "19 Oct, 12:41",',
      ar() ? '  lang: "ar",' : null,
      "  onBack: () => openTransfers(),",
      "});",
    ]),
  };

  const IOS = {
    dialog: () => lines([
      "// iPhone and iPad confirm on the review screen, not in a dialog.",
      "struct ReviewTransferView: View {",
      "    let transfer: Transfer",
      "    var onConfirmed: () -> Void",
      "    @State private var asksForPIN = false",
      "",
      "    var body: some View {",
      "        ScrollView {",
      "            VStack(spacing: 16) {",
      "                HalaReceiptCard(transfer: transfer) {",
      "                    BiometricConfirmButton( // see Biometric confirm",
      "                        onConfirmed: onConfirmed,",
      "                        onUsePIN: { asksForPIN = true }",
      "                    )",
      "                }",
      state.approver ? "                if let approver = transfer.approver { // the amount is over the limit" : null,
      state.approver ? "                    HalaInlineAlert(" : null,
      state.approver ? '                        title: "Second approval needed",' : null,
      state.approver ? "                        message: transfer.approvalNotice(for: approver)," : null,
      state.approver ? "                        tone: .info" : null,
      state.approver ? "                    )" : null,
      state.approver ? "                }" : null,
      "            }",
      "            .padding(16)",
      "        }",
      '        .background(Color(.backgroundCanvas))',
      '        .navigationTitle("Review transfer")',
      "        .navigationBarTitleDisplayMode(.inline)",
      "        .sheet(isPresented: $asksForPIN) {",
      "            EnterPINView(onConfirmed: onConfirmed)",
      "        }",
      "    }",
      "}",
    ]),
    biometric: () => lines([
      "import LocalAuthentication",
      "import SwiftUI",
      "",
      "// Info.plist needs NSFaceIDUsageDescription, or the app stops when it asks for Face ID.",
      "struct BiometricConfirmButton: View {",
      "    var onConfirmed: () -> Void",
      "    var onUsePIN: () -> Void",
      "    @State private var biometry: LABiometryType = .none",
      "    @State private var isChecking = false",
      "",
      "    var body: some View {",
      "        Button {",
      "            Task { await confirm() }",
      "        } label: {",
      "            Label(title, image: icon).frame(maxWidth: .infinity)",
      "        }",
      "        .buttonStyle(HalaButtonStyle(variant: .ink, size: .l))",
      "        .disabled(isChecking)",
      "        .onAppear {",
      "            let context = LAContext()",
      "            // biometryType has a value only after this call.",
      "            _ = context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: nil)",
      "            biometry = context.biometryType",
      "        }",
      "    }",
      "",
      "    private var title: LocalizedStringKey {",
      "        switch biometry {",
      '        case .faceID: "Confirm with Face ID"',
      '        case .touchID: "Confirm with Touch ID"',
      '        default: "Confirm with PIN"',
      "        }",
      "    }",
      "",
      "    private var icon: String {",
      "        switch biometry {",
      '        case .faceID: "face-id"',
      '        case .touchID: "fingerprint"',
      '        default: "lock"',
      "        }",
      "    }",
      "",
      "    private func confirm() async {",
      "        isChecking = true",
      "        defer { isChecking = false }",
      "        let context = LAContext() // a new one for every try",
      '        context.localizedFallbackTitle = String(localized: "Use PIN")',
      "        guard context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: nil) else {",
      "            onUsePIN()",
      "            return",
      "        }",
      "        do {",
      "            let confirmed = try await context.evaluatePolicy(",
      "                .deviceOwnerAuthenticationWithBiometrics,",
      '                localizedReason: String(localized: "Confirm this transfer.")',
      "            )",
      "            if confirmed { onConfirmed() }",
      "        } catch let error as LAError",
      "            where [LAError.Code.userCancel, .systemCancel, .appCancel].contains(error.code) {",
      "            // Closed on purpose: stay on the review screen.",
      "        } catch {",
      "            onUsePIN() // Use PIN was tapped, no match, or biometrics are locked",
      "        }",
      "    }",
      "}",
    ]),
    wallet: () => lines([
      "import PassKit",
      "import SwiftUI",
      "",
      "// Apple draws this button and translates it. Needs iOS 16.",
      "// Adding a payment card also needs the card provisioning entitlement from Apple.",
      "struct AddCardToWallet: View {",
      "    let card: Card",
      "    @State private var isAdding = false",
      "    @Environment(\\.colorScheme) private var colorScheme",
      "",
      "    var body: some View {",
      "        if PKAddPaymentPassViewController.canAddPaymentPass(), !card.isInWallet {",
      "            AddPassToWalletButton { isAdding = true }",
      "                .addPassToWalletButtonStyle(colorScheme == .dark ? .blackOutline : .black)",
      "                .frame(height: 52)",
      "                .sheet(isPresented: $isAdding) {",
      "                    AddCardView(card: card) // wraps PKAddPaymentPassViewController",
      "                }",
      "        }",
      "    }",
      "}",
    ]),
    waiting: () => lines([
      "struct WaitingForApprovalView: View {",
      "    let transfer: Transfer",
      "    let approver: String",
      "    var onBackToTransfers: () -> Void",
      "    @AccessibilityFocusState private var isHeroFocused: Bool",
      "",
      "    var body: some View {",
      "        ScrollView {",
      "            VStack(spacing: 24) {",
      "                HalaResultHero(",
      "                    tone: .info,",
      '                    title: "Waiting for approval",',
      "                    message: transfer.waitingMessage(for: approver)",
      "                )",
      "                .accessibilityElement(children: .combine)",
      "                .accessibilityFocused($isHeroFocused)",
      '                HalaProgressChecklist(title: "Approval", steps: transfer.approvalSteps)',
      '                Button("Back to transfers", action: onBackToTransfers)',
      "                    .buttonStyle(HalaButtonStyle(variant: .secondary, size: .m))",
      "            }",
      "            .padding(16)",
      "        }",
      "        .onAppear { isHeroFocused = true } // VoiceOver starts at the result",
      "    }",
      "}",
    ]),
  };

  const ANDROID = {
    dialog: () => lines([
      "// The app confirms on the review screen, not in a dialog.",
      "@OptIn(ExperimentalMaterial3Api::class)",
      "@Composable",
      "fun ReviewTransferScreen(",
      "    transfer: Transfer,",
      "    onBack: () -> Unit,",
      "    onConfirmed: () -> Unit,",
      "    onUsePin: () -> Unit,",
      ") {",
      "    Scaffold(",
      "        containerColor = HalaTheme.colors.backgroundCanvas,",
      "        topBar = {",
      "            TopAppBar(",
      "                title = { Text(stringResource(R.string.review_transfer)) },",
      "                navigationIcon = {",
      "                    IconButton(onClick = onBack) {",
      "                        Icon(painterResource(R.drawable.back), stringResource(R.string.back))",
      "                    }",
      "                },",
      "            )",
      "        },",
      "    ) { padding ->",
      "        Column(",
      "            Modifier",
      "                .padding(padding)",
      "                .verticalScroll(rememberScrollState())",
      "                .padding(16.dp),",
      "            verticalArrangement = Arrangement.spacedBy(16.dp),",
      "        ) {",
      "            HalaReceiptCard(transfer) {",
      "                BiometricConfirmButton(onConfirmed, onUsePin) // see Biometric confirm",
      "            }",
      state.approver ? "            transfer.approver?.let { approver -> // the amount is over the limit" : null,
      state.approver ? "                HalaInlineAlert(" : null,
      state.approver ? "                    title = stringResource(R.string.second_approval_needed)," : null,
      state.approver ? "                    message = transfer.approvalNotice(approver)," : null,
      state.approver ? "                    tone = HalaTone.Info," : null,
      state.approver ? "                )" : null,
      state.approver ? "            }" : null,
      "        }",
      "    }",
      "}",
    ]),
    biometric: () => lines([
      "// Needs androidx.biometric:biometric-compose:1.4.0",
      "@Composable",
      "fun BiometricConfirmButton(",
      "    onConfirmed: () -> Unit,",
      "    onUsePin: () -> Unit,",
      "    modifier: Modifier = Modifier,",
      ") {",
      "    val launcher = rememberAuthenticationLauncher { result ->",
      "        when (result) {",
      "            is AuthenticationResult.Success -> onConfirmed()",
      "            is AuthenticationResult.CustomFallbackSelected -> onUsePin()",
      "            is AuthenticationResult.Error -> when (result.errorCode) {",
      "                // Closed on purpose: stay on the review screen.",
      "                BiometricPrompt.ERROR_USER_CANCELED, BiometricPrompt.ERROR_CANCELED -> Unit",
      "                else -> onUsePin() // nothing enrolled, or locked after too many tries",
      "            }",
      "        }",
      "    }",
      "    val title = stringResource(R.string.confirm_transfer)",
      "    val usePin = stringResource(R.string.use_pin)",
      "    HalaButton(",
      "        text = stringResource(R.string.confirm_with_fingerprint),",
      "        variant = HalaButtonVariant.Ink,",
      "        size = HalaButtonSize.L,",
      "        leadingIcon = R.drawable.fingerprint,",
      "        modifier = modifier.fillMaxWidth(),",
      "        onClick = {",
      "            launcher.launch(",
      "                AuthenticationRequest.biometricRequest(",
      "                    title,",
      "                    AuthenticationRequest.Biometric.Fallback.CustomOption(usePin),",
      "                ) {",
      "                    // Class 3 is the strong level. Pass a CryptoObject when the server checks a signature.",
      "                    setMinStrength(AuthenticationRequest.Biometric.Strength.Class3())",
      "                },",
      "            )",
      "        },",
      "    )",
      "}",
    ]),
    wallet: () => lines([
      "// Google does not allow a redrawn button. Use its own artwork, in the language of the app.",
      "@Composable",
      "fun AddToGoogleWallet(onClick: () -> Unit, modifier: Modifier = Modifier) {",
      "    Image(",
      "        painter = painterResource(R.drawable.add_to_google_wallet), // the file from Google's brand page",
      "        contentDescription = stringResource(R.string.add_to_google_wallet),",
      "        modifier = modifier",
      "            .padding(8.dp) // clear space",
      "            .height(52.dp) // never under 48",
      "            .clickable(role = Role.Button, onClick = onClick),",
      "    )",
      "}",
    ]),
    waiting: () => lines([
      "@Composable",
      "fun WaitingForApprovalScreen(transfer: Transfer, approver: String, onBackToTransfers: () -> Unit) {",
      "    BackHandler(onBack = onBackToTransfers) // Back does not return to the review",
      "    Column(",
      "        Modifier",
      "            .verticalScroll(rememberScrollState())",
      "            .padding(16.dp),",
      "        verticalArrangement = Arrangement.spacedBy(24.dp),",
      "    ) {",
      "        HalaResultHero(",
      "            tone = HalaTone.Info,",
      "            title = stringResource(R.string.waiting_for_approval),",
      "            message = transfer.waitingMessage(approver),",
      "            modifier = Modifier.semantics(mergeDescendants = true) {",
      "                liveRegion = LiveRegionMode.Polite",
      "            },",
      "        )",
      "        HalaProgressChecklist(title = stringResource(R.string.approval), steps = transfer.approvalSteps)",
      "        HalaButton(",
      "            text = stringResource(R.string.back_to_transfers),",
      "            variant = HalaButtonVariant.Secondary,",
      "            size = HalaButtonSize.M,",
      "            modifier = Modifier.fillMaxWidth(),",
      "            onClick = onBackToTransfers,",
      "        )",
      "    }",
      "}",
    ]),
  };
  const snippets = () => ({ web: WEB[state.part](), ios: IOS[state.part](), android: ANDROID[state.part]() });
  const codeNotes = {
    web: "Real API from components/confirm/confirm.js.",
    ios: "Uses Apple's own LocalAuthentication and PassKit. Names that start with Hala are suggested, not confirmed by the iOS developer.",
    android: "Uses the AndroidX Biometric library for Compose. Names that start with Hala are suggested, not confirmed by the Android developer.",
  };

  build({
    page: "confirm-auth",
    title: "Confirm & auth",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4420-121388`,
    source: `${REPO}/components/confirm`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function props() {
        api.props.replaceChildren();
        const choose = (label, options, current, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange }));
          api.props.append(row);
        };
        choose("Part", PARTS, state.part, (value) => { state.part = value; update(); });
        if (state.part === "dialog") {
          if (state.platform === "web") choose("Step", [["review", "Review"], ["verify", "Verify"]], state.step, (value) => { state.step = value; update(); });
          choose("Second approver", [["off", "Off"], ["on", "On"]], state.approver ? "on" : "off", (value) => { state.approver = value === "on"; update(); });
        }
        if (state.part === "wallet" && state.platform === "web") choose("Platform", [["apple", "Apple"], ["google", "Google"]], state.wallet, (value) => { state.wallet = value; update(); });
      }

      const draw = atWork("confirm-auth", state, api, () => codeTab.refresh());
      const update = () => { props(); draw(true); };
      /* The buttons on the screen lead on: to the code, back to the review, and to the wait for Faisal. */
      state.onStep = (step) => { state.step = step; props(); codeTab.refresh(); };
      state.onSent = () => {
        if (state.approver || state.part === "biometric") state.part = "waiting";
        state.step = "review";
        update();
      };
      state.onBack = () => { Object.assign(state, { part: "dialog", step: "review", approver: true }); update(); };

      const rows = (title, sub, items) => {
        const block = section(title, sub);
        const list = el("div", "studio-rows");
        items.forEach(([head, text]) => {
          const row = el("div");
          row.append(el("b", "", head), el("span", "", text));
          list.append(row);
        });
        block.append(list);
        return block;
      };

      const icon = (name) => {
        const set = window.halaIcons;
        const svg = set.createElement(set.icons[name[0].toUpperCase() + name.slice(1)]);
        svg.classList.add("hala-icon");
        svg.setAttribute("aria-hidden", "true");
        return svg;
      };

      const when = rows("When to use", "What this pattern covers and where it goes.", [
        ["Confirm & auth", "The last step before money moves or a card changes: people see what will happen, then prove who they are."],
        ["Where it goes", "Web: a dialog over the page that started the transfer. Mobile: the review screen, with Face ID or fingerprint on the last button. No dialog in the app."],
        ["Anatomy", "Step, title and close button, then a progress bar, the body and two buttons. The body is the summary in Review and the code boxes in Verify."],
        ["Use something else", "A question that moves no money is a plain dialog from Overlays. The whole flow, from the summary to the result, is on Summary & confirm."],
      ]);

      const parts = section("Parts", "When and where each part is used.");
      parts.append(table(["Part", "When", "Where"], [
        ["Confirm dialog", "Moving money on the web: review, then verify with a code.", "Web only. In the App shell overlay with a scrim, over the page that started the transfer."],
        ["Biometric confirm", "Confirming a transfer or a card action in the app.", "Receipt card in Review, and any last confirm button in the app."],
        ["Wallet badge", "Adding a card to the phone wallet.", "Card detail and card-ready screens, under the card."],
        ["Second approver", "A transfer over the approval limit.", "Before the confirm: an info alert in Review. After it: the waiting page."],
        ["Result hero", "After the confirm: sent, waiting, expired or failed.", "At the top of the page or the screen that follows the confirm."],
      ]));

      const stage = (options) => {
        const box = el("div", "cad-stage");
        const dialog = window.createConfirmDialog({ from: window.halaSample.account[options.lang] || window.halaSample.account.en, onCancel: () => {}, ...options });
        box.append(dialog);
        return { box, dialog };
      };

      const dodont = section("Do and don't", "Habits that keep confirmation safe and calm.");
      dodont.append(doDont(
        ["Show the full summary and the approver notice before the final confirm.", stage({ step: "review" }).box],
        ["Tell people about a second approver only after they confirm.", stage({ step: "review", limit: 10000 }).box],
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Use Face ID or fingerprint on the last button and fall back to PIN."],
        [false, "Ask for biometrics and an OTP for the same small action."],
        [true, "Use the official Apple and Google Wallet badges, one per platform."],
        [false, "Show both wallet badges or redraw the brand marks."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(when, parts, dodont);

      const code = (text) => ({ text, code: true });
      const codeSection = section("Code", "The snippet follows the part and the options chosen at the top of the page.");
      codeSection.append(codeTab);
      /* Several names in one cell, so a long list can take a second line. */
      const codes = (...names) => {
        const cell = el("span", "cad-codes");
        names.forEach((name) => cell.append(el("code", "", name), " "));
        return cell;
      };
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web", "iOS", "Android"], [
        ["Confirm dialog", "Step", "Review, Verify", "Review", code("step, setStep()"), "Web only", "Web only"],
        ["Confirm dialog", "Title", "Text", "Review transfer", code("step"), codes(".navigationTitle"), codes("TopAppBar", "title =")],
        ["Confirm dialog", "Title (Arabic)", "Text", "مراجعة التحويل", code("lang"), code("localized string"), code("stringResource")],
        ["Confirm dialog", "Body", "Slot", "Details and notice", codes("recipient,", "from,", "purpose,", "amount,", "fee,", "limit,", "approver"), code("HalaReceiptCard"), code("HalaReceiptCard")],
        ["Button · Ink, L", "Icon", "face-id, fingerprint", "face-id", codes("createBiometricConfirm", "platform"), code("biometryType"), code("leadingIcon =")],
        ["Wallet badge", "Platform", "Apple, Google", "Apple", codes("createWalletBadge", "wallet"), code("AddPassToWalletButton"), code("Image")],
        ["Result hero", "Tone", "Success, Info, Warning, Error", "Success", codes("createResultHero", "tone"), code("tone:"), code("tone =")],
        ["Result hero", "Title", "Text", "Transfer sent", code("title"), code("title:"), code("title =")],
        ["Result hero", "Title (Arabic)", "Text", "تم إرسال التحويل", code("title when lang is ar"), code("localized string"), code("stringResource")],
        ["Result hero", "Body", "Text", "The money will reach the recipient…", code("body"), code("message:"), code("message =")],
        ["Result hero", "Body (Arabic)", "Text", "ستصل الأموال إلى المستفيد…", code("body when lang is ar"), code("localized string"), code("stringResource")],
        ["Result hero", "Show body", "On, Off", "On", code("no body, no line"), code("message:"), code("message =")],
        ["Result hero, Progress checklist", "The waiting page", "You confirmed, Approver, Sent", "Second step current", codes("createWaitingApproval", "approver,", "amount,", "time"), code("steps:"), code("steps =")],
        ["All", "Direction", "LTR, RTL", "LTR", code("lang"), code("layoutDirection"), code("LayoutDirection")],
      ]));
      const platforms = rows("Platform notes", "What each platform does its own way.", [
        ["Web", "A dialog in two steps. Back keeps the code people typed. The code goes to your server from onConfirm; showCodeError shows what went wrong."],
        ["iOS", "No dialog: the review screen has the confirm button. The label follows the device, Face ID or Touch ID. Use PIN opens your own PIN screen. Wallet badge is Apple's AddPassToWalletButton."],
        ["Android", "No dialog: the review screen has the confirm button. The system shows its own biometric sheet, with Use PIN in it. Wallet badge is Google's own artwork."],
        ["iPad app", "Same as iPhone: the review screen, wider."],
        ["Security", "Face ID and fingerprint only prove the person is at the device. For a transfer, sign the request with a key that opens after the check, and let the server verify it."],
      ]);
      panes.code.append(codeSection, mapping, platforms);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      const ok = { text: "✓", className: "studio-ok" };
      specs.append(table(["Spec", "Figma (HALA DNA)", "Code", "Match"], [
        ["Confirm dialog", "480 wide, radius 20, background/primary, Shadow/Modal", code("--radius-20, --background-primary, --shadow-modal"), ok],
        ["Dialog · header", "Padding 20, 12 under it, gap 12. Close button Secondary S", code("--space-20, --space-12"), ok],
        ["Dialog · words", "Step in Caption, text/tertiary. Title in Title/Medium", code("--type-caption-size, --text-tertiary, --type-title-medium-size"), ok],
        ["Dialog · progress", "Progress bar S at 50% and 100%, padding 20 at the sides, 12 under it", code("--space-20, --space-12"), ok],
        ["Dialog · body", "Padding 4 / 20 / 8, gap 12", code("--space-4, --space-20, --space-8, --space-12"), ok],
        ["Dialog · notice", "88 high", "88 high, grows with the text", ok],
        ["Dialog · footer", "Padding 14 / 20 / 20, gap 8. Buttons M, at the end of the row", code("--space-12, --space-2, --space-20, --space-8"), ok],
        ["Code boxes", "6 boxes, 80 high, gap 10, radius 12, Number/Large. They share the width: 65 each in the dialog", code("--size-otp, --radius-12, --type-number-large-size"), ok],
        ["Biometric confirm", "Button Ink L, 52 high, full width in the app", code("createButton({ variant: \"ink\", size: \"lg\" })"), ok],
        ["Wallet badge", "52 high, the width of the card, icon 20, gap 8, background/inverse", code("createButton({ variant: \"ink\", size: \"lg\" })"), ok],
        ["Result hero", "Ring 96, disc 64, icon 28, padding 24 above and below, gap 16", code("--status-info-tint, --status-info-text, --background-primary"), ok],
        ["Result hero · words", "Title/Large, then Body/Regular 8 under it", code("--type-title-large-size, --type-body-regular-size, --space-8"), ok],
        ["Waiting for approval", "Gap 24 between the hero, the checklist and the button", code("--space-24"), ok],
      ]));
      panes.specs.append(specs);

      const first = stage({ step: "review", limit: 10000 });
      const second = stage({ step: "verify" });
      const [digit] = second.dialog.querySelectorAll("input");
      const wrong = stage({ step: "verify" }).dialog;
      wrong.querySelectorAll(".otp-box").forEach((box, index) => {
        box.value = "482910"[index];
        box.dataset.filled = "true";
      });
      wrong.showCodeError("Wrong code. Check it and try again.");
      const wrongCode = wrong.querySelector(".ca-body > *");
      const [cancelButton] = first.dialog.querySelectorAll(".ca-foot button");
      const continueButton = first.dialog.querySelector(".ca-foot button:last-child").cloneNode(true);
      const codeBox = el("div", "cad-ax-box");
      codeBox.append(stage({ step: "verify" }).dialog.querySelector(".otp-box"));
      const errorBox = el("div", "cad-ax-code");
      errorBox.append(wrongCode);
      const small = { block: false };
      const summary = (lang) => {
        const list = stage({ step: "review", limit: 10000, lang }).dialog.querySelector(".ca-body > *");
        return panel(list);
      };
      panes.accessibility.append(access("What this must do for everyone.", [
        ["Focus", "Opening the dialog moves the focus into it. Tab stays inside. Closing returns the focus to the button that opened it.",
          [[first.box, "Screen readers say", `“${first.dialog.querySelector("h2").textContent}”, dialog`]]],
        ["Names and code", "The dialog is named by its title, and each box says its place. The first box asks for the one-time code, so phones and browsers can fill it. A pasted code fills all six boxes.",
          [[second.box, "First box", `“${digit.getAttribute("aria-label")}”, ${digit.autocomplete}`]]],
        ["Closing", "Escape, Cancel and the close button close the dialog. A click outside does not, because money is on the line.",
          [[first.dialog.querySelector(".ca-close").cloneNode(true), "Close button", "“Close”"], [cancelButton.cloneNode(true), "Cancel", "Closes, nothing is sent"]]],
        ["Errors", "A wrong or missing code is read out at once, and the focus goes to the box to fix.",
          [[panel(errorBox), "Error text", `role="${wrongCode.querySelector(".otp-msg").getAttribute("role")}"`]]],
        ["Another way in", "Biometrics always have a PIN next to them. Nobody is locked out when a face or a finger is not read.",
          [[window.createBiometricConfirm({ platform: "ios", ...small }), "iOS", "Use PIN in the prompt"], [window.createBiometricConfirm({ platform: "android", ...small }), "Android", "Use PIN in the sheet"]], { stack: true }],
        ["Touch size", "The boxes and buttons are large on purpose. In the app the confirm button is 52 high, over the 44 pt of iOS and the 48 dp of Android.",
          [[codeBox, "Code box", "65 × 80"], [continueButton, "Dialog buttons", "44 high"]]],
        ["Result", "The title says what happened in words. The icon and its colour only repeat it, so a screen reader skips them.",
          [[window.createResultHero({ tone: "success", title: "Transfer sent", body: "The money will reach the recipient in seconds." }), "Screen readers say", "“Transfer sent”, heading"]]],
        ["Arabic and RTL", "The dialog mirrors. Amounts, account numbers and the code stay left to right.",
          [[arabic(summary("ar")), "العربية", "Numbers stay left to right"]]],
        ["Contrast", "Words need 4.5 : 1. The icon of a result needs 3 : 1.",
          [
            contrast({ text: "--text-tertiary", fill: "--background-primary", label: "Step, Light", sample: "Step 1 of 2" }),
            contrast({ text: "--text-tertiary", fill: "--background-primary", theme: "dark", label: "Step, Dark", sample: "Step 1 of 2" }),
            contrast({ text: "--error", fill: "--background-primary", label: "Wrong code, Light", sample: "Wrong code" }),
            contrast({ text: "--error", fill: "--background-primary", theme: "dark", label: "Wrong code, Dark", sample: "Wrong code" }),
            contrast({ text: "--status-info-text", fill: "--status-info-tint", label: "Approver notice, Light", sample: "Notice" }),
            contrast({ text: "--status-info-text", fill: "--status-info-tint", theme: "dark", label: "Approver notice, Dark", sample: "Notice" }),
            contrast({ text: "--status-success-text", fill: "--background-primary", need: 3, label: "Result icon, Light", sample: icon("check") }),
            contrast({ text: "--status-success-text", fill: "--background-primary", theme: "dark", need: 3, label: "Result icon, Dark", sample: icon("check") }),
          ],
          { wide: true, columns: 4 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "In a narrow dialog the total is smaller, so it stays inside the padding."],
        ["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Docs", "Accessibility is shown on the real dialog, code boxes and buttons, one picture per rule. Usage has every tone of Result hero in English and Arabic, and the Code tab has the defaults and the iOS and Android names."],
        ["2026-12-24", "Code", "The words before the time are إعادة الإرسال خلال, and the dots of an account number stay on the left of the number in Arabic. Same change in Figma."],
        ["2026-12-23", "Code", "The sample IBAN matches its bank, Al Rajhi."],
        ["2026-12-22", "Code", "Confirm dialog matches Figma: the steps, the progress bar, the close button and the sizes. Back keeps the code, and Confirm asks for all six digits."],
        ["2026-12-22", "Code", "Result hero, the waiting page and the alert icons match Figma. Receipt card shows the fingerprint button on Android."],
        ["2026-12-22", "Docs", "Page rebuilt with the studio phone, a Transfers page you can click through, and iOS and Android code from the official guides."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        props();
        draw();
      });
      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();

/* Bank card (Patterns) */
(function () {
  const { build, atWork, el, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.halaBankCard) return;

  const group = window.createButtonGroup;
  const bank = window.halaBankCard;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    part: "details",
    product: "purchase",
    sample: "none",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const PARTS = [["details", "Card details"], ["add", "Add a card"], ["networks", "Networks"], ["list", "Cards in a list"]];
  const PRODUCTS = [["purchase", "Purchase"], ["expense", "Expense"], ["corporate", "Corporate"], ["cash", "Cash"], ["platinum", "Platinum"], ["sdb", "SDB"]];
  const SAMPLES = [["none", "Empty"], ["mada", "mada"], ["visa", "Visa"], ["mastercard", "Mastercard"]];
  const lines = (rows) => rows.filter((row) => row !== null).join("\n");
  const cap = (value) => value[0].toUpperCase() + value.slice(1);

  const WEB = {
    details: () => lines([
      "const details = createCardDetails({",
      `  product: "${state.product}",`,
      `  last4: "${window.halaScreens?.last4?.[state.product] || "3399"}",`,
      state.lang === "ar" ? '  lang: "ar",' : null,
      "  authenticate: () => confirmIdentity(), // your PIN or passkey step, returns true or false",
      "  load: () => fetchCardSecret(card.id), // { number, expiry, cvv, name }, asked for only after that",
      "});",
      "// Hides by itself after 30 s, or when the page goes to the background.",
      "details.hideDetails(); // hide it yourself, for example on sign out",
    ]),
    add: () => lines([
      "const form = createAddCard({",
      state.lang === "ar" ? '  lang: "ar",' : null,
      "  networkOf: (digits) => cardNetworkOf(digits, madaBins), // the BIN list from your processor",
      "  onAdd: ({ number, name, expiry, cvv }) => {",
      "    // Straight to the processor. Never store or log the CVV.",
      "    tokenizeCard({ number, name, expiry, cvv });",
      "  },",
      "});",
    ]),
    networks: () => lines([
      "// mada first. The row follows the reading direction, the marks never mirror.",
      'const marks = ["mada", "visa", "mastercard"].map((network) =>',
      '  createNetworkMark({ network, surface: "auto" })); // follows Light and Dark',
      "row.append(...marks);",
    ]),
    list: () => lines([
      "createListItem({",
      '  title: "Purchase card",',
      '  subtitle: "Mona A. · Visa •• 3399",',
      '  leadingNode: createCardMini({ product: "purchase", size: "m" }),',
      "  amount: 12000,",
      "  onClick: () => openCard(card.id),",
      "});",
      "// Under the row: how much of the limit is gone. Amber from 80%.",
      'createProgressBar({ value: 60, size: "s", tone: "brand", label: "Purchase card" });',
    ]),
  };

  const IOS = {
    details: () => lines([
      "import LocalAuthentication",
      "import SwiftUI",
      "",
      "struct CardDetailsView: View {",
      "    let card: Card",
      "    let loadSecret: () async throws -> CardSecret // number, expiry, CVV and name, from your server",
      "    let onUsePIN: () -> Void",
      "    @State private var secret: CardSecret? // kept in memory only",
      "    @Environment(\\.scenePhase) private var scenePhase",
      "    @Environment(\\.isSceneCaptured) private var isSceneCaptured",
      "",
      "    var body: some View {",
      "        HalaPaymentCard(",
      "            card: card,",
      "            secret: isSceneCaptured ? nil : secret, // hidden while the screen is recorded or shared",
      "            onShowDetails: { Task { await show() } },",
      "            onHide: { secret = nil }",
      "        )",
      "        .task(id: secret) {",
      "            guard secret != nil else { return }",
      "            try? await Task.sleep(for: .seconds(30))",
      "            if !Task.isCancelled { secret = nil }",
      "        }",
      "        .onChange(of: scenePhase) { _, phase in",
      "            if phase == .background { secret = nil }",
      "        }",
      "    }",
      "",
      "    private func show() async {",
      "        let context = LAContext() // a new one for every try",
      '        context.localizedFallbackTitle = String(localized: "Use PIN")',
      "        do {",
      "            let confirmed = try await context.evaluatePolicy(",
      "                .deviceOwnerAuthenticationWithBiometrics,",
      '                localizedReason: String(localized: "Show the card number, expiry and CVV.")',
      "            )",
      "            if confirmed { secret = try await loadSecret() }",
      "        } catch let error as LAError {",
      "            // Closed on purpose: stay on the card. Anything else: offer the PIN.",
      "            let closed: [LAError.Code] = [.userCancel, .systemCancel, .appCancel]",
      "            if !closed.contains(error.code) { onUsePIN() }",
      "        } catch {",
      "            // The server did not answer: show the error message of the screen.",
      "        }",
      "    }",
      "}",
      "",
      "// Copy: stays on this device and leaves the clipboard after a minute.",
      "import UniformTypeIdentifiers",
      "",
      "func copyCardNumber(_ number: String) {",
      "    UIPasteboard.general.setItems(",
      "        [[UTType.plainText.identifier: number]],",
      "        options: [.localOnly: true, .expirationDate: Date.now.addingTimeInterval(60)]",
      "    )",
      "}",
    ]),
    add: () => lines([
      "import SwiftUI",
      "",
      "struct AddCardView: View {",
      "    @State private var entry = CardEntry() // formats and checks the four fields",
      "    @FocusState private var focus: Field?",
      "    let onAdd: (CardEntry) -> Void",
      "",
      "    enum Field { case number, name, expiry, cvv }",
      "",
      "    var body: some View {",
      "        ScrollView {",
      "            VStack(spacing: 16) {",
      "                HalaCardPreview(entry: entry, side: focus == .cvv ? .details : .front)",
      "                    .frame(maxWidth: 264)",
      '                HalaTextField("Card number", text: $entry.number)',
      "                    .textContentType(.creditCardNumber)",
      "                    .keyboardType(.numberPad)",
      "                    .focused($focus, equals: .number)",
      '                HalaTextField("Name on card", text: $entry.name)',
      "                    .textContentType(.creditCardName)",
      "                    .textInputAutocapitalization(.words)",
      "                    .focused($focus, equals: .name)",
      "                HStack(alignment: .top, spacing: 12) {",
      '                    HalaTextField("Expiry (MM/YY)", text: $entry.expiry)',
      "                        .textContentType(.creditCardExpiration)",
      "                        .keyboardType(.numberPad)",
      "                        .focused($focus, equals: .expiry)",
      '                    HalaTextField("CVV", text: $entry.cvv)',
      "                        .textContentType(.creditCardSecurityCode)",
      "                        .keyboardType(.numberPad)",
      "                        .focused($focus, equals: .cvv)",
      "                }",
      '                Button("Add card") { onAdd(entry) }',
      "                    .buttonStyle(HalaButtonStyle(variant: .primary, size: .l))",
      "                    .disabled(!entry.isValid)",
      "            }",
      "            .padding(16)",
      "        }",
      '        .navigationTitle("Add card")',
      "        .navigationBarTitleDisplayMode(.inline)",
      "    }",
      "}",
    ]),
    networks: () => lines([
      "// The row turns around in Arabic by itself. The files stay as they are: do not flip them.",
      "HStack(spacing: 8) {",
      "    ForEach(CardNetwork.accepted) { network in // mada, Visa, Mastercard",
      "        Image(network.assetName) // a PDF from the network, with a Dark version",
      "            .resizable()",
      "            .scaledToFit()",
      "            .frame(height: 24)",
      "            .accessibilityLabel(network.name)",
      "    }",
      "}",
    ]),
    list: () => lines([
      "List(cards) { card in",
      "    NavigationLink(value: card) {",
      "        HStack(spacing: 12) {",
      "            HalaCardMini(product: card.product, size: .m)",
      "                .accessibilityHidden(true) // the title names the card",
      "            VStack(alignment: .leading) {",
      "                Text(card.name)",
      '                Text("\\(card.holder) · \\(card.network.name) •• \\(card.last4)")',
      "                    .foregroundStyle(.secondary)",
      "            }",
      "            Spacer()",
      "            HalaAmount(card.spent, size: .s)",
      "        }",
      "        .accessibilityElement(children: .combine)",
      "    }",
      "}",
    ]),
  };

  const ANDROID = {
    details: () => lines([
      "@Composable",
      "fun CardDetails(",
      "    card: Card,",
      "    secret: CardSecret?, // null while hidden. Kept in memory only",
      "    onShowDetails: () -> Unit, // opens the biometric prompt, see Confirm & auth",
      "    onHide: () -> Unit,",
      ") {",
      "    // Screenshots and the recent apps screen show a blank window.",
      "    val window = LocalActivity.current?.window",
      "    DisposableEffect(window) {",
      "        window?.addFlags(WindowManager.LayoutParams.FLAG_SECURE)",
      "        onDispose { window?.clearFlags(WindowManager.LayoutParams.FLAG_SECURE) }",
      "    }",
      "    LaunchedEffect(secret) {",
      "        if (secret != null) {",
      "            delay(30.seconds)",
      "            onHide()",
      "        }",
      "    }",
      "    LifecycleEventEffect(Lifecycle.Event.ON_STOP) { onHide() } // the app went to the background",
      "",
      "    val clipboard = LocalClipboard.current",
      "    val scope = rememberCoroutineScope()",
      "    HalaPaymentCard(",
      "        card = card,",
      "        secret = secret,",
      "        onShowDetails = onShowDetails,",
      "        onHide = onHide,",
      "        onCopy = { label, value ->",
      "            val clip = ClipData.newPlainText(label, value).apply {",
      "                description.extras = PersistableBundle().apply {",
      "                    putBoolean(ClipDescription.EXTRA_IS_SENSITIVE, true) // Android 13 hides the preview",
      "                }",
      "            }",
      "            scope.launch { clipboard.setClipEntry(ClipEntry(clip)) }",
      "        },",
      "    )",
      "}",
    ]),
    add: () => lines([
      "@Composable",
      "fun AddCardForm(state: AddCardState, onAdd: () -> Unit, modifier: Modifier = Modifier) {",
      "    var isCvvFocused by remember { mutableStateOf(false) }",
      "    val numbers = KeyboardOptions(keyboardType = KeyboardType.Number)",
      "    Column(",
      "        modifier",
      "            .verticalScroll(rememberScrollState())",
      "            .padding(16.dp),",
      "        verticalArrangement = Arrangement.spacedBy(16.dp),",
      "        horizontalAlignment = Alignment.CenterHorizontally,",
      "    ) {",
      "        HalaCardPreview(state, showDetails = isCvvFocused, modifier = Modifier.width(264.dp))",
      "        HalaTextField(",
      "            state = state.number,",
      "            label = stringResource(R.string.card_number),",
      "            keyboardOptions = numbers,",
      "            modifier = Modifier.fillMaxWidth().semantics { contentType = ContentType.CreditCardNumber },",
      "        )",
      "        HalaTextField(",
      "            state = state.name,",
      "            label = stringResource(R.string.name_on_card),",
      "            keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Words),",
      "            modifier = Modifier.fillMaxWidth().semantics { contentType = ContentType.PersonFullName },",
      "        )",
      "        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {",
      "            HalaTextField(",
      "                state = state.expiry,",
      "                label = stringResource(R.string.expiry),",
      "                keyboardOptions = numbers,",
      "                modifier = Modifier.weight(1f).semantics { contentType = ContentType.CreditCardExpirationDate },",
      "            )",
      "            HalaTextField(",
      "                state = state.cvv,",
      "                label = stringResource(R.string.cvv),",
      "                keyboardOptions = numbers,",
      "                modifier = Modifier",
      "                    .weight(1f)",
      "                    .onFocusChanged { isCvvFocused = it.isFocused }",
      "                    .semantics { contentType = ContentType.CreditCardSecurityCode },",
      "            )",
      "        }",
      "        HalaButton(",
      "            text = stringResource(R.string.add_card),",
      "            variant = HalaButtonVariant.Primary,",
      "            size = HalaButtonSize.L,",
      "            enabled = state.isValid,",
      "            modifier = Modifier.fillMaxWidth(),",
      "            onClick = onAdd,",
      "        )",
      "    }",
      "}",
    ]),
    networks: () => lines([
      "// The row turns around in Arabic by itself. Do not set autoMirrored on the logo files.",
      "Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {",
      "    CardNetwork.accepted.forEach { network -> // mada, Visa, Mastercard",
      "        Image(",
      "            painter = painterResource(network.logo), // the network's file, with a version in drawable-night",
      "            contentDescription = network.name,",
      "            modifier = Modifier.height(24.dp),",
      "            contentScale = ContentScale.FillHeight,",
      "        )",
      "    }",
      "}",
    ]),
    list: () => lines([
      "LazyColumn {",
      "    items(cards, key = { it.id }) { card ->",
      "        ListItem(",
      "            headlineContent = { Text(card.name) },",
      '            supportingContent = { Text("${card.holder} · ${card.network.name} •• ${card.last4}") },',
      "            leadingContent = { HalaCardMini(card.product, HalaCardMiniSize.M) }, // no description: the title names it",
      "            trailingContent = { HalaAmount(card.spent, HalaAmountSize.S) },",
      "            modifier = Modifier.clickable(role = Role.Button) { onOpenCard(card.id) },",
      "        )",
      "    }",
      "}",
    ]),
  };

  const snippets = () => ({ web: WEB[state.part](), ios: IOS[state.part](), android: ANDROID[state.part]() });
  const codeNotes = {
    web: "Real API from components/cards/card-patterns.js and payment-cards.js.",
    ios: "Follows Apple's guides for Local Authentication, scene phase, text content types and the pasteboard. Hala views are the names we suggest for your app.",
    android: "Follows the Android guides for autofill, secure windows and the clipboard. Hala composables are the names we suggest for your app.",
  };

  /* The screen takes the parts as they are made here. */
  Object.assign(state, {
    details: (last4) => window.createCardDetails({
      product: state.product, last4, lang: state.lang, platform: state.platform,
      authenticate: () => new Promise((resolve) => { setTimeout(() => resolve(true), 1100); }),
      load: () => Promise.resolve({ number: `${window.PAYMENT_CARD_PRODUCTS[state.product].scheme === "mada" ? "4406 4712" : "4847 2911"} 0283 ${last4}`, expiry: "08/29", cvv: "482", name: "SARA AL OTAIBI" }),
    }),
    entry() {
      const form = window.createAddCard({ lang: state.lang, networkOf: bank.networkOf });
      if (state.part === "add" && state.sample !== "none") form.fill({ ...bank.samples[state.sample], name: "Mona Alharbi", cvv: "482" });
      return form;
    },
    networks: () => bank.accepted(state.lang),
    list: (cards) => bank.cardList(state.lang, cards),
  });

  build({
    page: "card",
    group: ["Patterns", "#card"],
    title: "Bank card",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=6617-13424`,
    source: `${REPO}/components/cards`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function props() {
        api.props.replaceChildren();
        /* again: the choice changes other controls too. */
        const choose = (label, options, current, onChange, again) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange: (value) => { onChange(value); if (again) props(); draw(true); } }));
          api.props.append(row);
        };
        choose("Part", PARTS, state.part, (value) => { state.part = value; }, true);
        if (state.part === "details") choose("Product", PRODUCTS, state.product, (value) => { state.product = value; });
        if (state.part === "add") choose("Card typed in", SAMPLES, state.sample, (value) => { state.sample = value; });
      }

      const draw = atWork("card", state, api, () => codeTab.refresh());

      const rows = (title, sub, items) => {
        const block = section(title, sub);
        const list = el("div", "studio-rows");
        items.forEach(([head, text]) => {
          const row = el("div");
          row.append(el("b", "", head), el("span", "", text));
          list.append(row);
        });
        block.append(list);
        return block;
      };

      const icon = (name) => {
        const set = window.halaIcons;
        const kebab = set.catalog[name] || name;
        const svg = set.createElement(set.icons[kebab.split("-").map(cap).join("")]);
        svg.classList.add("hala-icon");
        svg.setAttribute("aria-hidden", "true");
        return svg;
      };

      const when = rows("When to use", "What this pattern covers and where it goes.", [
        ["Card details", "The holder needs the full number, expiry or CVV. Everything stays hidden until Face ID, a fingerprint, a passkey or a PIN."],
        ["Add a card", "A person types in a card from any bank. The preview becomes the card once the number is known."],
        ["Where it goes", "Card details: the page of that card, on web and mobile. Add a card: Top up, when money comes in from another card."],
        ["Use something else", "For the card alone, its products, states and sizes, see Payment cards. For a card in a row, use Card mini."],
      ]);

      const anatomy = section("Anatomy", "Seven pieces, each in a fixed place. Everything else is the artwork behind them.");
      anatomy.append(bank.anatomy());

      const content = section("On the card", "What may be drawn on the art, and what never is.");
      const pair = el("div", "bcard-pair");
      [
        [true, "Allowed", ["Hala logo, product line and card design", "Network mark: mada, Visa or Mastercard", "Visa product identifier: Business or Platinum Business", "Last 4 digits and the card type", "Contactless icon, optional"]],
        [false, "Never", ["Cardholder name, real or placeholder", "Full card number, BIN, expiry date, CVV or CVC", "Chip, magnetic stripe, hologram or signature panel", "Fake embossing, shading or 3D"]],
      ].forEach(([ok, title, items]) => {
        const block = el("div");
        block.dataset.ok = String(ok);
        const list = el("ul");
        items.forEach((text) => {
          const item = el("li", "", text);
          item.prepend(icon(ok ? "check" : "x"));
          list.append(item);
        });
        block.append(el("h3", "", title), list);
        pair.append(block);
      });
      content.append(pair);

      const dodont = section("Do and don't", "Habits that keep cards safe and recognisable.");
      const cash = () => window.createPaymentCard({ product: "cash", size: "medium", lang: "ar" });
      const mirrored = el("div", "bcard-mirrored");
      mirrored.append(cash());
      dodont.append(doDont(
        ["Use only the official files in media/networks: white on dark art, colour on light art, mada black on light colour art.", cash()],
        ["Mirror the card art or the mada logo in Arabic.", mirrored],
      ));
      const list = el("div", "bd-dd");
      [
        [true, "Show only the last 4 digits until the holder confirms with Face ID, fingerprint or PIN."],
        [false, "Keep the full details open for more than 30 seconds, or after the app goes to the background."],
        [true, "List mada first, at the same height as the other networks."],
        [false, "Recolour, redraw or grey out a network mark on its own, or push people toward one network."],
        [true, "Show a state with the badge and the veil over the whole card."],
        [false, "Put the name, nickname or limits on the card. They sit outside it."],
        [true, "Set the width of the card only. The height and the corner follow."],
        [false, "Write “Mada”, “MADA”, “mada credit card”, “VISA”, “MasterCard” or “Master card”."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);

      const confirm = section("Confirm before launch", "Open points with the networks and the wallets.");
      const open = el("ul", "bcard-confirm");
      [
        "Wallet files: media/cards/wallet and media/cards/backgrounds still hold the older green, lime and navy Corporate art. Export new 1536 × 969 PNG files from the current art, then send them for Visa and mada review.",
        "Mastercard card art and its Identity Check (3-D Secure) mark, from Mastercard Connect.",
        "The exact layout and sizes when mada shares a card with Visa or Mastercard, from Saudi Payments or the processor.",
        "The current mada master file and the mada secure mark, from Saudi Payments. media/networks uses the logo from the e-commerce guideline PDF.",
        "mada card art rules for Apple Pay and Google Pay, and each wallet's own card art rules.",
        "The contactless icon: a library stand-in until Hala has the licensed EMVCo file.",
        "The production BIN table from the card processor.",
      ].forEach((text) => open.append(el("li", "", text)));
      confirm.append(open);

      const sources = section("Sources", "Where the rules come from.");
      const links = el("div", "studio-rows");
      [
        ["mada", "mada Branding Guidelines, e-commerce V03, and the mada brand manual", "https://ai.paytabs.com/wp-content/uploads/2017/05/mada-Branding-Guidelines-English-V03.pdf"],
        ["Visa", "Visa Brand Center: Brand Mark, Digital Card, Ecommerce, Visa Secure", "https://brand.visa.com/d/jRrXyxW9FN93/visa-brand-center#/-/home"],
        ["Mastercard", "Mastercard Branding Requirements, updated December 2023", "https://www.mastercard.com/brandcenter/us/en/brand-requirements/mastercard.html"],
        ["PCI DSS", "Requirement 3.4.1: show no more than the BIN and the last 4 digits, unless there is a documented business need", "https://www.pcisecuritystandards.org/faqs/1492/"],
      ].forEach(([name, text, href]) => {
        const row = el("div");
        const link = el("a", "bcard-source", `${text} ↗`);
        link.href = href;
        link.target = "_blank";
        link.rel = "noopener";
        row.append(el("b", "", name), link);
        links.append(row);
      });
      sources.append(links);
      panes.overview.append(when, anatomy, content, dodont, confirm, sources);

      const code = (text) => ({ text, code: true });
      const codeSection = section("Code", "The snippet follows the part chosen at the top of the page.");
      codeSection.append(codeTab);
      const mapping = section("Figma → code properties", "The Figma boards and the code that builds them.");
      mapping.append(table(["Figma", "What it is", "Web", "iOS", "Android"], [
        ["Payment card · Side=Front, Show details", "Button Glass on media, S, over the art", code("createCardDetails"), code("onShowDetails:"), code("onShowDetails =")],
        ["Payment card · Side=Details", "Number, Valid thru and CVV with a copy button each, the name, and Hide", code("createPaymentCard({ side })"), code("secret:, onHide:"), code("secret =, onHide =")],
        ["Add card (pattern)", "Card preview over the form", code("createAddCard"), code("HalaCardPreview"), code("HalaCardPreview")],
        ["Scheme mark", "The official mada, Visa and Mastercard files. Default mada, On dark", code("createNetworkMark"), code("Image(network.assetName)"), code("painterResource")],
        ["Card mini", "Art only, for rows and pickers. Default Purchase, S", code("createCardMini"), code("HalaCardMini"), code("HalaCardMini")],
      ]));
      const platforms = rows("Platform notes", "What each platform does its own way.", [
        ["Web", "The fields use the browser's card autofill names (cc-number, cc-name, cc-exp, cc-csc). Details hide on visibilitychange."],
        ["iOS", "Ask with LAContext and offer your own PIN screen as the fallback. Hide on scenePhase background and while the screen is captured. Copies stay on the device and expire."],
        ["Android", "Ask with BiometricPrompt. FLAG_SECURE blanks screenshots and the recent apps screen. Hide on ON_STOP. Mark copies as sensitive."],
        ["Security", "Fetch the full number only after the check, over your own secure connection, and keep it in memory only. Never store the CVV."],
      ]);
      panes.code.append(codeSection, mapping, platforms);

      const size = section("Size", "The outline of every bank card, ISO/IEC 7810 ID-1: 85.60 × 53.98 mm, or 1.586 to 1.");
      size.append(bank.iso(), table(["Size", "Width × height", "Corner", "Use"], [
        ["Full", "336 × 212", "16", "Card details and the mobile carousel. Fills a phone column up to 336."],
        ["Medium", "264 × 167", "12.6", "Cards grid on Web and tablet, and the Add a card preview."],
        ["Mini L", "120 × 76", "5.7", "Art only. Empty states."],
        ["Mini M", "88 × 56", "4.2", "Art only. Design picker, card offer summary, and the list of cards with their limits."],
        ["Mini S", "48 × 30", "2.3", "Art only. Other list rows and payment pickers. Fine for a generic card image (Mastercard: 36 or more), too small for an exact replica (54)."],
        ["Wallet file", "1536 × 969 px", "0", "PNG for Apple Pay, Google Pay and network review."],
      ]));
      const actual = section("Actual size", "The five sizes next to each other.");
      actual.append(bank.lineup());
      const sizing = section("Sizing rules", "The same numbers are px on Web, pt on iOS and dp on Android.");
      sizing.append(table(["Rule", "Detail", "Tokens"], [
        ["Width only", "Set the width. The ratio gives the height. Never crop or stretch the art.", code("--card-width-full, --card-width-medium, --card-aspect")],
        ["Corner", "16 on Full, and it scales with the width. A little rounder than the 3.18 mm of a plastic card.", code("--radius-card")],
        ["Fluid", "Full fills its column up to 336, never wider. Below 264, use Full scaled down, not Medium.", code("--card-unit")],
        ["Below 120", "Card mini: art only. The number and the mark need Medium or Full.", code("--card-mini-s, --card-mini-m, --card-mini-l")],
        ["Shadow", "On the card, over a neutral background. Never on the art itself.", code("--shadow-card")],
      ]));
      const stack = section("Stacked", "Like a wallet: each card behind shows a strip of 56, so the network mark and the logo stay visible. Stack only after people have seen every card in full.");
      stack.append(bank.stacked());
      const marks = section("Network marks", "Sizes on the card art and beside it.");
      marks.append(table(["Topic", "Value", "Tokens"], [
        ["On Full", "24 high, 21 from the top and the side. The Mastercard Symbol is 34 high", code("--card-unit")],
        ["On Medium", "19 high, 17 from the edges. mada is 20 high, to stay 60 wide", code("--card-unit, --size-mada-min")],
        ["In a row", "24 high, all the same", code("--size-network-mark")],
        ["Colour", "Visa: white or Visa Blue only, never silver or gold. mada: colour on white, white wordmark on dark, all black on light colour. Mastercard: always full colour", "Official files"],
        ["Clear space", "mada: ⅓ of the logo width. Visa: 0.25 × the height of the mark. Mastercard: ¼ of one circle's width", "Official rules"],
        ["Minimum", "mada 60 wide. Visa 23 high; payment screens may go smaller while the mark stays clear. Mastercard card image 36 wide, 54 for a replica", code("--size-mada-min, --size-visa-min")],
        ["Mark on two networks", "mada with Visa or Mastercard: confirm the layout with Saudi Payments or the processor", "To confirm"],
      ]));
      const parts = section("Card details and Add a card", "Sizes and tokens by part.");
      parts.append(table(["Part", "Size", "Tokens"], [
        ["Show details", "Button Glass on media, S, 88 from the top and 20 from the side of Full", code("createButton({ variant: \"glass-media\", size: \"sm\" })")],
        ["Details side", "Label 10.2, number 15 with spacing 1.5, a copy button on Number, Valid thru and CVV, Hide top-right", code("--card-on-light, --card-on-dark")],
        ["Time shown", "30 seconds", code("createCardDetails({ seconds: 30 })")],
        ["Turn", "The card turns once in 300 ms. With reduced motion it fades", code("--motion-standard, --ease-standard")],
        ["Add a card", "Preview Medium, then fields and Button L, 16 apart. Expiry and CVV share a row, 12 apart", code("--space-16, --space-12")],
      ]));
      const art = section("Artwork files", "In-app art in media/cards, with the logo and the product line. The network mark, last 4 and card type are live.");
      art.append(bank.artFiles());
      panes.specs.append(size, actual, sizing, stack, marks, parts, art);

      const wide = (...nodes) => {
        const box = el("div", "bcard-ax-wide");
        box.append(...nodes);
        return box;
      };
      const SECRET = { number: "4847 2911 0283 3399", expiry: "08/29", cvv: "482", name: "SARA AL OTAIBI" };
      const live = window.createCardDetails({ product: "purchase", last4: "3399", load: () => Promise.resolve(SECRET) });
      const frozen = window.createPaymentCard({ product: "purchase", state: "frozen" });
      const shown = window.createPaymentCard({ product: "purchase", side: "details", readOnlyDetails: true });
      const copyButton = window.createPaymentCard({ product: "purchase", side: "details" }).querySelector(".pay-copy");
      const copied = window.createButton({ variant: "glass-media", size: "xs", icon: "confirm", iconOnly: true, ariaLabel: "Card number copied" });
      const form = window.createAddCard({});
      form.fill({ expiry: "13/29" });
      const [numberField, , expiryField] = form.querySelectorAll(".input");
      const numberInput = numberField.querySelector("input");
      const row = (title, subtitle) => panel(window.createListItem({ leadingNode: window.createCardMini({ product: "purchase", size: "s" }), title, subtitle, trailing: "none" }));
      /* The card turns again on Play, with or without Reduce Motion. */
      const replay = (reduced) => {
        const box = el("div", "studio-ax-play bcard-ax-play");
        if (reduced) box.dataset.reduceMotion = "true";
        const stage = el("div", "pay-secure-stage");
        const sides = ["front", "details"];
        const put = () => stage.replaceChildren(window.createPaymentCard({ product: "purchase", size: "medium", side: sides[0], readOnlyDetails: true }));
        stage.addEventListener("animationend", () => delete stage.dataset.motion);
        const play = window.createButton({ label: "Play", variant: "secondary", size: "xs", ariaLabel: reduced ? "Play with Reduce Motion" : "Play" });
        play.addEventListener("click", () => {
          sides.reverse();
          put();
          stage.dataset.motion = "flip";
        });
        put();
        box.append(stage, play);
        return box;
      };
      panes.accessibility.append(access("What this must do for everyone.", [
        ["Card", "The card is one picture with one name. The state is in the name, not only in the badge.",
          [[wide(frozen), "Screen readers say", `“${frozen.getAttribute("aria-label")}”`]]],
        ["Show details", "When the details open, the focus moves to Hide and the screen reader says how long they stay. When they close, it says so and the focus goes back to Show details. Try it.",
          [[wide(live), "Read out", "“Details shown. They hide in 30 seconds.”"]]],
        ["Time limit", "The time left is written under the card. People can open the details again as many times as they need, and nothing they typed is lost.",
          [[wide(shown, el("p", "pay-secure-note", "Hides in 30 s. Only you can see this.")), "Details stay open", "30 seconds, then again on request"]]],
        ["Form", "Every field has a label you can see, the right keyboard and card autofill. Errors say what to fix and are read out.",
          [[numberField, "Autofill and keyboard", `${numberInput.autocomplete}, ${numberInput.inputMode}`], [expiryField, "Error text", `role="${expiryField.querySelector(".input-hint").getAttribute("role")}"`]], { stack: true }],
        ["Copy", "Each copy button names its field, so three buttons on one card are never the same. The result is read out.",
          [[copyButton, "Button name", `“${copyButton.getAttribute("aria-label")}”`], [copied, "Read out after a press", "“Card number copied”"]]],
        ["Networks", "Each mark has its name as text, because a logo alone says nothing to a screen reader.",
          [[bank.accepted("en"), "The marks, in order", "mada, Visa, Mastercard"]]],
        ["Motion", "The card turns once, in 300 ms. With Reduce Motion it fades. Press Play to see both.",
          [[replay(false), "Normal", "Turns once"], [replay(true), "Reduce Motion on", "Fades"]]],
        ["Arabic and RTL", "The page mirrors. The card, the marks, the numbers and the dates stay left to right.",
          [[row("Purchase card", "Visa •• 3399"), "English", "Card on the left"], [arabic(row("بطاقة المشتريات", "\u200eVisa •• 3399")), "العربية", "Card on the right, same number"]], { stack: true }],
        ["Contrast", "The details side has fixed card colours, the same in Light and Dark. The words around the card follow the theme. All of them need 4.5 : 1.",
          [
            contrast({ text: "--card-on-dark", fill: "--card-on-light", label: "Details on the card", sample: "482" }),
            contrast({ text: "--card-on-light", fill: "--card-on-dark", label: "Badge on the card", sample: "Frozen" }),
            contrast({ text: "--text-secondary", fill: "--background-primary", label: "Note, Light", sample: "30 s" }),
            contrast({ text: "--text-secondary", fill: "--background-primary", theme: "dark", label: "Note, Dark", sample: "30 s" }),
            contrast({ text: "--error", fill: "--background-primary", label: "Error text, Light", sample: "Error" }),
            contrast({ text: "--error", fill: "--background-primary", theme: "dark", label: "Error text, Dark", sample: "Error" }),
          ],
          { wide: true, columns: 3 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The component shows inside a real screen with real data. The phone has one fixed size."],
        ["2026-12-24", "Docs", "Accessibility is shown on real cards, fields and marks, one picture per rule. The page starts with when to use the pattern, and the Code tab has the iOS and Android names."],
        ["2026-12-24", "Code", "Show details sits 88 from the top and 20 from the side, as in Figma. The preview in Add a card is called Your new card for screen readers."],
        ["2026-12-22", "Code", "New: Card details that hide again after 30 seconds, and Add a card with a live preview, both from the Figma board."],
        ["2026-12-22", "Code", "The card matches Figma: corner 16 on Full, network mark 24 high, mada never narrower than 60 on Medium. The copy buttons on the details side copy."],
        ["2026-12-22", "Docs", "Page rebuilt with the studio phone, the current Hala products and state names, and iOS and Android code from the official guides."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        logList.append(row);
      });
      log.append(logList);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        const { platform, theme } = event.detail;
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });
      props();
      /* The screens load after this file. */
      document.addEventListener("DOMContentLoaded", () => draw());
    },
  });
})();
