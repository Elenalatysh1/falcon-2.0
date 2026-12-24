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
    status.append(el("span", "", ios ? "9:41" : "12:30"), bars);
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
    const [crumbName, crumbHref] = config.group || ["Components", "#components"];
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

  window.halaStudio = { build, el, amount, sar, pills, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO };
})();

/* ---------- Button ---------- */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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

  function payButton(options, t, platform) {
    const size = options.size;
    const loading = options.status === "loading";
    return window.createButton({
      /* Loading keeps the same label and amount, so the button keeps its width. */
      label: t.button,
      variant: options.variant,
      size,
      amount: options.showAmount ? "44.00" : undefined,
      amountLabel: options.lang === "ar" ? "ريال" : "riyals",
      block: platform !== "web",
      loading,
      disabled: options.status === "disabled",
    });
  }

  function snippets() {
    const s = state;
    const amountOn = s.showAmount;
    const loading = s.status === "loading";
    const disabled = s.status === "disabled";
    const web = [
      "const pay = createButton({",
      '  label: "Pay",',
      `  variant: "${s.variant}",`,
      `  size: "${s.size}",`,
      amountOn ? '  amount: "44.00", // Show amount: riyal sign + Hala Mono' : null,
      loading ? "  loading: true," : null,
      disabled ? "  disabled: true," : null,
      "});",
      "pay.addEventListener(\"click\", submit);",
      "footer.append(pay);",
    ].filter(Boolean).join("\n");
    const ios = [
      "HalaButton(\"Pay\",",
      `  variant: .${s.variant},`,
      `  size: .${s.size === "lg" ? "l" : s.size === "md" ? "m" : s.size === "sm" ? "s" : "xs"}${amountOn || loading ? "," : ""}`,
      amountOn ? `  amount: 44${loading ? "," : ""}` : null,
      loading ? "  isLoading: true" : null,
      ") {",
      "  submit()",
      "}",
      disabled ? ".disabled(true)" : null,
    ].filter(Boolean).join("\n");
    const android = [
      "HalaButton(",
      '  text = "Pay",',
      `  variant = HalaButtonVariant.${variantName(s.variant)},`,
      `  size = HalaButtonSize.${sizeName[s.size]},`,
      amountOn ? "  amount = 44.toBigDecimal()," : null,
      loading ? "  loading = true," : null,
      `  enabled = ${disabled ? "false" : "true"},`,
      "  onClick = onPay,",
      ")",
    ].filter(Boolean).join("\n");
    return { web, ios, android };
  }

  const codeNotes = {
    web: "Real API from components/button/button.js.",
    ios: "Suggested API. HalaButton is a proposed name until the iOS developer confirms it.",
    android: "Suggested API. HalaButton is a proposed name until the Android developer confirms it.",
  };

  const caption = { web: "Web checkout", ios: "iOS app", android: "Android app" };

  build({
    page: "button",
    title: "Button",
    updated: "24 Dec 2026",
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
          onChange: (value) => { state[key] = value; draw(); },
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
          onChange: (value) => { state[key] = value; draw(); },
        }));
        return row;
      }
      function renderProps() {
        const sizes = state.platform === "web" ? [["xs", "XS"], ["sm", "S"], ["md", "M"], ["lg", "L"]] : [["sm", "S"], ["md", "M"], ["lg", "L"]];
        if (state.platform !== "web" && state.size === "xs") state.size = "sm";
        const amountRow = el("div", "studio-prop");
        amountRow.append(el("span", "", "Show amount"));
        amountRow.append(window.createChoice
          ? window.createChoice({ kind: "switch", label: "Riyal sign and amount", checked: state.showAmount, onChange: () => { state.showAmount = !state.showAmount; draw(); } })
          : el("span"));
        api.props.replaceChildren(
          choice("Variant", [["primary", "Primary"], ["ink", "Ink"], ["secondary", "Secondary"], ["quiet", "Quiet"], ["tonal", "Tonal"], ["ghost", "Ghost"], ["destructive", "Destructive"]], "variant"),
          segment("Size", sizes, "size"),
          segment("State", [["default", "Default"], ["loading", "Loading"], ["disabled", "Disabled"]], "status"),
          amountRow,
        );
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          window.createButtonGroup({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          window.createButtonGroup({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, (t, platform) => payButton(state, t, platform)));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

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
      const ax = section("Accessibility", "What the button must do for touch, keyboard and screen reader users.");
      const axGrid = el("div", "studio-ax");
      function lum(hex) {
        const c = hex.replace("#", "").match(/../g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
      }
      function ratio(a, b) { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return ((x + 0.05) / (y + 0.05)).toFixed(1); }
      function card(titleText, text, items) {
        const figure = el("figure", "studio-ax-card");
        const vis = el("div", "studio-ax-vis");
        vis.style.setProperty("--n", items.length);
        items.forEach(([node, label, value, tone]) => {
          const spec = el("div", "studio-ax-spec");
          const slot = el("div", "studio-ax-slot");
          slot.append(node);
          const note = el("div", "studio-ax-note");
          note.append(el("span", "", label));
          const val = el("b", "", value);
          if (tone) val.dataset.tone = tone;
          note.append(val);
          spec.append(slot, note);
          vis.append(spec);
        });
        const cap = el("figcaption");
        cap.append(el("b", "", titleText), document.createTextNode(text));
        figure.append(vis, cap);
        axGrid.append(figure);
      }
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
        [[window.createButton({ label: "Pay", icon: "back", variant: "primary", size: "md", amount: "44.00" }), "English", "Icon, label, amount"], [arabic, "العربية", "Mirrored, amount kept"]]);
      card("Icon-only buttons", "Every icon-only button has a label for screen readers and a tooltip on web. Say what it does, not what it looks like.",
        [["next", "Next step"], ["copy", "Copy IBAN"], ["more", "More actions"]].map(([icon, label]) =>
          [window.createButton({ label, icon, iconOnly: true, variant: "secondary", size: "md", ariaLabel: label }), "aria-label", label]));
      ax.append(axGrid);
      panes.accessibility.append(ax);

      /* Changelog */
      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "Selected amount and filter chips use background/selected and text/selected, so the words read better. Same change in Figma."],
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
      draw();
    },
  });
})();

/* ---------- Button groups ---------- */
(function () {
  const { build, el, amount, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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

  const words = {
    en: {
      views: ["Day", "Week", "Month", "Year"],
      amounts: ["5k", "10k", "25k", "50k"],
      methods: ["mada", "Visa", "Apple Pay", "STC Pay"],
      chart: ["Bar chart", "Line chart", "Table"],
      edit: "Edit", duplicate: "Duplicate", remove: "Delete",
      exportLabel: "Export", more: "More export formats", statement: "Export statement",
      confirm: "Confirm transfer", cancel: "Cancel",
      title: { segment: "Activity", choice: "Card limit", filter: "Payments", icon: "Spending", attached: "Transfer", split: "Statement", pair: "Review transfer" },
      to: "To", amount: "Amount", merchant: "Nour Trading",
    },
    ar: {
      views: ["يوم", "أسبوع", "شهر", "سنة"],
      amounts: ["5 آلاف", "10 آلاف", "25 ألف", "50 ألف"],
      methods: ["مدى", "Visa", "Apple Pay", "STC Pay"],
      chart: ["مخطط أعمدة", "مخطط خطي", "جدول"],
      edit: "تعديل", duplicate: "تكرار", remove: "حذف",
      exportLabel: "تصدير", more: "صيغ تصدير أخرى", statement: "تصدير الكشف",
      confirm: "تأكيد التحويل", cancel: "إلغاء",
      title: { segment: "النشاط", choice: "حد البطاقة", filter: "طرق الدفع", icon: "المصروفات", attached: "التحويل", split: "كشف الحساب", pair: "مراجعة التحويل" },
      to: "إلى", amount: "المبلغ", merchant: "نور للتجارة",
    },
  };

  /* The total follows the chosen range, so the two never disagree. */
  const totals = {
    en: [["Spent today", "431.50"], ["Spent this week", "1,284.50"], ["Spent this month", "3,240.00"], ["Spent this year", "38,460.00"]],
    ar: [["مصروف اليوم", "431.50"], ["مصروف الأسبوع", "1,284.50"], ["مصروف الشهر", "3,240.00"], ["مصروف السنة", "38,460.00"]],
  };
  let showView = () => {};
  const sizeFor = () => (state.size === "block" ? { block: true } : { size: state.size });

  function sample(platform) {
    const w = words[state.lang];
    const mobile = platform !== "web";
    if (state.type === "segment") {
      const options = w.views.slice(0, Number(state.count));
      return group({ kind: "segment", ...sizeFor(), label: w.title.segment, options, value: options[0], onChange: (value) => showView(options.indexOf(value)), state: state.status === "default" ? "" : state.status });
    }
    if (state.type === "choice") {
      return group({ kind: "choice", label: w.title.choice, options: w.amounts.map((label, i) => ({ label, value: String(i) })), value: "1" });
    }
    if (state.type === "filter") {
      return group({ kind: "filter", label: w.title.filter, options: w.methods, value: w.methods.slice(0, 2) });
    }
    if (state.type === "icon") {
      return group({ kind: "icon", label: w.title.icon, value: "0", options: ["bar-chart", "line-chart", "category"].map((icon, i) => ({ label: w.chart[i], value: String(i), icon })) });
    }
    if (state.type === "attached") {
      return group({ kind: "attached", label: w.title.attached, options: [{ label: w.edit }, { label: w.duplicate }, { label: w.remove, tone: "danger" }] });
    }
    if (state.type === "split") {
      return group({
        kind: "split",
        label: w.statement,
        action: w.exportLabel,
        value: "PDF",
        menuLabel: w.more,
        size: mobile ? "lg" : "md",
        block: mobile,
        presentation: mobile ? "sheet" : "menu",
        cancelLabel: w.cancel,
        options: [{ label: "PDF", value: "PDF" }, { label: "CSV", value: "CSV" }, { label: "MT940", value: "MT940" }],
      });
    }
    return group({
      kind: "pair",
      layout: mobile ? "stack" : "row",
      label: w.title.pair,
      options: mobile
        ? [{ label: w.confirm, variant: "primary" }, { label: w.cancel, variant: "ghost" }]
        : [{ label: w.cancel, variant: "secondary" }, { label: w.confirm, variant: "primary" }],
    });
  }

  /* The screen around each group, built from the same studio blocks as the Button page. */
  const screens = {
    en: {
      segment: { hero: totals.en[0], rows: [["Al Baik", "44.00"], ["Jarir Bookstore", "215.00"], ["STC", "172.50"]] },
      choice: { hero: ["Monthly card limit", "10,000"], rows: [["Card", "mada \u2022\u2022 3301"], ["Spent", "3,240.00"]] },
      filter: { hero: ["Selected methods", "1,284.50"], rows: [["mada", "812.00"], ["Visa", "472.50"]] },
      icon: { hero: ["Spent this month", "3,240.00"], rows: [["Food", "940.00"], ["Shopping", "1,610.00"], ["Bills", "690.00"]] },
      attached: { hero: ["Transfer amount", "2,500.00"], rows: [["To", "Nour Trading"], ["Fee", "0.00"]] },
      split: { hero: ["Closing balance", "8,420.00"], rows: [["Period", "September 2026"], ["Account", "Main account"]] },
      pair: { hero: ["You send", "2,500.00"], rows: [["To", "Nour Trading"], ["Fee", "0.00"]] },
    },
    ar: {
      segment: { hero: totals.ar[0], rows: [["\u0627\u0644\u0628\u064a\u0643", "44.00"], ["\u0645\u0643\u062a\u0628\u0629 \u062c\u0631\u064a\u0631", "215.00"], ["إس تي سي", "172.50"]] },
      choice: { hero: ["\u062d\u062f \u0627\u0644\u0628\u0637\u0627\u0642\u0629 \u0627\u0644\u0634\u0647\u0631\u064a", "10,000"], rows: [["\u0627\u0644\u0628\u0637\u0627\u0642\u0629", "mada \u2022\u2022 3301"], ["\u0645\u0635\u0631\u0648\u0641 \u0627\u0644\u0634\u0647\u0631", "3,240.00"]] },
      filter: { hero: ["\u0627\u0644\u0637\u0631\u0642 \u0627\u0644\u0645\u062d\u062f\u062f\u0629", "1,284.50"], rows: [["\u0645\u062f\u0649", "812.00"], ["Visa", "472.50"]] },
      icon: { hero: ["\u0645\u0635\u0631\u0648\u0641 \u0627\u0644\u0634\u0647\u0631", "3,240.00"], rows: [["\u0627\u0644\u0645\u0637\u0627\u0639\u0645", "940.00"], ["\u0627\u0644\u062a\u0633\u0648\u0642", "1,610.00"], ["\u0627\u0644\u0641\u0648\u0627\u062a\u064a\u0631", "690.00"]] },
      attached: { hero: ["\u0645\u0628\u0644\u063a \u0627\u0644\u062a\u062d\u0648\u064a\u0644", "2,500.00"], rows: [["\u0625\u0644\u0649", "\u0646\u0648\u0631 \u0644\u0644\u062a\u062c\u0627\u0631\u0629"], ["\u0627\u0644\u0631\u0633\u0648\u0645", "0.00"]] },
      split: { hero: ["\u0627\u0644\u0631\u0635\u064a\u062f \u0627\u0644\u062e\u062a\u0627\u0645\u064a", "8,420.00"], rows: [["\u0627\u0644\u0641\u062a\u0631\u0629", "\u0633\u0628\u062a\u0645\u0628\u0631 2026"], ["\u0627\u0644\u062d\u0633\u0627\u0628", "\u0627\u0644\u062d\u0633\u0627\u0628 \u0627\u0644\u0631\u0626\u064a\u0633\u064a"]] },
      pair: { hero: ["\u062a\u0631\u0633\u0644", "2,500.00"], rows: [["\u0625\u0644\u0649", "\u0646\u0648\u0631 \u0644\u0644\u062a\u062c\u0627\u0631\u0629"], ["\u0627\u0644\u0631\u0633\u0648\u0645", "0.00"]] },
    },
  };

  /* Action groups sit in the footer; view and value groups sit above the content. */
  const inFooter = ["attached", "split", "pair"];

  function screen(platform) {
    const data = screens[state.lang][state.type];
    const node = el("div", "grp-screen");
    const slot = el("div");
    slot.dataset.slot = "group";
    slot.append(sample(platform));
    const hero = el("div", "studio-hero");
    hero.append(el("small", "", data.hero[0]), amount(data.hero[1]));
    showView = (index) => {
      const [label, value] = totals[state.lang][index];
      hero.replaceChildren(el("small", "", label), amount(value));
    };
    const box = el("div", "studio-box");
    data.rows.forEach(([label, value]) => {
      const row = el("div", "studio-row");
      row.append(el("span", "", label), /^[\d,]+\.\d\d$/.test(value) ? amount(value) : el("span", "", value));
      box.append(row);
    });
    const footer = inFooter.includes(state.type);
    node.dataset.footer = String(footer);
    node.dataset.wraps = String(state.type === "choice" || state.type === "filter");
    if (footer) node.append(hero, box);
    else node.append(slot, hero, box);
    return {
      title: words[state.lang].title[state.type],
      address: "app.hala.com",
      node,
      foot: footer ? slot : null,
    };
  }

  /* ---------- Code ---------- */

  function webCode() {
    const s = state;
    const lines = {
      segment: [
        "const range = createButtonGroup({",
        '  kind: "segment",',
        s.size === "block" ? "  block: true, // full width, 44 high" : `  size: "${s.size}",`,
        '  label: "Chart range",',
        `  options: [${["\"Day\"", "\"Week\"", "\"Month\"", "\"Year\""].slice(0, Number(s.count)).join(", ")}],`,
        '  value: "Day",',
        s.status === "disabled" ? "  disabled: true," : null,
        "  onChange: (value) => showRange(value),",
        "});",
      ],
      choice: [
        "const limit = createButtonGroup({",
        '  kind: "choice",',
        '  label: "Monthly card limit",',
        '  options: ["5k", "10k", "25k", "50k"],',
        '  value: "10k",',
        "  onChange: (value) => setLimit(value),",
        "});",
      ],
      filter: [
        "const methods = createButtonGroup({",
        '  kind: "filter",',
        '  label: "Payment methods",',
        '  options: ["mada", "Visa", "Apple Pay"],',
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
        '  kind: "attached", // shape: "tile" for the 12 radius',
        '  label: "Transfer actions",',
        "  options: [",
        '    { label: "Edit", icon: "edit" },',
        '    { label: "Delete", icon: "delete", tone: "danger" },',
        "  ],",
        "  onAction: (value) => run(value),",
        "});",
      ],
      split: [
        "const download = createButtonGroup({",
        '  kind: "split",',
        '  variant: "primary", // or "secondary"',
        '  size: "md", // "lg" on mobile',
        s.platform === "web" ? null : '  presentation: "sheet", // action sheet on mobile',
        '  label: "Export statement",',
        '  action: "Export",',
        '  menuLabel: "More export formats",',
        '  options: ["PDF", "CSV", "MT940"],',
        "  onAction: (format) => exportAs(format),",
        "});",
      ],
      pair: [
        "const actions = createButtonGroup({",
        '  kind: "pair",',
        s.platform === "web" ? null : '  layout: "stack", // mobile: primary on top',
        '  label: "Form actions",',
        "  options: [",
        s.platform === "web" ? '    { label: "Cancel", variant: "secondary" },' : '    { label: "Confirm transfer", variant: "primary" },',
        s.platform === "web" ? '    { label: "Save changes", variant: "primary" },' : '    { label: "Cancel", variant: "ghost" },',
        "  ],",
        "  onAction: (value) => run(value),",
        "});",
      ],
    };
    return lines[s.type].filter(Boolean).join("\n");
  }

  function snippets() {
    const s = state;
    const views = ["Day", "Week", "Month", "Year"].slice(0, Number(s.count)).map((v) => `"${v}"`).join(", ");
    const iosSize = { sm: "s", md: "m", lg: "l", block: "block" }[s.size];
    const androidSize = { sm: "S", md: "M", lg: "L", block: "Block" }[s.size];
    const ios = {
      segment: `HalaSegmentedControl([${views}],\n  selection: $range,\n  size: .${iosSize}\n)${s.status === "disabled" ? "\n.disabled(true)" : ""}`,
      choice: 'HalaChoiceChips(["5k", "10k", "25k", "50k"],\n  selection: $limit\n)',
      filter: 'HalaFilterChips(["mada", "Visa", "Apple Pay"],\n  selection: $methods\n)',
      icon: "HalaIconToggle([.barChart, .lineChart],\n  selection: $view\n)",
      attached: 'HalaAttachedButtons([\n  HalaAction("Edit", icon: .edit) { edit() },\n  HalaAction("Delete", icon: .delete, role: .destructive) { delete() }\n])',
      split: 'HalaSplitButton("Export",\n  variant: .primary,\n  options: ["PDF", "CSV", "MT940"]\n) { format in\n  export(format)\n}',
      pair: 'HalaActionPair(\n  primary: HalaAction("Confirm transfer") { confirm() },\n  secondary: HalaAction("Cancel", role: .cancel) { cancel() },\n  layout: .stack\n)',
    };
    const android = {
      segment: `HalaSegmentedControl(\n  options = listOf(${views}),\n  selected = range,\n  size = HalaSegmentSize.${androidSize},\n  enabled = ${s.status === "disabled" ? "false" : "true"},\n  onSelect = { range = it }\n)`,
      choice: 'HalaChoiceChips(\n  options = listOf("5k", "10k", "25k", "50k"),\n  selected = limit,\n  onSelect = { limit = it }\n)',
      filter: 'HalaFilterChips(\n  options = listOf("mada", "Visa", "Apple Pay"),\n  selected = methods,\n  onChange = { methods = it }\n)',
      icon: "HalaIconToggle(\n  options = listOf(R.drawable.bar_chart, R.drawable.line_chart),\n  selected = view,\n  onSelect = { view = it }\n)",
      attached: 'HalaAttachedButtons(\n  actions = listOf(\n    HalaAction("Edit", icon = R.drawable.edit, onClick = onEdit),\n    HalaAction("Delete", icon = R.drawable.delete, isDestructive = true, onClick = onDelete),\n  ),\n)',
      split: 'HalaSplitButton(\n  text = "Export",\n  variant = HalaButtonVariant.Primary,\n  options = listOf("PDF", "CSV", "MT940"),\n  onSelect = { format -> export(format) },\n)',
      pair: 'HalaActionPair(\n  primary = HalaAction("Confirm transfer", onClick = onConfirm),\n  secondary = HalaAction("Cancel", onClick = onCancel),\n  layout = HalaPairLayout.Stack,\n)',
    };
    return { web: webCode(), ios: ios[s.type], android: android[s.type] };
  }

  const codeNotes = {
    web: "Real API from components/button-groups/button-groups.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };

  /* Use / Don't, from the Figma Board. */
  const rules = [
    [true, "Keep labels short and parallel: \u201cDay \u00b7 Week \u00b7 Month\u201d."],
    [false, "Don't use a segmented control for actions; it only switches views."],
    [true, "Keep segments in one group the same width."],
    [false, "Don't put more than 5 segments; use tabs or a dropdown."],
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
            draw();
          },
        }));
        return row;
      }

      function renderProps() {
        const rows = [control("Group", "choice", types, "type")];
        if (state.type === "segment") {
          rows.push(
            control("Size", "segment", [["sm", "S"], ["md", "M"], ["lg", "L"], ["block", "Full width"]], "size"),
            control("Count", "segment", [["2", "2"], ["3", "3"], ["4", "4"]], "count"),
            control("State", "choice", [["default", "Default"], ["hover", "Hover"], ["focus", "Focus"], ["pressed", "Pressed"], ["disabled", "Disabled"]], "status"),
          );
        }
        api.props.replaceChildren(...rows);
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "\u0627\u0644\u0639\u0631\u0628\u064a\u0629" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, screen));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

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
        ["Figma component", "Property", "Values", "Web (createButtonGroup)"],
        [
          ["Segmented control", "Size", "Block, S, M, L", code('block: true, size: "sm" | "md" | "lg"')],
          ["Segmented control", "Count", "2, 3, 4", code("options")],
          ["Segmented control", "State", "Default, Hover, Focus, Pressed, Disabled", code("disabled (other states come from the browser)")],
          ["Choice chip group", "Selected, Label", "One chip", code('kind: "choice", value, options')],
          ["Filter chip group", "Selected", "Any number", code('kind: "filter", value: []')],
          ["Icon toggle group", "Count", "2, 3", code('kind: "icon", options[].icon')],
          ["Attached buttons", "Shape, Type", "Pill, Tile \u00b7 Actions, Pager", code('shape: "tile", options[].inert')],
          ["Split button", "Variant, Size", "Primary, Secondary \u00b7 M, L", code("variant, size")],
          ["Split button", "State", "Default, Open", code("opens from the chevron")],
          ["Split button", "Label, Label (Arabic)", "Text", code("action")],
          ["Action sheet", "Options", "List", code('presentation: "sheet"')],
          ["Action pair", "Type", "Form, Destructive, Approval, Multi-step, Mobile", code('options[].variant, layout: "stack"')],
          ["Action pair", "Second button", "Text, Full width", code('variant: "ghost" | "secondary"')],
          ["All", "Direction", "LTR, RTL", code("dir on the page")],
        ]
      ));
      panes.code.append(codeSection, props);

      /* Specs */
      const sizes = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      sizes.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Segmented track", "padding 4, radius/pill, background/pressed", code("--space-4, --radius-pill, --background-pressed")],
          ["Segment S", "72 \u00d7 32, Label/XSmall 13 SemiBold. Chart headers, inside cards and tables.", code("--size-segment-small, --size-sm")],
          ["Segment M", "104 \u00d7 40, Label/Small 14 Medium. Default: page sections and drawers.", code("--size-segment-medium, --size-md")],
          ["Segment L", "130 \u00d7 48, Label/Medium 15 SemiBold. Mobile and key choices, e.g. transfer type.", code("--size-segment-large, --space-48")],
          ["Segment full width", "44 high, equal widths, Label/Medium 15 SemiBold", code("--target-web")],
          ["Choice chip", "40 high, padding 16, border/button 1.5, gap 8", code("--size-md, --space-16, --stroke-1-5, --space-8")],
          ["Filter chip", "36 high, padding 14, selected fill and Action/Primary border", code("--size-icon-tile-default, --background-selected")],
          ["Icon toggle", "tile 40 \u00d7 36, radius 8; group padding 4, gap 2, radius 12", code("--size-md, --radius-8, --radius-12")],
          ["Attached", "46 high, radius/pill (Tile 12), border/button 1, items 44", code("--border-button, --radius-pill, --radius-12")],
          ["Split", "M 44 (padding 20, chevron 44), L 52 (padding 28, chevron 56)", code("--button-height, --space-56")],
          ["Split menu", "240 wide, padding 6, radius 12, Shadow/Floating", code("--icon-gap-inline, --radius-12, --shadow-2")],
          ["Action sheet", "options radius 20, rows 52, gap 8", code("--radius-20, --size-control-mobile, --space-8")],
          ["Action pair (web)", "gap 10, Button M 44", code("--icon-gap-default")],
          ["Action pair (mobile)", "primary L 52, text button 48; full width gap 12; 16 side margins, above the home indicator", code("--space-48, --space-12")],
        ]
      ));
      const states = section("Segment states", "What changes on each state of one segment.");
      states.append(table(
        ["State", "Fill", "Text", "Code"],
        [
          ["Default", "none", "text/tertiary", code("--text-tertiary")],
          ["Selected", "background/primary + Shadow/Raised", "text/primary", code("--background-primary, --shadow-1, --text-primary")],
          ["Hover (web)", "background/primary at 55%", "text/primary", code("color-mix of --background-primary 55%")],
          ["Pressed", "background/primary at 80%", "text/primary", code("color-mix of --background-primary 80%")],
          ["Focus", "Focus/Ring", "text/primary", code("--focus-ring, offset --space-4")],
          ["Disabled (whole group)", "opacity/45", "unchanged", code("--opacity-45")],
        ]
      ));
      panes.specs.append(sizes, states);

      /* Accessibility */
      const ax = section("Accessibility", "What the groups must do for touch, keyboard and screen reader users.");
      const axGrid = el("div", "studio-ax");
      const axCard = (titleText, text, items) => {
        const figure = el("figure", "studio-ax-card");
        const vis = el("div", "studio-ax-vis");
        vis.style.setProperty("--n", items.length);
        items.forEach(([node, label, value]) => {
          const spec = el("div", "studio-ax-spec");
          const slot = el("div", "studio-ax-slot");
          slot.append(node);
          const note = el("div", "studio-ax-note");
          note.append(el("span", "", label), el("b", "", value));
          spec.append(slot, note);
          vis.append(spec);
        });
        const cap = el("figcaption");
        cap.append(el("b", "", titleText), document.createTextNode(text));
        figure.append(vis, cap);
        axGrid.append(figure);
      };
      const two = (value, extra = {}) => group({ kind: "segment", size: "sm", label: "Range", options: ["Day", "Week"], value, ...extra });
      axCard("Keyboard", "Tab moves to the group once. Arrow keys move inside segmented controls and choice chips, and select as they move.",
        [[two("Day", { state: "focus" }), "Focus ring", "2 px, always visible"]]);
      axCard("Screen readers", "Every group has a label. Segmented controls are tab lists, single-choice chips are radio groups, and filter chips are pressed buttons.",
        [[group({ kind: "filter", label: "Payment methods", options: ["mada", "Visa"], value: ["mada"] }), "Filter chip", "aria-pressed"]]);
      axCard("Icon-only", "Every icon-only button has a tooltip and an aria-label that says what it does.",
        [[group({ kind: "icon", label: "Chart view", value: "bar", options: [{ label: "Bar chart", value: "bar", icon: "bar-chart" }, { label: "Line chart", value: "line", icon: "line-chart" }] }), "aria-label", "Bar chart"]]);
      axCard("Split button", "The chevron is its own button with a label, says whether it is open, and Escape closes the menu or sheet.",
        [[group({ kind: "split", label: "Export statement", action: "Export", value: "PDF", menuLabel: "More export formats", options: ["PDF", "CSV"] }), "Chevron", "aria-expanded"]]);
      axCard("Touch target", "Small and Medium segments are under 44 high. In the app use the full-width segmented control, which is 44.",
        [[two("Week", { size: "lg" }), "Large", "48 high"]]);
      axCard("Arabic and RTL", "Order mirrors with the page and web primary moves to the left. Amounts and the riyal sign never mirror, and the pager keeps its arrows in place.",
        [[(() => {
          const node = el("div");
          node.dir = "rtl";
          node.lang = "ar";
          node.append(group({ kind: "segment", size: "sm", label: "المدى", options: ["يوم", "أسبوع"], value: "يوم" }));
          return node;
        })(), "العربية", "Mirrored"]]);
      ax.append(axGrid);
      panes.accessibility.append(ax);

      /* Changelog */
      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "STC is إس تي سي in the Arabic example."],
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
      draw();
    },
  });
})();

/* ---------- Input fields ---------- */
(function () {
  const { build, el, amount, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
      title: { text: "Business", password: "Create password", otp: "Verify", formatted: "New transfer", compact: "Transactions" },
      name: "Company name (English)", nameValue: "Khamis Arabia Co", nameHint: "As written on your CR",
      nameError: "Enter the name as written on your CR", nameOk: "Verified with Wathq",
      cr: "CR number", password: "Create password", sign: "Password", wrongPassword: "Wrong password",
      code: "Enter the code", sent: "Sent by SMS to +966 50 ••• •• 26", prompt: "Didn't get it?", resend: "Resend code", resendIn: "Resend in",
      wrong: "Wrong code. 2 attempts left.", verified: "Code verified",
      phone: "Mobile number", phoneError: "Enter 9 digits starting with 5", phoneOk: "Matches Absher record",
      amount: "Amount", available: "Available  175,000.00", over: "More than your available  175,000.00",
      date: "Date of birth", link: "Store link", linkHint: "Customers use this link to open your store.", linkOk: "Link available",
      search: "Search transactions", status: "Status", settled: "Settled", terminal: "Terminal", all: "All",
      next: "Continue", verify: "Verify", transfer: "Review transfer", cancel: "Cancel",
      rows: [["Al Baik", "44.00"], ["Jarir Bookstore", "215.00"], ["STC", "172.50"]],
    },
    ar: {
      title: { text: "المنشأة", password: "كلمة المرور", otp: "التحقق", formatted: "تحويل جديد", compact: "العمليات" },
      name: "اسم المنشأة", nameValue: "شركة خميس العربية للتجارة", nameHint: "كما هو في السجل التجاري",
      nameError: "أدخل الاسم كما هو في السجل", nameOk: "تم التحقق عبر واثق",
      cr: "رقم السجل التجاري", password: "أنشئ كلمة مرور", sign: "كلمة المرور", wrongPassword: "كلمة المرور غير صحيحة",
      code: "أدخل الرمز", sent: "أُرسل برسالة نصية إلى +966 50 ••• •• 26", prompt: "لم يصلك الرمز؟", resend: "إعادة الإرسال", resendIn: "إعادة الإرسال خلال",
      wrong: "رمز خاطئ. بقيت محاولتان.", verified: "تم التحقق من الرمز",
      phone: "رقم الجوال", phoneError: "أدخل 9 أرقام تبدأ بـ 5", phoneOk: "مطابق لسجل أبشر",
      amount: "المبلغ", available: "المتاح  175,000.00", over: "أكثر من رصيدك  175,000.00",
      date: "تاريخ الميلاد", link: "رابط المتجر", linkHint: "يفتح العملاء متجرك بهذا الرابط.", linkOk: "الرابط متاح",
      search: "ابحث في العمليات", status: "الحالة", settled: "مُسدَّد", terminal: "الجهاز", all: "الكل",
      next: "متابعة", verify: "تحقق", transfer: "مراجعة التحويل", cancel: "إلغاء",
      rows: [["البيك", "44.00"], ["مكتبة جرير", "215.00"], ["إس تي سي", "172.50"]],
    },
  };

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
      strength: s !== "error" && state.lang === "en",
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
      iban: () => field({ ...base, label: "IBAN", value: "SA03 8000 0000 6080 1016 7519", mono: true }),
      amount: () => field({ ...base, label: w.amount, value: "25,000.00", format: "amount", amount: { available: w.available }, hint: s === "error" ? w.over : w.available }),
      date: () => field({ ...base, label: w.date, value: "12 / 12 / 1991", mono: true }),
      link: () => field({ ...base, label: w.link, value: "noor", format: "link", prefix: "hala.com/", hint: s === "success" ? w.linkOk : w.linkHint }),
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

  function screen(platform) {
    const w = words[state.lang];
    const node = el("div", "in-screen");
    let foot = null;
    const button = (label) => window.createButton({ label, variant: "primary", size: platform === "web" ? "md" : "lg", block: true });
    if (state.set === "text") {
      node.append(textField(), field({ label: w.cr, value: "2346041544", mono: true, state: "filled" }));
      foot = button(w.next);
    } else if (state.set === "password") {
      node.append(passwordField());
      foot = button(w.next);
    } else if (state.set === "otp") {
      node.append(otpField());
      foot = button(w.verify);
    } else if (state.set === "formatted") {
      node.append(formattedField());
      const box = el("div", "studio-box");
      w.rows.slice(0, 2).forEach(([name, value]) => {
        const row = el("div", "studio-row");
        row.append(el("span", "", name), amount(value));
        box.append(row);
      });
      node.append(box);
      foot = button(w.transfer);
    } else {
      const filters = el("div", "in-screen-filters");
      filters.append(compactField(), field({ size: "sm", float: false, shape: state.shape === "pill" ? "pill" : undefined, label: w.terminal, value: w.all, state: "filled", trailingIcon: "expand" }));
      const box = el("div", "studio-box");
      w.rows.forEach(([name, value]) => {
        const row = el("div", "studio-row");
        row.append(el("span", "", name), amount(value));
        box.append(row);
      });
      node.append(field({ size: "sm", float: false, shape: state.shape === "pill" ? "pill" : undefined, leadingIcon: "search", placeholder: w.search }), filters, box);
    }
    return { title: w.title[state.set], address: "app.hala.com", node, foot };
  }

  /* ---------- Code ---------- */

  function webCode() {
    const s = state;
    const locked = `  state: "${s.status}", // specimen only; leave out in product code`;
    if (s.set === "otp") {
      return ["const code = createOtp({", '  title: "Enter the code",', '  description: "Sent by SMS to +966 50 ••• •• 26",', "  countdown: 42,", '  match: "123456", // demo only', s.status === "error" || s.status === "success" ? `  status: "${s.status}",` : null, "});"].filter(Boolean).join("\n");
    }
    if (s.set === "password") {
      return ["const password = createInput({", '  type: "password",', '  label: "Password",', "  strength: true, // meter and rules when creating one", s.status === "error" ? '  hint: "Wrong password",' : null, locked, "});"].filter(Boolean).join("\n");
    }
    if (s.set === "compact") {
      return ["const status = createInput({", '  size: "sm",', "  float: false,", s.shape === "pill" ? '  shape: "pill",' : null, '  label: "Status",', '  value: "Settled",', '  trailingIcon: "expand",', s.status === "default" ? null : locked, "});"].filter(Boolean).join("\n");
    }
    if (s.set === "formatted") {
      const lines = {
        phone: ['  label: "Mobile number",', '  format: "phone",', '  prefix: "+966",'],
        iban: ['  label: "IBAN",', '  format: "iban",', '  iban: { banks: { 80: "Al Rajhi" }, check: true },'],
        amount: ['  label: "Amount",', '  format: "amount", // adds the Riyal sign', "  amount: { limit: 175000 },"],
        date: ['  label: "Date of birth",', "  mono: true,", '  trailingIcon: "calendar",'],
        link: ['  label: "Store link",', '  format: "link",', '  prefix: "hala.com/",'],
      };
      return ["const input = createInput({", ...lines[s.type], locked, "});"].join("\n");
    }
    return ["const name = createInput({", '  label: "Company name (English)",', '  hint: "As written on your CR",', s.status === "disabled" ? "  disabled: true," : s.status === "readonly" ? "  readOnly: true," : locked, "  validate: (value, { touched }) =>", '    touched && value.length < 3 ? { error: "At least 3 characters" } : {},', "});"].join("\n");
  }

  function snippets() {
    const s = state;
    const error = s.status === "error";
    const ios = {
      text: `HalaTextField("Company name (English)",\n  text: $name,\n  helper: "As written on your CR"${error ? ',\n  error: "Enter the name as written on your CR"' : ""}\n)${s.status === "disabled" ? "\n.disabled(true)" : ""}`,
      password: 'HalaPasswordField("Password",\n  text: $password,\n  showsStrength: true\n)\n.textContentType(.newPassword)',
      otp: 'HalaOTPField(code: $code, length: 6)\n  .keyboardType(.numberPad)\n  .textContentType(.oneTimeCode) // offers the code from Messages',
      formatted: `HalaFormattedField(.${s.type},\n  text: $value\n)`,
      compact: `HalaCompactField("Status",\n  value: status,\n  shape: .${s.shape}\n)`,
    };
    const android = {
      text: `HalaTextField(\n  value = name,\n  onValueChange = { name = it },\n  label = "Company name (English)",\n  helper = "As written on your CR",\n  isError = ${error},\n  enabled = ${s.status !== "disabled"}\n)`,
      password: "HalaPasswordField(\n  value = password,\n  onValueChange = { password = it },\n  showStrength = true,\n  modifier = Modifier.semantics { contentType = ContentType.NewPassword },\n)",
      otp: "HalaOtpField(\n  value = code,\n  onValueChange = { code = it },\n  length = 6,\n  modifier = Modifier.semantics { contentType = ContentType.SmsOtpCode }, // offers the code from the message\n)",
      formatted: `HalaFormattedField(\n  type = HalaFieldType.${types.find(([key]) => key === s.type)[1].replace("IBAN", "Iban")},\n  value = value,\n  onValueChange = { value = it }\n)`,
      compact: `HalaCompactField(\n  label = "Status",\n  value = status,\n  shape = HalaFieldShape.${s.shape === "pill" ? "Pill" : "Rect"},\n  onClick = onOpen,\n)`,
    };
    return { web: webCode(), ios: ios[s.set], android: android[s.set] };
  }

  const codeNotes = {
    web: "Real API from components/inputs/inputs.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };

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
            draw();
          },
        }));
        return row;
      }

      function renderProps() {
        const rows = [control("Component", "choice", sets, "set")];
        if (state.set === "formatted") rows.push(control("Type", "choice", types, "type"));
        if (state.set === "compact") rows.push(control("Shape", "segment", [["pill", "Pill"], ["rect", "Rect"]], "shape"));
        rows.push(control("State", "choice", statuses[state.set].map((key) => [key, names[key]]), "status"));
        if (state.set === "password") rows.push(control("Masked", "segment", [["on", "On"], ["off", "Off"]], "masked"));
        api.props.replaceChildren(...rows);
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, screen));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      /* Overview: when to use, then the Do and don't pairs from the Board. */
      const when = section("When to use");
      const rows = el("div", "studio-rows");
      [["Text field", "Names, numbers and short free text. The label floats and the helper gives guidance."],
        ["Password", "Sign-in, and creating a password with the strength meter and rules."],
        ["OTP code", "A one-time code sent by SMS. Six boxes that submit on the last digit."],
        ["Formatted field", "Phone, IBAN, amount, date and link. Formats while the person types."],
        ["Compact field", "Web toolbars and table filters, where the context gives the meaning."],
        ["Use something else", "Long text is a Textarea. A choice from a list is a Drop down. Yes or no is a Selection control."]].forEach(([h, p]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", p));
        rows.append(row);
      });
      when.append(rows);

      const dodont = section("Do and don't", "Four habits that keep forms quick and forgiving.");
      dodont.id = "inputs-rules";
      const list = el("div", "in-rules");
      rules.forEach(([yes, no]) => {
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
        ["Figma component", "Property", "Values", "Web"],
        [
          ["Text field", "Label, Value, Helper", "Text (Arabic pairs)", code("label, value, hint")],
          ["Text field", "Show leading icon, Show trailing icon", "On, Off", code("leadingIcon, trailingIcon")],
          ["Text field", "State", "Empty, Hover, Focus, Filled, Error, Success, Disabled, Read-only", code("disabled, readOnly, validate (others come from the browser)")],
          ["Password field", "Masked", "On, Off", code('type: "password" (show and hide button)')],
          ["Password strength, rule", "Level, Value", "Weak to Strong, Off, On", code("strength: true")],
          ["OTP code, OTP box", "Title, Description, State", "Empty, Active, Filled, Error, Success, Disabled", code("createOtp({ title, description, status })")],
          ["OTP code", "Message, Success message", "Text (Arabic pairs)", code("wrong, verified")],
          ["Formatted field", "Type", "Phone, IBAN, Amount, Date, Link", code("format, prefix, mono")],
          ["Formatted field", "Show action", "On, Off", code("action: { label, onClick }")],
          ["Formatted field", "Show helper amount", "On, Off", code("amount: { available, limit }")],
          ["Compact field", "Shape", "Pill, Rect", code('size: "sm", float: false, shape: "pill"')],
          ["Compact field", "Show icon, Show shortcut", "On, Off", code("leadingIcon, kbd")],
          ["All", "Direction", "LTR, RTL", code("dir on the page")],
        ]
      ));
      panes.code.append(codeSection, props);

      /* Specs */
      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Field box", "60 high, padding 14, gap 10, radius 8, border/input 1", code("--size-input, --pad-input-x, --icon-gap-default, --radius-8, --border-input")],
          ["Label (empty)", "Body/Regular, text/placeholder", code("--type-body-regular-size, --text-placeholder")],
          ["Label (floating)", "Caption/Regular 13, text/primary", code("--type-caption-size, --text-primary")],
          ["Value", "Body/Regular; numbers Number/Medium (Hala Mono)", code("--type-body-regular-size, --type-number-medium-size")],
          ["Helper", "Caption/Regular, text/hint, 6 below the box", code("--type-caption-size, --text-hint, --icon-gap-inline")],
          ["Success mark", "22 round, success fill", code("--size-badge-feature, --success")],
          ["Strength", "4 bars 4 high, gap 4; level in Label/XSmall", code("--space-4, --success")],
          ["OTP box", "70 × 80, radius 12, gap 10, Number/Large", code("--size-otp-box, --size-otp, --radius-12, --type-number-large-size")],
          ["Compact field", "36 high, padding 12, gap 8, radius pill or 8, border/button", code("--size-field-small, --pad-chip-x, --space-8, --radius-8, --border-button")],
        ]
      ));
      const states = section("Field states", "What changes on each state of the box.");
      states.append(table(
        ["State", "Fill", "Border", "Code"],
        [
          ["Empty, Filled", "background/primary", "border/input 1", code("--background-primary, --border-input")],
          ["Hover (web)", "background/primary", "input/border-hover 1", code("--input-border-hover")],
          ["Focus", "background/primary", "text/primary 1.5 + Focus/Input", code("--text-primary, --shadow-input")],
          ["Error", "input/bg-error", "error 1", code("--input-bg-error, --error")],
          ["Success", "background/primary", "border/input 1, success mark", code("--success")],
          ["Disabled", "input/bg-disabled", "input/border-muted 1", code("--input-bg-disabled, --input-border-muted")],
          ["Read-only", "input/bg-readonly", "input/border-muted 1", code("--input-bg-readonly, --input-border-muted")],
        ]
      ));
      panes.specs.append(specs, states);

      /* Accessibility */
      const ax = section("Accessibility", "What the fields must do for touch, keyboard and screen reader users.");
      const axRows = el("div", "studio-rows");
      [["Labels", "The floating label is the field's name; a placeholder never replaces it."],
        ["Errors", "The message replaces the helper, is announced as an alert, and the field is marked invalid."],
        ["Keyboard", "Tab reaches every field and its buttons. In OTP, typing moves forward, Backspace goes back and paste fills all boxes."],
        ["Keyboards on mobile", "Numeric for OTP and phone, decimal for amounts, so the right keys come up."],
        ["Colour", "Error and success are never colour alone: the helper text says what happened."],
        ["Arabic and RTL", "Text aligns right and icons and prefixes swap sides. Numbers, IBANs, codes and amounts stay left to right, with the Riyal sign on the left."]].forEach(([h, p]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", p));
        axRows.append(row);
      });
      ax.append(axRows);
      panes.accessibility.append(ax);

      /* Changelog */
      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "A disabled option in a multi select says why under its name. The icons of a disabled field fade with its text."],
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
        codeTab.setPlatform(platform);
        draw();
      });

      renderProps();
      draw();
    },
  });
})();

/* ---------- Text area ---------- */
(function () {
  const { build, el, amount, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
    en: { title: "New transfer", label: "Note to beneficiary", value: "Invoice INV-2041, September supplies", long, more: ", due by the end of October", help: "Shown on their statement", error: "Note is too long", to: "To", name: "Nour Trading", amount: "Amount", next: "Review transfer" },
    ar: { title: "تحويل جديد", label: "ملاحظة للمستفيد", value: "فاتورة INV-2041، توريدات سبتمبر", long: "فاتورة INV-2041، توريدات سبتمبر لفرع العليا في الرياض، الدفعة الثانية من ثلاث دفعات حسب عقد التوريد الموقّع، أمر الشراء رقم 118", more: "، تستحق قبل نهاية شهر أكتوبر القادم", help: "تظهر في كشف حسابه", error: "الملاحظة طويلة", to: "إلى", name: "نور للتجارة", amount: "المبلغ", next: "مراجعة التحويل" },
  };

  function fieldNode() {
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
  }

  function screen(platform) {
    const w = words[state.lang];
    const node = el("div", "ta-screen");
    const box = el("div", "studio-box");
    [[w.to, el("span", "", w.name)], [w.amount, amount("4,500.00")]].forEach(([name, side]) => {
      const row = el("div", "studio-row");
      row.append(el("span", "", name), side);
      box.append(row);
    });
    node.append(box, fieldNode());
    const foot = window.createButton({ label: w.next, variant: "primary", size: platform === "web" ? "md" : "lg", block: true });
    return { title: w.title, address: "app.hala.com", node, foot };
  }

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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };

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
    updated: "23 Dec 2026",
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
            draw();
          },
        }));
        return row;
      }

      const onOff = [["on", "On"], ["off", "Off"]];
      api.props.replaceChildren(control("State", statuses, "status"), control("Show counter", onOff, "counter"), control("Show helper", onOff, "helper"));

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, screen));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const when = section("When to use");
      when.append(rowList([
        ["Text area", "Notes, descriptions, reasons and messages that may run past one line."],
        ["Input field", "Names, IBANs, amounts, and short references of up to 35 characters."],
        ["Several inputs", "An address has parts, so give each part its own field."],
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
      const list = el("div", "ta-dd");
      rules.forEach(([yes, no]) => {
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
        ["Figma property", "Values", "Web"],
        [
          ["Label, Value, Helper", "Text (Arabic pairs)", code("label, value, hint")],
          ["Show helper", "On, Off", code("hint (leave out to hide)")],
          ["Show counter, Counter", "On, Off; text", code("maxLength (counts for you), showCount")],
          ["State", "Empty, Focus, Filled, Near limit, Error, Disabled", code('state: "disabled"; the others come from typing and maxLength')],
          ["Direction", "LTR, RTL", code("dir on the page")],
        ]
      ));
      panes.code.append(codeSection, props);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Box", "104 high at least, padding 10 14, gap 4, radius 8, border/input 1", code("--size-input + --size-control-fixed, --pad-badge-x, --pad-input-x, --space-4, --radius-8")],
          ["Label (empty)", "Body/Regular, text/placeholder", code("--type-body-regular-size, --text-placeholder")],
          ["Label (floating)", "Caption/Regular, text/primary", code("--type-caption-size, --text-primary")],
          ["Text", "Body/Regular, text/primary", code("--type-body-regular-size, --text-primary")],
          ["Footer", "6 below the box, 12 between helper and counter", code("--icon-gap-inline, --space-12")],
          ["Helper", "Caption/Regular, text/hint", code("--type-caption-size, --text-hint")],
          ["Counter", "Number/Medium (Hala Mono), control/border", code("--font-mono, --type-number-medium-size, --control-border")],
        ]
      ));
      const states = section("Field states", "What changes on each state.");
      states.append(table(
        ["State", "Fill", "Border", "Counter and helper", "Code"],
        [
          ["Empty, Filled", "background/primary", "border/input 1", "control/border, text/hint", code("--background-primary, --border-input")],
          ["Focus", "background/primary", "text/primary 1.5 + Focus/Input", "no change", code("--text-primary, --shadow-input")],
          ["Near limit", "background/primary", "border/input 1", "status/warning/solid", code("--status-warning-solid")],
          ["Error", "input/bg-error", "error 1", "error", code("--input-bg-error, --error")],
          ["Disabled", "input/bg-disabled", "input/border-muted 1", "control/border", code("--input-bg-disabled, --input-border-muted, --text-disabled")],
        ]
      ));
      panes.specs.append(specs, states);

      const ax = section("Accessibility", "What the field must do for touch, keyboard and screen reader users.");
      ax.append(rowList([
        ["Label", "The floating label is the field's name; a placeholder never replaces it."],
        ["Errors", "The message replaces the helper and the field is marked invalid. It appears when the person leaves the field, not while typing."],
        ["Keyboard", "Tab reaches the field. Return adds a new line; a composer sends with its button or Command and Return."],
        ["Colour", "Near limit and error are never colour alone: the counter and the message say what happened."],
        ["Arabic and RTL", "Text aligns right and the counter moves left but keeps its digits left to right. Set dir=\"auto\" so the text follows the language typed."],
      ]));
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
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

      draw();
    },
  });
})();

/* ---------- Selection controls ---------- */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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

  const words = {
    en: {
      title: { checkbox: "Terminals", radio: "Settlement", toggle: "Card", row: "Size", card: "Account type", plan: "Terminal plan", image: "Business type", nav: "Home" },
      checks: ["Olaya · counter 1", "Olaya · counter 2", "Al Malqa"], radios: ["Daily", "Weekly", "Instant"], toggles: ["Online payments", "Contactless", "International"], sizes: ["Small", "Medium", "Large"],
      cards: [["Business", "For registered companies"], ["Freelancer", "For a freelance permit"]],
      plans: [["Annual rental", "Billed yearly, 20% less", "79", "per month"], ["Monthly rental", "Cancel anytime", "99", "per month"]],
      images: [["Restaurant", "Restaurants, cafés, cloud kitchens"], ["Shop", "Retail stores and boutiques"]],
      tiles: [["POS", "12 terminals", "pos"], ["Cards", "3 active", "cards"]],
      next: "Continue",
    },
    ar: {
      title: { checkbox: "الأجهزة", radio: "التسوية", toggle: "البطاقة", row: "المقاس", card: "نوع الحساب", plan: "باقة الجهاز", image: "نوع النشاط", nav: "الرئيسية" },
      checks: ["العليا · كاشير 1", "العليا · كاشير 2", "الملقا"], radios: ["يومي", "أسبوعي", "فوري"], toggles: ["المدفوعات الإلكترونية", "الدفع اللاتلامسي", "الدولي"], sizes: ["صغير", "وسط", "كبير"],
      cards: [["أعمال", "للشركات المسجلة"], ["عمل حر", "لحاملي وثيقة العمل الحر"]],
      plans: [["إيجار سنوي", "تُدفع سنوياً، أقل بـ 20%", "79", "شهرياً"], ["إيجار شهري", "ألغِ في أي وقت", "99", "شهرياً"]],
      images: [["مطعم", "مطاعم ومقاهٍ ومطابخ سحابية"], ["متجر", "متاجر التجزئة والأزياء"]],
      tiles: [["نقاط البيع", "12 جهازاً", "pos"], ["البطاقات", "3 نشطة", "cards"]],
      next: "متابعة",
    },
  };

  function money(value, tag, className) {
    const node = el(tag || "span", className || "sel-money");
    const mark = el("span", "sel-riyal");
    mark.setAttribute("role", "img");
    mark.setAttribute("aria-label", "riyals");
    node.append(mark, value);
    return node;
  }

  /* The chosen state goes on the first item only; the others stay at rest. */
  function control(kind, label, index) {
    const s = index === 0 ? state.status : "default";
    return window.createChoice({
      kind,
      label,
      size: kind === "switch" && state.size !== "md" ? state.size : undefined,
      checked: index === 0 ? state.value !== "off" : kind === "switch" && index === 1,
      mixed: index === 0 && state.value === "mixed",
      state: ["hover", "pressed", "focus"].includes(s) ? s : undefined,
      disabled: s === "disabled",
      error: s === "error",
      loading: s === "loading",
      danger: s === "danger",
    });
  }

  function panel(nodes) {
    const node = el("div", "sel-panel sel-list");
    node.append(...nodes);
    return node;
  }

  function card([title, sub], index) {
    const s = index === 0 ? state.status : "default";
    const node = el("div", "sel-mini");
    const on = s === "selected" || s === "focus";
    if (on) node.dataset.on = "true";
    if (s !== "default") node.dataset.state = s;
    const well = el("span", "sel-well");
    const glyph = window.drawChoiceIcon("cards");
    if (glyph) well.append(glyph);
    const copy = el("span", "choice-copy");
    copy.append(el("strong", "", title), el("span", "choice-sub", sub));
    node.append(well, copy, window.createChoice({ kind: "radio", visual: true, checked: on, error: s === "error", disabled: s === "disabled" }));
    return node;
  }

  function plan([title, sub, price, unit], index) {
    const s = index === 0 ? state.status : "default";
    const node = el("div", "sel-plan");
    node.setAttribute("aria-checked", s === "selected" ? "true" : "false");
    const copy = el("span", "choice-copy");
    copy.append(el("strong", "", title), el("span", "", sub));
    const cost = el("span", "sel-price");
    cost.append(money(price, "strong"), el("span", "", unit));
    node.append(window.createChoice({ kind: "radio", visual: true, checked: s === "selected", disabled: s === "disabled" }), copy, cost);
    if (s === "disabled") node.dataset.disabled = "true";
    return node;
  }

  function image([title, sub], index) {
    const node = el("div", "sel-photo");
    node.setAttribute("aria-checked", index === 0 && state.status === "selected" ? "true" : "false");
    const art = el("span", "sel-art");
    if (index) art.dataset.art = "soft";
    const copy = el("span", "sel-photo-copy");
    copy.append(el("strong", "", title), el("span", "", sub));
    node.append(art, copy);
    return node;
  }

  function screen(platform) {
    const w = words[state.lang];
    const node = el("div", "sel-screen");
    const set = state.set;
    if (set === "checkbox") node.append(panel(w.checks.map((label, i) => control("checkbox", label, i))));
    else if (set === "radio") node.append(panel(w.radios.map((label, i) => control("radio", label, i))));
    else if (set === "toggle") node.append(panel(w.toggles.map((label, i) => control("switch", label, i))));
    else if (set === "row") {
      node.append(panel(w.sizes.map((label, i) => {
        const row = window.createChoice({ kind: "radio", label, checked: i === 0, disabled: i === 0 && state.status === "disabled" });
        row.append(money(["990.00", "1,240.00", "1,490.00"][i], "span", "choice-extra sel-money"));
        return row;
      })));
    } else if (set === "card") node.append(...w.cards.map(card));
    else if (set === "plan") node.append(...w.plans.map(plan));
    else if (set === "image") node.append(...w.images.map(image));
    else {
      const grid = el("div", "sel-tiles");
      w.tiles.forEach(([title, count, icon], i) => grid.append(window.createNavTile({ icon, title, count, disabled: i === 0 && state.status === "disabled" })));
      node.append(grid);
    }
    const foot = ["toggle", "nav"].includes(set) ? null : window.createButton({ label: w.next, variant: "primary", size: platform === "web" ? "md" : "lg", block: true });
    return { title: w.title[set], address: "app.hala.com", node, foot };
  }

  function snippets() {
    const s = state;
    const kind = { checkbox: "checkbox", radio: "radio", toggle: "switch", row: "radio" }[s.set];
    const flag = ["disabled", "error", "loading", "danger"].includes(s.status) ? `  ${s.status}: true,` : null;
    let web;
    if (kind) {
      web = ["const choice = createChoice({", `  kind: "${kind}",`, '  label: "Online payments",', s.set === "row" ? '  sub: "Websites and apps",' : null, `  checked: ${s.value !== "off"},`, s.value === "mixed" ? "  mixed: true," : null, s.set === "toggle" && s.size !== "md" ? `  size: "${s.size}",` : null, flag, "  onChange: () => save(),", "});"].filter(Boolean).join("\n");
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
      ios = `${name}("Send now",\n  value: .now,\n  selection: $timing\n)`;
      android = `// Put the group in a Column with Modifier.selectableGroup().\n${name}(\n  label = "Send now",\n  selected = timing == Timing.Now,\n  onClick = { onTimingChange(Timing.Now) },\n  enabled = ${!off},\n)`;
    } else {
      ios = `${name}("Online payments",\n  isOn: $isOn\n)`;
      android = `${name}(\n  label = "Online payments",\n  checked = isOn,\n  onCheckedChange = { isOn = it },\n  enabled = ${!off},\n)`;
    }
    if (off) ios += "\n.disabled(true)";
    return { web, ios, android };
  }

  const codeNotes = {
    web: "Real API from components/selection/selection.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };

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
              renderProps();
            }
            draw();
          },
        }));
        return row;
      }

      function renderProps() {
        const rows = [prop("Component", sets, "set", "choice"), prop("State", statuses[state.set].map((key) => [key, names[key]]), "status", "choice")];
        if (["checkbox", "radio", "toggle"].includes(state.set)) {
          rows.push(prop("Value", [["off", "Off"], ["on", "On"], ...(state.set === "checkbox" ? [["mixed", "Mixed"]] : [])], "value"));
        }
        if (state.set === "toggle") rows.push(prop("Size", [["lg", "L"], ["md", "M"], ["sm", "S"]], "size"));
        api.props.replaceChildren(...rows);
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, screen));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const when = section("When to use");
      when.append(rowList([
        ["Checkbox", "Independent choices and consent. Mixed only for a parent with some children on."],
        ["Radio", "One choice from 2–5 visible options. Preselect a safe default."],
        ["Toggle", "Settings that apply right away, with no Save button."],
        ["Choice row", "A labelled control inside a list, sheet or form. The whole row is the tap target."],
        ["Selection card", "A choice that needs a description, or a grid of choices. Nav tiles are shortcuts."],
        ["Plan card", "A standalone plan or package with a price."],
        ["Image card", "One choice with a picture, such as the business type."],
      ]));
      const dodont = section("Do and don't", "Which control to use.");
      dodont.id = "selection-usage";
      const list = el("div", "sel-dd");
      rules.forEach(([yes, no]) => {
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
        ["Figma component", "Property", "Values", "Web"],
        [
          ["Checkbox", "Value", "Off, On, Mixed", code("checked, mixed")],
          ["Radio", "Value", "Off, On", code("checked")],
          ["Toggle", "Size", "L, M, S", code('size: "lg" | "sm" (M is the default)')],
          ["Toggle", "State", "Default, Hover, Pressed, Focus, Disabled, Error, Loading, Danger", code("disabled, error, loading, danger")],
          ["Choice row", "Label, Sub, Extra", "Text (Arabic pairs)", code("label, sub, extra")],
          ["Choice row", "Kind", "Checkbox, Radio, Toggle", code('kind: "checkbox" | "radio" | "switch"')],
          ["Selection card", "Layout, Kind=Nav", "Vertical, Nav", code("createNavTile({ icon, title, count })")],
          ["Selection, Plan, Image card", "All other properties", "See Figma", "No shared web component yet"],
          ["All", "Direction", "LTR, RTL", code("dir on the page")],
        ]
      ));
      panes.code.append(codeSection, props);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Checkbox", "18, radius 4, border 1.5 control/border", code("--size-check, --radius-4, --stroke-1-5, --control-border")],
          ["Radio", "18 circle, 8 dot", code("--size-check, --space-8")],
          ["Toggle L", "52 × 32, knob 26", code("--size-control-mobile, --size-sm, --size-switch")],
          ["Toggle M", "44 × 26, knob 20", code("--size-control-fixed, --size-switch, --size-icon-default")],
          ["Toggle S", "34 × 20, knob 16", code("--size-switch-small, --size-icon-default, --size-icon-inline")],
          ["Choice row", "gap 12; label Body/Regular; sub Body/Small, text/tertiary", code("--space-12, --type-body-regular-size, --type-body-small-size")],
          ["Selection card", "radius 12, padding 12, well 36 radius 12", code("--radius-12, --pad-row-y, --size-icon-tile-default")],
          ["Plan card", "radius 12, padding 16, gap 12", code("--radius-12, --space-16, --space-12")],
          ["Image card", "radius 12, art 112 high, copy padding 16", code("--radius-12, --space-56")],
          ["Nav tile", "radius 12, padding 16, gap 12; title Label/Medium", code("--radius-12, --space-16, --space-12, --type-label-medium-size")],
        ]
      ));
      const states = section("Control states", "What changes on checkbox, radio and toggle.");
      states.append(table(
        ["State", "Checkbox and radio", "Toggle", "Code token"],
        [
          ["Hover (web)", "Off: border text/secondary. On: control/on-pressed", "Off: control/track-hover. On: control/on-pressed", code("--text-secondary, --control-on-pressed, --control-track-hover")],
          ["Pressed", "Focus/Control halo; on fill control/on-pressed", "Off: control/track-pressed", code("--shadow-control, --control-track-pressed")],
          ["Focus", "Focus/Ring", "Focus/Ring", code("--focus-ring")],
          ["Disabled", "background/subtle, border/button", "background/pressed; on: border/control-hover", code("--background-subtle, --background-pressed, --border-control-hover")],
          ["Error", "error/soft, error border", "error/track; on: error", code("--status-error-tint, --error-track, --error")],
          ["Selected card", "background/selected, 2 action/primary", "", code("--background-selected, --action-primary")],
        ]
      ));
      panes.specs.append(specs, states);

      const ax = section("Accessibility", "What the controls must do for touch, keyboard and screen reader users.");
      ax.append(rowList([
        ["Target", "The whole row or card is the tap target, not just the control."],
        ["Roles", "Each control is announced as a checkbox, radio or switch, with its on, off or mixed value."],
        ["Keyboard", "Tab reaches every control and Space changes it. Focus shows a ring."],
        ["Errors", "A message under the group says what to do; colour is never the only signal."],
        ["Arabic and RTL", "Checkboxes and radios move to the right and toggles to the left. Amounts keep their digits left to right."],
      ]));
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "The checkbox has corners of 4 again. Same change in Figma."],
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
        codeTab.setPlatform(platform);
        draw();
      });

      renderProps();
      draw();
    },
  });
})();

/* ---------- Drop down ---------- */
(function () {
  const { build, el, amount, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const titles = { en: { select: "Transfer", combobox: "Add beneficiary", multi: "Reports" }, ar: { select: "التحويل", combobox: "إضافة مستفيد", multi: "التقارير" } };
  const errors = { en: { select: "Choose a purpose to continue", combobox: "Choose a bank to continue", multi: "Choose a branch to continue" }, ar: { select: "اختر الغرض للمتابعة", combobox: "اختر البنك للمتابعة", multi: "اختر فرعاً للمتابعة" } };

  /* The rest of the screen around the field: two rows and the primary action. */
  const forms = {
    en: {
      select: { rows: [["To", "Almarai Supply Co."], ["Amount", "4,500.00"]], next: "Continue" },
      combobox: { rows: [["To", "Almarai Supply Co."], ["Amount", "4,500.00"]], next: "Add beneficiary" },
      multi: { rows: [["Period", "September"], ["Total sales", "12,480.00"]], next: "Show report" },
    },
    ar: {
      select: { rows: [["إلى", "شركة المراعي للتوريد"], ["المبلغ", "4,500.00"]], next: "متابعة" },
      combobox: { rows: [["إلى", "شركة المراعي للتوريد"], ["المبلغ", "4,500.00"]], next: "إضافة مستفيد" },
      multi: { rows: [["الفترة", "سبتمبر"], ["إجمالي المبيعات", "12,480.00"]], next: "عرض التقرير" },
    },
  };

  function field(platform) {
    const s = state.status;
    const extra = {
      open: s === "open",
      disabled: s === "disabled",
      inline: s === "open",
    };
    if (s === "error") extra.error = errors[state.lang][state.kind];
    if (state.helper === "off") extra.helper = "";
    /* An error that asks for a choice comes with nothing chosen. */
    const empty = s === "placeholder" || s === "error";
    if (empty) Object.assign(extra, { value: state.kind === "multi" ? [] : "", query: "" });
    else if (state.kind === "combobox") extra.query = s === "open" ? demo.data[state.lang].query : demo.data[state.lang].banks[2][1];
    const node = demo[state.kind](extra, state.lang);
    const screen = el("div", "ddn-screen");
    const form = forms[state.lang][state.kind];
    const box = el("div", "studio-box");
    form.rows.forEach(([name, value]) => {
      const row = el("div", "studio-row");
      row.append(el("span", "", name), /^[\d,]+\.\d\d$/.test(value) ? amount(value) : el("span", "", value));
      box.append(row);
    });
    /* With the bottom sheet up, the rows make way so the field stays visible above it. */
    if (s === "open" && platform !== "web") screen.append(node);
    else screen.append(box, node);
    let foot = window.createButton({ label: form.next, variant: "primary", size: platform === "web" ? "md" : "lg", block: true });
    if (s === "open" && platform !== "web") {
      /* On mobile the same menu opens as a bottom sheet. */
      foot = el("div", "ddn-bottom");
      foot.append(node.querySelector(".input-menu"));
    }
    return { title: titles[state.lang][state.kind], address: "app.hala.com", node: screen, foot };
  }

  function snippets() {
    const s = state.status;
    const web = [
      "const field = createSelect({",
      `  kind: "${state.kind}",`,
      `  label: "${state.kind === "select" ? "Transfer purpose" : state.kind === "combobox" ? "Bank" : "Branches"}",`,
      "  options,",
      state.kind === "multi" ? '  countLabel: (n, total) => `${n} of ${total} selected`,' : null,
      state.helper === "on" && s !== "error" ? '  helper: "Shown on the receipt",' : null,
      s === "error" ? `  error: "${errors.en[state.kind]}",` : null,
      s === "disabled" ? "  disabled: true," : null,
      s === "open" ? "  open: true," : null,
      "});",
    ].filter(Boolean).join("\n");
    const name = { select: "HalaSelect", combobox: "HalaCombobox", multi: "HalaMultiSelect" }[state.kind];
    const ios = `${name}("Transfer purpose",\n  selection: $purpose,\n  options: options\n)${s === "disabled" ? "\n.disabled(true)" : ""}`;
    const android = `${name}(\n  label = "Transfer purpose",\n  selected = purpose,\n  options = options,\n  onSelect = { purpose = it },\n  enabled = ${s !== "disabled"},\n)`;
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
    updated: "24 Dec 2026",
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
          onChange: (value) => { state[key] = value; draw(); },
        }));
        return row;
      }

      api.props.replaceChildren(
        prop("Kind", kinds, "kind"),
        prop("State", statuses, "status"),
        prop("Show helper", [["on", "On"], ["off", "Off"]], "helper"),
      );

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, field));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const when = section("When to use");
      when.append(rowList([
        ["Select", "Pick one from a short list, up to 8 options."],
        ["Combobox", "Type to search a long list, such as banks."],
        ["Multi-select", "Several values, shown as tags. Used for filters, with a count and Clear all."],
      ]));
      const dodont = section("Do and don't", "Four habits for dropdowns.");
      dodont.id = "dropdown-rules";
      const list = el("div", "ddn-dd");
      rules.forEach(([yes, no]) => {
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
        ["Figma component", "Property", "Values", "Web"],
        [
          ["Dropdown field", "Kind", "Select, Combobox, Multi", code('kind: "select" | "combobox" | "multi"')],
          ["Dropdown field", "State", "Placeholder, Filled, Open, Error, Disabled", code("value, open, error, disabled")],
          ["Dropdown field", "Label, Value, Helper", "Text (Arabic pairs)", code("label, value, helper")],
          ["Dropdown field", "Show helper", "On, Off", code("helper")],
          ["Menu", "Count, Clear", "Text (Arabic pairs)", code("countLabel, clearLabel")],
          ["Menu option", "Label, Code, Meta, Reason", "Text (Arabic pairs)", code("label, code, meta, reason")],
          ["Menu option", "State", "Default, Hover, Selected, Disabled", code("value, disabled")],
          ["All", "Direction", "LTR, RTL", code("dir on the page")],
        ]
      ));
      panes.code.append(codeSection, props);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Field", "height 60, radius 8, padding 14, border/input; label Caption/Regular", code("--size-input, --radius-8, --border-input, --type-caption-size")],
          ["Field, open", "border 1.5 text/primary, Focus/Input; chevron up", code("--stroke-1-5, --text-primary, --shadow-input")],
          ["Field, error", "error border, input/bg-error; helper in error", code("--error, --input-bg-error")],
          ["Field, disabled", "input/border-muted, input/bg-disabled", code("--input-border-muted, --input-bg-disabled")],
          ["Menu", "radius 12, padding 6, gap 2, input/border-muted, Shadow/Menu", code("--radius-12, --icon-gap-inline, --gap-input-label, --shadow-menu")],
          ["Option", "height 44 (Bank 48), radius 8, padding 12, gap 12", code("--size-control-fixed, --target-android, --radius-8, --pad-chip-x")],
          ["Option, hover and selected", "background/sunken; background/selected", code("--background-sunken, --background-selected")],
          ["Mark", "32 circle, avatar tint 1, Label/XSmall", code("--size-avatar-s, --avatar-tint-1, --avatar-text-1")],
          ["Tag", "height 28, pill, status/success tint and text", code("--size-badge-lg, --status-success-tint, --status-success-text")],
          ["Footer", "top border, Clear Label/Small, count Body/Small", code("--input-border-muted, --action-ghost-text, --text-tertiary")],
        ]
      ));
      panes.specs.append(specs);

      const ax = section("Accessibility", "What the control must do for touch, keyboard and screen reader users.");
      ax.append(rowList([
        ["Roles", "The field announces a list, and each option says whether it is selected."],
        ["Keyboard", "Arrow keys move, Enter picks, Escape closes."],
        ["Disabled options", "Say why they are off; colour is never the only signal."],
        ["Mobile", "The same menu opens in a bottom sheet."],
        ["Arabic and RTL", "The chevron moves left and tags flow right to left. SWIFT codes and counts stay Latin."],
      ]));
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The search examples show several banks with one Arabic letter each. The Error example says Choose a purpose, as in Figma."],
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

      draw();
    },
  });
})();

/* ---------- Tabs ---------- */
(function () {
  const { build, el, amount, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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

  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };

  /* Two tabs show the board's Inbox; three and four show its Purchase card. */
  const screens = {
    en: {
      inbox: { title: "Inbox", tabs: [["Tasks", 3, [["Approve transfer", "Nour Trading"], ["Review invoice", "INV-2041"], ["Confirm beneficiary", "Al Noor Logistics"]]], ["Updates", 4, [["Card limit raised", "Purchase card"], ["Statement ready", "September 2026"], ["Payroll sent", "42 employees"]]]] },
      card: { title: "Purchase card", tabs: [
        ["Overview", 0, [["Available", { sar: "18,400.00" }], ["Status", "Active"], ["Card", "•••• 4821"]]],
        ["Limits", 0, [["Monthly limit", { sar: "25,000.00" }], ["Per transaction", { sar: "5,000.00" }], ["Spent this month", { sar: "6,600.00" }]]],
        ["Settings", 0, [["Online payments", "On"], ["International use", "On"], ["ATM withdrawals", "Off"]]],
        ["Activity", 0, [["Office supplies", { sar: "1,240.00" }], ["Cloud hosting", { sar: "3,180.00" }], ["Courier", { sar: "2,180.00" }]]],
      ] },
    },
    ar: {
      inbox: { title: "الوارد", tabs: [["المهام", 3, [["اعتماد تحويل", "نور للتجارة"], ["مراجعة فاتورة", "INV-2041"], ["تأكيد مستفيد", "النور اللوجستية"]]], ["التحديثات", 4, [["رفع حد البطاقة", "بطاقة المشتريات"], ["كشف الحساب جاهز", "سبتمبر 2026"], ["صرف الرواتب", "42 موظفاً"]]]] },
      card: { title: "بطاقة المشتريات", tabs: [
        ["نظرة عامة", 0, [["المتاح", { sar: "18,400.00" }], ["الحالة", "نشطة"], ["البطاقة", "\u200e•••• 4821"]]],
        ["الحدود", 0, [["الحد الشهري", { sar: "25,000.00" }], ["لكل عملية", { sar: "5,000.00" }], ["المصروف هذا الشهر", { sar: "6,600.00" }]]],
        ["الإعدادات", 0, [["الدفع عبر الإنترنت", "مفعّل"], ["الاستخدام الدولي", "مفعّل"], ["السحب من الصراف", "متوقف"]]],
        ["النشاط", 0, [["لوازم مكتبية", { sar: "1,240.00" }], ["استضافة سحابية", { sar: "3,180.00" }], ["توصيل", { sar: "2,180.00" }]]],
      ] },
    },
  };

  /* Four equal tabs on a phone leave no room for the long labels, so the phone uses short ones. */
  const short = { en: ["Info", "Limits", "Rules", "Log"], ar: ["عام", "الحدود", "الضبط", "سجل"] };

  function view(platform = state.platform, lang = state.lang) {
    const count = Number(state.count);
    const set = screens[lang][count === 2 ? "inbox" : "card"];
    let tabs = set.tabs.slice(0, count);
    if (count === 4 && platform !== "web") tabs = tabs.map((tab, index) => [short[lang][index], tab[1], tab[2]]);
    return { title: set.title, tabs };
  }

  /* The inbox shows its own counts; the card marks one view that needs attention. */
  function badge(tab, index) {
    if (state.counter !== "on") return 0;
    if (state.count === "2") return tab[1];
    return index === (state.count === "3" ? 1 : state.lang === "ar" ? 0 : 3) ? 1 : 0;
  }

  function field(platform) {
    const { title, tabs } = view(platform);
    const panels = el("div", "tbs-panels");
    const options = tabs.map((tab, index) => {
      const [label, , rows] = tab;
      const box = el("div", "studio-box");
      rows.forEach(([name, value]) => {
        const row = el("div", "studio-row");
        row.append(el("span", "", name), value.sar ? amount(value.sar) : el("span", "", value));
        box.append(row);
      });
      panels.append(box);
      return { label, count: badge(tab, index), panel: box };
    });
    const screen = el("div", "tbs-screen");
    screen.append(window.createTabs({ label: title, fit: state.fit, options, value: options[0].label }), panels);
    return { title, address: "app.hala.com", node: screen };
  }

  function snippets() {
    const { title, tabs } = view(state.platform, "en");
    const labels = tabs.map(([label]) => label);
    const list = tabs.map((tab, index) => `    { label: "${tab[0]}"${badge(tab, index) ? `, count: ${badge(tab, index)}` : ""} },`);
    const web = ["const tabs = createTabs({", `  label: "${title}",`, `  fit: "${state.fit}",`, "  options: [", ...list, "  ],", "  onChange: (value) => show(value),", "});"].join("\n");
    const ios = `HalaTabs(selection: $tab, fit: .${state.fit}) {\n${labels.map((label) => `  HalaTab("${label}")`).join("\n")}\n}`;
    const android = `HalaTabs(selected = tab, onSelect = { tab = it }, fit = HalaTabFit.${state.fit === "fill" ? "Fill" : "Hug"}) {\n${labels.map((label) => `  HalaTab("${label}")`).join("\n")}\n}`;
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
          onChange: (value) => { state[key] = value; draw(); },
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

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, field));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const when = section("When to use");
      when.append(rowList([
        ["Tabs", "Two to four views of the same thing, switched without leaving the page."],
        ["Hug", "Web page headers and drawers."],
        ["Fill", "Mobile, under the top bar. The tabs split the width equally."],
        ["Counter", "Only when something needs attention."],
      ]));
      const dodont = section("Do and don't", "Habits that keep tabs predictable.");
      dodont.id = "tabs-rules";
      const list = el("div", "tbs-dd");
      rules.forEach(([yes, no]) => {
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
        ["Figma component", "Property", "Values", "Web"],
        [
          ["Tabs", "Count", "2, 3, 4", code("options")],
          ["Tabs", "Fit", "Hug, Fill", code('fit: "hug" | "fill"')],
          ["Tabs, Tab item", "Direction", "LTR, RTL", code("dir on the page")],
          ["Tab item", "Label", "Text (Arabic pair)", code("label")],
          ["Tab item", "Show counter", "On, Off", code("count (hidden at 0)")],
          ["Tab item", "State", "Default, Hover, Active, Pressed, Focus, Disabled", code("value, disabled")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Tab item", "min height 44, padding top 12, sides 4, gap 10 to the line", code("--target-web, --pad-tab-top, --pad-tab-x, --gap-tab-underline")],
          ["Label", "Label/Small; active and pressed Label/Small Strong", code("--type-body-small-size, --font-weight-semibold")],
          ["Label colour", "tertiary; hover secondary; active and focus primary; disabled", code("--text-tertiary, --text-secondary, --text-primary, --text-disabled")],
          ["Line", "2, text/primary; pressed border/strong", code("--size-tab-underline, --text-primary, --border-strong")],
          ["Counter", "20 high pill, gap 6, background/sunken, Label/XSmall", code("--size-tab-counter, --gap-tab-counter, --background-sunken")],
          ["Focus", "2 ring, radius 8, text/primary", code("--stroke-focus, --radius-8, --text-primary")],
          ["Row", "Hug gap 18, Fill gap 0, 1 line border/quiet", code("--gap-tabs, --stroke-default, --border-quiet")],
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
      const ax = section("Accessibility", "What the control must do for keyboard and screen reader users.");
      ax.append(rowList([
        ["Keyboard", "Arrow keys move between tabs and switch the view. Tab moves into the content."],
        ["Selected", "The line and the weight change, so colour is never the only signal."],
        ["Arabic and RTL", "The first tab is the rightmost, the counter follows the label in reading order, and the arrow keys follow the reading direction."],
      ]));
      panes.accessibility.append(ax, platforms);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The dots before a card number stay on the left of the number in Arabic."],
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
      draw();
    },
  });
})();

/* ---------- Badges ---------- */
(function () {
  const { build, el, amount, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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

  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };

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
    ["active", "Active", "نشطة"],
    ["cancelled", "Cancelled", "ملغاة"],
  ];
  const copy = {
    en: { title: "Transaction", merchant: "Merchant", name: "Jarir Bookstore", card: "Card", date: "Date", when: "Today, 11:08" },
    ar: { title: "العملية", merchant: "التاجر", name: "مكتبة جرير", card: "البطاقة", date: "التاريخ", when: "اليوم، 11:08" },
  };

  const current = (lang) => statuses.find((item) => item[0] === state.status)[lang === "ar" ? 2 : 1];

  function badge() {
    const variant = state.style;
    return window.createBadge({
      tone: state.status,
      variant,
      size: state.size,
      icon: variant !== "dot" && state.icon === "on",
      label: current(state.lang),
    });
  }

  function field() {
    const t = copy[state.lang];
    const screen = el("div", "bd-screen");
    const hero = el("div", "bd-screen-hero");
    hero.append(amount("1,249.00"), badge());
    const box = el("div", "studio-box");
    [[t.merchant, t.name], [t.card, "Visa •• 4417"], [t.date, t.when]].forEach(([name, value]) => {
      const row = el("div", "studio-row");
      row.append(el("span", "", name), el("span", "", value));
      box.append(row);
    });
    screen.append(hero, box);
    return { title: t.title, address: "app.hala.com", node: screen };
  }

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
    updated: "23 Dec 2026",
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
          onChange: (value) => { state[key] = value; draw(); },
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

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => {
            state.lang = value;
            if (value === "ar" && !current("ar")) state.status = "settled";
            props();
            draw();
          } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, field));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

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
      ]));
      const dodont = section("Do and don't", "Four habits that keep badges readable and honest.");
      dodont.id = "badges-rules";
      const list = el("div", "bd-dd");
      rules.forEach(([yes, no]) => {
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
        ["Figma component", "Property", "Values", "Web"],
        [
          ["Status badge", "Label", "Text (Arabic pair)", code("label")],
          ["Status badge", "Status", statuses.map((item) => item[1]).join(", "), code("tone")],
          ["Status badge", "Style", "Subtle, Outline, Solid, Dot", code("variant")],
          ["Status badge", "Size", "L, M, S", code('size: "lg" | "md" | "sm"')],
          ["Status badge", "Show icon", "On, Off", code("icon")],
          ["Counter", "Count, Tone, Size, Ring", "Count, Warning, Neutral, Inverse, Dot", code('variant: "count", value, tone, size, ring')],
          ["Presence", "Status, Size", "Online, Offline, Verified", code('variant: "presence", tone, size')],
          ["Feature label", "Label, Tone, Size", "Brand, Info, Ink", code('variant: "feature", tone, size')],
          ["Label badge", "Label, Tone, Size", "Brand, Up, Ink, Gradient, Neutral, Info, Warning, Scheduled", code("tone, size, label")],
          ["Trend", "Value, Trend, Tone", "Up, Down, Flat; Positive, Negative, Neutral", code('variant: "trend", icon (arrow), tone: "up" | "down" | "flat"')],
          ["Verification badge", "Label, State", "Verified, Pending, Needed, New", code("tone, icon, label")],
          ["Frosted badge", "Label, Surface, Show pip", "Dark, Light", code('variant: "frosted", surface, icon: "dot"')],
          ["Tag", "Key, Value", "Text (Arabic pair)", code('variant: "tag", key, label, dismissible')],
          ["All with text", "Direction", "LTR, RTL", code("dir and lang on the page")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Status badge L", "28 high, sides 12, icon 14, Label/XSmall", code("--size-badge-lg, --space-12, --size-icon-badge-large, --type-badge-lg-size")],
          ["Status badge M", "24 high, sides 10, icon 13, Label/XSmall", code("--size-badge, --pad-badge-x, --size-icon-badge, --type-caption-size")],
          ["Status badge S", "20 high, sides 8, icon 11, Label/2XSmall", code("--size-badge-sm, --space-8, --size-icon-badge-small, --type-overline-size")],
          ["Icon gap and shape", "gap 6, pill", code("--icon-gap-inline, --radius-pill")],
          ["Dot style", "dot 8 with a 4 tint ring, gap 8, Label/Small", code("--space-8, --space-4, --gap-button-icon, --type-body-small-size")],
          ["Solid fill", "status/*/strong or solid", code("--status-error-strong, --status-info-strong, --status-warning-solid, --status-neutral-solid")],
          ["Counter", "28, 24, 20; sides 4; Label/XSmall; dot 6; ring 2", code("--size-badge-lg, --size-badge, --size-badge-sm, --space-4, --size-badge-dot, --stroke-focus")],
          ["Presence", "8, 10, 12; verified 18", code("--space-8, --size-presence, --space-12, --size-check")],
          ["Feature label", "radius 8, Overline/Regular", code("--radius-8, --type-overline-size")],
          ["Trend", "24 high, sides 8, gap 2, arrow 12, Number/Medium", code("--size-badge, --space-8, --gap-input-label, --size-icon-trend, --type-number-medium-size")],
          ["Tag", "32 high, start 12, end 4, gap 4, remove 28, icon 16", code("--size-sm, --space-12, --space-4, --space-28, --size-icon-inline")],
          ["Frosted badge", "24 high, sides 8, white 18% and 25% on dark, 60% and 70% on light, pip 6", code("--size-badge, --space-8, --text-on-action, --size-badge-dot")],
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
      const ax = section("Accessibility", "What a badge must do for people who cannot rely on colour.");
      ax.append(rowList([
        ["Colour", "Each status has its own icon or dot, so colour is never the only signal."],
        ["Not clickable", "A badge never does something on tap. Use a chip or button. The only control is the remove button of a tag, named after its value."],
        ["Arabic and RTL", "The icon or dot sits on the right, trend arrows mirror, and amounts keep the Riyal sign on the left."],
      ]));
      panes.accessibility.append(ax, platforms);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-23", "Code", "The check mark on a presence badge reads in the dark theme. Same change in Figma."],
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
      draw();
    },
  });
})();

/* Avatars */
(function () {
  const { build, el, amount, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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

  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const copy = {
    en: {
      title: "Beneficiary", initials: "AB", name: "Al Baik · Olaya", sub: "Al Rajhi · SA44 8000 •••• 8812",
      rows: [["Last paid", "Today, 12:41"], ["Purpose", "Supplier invoice"]],
      recent: [["JB", 2, "Jarir Bookstore", "Today, 11:08"], ["NT", 3, "Nour Trading", "Today, 09:30"]],
      online: "online", count: "4 new", selected: "selected",
    },
    ar: {
      title: "المستفيد", initials: "ب", name: "البيك · العليا", sub: "الراجحي · SA44 8000 •••• 8812",
      rows: [["آخر دفعة", "اليوم، 12:41"], ["الغرض", "فاتورة مورّد"]],
      recent: [["ج", 2, "جرير", "اليوم، 11:08"], ["ن", 3, "نور للتجارة", "اليوم، 09:30"]],
      online: "متصل", count: "4 جديدة", selected: "محدد",
    },
  };

  const badgeValue = () => (state.badge === "off" ? undefined : state.mark === "count" ? 4 : state.mark === "selected" ? "selected" : "online");

  function options() {
    const t = copy[state.lang];
    const value = badgeValue();
    const note = value === undefined ? "" : `, ${value === 4 ? t.count : value === "selected" ? t.selected : t.online}`;
    return { type: state.type, size: state.size, tone: state.type === "image" ? undefined : Number(state.tone), initials: t.initials, badge: value, label: `${t.name}${note}` };
  }

  function field() {
    const t = copy[state.lang];
    const screen = el("div", "av-screen");
    const hero = el("div", "av-screen-hero");
    hero.append(window.createAvatar(options()), el("b", "", t.name), el("span", "av-screen-sub", t.sub));
    const box = el("div", "studio-box");
    t.rows.forEach(([name, value]) => {
      const row = el("div", "studio-row");
      row.append(el("span", "", name), el("span", "", value));
      box.append(row);
    });
    const recent = window.createList({
      items: t.recent.map(([initials, tone, title, subtitle]) => window.createListItem({ title, subtitle, leading: { initials, tone }, trailing: "none" })),
    });
    screen.append(hero, box, recent);
    return { title: t.title, address: "app.hala.com", node: screen };
  }

  function snippets() {
    const tinted = state.type === "initials" || state.type === "icon";
    const value = badgeValue();
    const Name = (text) => text.charAt(0).toUpperCase() + text.slice(1);
    const web = ["const avatar = createAvatar({", `  type: "${state.type}",`,
      state.type === "initials" ? `  initials: "AB",` : null,
      `  size: "${state.size}",`,
      tinted ? `  tone: ${state.tone},` : null,
      value !== undefined ? `  badge: ${typeof value === "number" ? value : `"${value}"`},` : null,
      "});"].filter(Boolean).join("\n");
    const iosArgs = [state.type === "initials" ? `"AB"` : null, `type: .${state.type}`, `size: .${state.size}`, tinted ? `tone: ${state.tone}` : null, value !== undefined ? `badge: ${typeof value === "number" ? `.count(${value})` : `.${value}`}` : null].filter(Boolean);
    const ios = `HalaAvatar(${iosArgs.join(", ")})`;
    const androidArgs = [state.type === "initials" ? `initials = "AB"` : null, `type = HalaAvatarType.${Name(state.type)}`, `size = HalaAvatarSize.${state.size.toUpperCase()}`, tinted ? `tone = ${state.tone}` : null, value !== undefined ? `badge = ${typeof value === "number" ? `HalaAvatarBadge.Count(${value})` : `HalaAvatarBadge.${Name(value)}`}` : null].filter(Boolean);
    const android = `HalaAvatar(\n  ${androidArgs.join(",\n  ")},\n)`;
    return { web, ios, android };
  }

  const codeNotes = {
    web: "Real API from components/lists/lists.js. The recipient strip is createRecipientStrip from components/money/money-entry.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  const rules = [
    ["Keep one avatar tint per person or company across every screen.", "Use avatar tints to signal status — that is the Status badge’s job."],
    ["Use initials from the name the user sees (two letters, Latin or Arabic).", "Mix photos and initials in the same list without a reason."],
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
    updated: "23 Dec 2026",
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
          onChange: (value) => { state[key] = value; if (key === "type" || key === "badge") props(); draw(); },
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

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, field));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const when = section("When to use");
      when.append(rowList([
        ["Avatar", "A person, company or merchant needs a face in a row, picker or header. Web: table rows, account menu, approver lists. Mobile: list rows, recipient strip, receipt header."],
        ["Size", "Pick it from the row height: S in rows, M by default, L in pickers."],
        ["Tint", "Initials use one tint per person, kept stable."],
        ["Badge", "Turn on Show badge for presence or selected."],
        ["Recipient item", "Someone picks who to pay from saved beneficiaries. Most recent first, New at the start, one selected at a time, names on one line. On web, full pickers use a Menu option with an avatar."],
      ]));
      const dodont = section("Do and don't", "Habits that keep avatars and the recipient strip clear.");
      dodont.id = "avatars-rules";
      const list = el("div", "bd-dd");
      rules.forEach(([yes, no]) => {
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
        ["Figma component", "Property", "Values", "Web"],
        [
          ["Avatar", "Type", "Initials, Icon, Image, Logo", code('type: "initials" | "icon" | "image" | "logo"')],
          ["Avatar", "Initials", "Text", code("initials")],
          ["Avatar", "Size", "XS, S, M, L, XL", code('size: "xs" | "s" | "m" | "l" | "xl"')],
          ["Avatar", "Tone", "1, 2, 3, 4, 5, None", code("tone (None is set by type logo)")],
          ["Avatar", "Show badge, Badge", "Presence, Counter, Selected", code('badge: "online" | "offline" | number | "selected"')],
          ["Recipient item", "Name", "Text (Arabic pair)", code("name, nameAr, initials, initialsAr")],
          ["Recipient item", "Kind", "Contact, New", code('kind: "contact" | "new"')],
          ["Recipient item", "State", "Default, Hover, Pressed, Selected, Focus, Disabled", code("selected on the strip; the rest come from the browser")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Avatar XS", "24, Label/2XSmall, icon 12", code("--size-avatar-xs, --type-overline-size, --size-icon-trend")],
          ["Avatar S", "32, Label/XSmall, icon 16", code("--size-avatar-s, --type-caption-size, --size-icon-inline")],
          ["Avatar M", "38, Label/Small, icon 18", code("--size-avatar-m, --type-body-small-size, --size-icon-small")],
          ["Avatar L", "56, Title/Small, icon 24", code("--size-avatar-l, --type-title-small-size, --space-24")],
          ["Avatar XL", "64, Title/Medium, icon 28", code("--size-avatar-xl, --type-title-medium-size, --size-icon-feature")],
          ["Tints", "avatar/tint and avatar/text 1 to 5", code("--avatar-tint-1…5, --avatar-text-1…5")],
          ["Logo", "white, 1 border, primary icon", code("--background-primary, --border-default, --text-primary")],
          ["Selected badge", "18, green, 2 white ring, check 12", code("--size-check, --text-selected, --stroke-focus")],
          ["Recipient item", "76 wide, ring 64, avatar 56, gap 6, Label/XSmall", code("--width-recipient, --size-recipient-ring, --size-recipient, --icon-gap-inline")],
          ["Recipient states", "Hover and Pressed fill the ring; Selected ring 2 green; Focus ring 2 ink", code("--background-hover, --background-pressed, --text-selected, --text-primary")],
          ["New", "dashed 1.5 border, plus 22", code("--border-width-step, --border-strong, --size-icon-nav")],
          ["Disabled", "avatar faded, name disabled", code("--opacity-45, --text-disabled")],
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
      const ax = section("Accessibility", "What avatars must do for everyone.");
      ax.append(rowList([
        ["Name", "An avatar never replaces the name. Keep the name next to it."],
        ["Colour", "Tints are decoration and never mean a status."],
        ["Badge", "Say what the badge means in the label, for example “online” or “4 new”."],
        ["Arabic and RTL", "Rows and strips mirror and New comes first from the right. The badge stays bottom right."],
      ]));
      panes.accessibility.append(ax, platforms);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-23", "Code", "The status dot of size S sits 24 from the start and the top, like Figma. Recipients in Arabic show one letter."],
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
      draw();
    },
  });
})();

/* Icon tiles */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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

  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  /* Names and notes stay short so nothing is cut on a phone. */
  const copy = {
    en: {
      title: "Activity",
      rows: [["cards", "Olaya POS", 1240], ["receipt-text", "Checkout", 389.5], ["send", "Almarai", -8250], ["pos", "Terminal 2", 86.25], ["payroll", "Payroll", -25000]],
    },
    ar: {
      title: "العمليات",
      rows: [["cards", "العليا", 1240], ["receipt-text", "المتجر", 389.5], ["send", "المراعي", -8250], ["pos", "جهاز 2", 86.25], ["payroll", "الرواتب", -25000]],
    },
  };

  const tileOptions = () => ({ size: state.size, tone: state.tone === "neutral" ? "" : state.tone });

  function field() {
    const t = copy[state.lang];
    const screen = el("div", "it-screen");
    screen.append(window.createList({
      items: t.rows.map(([icon, title, value]) => {
        const item = window.createListItem({ title, leadingNode: window.createIconTile({ icon, ...tileOptions() }), trailing: "none" });
        /* The amount sits under the name so neither is cut on a phone. */
        item.querySelector(".list-copy").append(window.createAmount(value, { signed: true, kind: value > 0 ? "credit" : "plain", size: "s" }));
        return item;
      }),
    }));
    return { title: t.title, address: "app.hala.com", node: screen };
  }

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
    updated: "14 Dec 2026",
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
          onChange: (value) => { state[key] = value; draw(); },
        }));
        return row;
      }

      function props() {
        api.props.replaceChildren(
          prop("Size", [["inline", "Inline"], ["default", "Default"], ["nav", "Nav"], ["feature", "Feature"]], "size"),
          prop("Tone", [["brand", "Brand"], ["info", "Info"], ["warning", "Warning"], ["error", "Error"], ["neutral", "Neutral"], ["grey", "On grey"]], "tone"),
        );
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, field));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const when = section("When to use");
      when.append(rowList([
        ["Icon tile", "An icon needs a soft shape to sit in: list rows, shortcuts, notifications, empty states."],
        ["Where", "Web: dashboard shortcuts, table rows, empty states. Mobile: transaction rows, task cards, quick actions."],
        ["Size", "Inline in dense rows, Default in lists, Nav for shortcuts, Feature in empty states."],
        ["Tone", "Only when the icon means a status. Otherwise Neutral or Brand."],
      ]));
      const dodont = section("Do and don't", "Habits that keep icon tiles meaningful.");
      dodont.id = "icon-tiles-rules";
      const ddList = el("div", "bd-dd");
      rules.forEach(([yes, no]) => {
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
        ["Figma component", "Property", "Values", "Web"],
        [
          ["Icon tile", "Icon", "Any library icon", code("icon")],
          ["Icon tile", "Size", "Inline, Default, Nav, Feature", code('size: "inline" | "default" | "nav" | "feature"')],
          ["Icon tile", "Tone", "Brand, Info, Warning, Error, Neutral, On grey", code('tone: "brand" | "info" | "warning" | "error" | "grey", none = Neutral')],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Inline", "28, radius 8, icon 16", code("--size-icon-tile-inline, --radius-8, --size-icon-inline")],
          ["Default", "36, radius 12, icon 20", code("--size-list-tile, --radius-12, --size-icon-default")],
          ["Nav", "40, radius 12, icon 22", code("--size-icon-tile-nav, --radius-12, --size-icon-nav")],
          ["Feature", "56, radius 16, icon 28", code("--size-icon-tile-feature, --radius-16, --size-icon-feature")],
          ["Brand", "status/success/tint, text/selected", code("--status-success-tint, --text-selected")],
          ["Info", "status/info/tint and text", code("--status-info-tint, --status-info-text")],
          ["Warning", "status/warning/tint and text", code("--status-warning-tint, --status-warning-text")],
          ["Error", "status/error/tint and text", code("--status-error-tint, --status-error-text")],
          ["Neutral", "tile/neutral, text/secondary", code("--tile-neutral, --text-secondary")],
          ["On grey", "background/primary, text/secondary", code("--background-primary, --text-secondary")],
        ]
      ));
      panes.specs.append(specs);

      const ax = section("Accessibility", "What icon tiles must do for everyone.");
      ax.append(rowList([
        ["Decorative", "The tile is hidden from screen readers. The row title says what it is."],
        ["Colour", "A tone never carries the status alone. Keep a label or badge next to it."],
        ["Arabic and RTL", "Tiles have no direction. In RTL rows they move to the right with the rest of the row."],
      ]));
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-14", "Code", "Tile tones and icon sizes now follow Figma, with an On grey tone."],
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
      draw();
    },
  });
})();

/* Dividers */
(function () {
  const { build, el, amount, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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

  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const copy = {
    en: {
      title: "Payment", rows: [["Amount", "250.00"], ["VAT 15%", "37.50"], ["Total", "287.50"]],
      meta: ["12:41", "mada", "Terminal 4"],
      label: { text: "or pay with", overline: "Yesterday", chip: "12 new", danger: "Unread" },
    },
    ar: {
      title: "الدفع", rows: [["المبلغ", "250.00"], ["الضريبة 15%", "37.50"], ["الإجمالي", "287.50"]],
      meta: ["12:41", "مدى", "جهاز 4"],
      label: { text: "أو ادفع عبر", overline: "أمس", chip: "12 جديدة", danger: "غير مقروء" },
    },
  };
  /* The surface each tone is made for. */
  const surface = { inverse: "inverse", tint: "subtle" };

  function field() {
    const t = copy[state.lang];
    const screen = el("div", "dv-screen");
    const box = el("div", "dv-screen-box");
    if (surface[state.tone]) box.dataset.surface = surface[state.tone];
    const line = () => window.createDivider({ tone: state.tone, weight: state.weight });
    t.rows.forEach(([name, value], index) => {
      if (index) box.append(line());
      const row = el("div", "dv-screen-row");
      row.append(el("span", "", name), amount(value));
      box.append(row);
    });
    const labelled = window.createDivider({
      tone: state.labelStyle === "danger" ? "danger" : "default",
      weight: state.weight,
      label: t.label[state.labelStyle],
      labelStyle: state.labelStyle === "danger" ? "text" : state.labelStyle,
      align: state.align,
    });
    const meta = el("div", "dv-screen-meta");
    t.meta.forEach((item, index) => {
      if (index) meta.append(window.createDivider({ variant: "dot" }));
      meta.append(el("span", "", item));
    });
    screen.append(box, labelled, meta);
    return { title: t.title, address: "app.hala.com", node: screen };
  }

  function snippets() {
    const Name = (text) => text.charAt(0).toUpperCase() + text.slice(1);
    const danger = state.labelStyle === "danger";
    const web = [
      `createDivider({ tone: "${state.tone}", weight: "${state.weight}" });`,
      "",
      "createDivider({",
      `  tone: "${danger ? "danger" : "default"}",`,
      `  label: "${copy.en.label[state.labelStyle]}",`,
      danger ? null : `  labelStyle: "${state.labelStyle}",`,
      `  align: "${state.align}",`,
      "});",
    ].filter((line) => line !== null).join("\n");
    const tone = state.tone === "tint" ? "onTint" : state.tone === "inverse" ? "onDark" : state.tone;
    const ios = [`HalaDivider(tone: .${tone}, style: .${state.weight})`, "", `HalaDivider("${copy.en.label[state.labelStyle]}", style: .${state.labelStyle}, align: .${state.align})`].join("\n");
    const android = [`HalaDivider(tone = HalaDividerTone.${Name(tone)}, style = HalaDividerStyle.${Name(state.weight)})`, "", `HalaLabelledDivider(\n  label = "${copy.en.label[state.labelStyle]}",\n  style = HalaLabelStyle.${Name(state.labelStyle)},\n  align = HalaDividerAlign.${Name(state.align)},\n)`].join("\n");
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
    updated: "23 Dec 2026",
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
          onChange: (value) => { state[key] = value; draw(); },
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

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, field));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const when = section("When to use");
      when.append(rowList([
        ["Divider", "Rows of one list sit close together on the same card: between list rows, inside cards, before totals. Pick the tone for the surface."],
        ["Divider / Inset", "A list with avatars or icons. The line starts where the text starts, and there is no line after the last row."],
        ["Divider / Vertical", "Short facts or tools on one line: stats rows and toolbar groups."],
        ["Divider / Labelled", "The divider marks a change: “or”, a date, unread. Danger only for “Unread from here”."],
        ["Divider / Dot", "Short facts on one line, such as time, card and terminal."],
      ]));
      const dodont = section("Do and don't", "Four habits for separating content.");
      dodont.id = "dividers-rules";
      const ddList = el("div", "bd-dd");
      rules.forEach(([yes, no]) => {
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
        ["Figma component", "Property", "Values", "Web"],
        [
          ["Divider", "Tone", "Subtle, Default, Strong, On tint, Dashed, On dark, Danger", code('tone: "subtle" … "tint" (On tint), "inverse" (On dark)')],
          ["Divider", "Style", "Regular, Hairline", code('weight: "regular" | "hairline"')],
          ["Divider / Inset", "Variant, Direction", "Text, Section; LTR, RTL", code('inset: "text" | "section", dir on the page')],
          ["Divider / Vertical", "Size, Tone", "Stat, Toolbar; Default, On dark", code('variant: "vertical", size: "toolbar", tone')],
          ["Divider / Labelled", "Label, Style, Align", "Text (Arabic pair); Text, Overline, Chip, Danger; Center, Start", code('label, labelStyle, align; tone: "danger" for Danger')],
          ["Divider / Dot", "No properties", "", code('variant: "dot"')],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Line", "1", code("--stroke-default")],
          ["Hairline", "0.5", code("--stroke-0-5")],
          ["Subtle", "border/quiet", code("--border-quiet")],
          ["Default", "border/default", code("--border-default")],
          ["Strong", "border/strong", code("--border-strong")],
          ["On tint", "border/tint", code("--border-tint")],
          ["Dashed", "control/border, 1 dash", code("--control-border")],
          ["On dark", "border/on-inverse, 12% white", code("--border-on-inverse")],
          ["Danger", "border/danger", code("--border-danger")],
          ["Text inset", "52: avatar 40 and gap 12", code("--inset-row")],
          ["Section inset", "16 on each side", code("--space-16")],
          ["Vertical Stat", "32, about 60% of the row", code("--size-sm")],
          ["Vertical Toolbar", "20", code("--space-20")],
          ["Label Text", "Caption/Regular, text/tertiary, gap 12", code("--type-caption-size, --text-tertiary, --space-12")],
          ["Label Overline", "Overline/Regular, text/label", code("--type-overline-size, --text-label")],
          ["Label Chip", "24 high, border/default, text/secondary", code("--space-24, --border-default, --text-secondary")],
          ["Label Danger", "Label/Small, status/error/solid", code("--type-body-small-size, --status-error-solid")],
          ["Dot", "3, text/disabled, gap 6", code("--size-divider-dot, --text-disabled, --icon-gap-inline")],
        ]
      ));
      panes.specs.append(specs);

      const ax = section("Accessibility", "What a divider must do for everyone.");
      ax.append(rowList([
        ["Meaning", "A line separates, it never carries the message alone. A labelled divider says its text to screen readers."],
        ["Decoration", "Row lines and dots are hidden from screen readers."],
        ["Arabic and RTL", "Inset lines start from the right, under the text. Labelled dividers mirror; start-aligned labels sit on the right. Amounts keep the Riyal sign on the left."],
      ]));
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-23", "Docs", "Names in the Arabic list show one Arabic letter in the avatar."],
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
      draw();
    },
  });
})();

/* Feedback */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createFeedback || !window.createButtonGroup) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    tone: "success",
    style: "subtle",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const copy = {
    en: {
      title: "Transfers",
      alert: { success: ["Payroll sent", "42 salaries are on their way."], info: ["Instant settlement", "Get POS sales in seconds."], warning: ["Daily limit close", "Limits reset at midnight."], error: ["Transfer failed", "The bank rejected the IBAN."], neutral: ["New statement", "September is ready."] },
      action: "View",
      compact: { success: "CR verified", info: "CR under review", warning: "CR expires in 12 days", error: "CR expired" },
      toast: "Changes saved",
      snack: "Copied",
      push: ["New payment", "POS Olaya · counter 1"],
      undo: "Undo",
      now: "now",
    },
    ar: {
      title: "التحويلات",
      alert: { success: ["تم إرسال الرواتب", "42 راتباً في الطريق."], info: ["تسوية فورية", "مبيعاتك خلال ثوانٍ."], warning: ["اقتربت من الحد", "يُعاد ضبطه منتصف الليل."], error: ["فشل التحويل", "رفض البنك رقم الآيبان."], neutral: ["كشف جديد", "كشف سبتمبر جاهز."] },
      action: "عرض",
      compact: { success: "تم التحقق من السجل", info: "السجل قيد المراجعة", warning: "ينتهي السجل خلال 12 يوماً", error: "انتهى السجل التجاري" },
      toast: "تم حفظ التغييرات",
      snack: "تم النسخ",
      push: ["تم استلام دفعة", "نقطة بيع العليا · الكاشير 1"],
      undo: "تراجع",
      now: "الآن",
    },
  };

  function field() {
    const t = copy[state.lang];
    const mobile = state.platform !== "web";
    const screen = el("div", "fb-screen");
    const [title, description] = t.alert[state.tone];
    const tone = state.tone;
    if (mobile) screen.append(window.createFeedback({ kind: "push", tone: "success", title: t.push[0], description: t.push[1], time: t.now, avatar: "H" }));
    screen.append(window.createFeedback({ kind: "alert", tone, style: state.style, title, description, action: t.action, dismissible: true }));
    /* Compact has no neutral variant in Figma. */
    if (tone !== "neutral") screen.append(window.createFeedback({ kind: "compact", tone, title: t.compact[tone] }));
    screen.append(mobile
      ? window.createFeedback({ kind: "snackbar", tone: "success", title: t.snack, action: t.undo })
      : window.createFeedback({ kind: "toast", tone: "success", title: t.toast, action: t.undo }));
    return { title: t.title, address: "app.hala.com", node: screen };
  }

  function snippets() {
    const Name = (text) => text.charAt(0).toUpperCase() + text.slice(1);
    const [title, message] = copy.en.alert[state.tone];
    const web = [
      "createFeedback({",
      '  kind: "alert",',
      `  tone: "${state.tone}",`,
      `  style: "${state.style}",`,
      `  title: "${title}",`,
      `  description: "${message}",`,
      '  action: "View",',
      "  dismissible: true,",
      "});",
    ].join("\n");
    const ios = `HalaInlineAlert(\n  tone: .${state.tone},\n  title: "${title}",\n  message: "${message}",\n  style: .${state.style}\n)`;
    const android = [
      "HalaInlineAlert(",
      `  title = "${title}",`,
      `  message = "${message}",`,
      `  tone = HalaTone.${Name(state.tone)},`,
      `  style = HalaAlertStyle.${Name(state.style)},`,
      ")",
    ].join("\n");
    return { web, ios, android };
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
    ["Use role=\"alert\" for errors and role=\"status\" for everything else, so screen readers announce them.", "Rely on colour alone. Every tone has its own icon."],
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
          onChange: (value) => { state[key] = value; draw(); },
        }));
        return row;
      }

      function props() {
        api.props.replaceChildren(
          prop("Tone", [["success", "Success"], ["info", "Info"], ["warning", "Warning"], ["error", "Error"], ["neutral", "Neutral"]], "tone"),
          prop("Alert style", [["subtle", "Subtle"], ["outline", "Outline"], ["filled", "Filled"]], "style"),
        );
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, field));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const when = section("When to use");
      when.append(rowList([
        ["Inline alert", "Something about this page or form: a problem, a limit, a requirement. It sits near the cause until fixed."],
        ["Compact alert", "A short status inside a card or under a field. One line."],
        ["Page banner", "Account-wide or system-wide: maintenance, expiring CR."],
        ["Notification", "A task on web that needs action: approvals, documents, offline POS."],
        ["Toast", "Confirms what the user just did, on web."],
        ["Snackbar", "Confirmation on mobile, often with Undo."],
        ["In-app banner", "Something that happened in the background, such as a payment received."],
      ]));
      const dodont = section("Do and don't", "Four habits for messages.");
      dodont.id = "feedback-rules";
      const ddList = el("div", "bd-dd");
      rules.forEach(([yes, no]) => {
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
        ["Figma component", "Property", "Values", "Web"],
        [
          ["Inline alert", "Tone, Style", "Success, Info, Warning, Error, Neutral; Subtle, Outline, Filled", code('kind: "alert", tone, style')],
          ["Inline alert", "Title, Description, Show action, Show close", "Text and on/off, with Arabic pairs", code("title, description, action, dismissible")],
          ["Compact alert", "Tone, Show action", "Success, Info, Warning, Error", code('kind: "compact", tone, action')],
          ["Page banner", "Style, Show close", "Warning, Inverse", code('kind: "banner", tone: "warning", style: "inverse"')],
          ["Notification", "Type, Actions", "Warning, Info, Success, Error, Avatar; Buttons, Links", code('kind: "notification", tone or avatar, actions')],
          ["Inbox row", "Tone, Read", "Four tones; Unread, Read", code('kind: "inbox", tone, unread')],
          ["Toast", "Type", "Success, Action, Info, Error, Loading", code('kind: "toast", tone, action, loading')],
          ["Snackbar", "Type", "Default, Action, Error, Multi-line", code('kind: "snackbar", action, tone: "error", icon: false (Multi-line)')],
          ["In-app banner", "Title, Time, Description", "Text, with Arabic pairs", code('kind: "push", title, time, description')],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Inline alert", "radius/12, padding 12 and 16, gap 12", code("--radius-12, --space-12, --space-16")],
          ["Alert title", "Label/Medium, status text", code("--type-label-medium-size")],
          ["Alert icon and action", "Icon 20 and Label/Small in status text; on Filled, text/on-action", code("--status-*-text, --text-on-action")],
          ["Alert filled", "status strong, text/on-action", code("--status-*-strong, --text-on-action")],
          ["Compact alert", "40 high, radius/8, padding 12, gap 8", code("--size-md, --radius-8, --space-12, --space-8")],
          ["Page banner", "radius/12, padding 12 and 20", code("--radius-12, --space-12, --space-20")],
          ["Banner button", "36 pill, background/inverse; Inverse style: background/primary with border/button", code("--background-inverse, --background-primary, --border-button")],
          ["Notification", "radius/16, padding 16, Shadow/Floating", code("--radius-16, --space-16, --shadow-2")],
          ["Notification icon tile", "40, radius/12, icon 22", code("--size-icon-tile-nav, --icon-tile-radius-nav, --size-icon-nav")],
          ["Notification avatar", "38, avatar/tint-2", code("--size-avatar-small, --avatar-tint-2")],
          ["Inbox row", "radius/12, padding 12, tile 36", code("--radius-12, --space-12, --size-icon-tile-default")],
          ["Toast", "radius/12, padding 12, gap 10, mark 22, line 2", code("--radius-12, --space-12, --icon-gap-default, --size-icon-nav, --space-2")],
          ["Toast time", "4 s, 6 s with an action; errors stay", code("dur (docs demo)")],
          ["Snackbar", "52 min, radius/12, background/inverse, Shadow/Overlay", code("--size-control-mobile, --radius-12, --background-inverse, --shadow-3")],
          ["Snackbar error icon", "error/450", code("--ref-error-450")],
          ["In-app banner", "radius/16, border/quiet, Shadow/Floating", code("--radius-16, --border-quiet, --shadow-2")],
        ]
      ));
      panes.specs.append(specs);

      const ax = section("Accessibility", "What a message must do for everyone.");
      ax.append(rowList([
        ["Announcing", "Errors use role=\"alert\"; everything else uses role=\"status\"."],
        ["Colour", "Every tone has its own icon, so colour is never the only signal."],
        ["Reduce Motion", "Toasts fade in and out in place."],
        ["Timing", "Errors stay until closed. Hovering a toast pauses its timer."],
        ["Arabic and RTL", "Everything mirrors: icon on the right, close and actions on the left, progress lines empty towards the left. The Riyal sign stays left of the number; times and IBANs stay in Latin."],
      ]));
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The error toast and snackbar say Try again. Same change in Figma."],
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
      draw();
    },
  });
})();

/* Loading */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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

  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const copy = {
    en: { title: "Transactions", transfer: "Transfer", iban: "IBAN", check: "Looking up the account holder…", save: "Saving", send: "Sending" },
    ar: { title: "العمليات", transfer: "تحويل", iban: "الآيبان", check: "جارٍ البحث عن صاحب الحساب…", save: "جارٍ الحفظ", send: "جارٍ الإرسال" },
  };

  function field() {
    const t = copy[state.lang];
    const screen = el("div", "ld-screen");
    if (state.loader === "skeleton") {
      screen.setAttribute("role", "status");
      screen.setAttribute("aria-label", t.title);
      const block = window.createSkeleton({ shape: "block" });
      block.style.width = "100%";
      screen.append(block);
      const shape = state.platform === "web" ? "table-row" : "list-row";
      for (let i = 0; i < (state.platform === "web" ? 6 : 4); i += 1) screen.append(window.createSkeleton({ shape }));
      return { title: t.title, address: "app.hala.com", node: screen };
    }
    const spin = () => window.createSpinner({ size: state.size });
    const card = el("div", "ld-screen-card");
    const input = el("div", "ld-field");
    const text = el("div", "");
    const value = el("b", "", "SA•• •••• 7519");
    value.dir = "ltr";
    value.dataset.mono = "true";
    text.append(el("small", "", t.iban), value);
    input.append(text, spin());
    card.append(input, el("p", "ld-note", t.check));
    const saving = el("span", "ld-inline");
    saving.append(spin(), document.createTextNode(t.save));
    const saveCard = el("div", "ld-screen-card");
    saveCard.append(saving);
    const button = el("button", "ld-btn");
    button.type = "button";
    button.dataset.variant = "secondary";
    button.setAttribute("aria-busy", "true");
    button.append(spin(), el("span", "ld-btn-label", t.send));
    screen.append(card, saveCard, button);
    return { title: t.transfer, address: "app.hala.com", node: screen };
  }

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
          onChange: (value) => { state[key] = value; props(); draw(); },
        }));
        return row;
      }

      function props() {
        const list = [prop("Loader", [["skeleton", "Skeleton"], ["spinner", "Spinner"]], "loader")];
        if (state.loader === "spinner") list.push(prop("Size", [["s", "S"], ["m", "M"], ["l", "L"]], "size"));
        api.props.replaceChildren(...list);
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, field));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const when = section("When to use");
      when.append(rowList([
        ["Skeleton", "Content takes longer than 300 ms and the layout is known: table rows, KPI cards, charts, transaction lists."],
        ["Spinner", "An action is running and the result shape is unknown or short: button submit, pull to refresh, inline save."],
      ]));
      const dodont = section("Do and don't", "Habits that keep loading calm and honest.");
      dodont.id = "loading-rules";
      const ddList = el("div", "bd-dd");
      rules.forEach(([yes, no]) => {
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
        ["Figma component", "Property", "Values", "Web"],
        [
          ["Skeleton", "Shape", "Line, Circle, Block, List row, Table row", code("createSkeleton({ shape })")],
          ["Skeleton", "Direction", "LTR, RTL", code('direction: "rtl"')],
          ["Spinner", "Size", "S, M, L", code("createSpinner({ size })")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Skeleton fill", "skeleton/base", code("--skeleton-base")],
          ["Pulse", "1.2 s, 100% to 55%; still under Reduce Motion", code("--motion-skeleton")],
          ["Line", "12 high (meta 10), radius/4", code("--space-12, --radius-4")],
          ["Circle", "38, size/avatar-small", code("--size-avatar-small")],
          ["Block", "radius/12", code("--radius-12")],
          ["List row", "padding 12 and 16, gap 12", code("--space-12, --space-16")],
          ["Table row", "52 high, padding 16, gap 24, border/quiet", code("--space-16, --space-24, --border-quiet")],
          ["Spinner sizes", "S 16, M 20, L 24", code("--size-icon-inline, --size-icon-default, --space-24")],
          ["Spinner colour", "Track icon/secondary at 25%, arc icon/primary", code("--text-tertiary, --text-primary")],
          ["Spinner turn", "1 s, linear", code("--motion-spin")],
          ["Composed: text line", "H 10–12, radius 6, 40–90% width", code("--space-12, --radius-4")],
          ["Composed: heading", "H 22, radius 8, 50% width", code("--radius-8")],
          ["Composed: amount", "H 26, radius 8, Mono width", code("--radius-8")],
          ["Composed: icon tile", "40 × 40, radius 12", code("--size-md, --radius-12")],
          ["Composed: badge", "H 22, pill, 64 wide", code("--radius-pill")],
          ["Composed: button", "H 40, pill, 120 wide", code("--size-md, --radius-pill")],
          ["Composed: card or media", "radius 16–20, real ratio", code("--radius-control")],
        ]
      ));
      panes.specs.append(specs);

      const ax = section("Accessibility", "What waiting must do for everyone.");
      ax.append(rowList([
        ["Announcing", "A spinner or skeleton area is a status named Loading; the shapes themselves are hidden from screen readers."],
        ["Reduce Motion", "Skeletons, dots and the loading bar hold still. Spinners keep turning, so loading stays visible."],
        ["Buttons", "A loading button keeps its width and cannot be pressed twice."],
        ["Arabic and RTL", "Skeleton rows mirror with the content they stand in for: avatar and text on the right, amount on the left; the table row puts the checkbox on the right. Spinners never mirror."],
      ]));
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The words after 10 seconds are Try again, like the button."],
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
      draw();
    },
  });
})();

/* Progress & steppers */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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

  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const copy = {
    en: {
      send: "Send money", to: "To", supplier: "Almarai Supply Co.", from: "From", account: "Main account •• 1951", amount: "Amount", next: "Continue",
      limits: "Card limits", card: "Activate card", goals: "Goals", savings: "Savings goal", setup: "Account setup", done: "3 of 4 done", goalNote: "On track", limitNote: "Close to the limit",
      steps: ["Recipient", "Amount", "Review", "Approval"],
      check: [["Order placed", "Done 14 Oct", "done"], ["Card printed", "Done 18 Oct", "done"], ["Activate your card", "Tap Activate when the card arrives.", "current", "Activate"], ["Set your PIN", "Available after activation.", "upcoming"]],
    },
    ar: {
      send: "إرسال أموال", to: "إلى", supplier: "شركة المراعي", from: "من", account: "الحساب الرئيسي \u200e•• 1951", amount: "المبلغ", next: "متابعة",
      limits: "حدود البطاقة", card: "تفعيل البطاقة", goals: "الأهداف", savings: "هدف الادخار", setup: "إعداد الحساب", done: "تم 3 من 4", goalNote: "حسب الخطة", limitNote: "قريب من الحد",
      steps: ["المستفيد", "المبلغ", "المراجعة", "الموافقة"],
      check: [["تم الطلب", "تم في 14 أكتوبر", "done"], ["طُبعت البطاقة", "تم في 18 أكتوبر", "done"], ["فعّل بطاقتك", "اضغط تفعيل عند وصول البطاقة.", "current", "تفعيل"], ["عيّن الرقم السري", "متاح بعد التفعيل.", "upcoming"]],
    },
  };

  function content() {
    const t = copy[state.lang];
    const lang = state.lang;
    const screen = el("div", "pgd-screen");
    const card = (...nodes) => {
      const node = el("div", "pgd-screen-card");
      node.append(...nodes);
      screen.append(node);
      return node;
    };
    let title = t.send;
    if (state.component === "stepper") {
      card(window.createStepper({ steps: t.steps, current: 2, lang }));
      card(window.createDetails([{ label: t.to, value: t.supplier }, { label: t.amount, style: "amount", value: 2500 }, { label: t.from, value: t.account }]));
      screen.append(window.createButton({ label: t.next, variant: "primary" }));
    } else if (state.component === "meter") {
      title = t.limits;
      [{ spent: 12000, limit: 20000 }, { spent: 18000, limit: 20000 }, { spent: 21200, limit: 20000 }].forEach((spec) => card(window.createSpendMeter({ ...spec, lang })));
    } else if (state.component === "checklist") {
      title = t.card;
      card(window.createProgressChecklist({ lang, steps: t.check.map(([name, description, status, action]) => ({ title: name, description, status, action })) }));
    } else {
      title = t.goals;
      [[t.savings, t.goalNote, 80, "brand"], [t.setup, t.done, 75, "brand"], [t.limits, t.limitNote, 90, "warning"]].forEach(([name, note, value, tone]) => {
        const row = el("div", "pgd-goal");
        const text = el("div");
        text.append(el("b", "", name), el("small", "", note));
        row.append(window.createProgressRing({ value, tone, size: "m", label: name }), text);
        card(row);
      });
    }
    return { title, address: "app.hala.com", node: screen };
  }

  function snippets() {
    return {
      stepper: {
        web: 'createStepper({ steps: ["Recipient", "Amount", "Review", "Approval"], current: 2 });',
        ios: "HalaStepper(steps: steps, current: 2)",
        android: "HalaStepper(steps = steps, current = 2)",
      },
      meter: {
        web: "createSpendMeter({ spent: 18000, limit: 20000 });",
        ios: "HalaSpendMeter(spent: 18_000, limit: 20_000)",
        android: "HalaSpendMeter(spent = 18_000.toBigDecimal(), limit = 20_000.toBigDecimal())",
      },
      checklist: {
        web: 'createProgressChecklist({ layout: "vertical", steps });',
        ios: "HalaProgressChecklist(steps: steps)",
        android: "HalaProgressChecklist(steps = steps)",
      },
      ring: {
        web: 'createProgressRing({ value: 80, tone: "brand", size: "m" });',
        ios: "HalaProgressRing(value: 80, tone: .brand, size: .m)",
        android: "HalaProgressRing(value = 80, tone = HalaTone.Brand, size = HalaRingSize.M)",
      },
    }[state.component];
  }

  const codeNotes = {
    web: "Real API from components/progress/progress.js.",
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
          onChange: (value) => { state.component = value; draw(); },
        }));
        api.props.replaceChildren(row);
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, content));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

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
      ));
      const dodont = section("Do and don't", "Habits that keep progress honest and easy to read.");
      const ddList = el("div", "bd-dd");
      [
        ["Show one Current step at a time; keep step names to one or two words.", "Use a stepper for a single form, or for more than 5 steps. Split the flow instead."],
        ["Use Warning from 80% of a limit and Error only once it is exceeded.", "Colour normal progress orange or red to make it stand out."],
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
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "Every Figma property and the code that sets it.");
      mapping.append(table(
        ["Figma component", "Property", "Values", "Web"],
        [
          ["Progress bar", "Tone, Size, Value, Direction", "Brand, Warning, Error, Neutral; S, M, L; 0–100", code("createProgressBar({ tone, size, value })")],
          ["Progress ring", "Tone, Size, Value, Show value", "Brand, Warning, Error, Neutral; S, M, L", code("createProgressRing({ tone, size, value, showValue })")],
          ["Spend meter", "Label, Status, Message, Direction", "Normal, Near limit, Over limit, Frozen", code("createSpendMeter({ label, spent, limit, status, lang })")],
          ["Stepper", "Step 1–5, Count, Current, Direction", "3–5 steps", code("createStepper({ steps, current, lang })")],
          ["Progress checklist", "Title, Layout, Count, Direction", "Vertical, Horizontal; 3–5 steps", code("createProgressChecklist({ title, layout, steps, lang })")],
          ["Checklist step", "Status, Title, Description, Time", "Done, Current, Upcoming, Error, Scheduled", code("steps[{ status, title, description, time, action }]")],
        ]
      ));
      const platforms = section("Platforms", "One component, three implementations.");
      platforms.append(rowList([
        ["Web", "role progressbar with aria-valuenow, or aria-valuetext for money. The Stepper is an ordered list with aria-current=\"step\" and switches by its container width. Fills slide with --motion-standard."],
        ["iOS", "ProgressView(value:) with a custom style and an HStack stepper. Step 2 of 4 with segments on iPhone, full labels on iPad. Fills use .spring(duration: 0.3, bounce: 0) and fade under Reduce Motion."],
        ["Android", "LinearProgressIndicator with HALA DNA colours and a Row stepper. Segments on phones, labels from 840 dp. Fills use emphasized easing and honour the animator duration scale."],
      ]));
      panes.code.append(codeSection, mapping, platforms);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Bar heights", "S 4, M 8, L 12, pill", code("--progress-height-s / m / l, --radius-pill")],
          ["Bar track", "background/sunken", code("--background-sunken")],
          ["Bar tones", "green/550, status warning, error and neutral solid", code("--action-primary, --status-*-solid")],
          ["Ring", "32, 56, 80; stroke 4, 6, 8; track chart/grid", code("--size-sm, --space-56, --chart-grid")],
          ["Ring value", "Mono/Caption (M), Mono/Body (L)", code("--type-mono-caption-size, --type-body-regular-size")],
          ["Step marker", "24; current stroke 2, upcoming stroke 1.5", code("--size-step-marker, --stroke-focus, --border-width-step")],
          ["Scheduled marker", "status/scheduled border and text", code("--status-scheduled-border, --status-scheduled-text")],
          ["Stepper", "gap 12, marker to label 8", code("--space-12, --space-8")],
          ["Spend meter", "gap 8; note text/secondary", code("--space-8, --text-secondary")],
          ["Checklist step", "gap 12; content gap 4, bottom 20", code("--space-12, --space-4, --space-20")],
        ]
      ));
      panes.specs.append(specs);

      const ax = section("Accessibility", "What progress must tell everyone.");
      ax.append(rowList([
        ["Progress", "Bars and rings are progressbars with their value; a Spend meter reads the amounts in Saudi riyals."],
        ["Steps", "The Stepper is a list; the current step is marked and each marker reads its number and status."],
        ["Reduce motion", "Fills and markers change without movement."],
        ["Arabic and RTL", "Steps run right to left and bars fill from the right. Rings and numbers never mirror. Amounts keep the Riyal sign and Western digits."],
      ]));
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "The icon of a meter that is near its limit is amber, like its words. Same change in Figma."],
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
      draw();
    },
  });
})();

/* Empty states */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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

  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const titles = { en: "Activity", ar: "النشاط" };

  function content() {
    const screen = el("div", "es-screen");
    const node = window.createEmptyState({ size: state.size, lang: state.lang, showIcon: state.icon === "on", showAction: state.action === "on" });
    if (state.size === "inline") {
      const card = el("div", "es-screen-card");
      card.append(node);
      screen.append(card);
    } else screen.append(node);
    return { title: titles[state.lang], address: "app.hala.com", node: screen };
  }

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
          onChange: (value) => { state[key] = value; draw(); },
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

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, content));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const when = section("When to use");
      when.append(rowList([
        ["Use", "A list, table, chart or page has nothing to show: empty tables, filtered results, new dashboards, Activity, Updates, Cards before the first card."],
        ["Write", "Say what will appear and how to get it. One main action that creates the first item, and a second button only if it helps; for no search results offer “Clear filters” instead."],
      ]));
      const dodont = section("Do and don't", "Habits that make an empty screen useful.");
      const ddList = el("div", "bd-dd");
      [
        ["Say what will appear here and how to get it.", "Write only “No data” or leave a blank table."],
        ["Offer one main action that creates the first item. A second button is optional.", "Add two or three competing buttons."],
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
        ["Figma component", "Property", "Values", "Web"],
        [
          ["Empty state", "Size", "Inline, Page", code("createEmptyState({ size })")],
          ["Empty state", "Title, Body", "Text, English and Arabic", code("title, body, lang")],
          ["Empty state", "Show icon", "On, Off", code("showIcon, icon")],
          ["Empty state", "Show action", "On, Off", code("showAction, action, onAction")],
          ["Empty state", "Direction", "LTR, RTL", code('lang: "ar"')],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values and the tokens the code uses. Figma is the source of truth.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Inline spacing", "gap 12, padding 24", code("--space-12, --space-24")],
          ["Page spacing", "gap 16, padding 48", code("--space-16, --space-48")],
          ["Icon tile inline", "40, radius 12, tile/neutral", code("--size-icon-tile-nav, --tile-neutral")],
          ["Icon tile page", "56, radius 16, tile/neutral", code("--size-icon-tile-feature, --tile-neutral")],
          ["Inline text", "Label/Medium title, Body/Small body", code("--type-label-medium-size, --type-body-small-size")],
          ["Page text", "Title/Medium title, Body/Regular body", code("--type-title-medium-size, --type-body-regular-size")],
          ["Action", "Inline: secondary 36. Page: primary 44", code("Button sm, md")],
          ["Anatomy icon", "56 on a page, 40 inline", code("--size-icon-tile-feature, --size-icon-tile-nav")],
        ]
      ));
      panes.specs.append(specs);

      const ax = section("Accessibility", "What an empty screen must do for everyone.");
      ax.append(rowList([
        ["Reading order", "Title, sentence, then the action. The icon is hidden from screen readers."],
        ["Action", "A real button with a clear verb."],
        ["Arabic and RTL", "Centred layout, so only the text changes; the action uses its RTL form."],
      ]));
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The button after an error says Try again everywhere. Same change in Figma."],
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
      draw();
    },
  });
})();

/* Accordions */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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

  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const names = { divided: "Divided", card: "Card", compact: "Compact", grouped: "Grouped", detail: "Detail" };
  const titles = {
    en: { divided: "Help", card: "Card", compact: "Filters", grouped: "Help", detail: "Payment" },
    ar: { divided: "المساعدة", card: "البطاقة", compact: "الفلاتر", grouped: "المساعدة", detail: "الدفعة" },
  };

  function items() {
    const ar = state.lang === "ar";
    const q = ar ? "كم تستغرق التحويلات؟" : "How long do transfers take?";
    const a = ar ? "بين حسابات هلا: فوراً. إلى البنوك السعودية الأخرى: خلال دقائق عبر سريع." : "Between Hala accounts: instantly. To other Saudi banks: within minutes via sarie.";
    if (state.style === "card") {
      return [{
        title: ar ? "حدود البطاقة" : "Card limits",
        subtitle: state.subtitle === "on" ? (ar ? "يومي وشهري ولكل دفعة" : "Daily, monthly, per payment") : undefined,
        meta: state.meta === "on" ? (ar ? "3 محددة" : "3 set") : undefined,
        icon: state.icon === "on" ? "cards" : undefined,
        open: true,
        lines: [
          { label: ar ? "يومي" : "Daily", amount: 5000 },
          { label: ar ? "شهري" : "Monthly", amount: 40000 },
          { label: ar ? "لكل عملية" : "Per transaction", amount: 2500 },
        ],
      }];
    }
    if (state.style === "compact") {
      const list = ar ? ["مُسوّى", "معلّق", "مرفوض"] : ["Settled", "Pending", "Declined"];
      return [{ title: ar ? "الحالة" : "Status", open: true, options: list.map((label, index) => ({ label, checked: index === 0 })) }];
    }
    if (state.style === "detail") {
      return [{
        title: ar ? "التفاصيل" : "Details",
        meta: ar ? "اليوم، 09:30" : "Today, 09:30",
        open: true,
        lines: [
          { label: ar ? "من" : "From", value: "Main · SA57 •• 1951" },
          { label: ar ? "إلى" : "To", value: "SA03 •• 6080" },
          { label: ar ? "المرجع" : "Reference", value: "INV-2026-0912" },
        ],
      }];
    }
    return [
      { title: q, body: a, open: true },
      { title: ar ? "متى تصل مبيعات نقاط البيع إلى حسابي؟" : "When do POS sales reach my account?", body: ar ? "في يوم العمل التالي افتراضياً." : "Next business day by default." },
      { title: ar ? "ما المستندات المطلوبة؟" : "Which documents do I need?", body: ar ? "السجل التجاري وهوية المالك." : "Your CR and the owner's national ID or Iqama." },
    ];
  }

  function content() {
    const screen = el("div", "ac-screen");
    screen.append(window.createAccordion({ variant: state.style, items: items() }));
    return { title: titles[state.lang][state.style], address: "app.hala.com", node: screen };
  }

  function snippets() {
    const style = names[state.style];
    return {
      web: `createAccordion({ variant: "${state.style}", items: [{ title: "Card limits", body: "…" }] });`,
      ios: `HalaAccordion(style: .${state.style}, title: "Card limits") { … }`,
      android: `HalaAccordion(style = HalaAccordionStyle.${style}, title = "Card limits") { … }`,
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
    updated: "23 Dec 2026",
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
          onChange: (value) => { state[key] = value; if (key === "style") props(); draw(); },
        }));
        return row;
      }

      function props() {
        const onOff = [["on", "On"], ["off", "Off"]];
        const rows = [prop("Style", Object.entries(names), "style")];
        if (state.style === "card") rows.push(prop("Show icon", onOff, "icon"), prop("Show subtitle", onOff, "subtitle"), prop("Show meta", onOff, "meta"));
        api.props.replaceChildren(...rows);
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, content));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const when = section("When to use", "Accordions hide content. Use them only when hiding helps people scan.");
      when.append(rowList([
        ["FAQs and help", "Many questions where people look for one answer. Divided style, one open at a time."],
        ["Settings groups", "Related controls behind a clear summary. Card style, several open."],
        ["Filters", "Long filter lists in a drawer or bottom sheet. Compact style with counts."],
        ["Secondary details", "Fees, approvals and references in transaction details. Main facts stay visible above."],
      ]));
      const dodont = section("Do and don't", "Four habits for accordions.");
      const ddList = el("div", "bd-dd");
      [
        ["Write titles people scan for: “Card limits”, not “More”. Summarise in the subtitle or meta.", "Hide the primary action or required fields inside a collapsed section."],
        ["Open the most relevant section by default, e.g. the one with an error.", "Nest accordions more than one level."],
        ["Keep the open state when the user leaves and comes back.", "Use an accordion for 1–2 short items; just show them."],
        ["Pick one style per page: Divided, Card or Compact.", "Use accordions as navigation between pages; use tabs or the sidebar."],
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
        ["Figma component", "Property", "Values", "Web"],
        [
          ["Accordion item", "Style", "Divided, Card, Compact, Grouped, Detail", code("createAccordion({ variant })")],
          ["Accordion item", "State", "Collapsed, Hover, Focus, Expanded, Loading, Disabled", code("items[].state, open, loading, disabled")],
          ["Accordion item", "Title, Body", "Text, English and Arabic", code("items[].title, body, lines")],
          ["Accordion item", "Show icon", "On, Off", code("items[].icon")],
          ["Accordion item", "Show subtitle", "On, Off", code("items[].subtitle")],
          ["Accordion item", "Show meta", "On, Off", code("items[].meta")],
          ["Accordion item", "Direction", "LTR, RTL", code('dir="rtl"')],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values. Web and mobile use the same parts at different sizes.");
      specs.append(table(
        ["Property", "Web · default", "Web · compact", "Mobile"],
        [
          ["Header height", "56", "44", "56"],
          ["Title", "Divided 16 / 500, Card 15 / 600", "11 / 500 caps", "Grouped 16 / 500, Detail 15 / 600"],
          ["Subtitle", "13 / 400", "—", "—"],
          ["Padding", "Divided 4, Card 12", "0", "Grouped 0, Detail 16"],
          ["Icon tile", "36, radius 12", "—", "—"],
          ["Chevron", "18", "16", "Grouped 16 on a 28 circle, Detail 18"],
          ["Corner radius", "16 (card)", "—", "20 (detail card)"],
          ["Animation", "350 ms", "350 ms", "350 ms + haptic"],
          ["Screen padding", "—", "—", "16"],
        ]
      ));
      panes.specs.append(specs);

      const ax = section("Accessibility", "What the header must do for everyone.");
      ax.append(rowList([
        ["Semantics", "The header is a button with aria-expanded and controls its panel."],
        ["Keyboard", "Enter or Space toggles; arrow keys move between headers."],
        ["Arabic and RTL", "The chevron moves to the left and the icon tile to the right. Card content is indented from the right. Amounts keep the Riyal sign on the left."],
      ]));
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-23", "Code", "The loading ring keeps turning with Reduce Motion. Text inside a Card item lines up with its title."],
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
      draw();
    },
  });
})();

/* Lists */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createProductRow) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    component: "item",
    lines: "2",
    flow: "out",
    density: "default",
    kind: "select",
    lang: "en",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const titles = { en: { item: "Settings", tx: "Activity", product: "Products" }, ar: { item: "الإعدادات", tx: "النشاط", product: "المنتجات" } };

  function content() {
    const ar = state.lang === "ar";
    const screen = el("div", "lst-screen");
    const card = el("div", "lst-screen-card");
    if (state.component === "item") {
      const rows = ar
        ? [["cards", "البطاقة", "الحدود والرقم السري"], ["bell", "الإشعارات", "المدفوعات"], ["users", "الفريق", "6 أعضاء"], ["shield-check", "الأمان", "دخول اليوم"]]
        : [["cards", "Cards", "Limits and PIN"], ["bell", "Alerts", "Payments"], ["users", "Team", "6 members"], ["shield-check", "Security", "Sign-in today"]];
      card.append(window.createList({ divided: true, items: rows.map(([icon, title, subtitle]) => window.createListItem({
        title, leading: { icon }, subtitle: state.lines === "1" ? "" : subtitle, meta: state.lines === "3" ? (ar ? "منذ يومين" : "2 days ago") : "", onClick: () => {},
      })) }));
    } else if (state.component === "tx") {
      const rows = ar
        ? [["البيك", "12:41", 64], ["المراعي", "10:05", 250], ["كريم", "08:44", 42.5], ["جرير", "18:30", 149]]
        : [["Al Baik", "12:41", 64], ["Almarai", "10:05", 250], ["Careem", "08:44", 42.5], ["Jarir", "18:30", 149]];
      const status = {
        out: { label: ar ? "معلّق" : "Pending", tone: "pending", icon: true },
        in: { label: ar ? "مُسدَّد" : "Settled", tone: "settled", icon: true },
        declined: { label: ar ? "مرفوض" : "Declined", tone: "declined", icon: true },
      }[state.flow];
      card.append(window.createList({ items: rows.map(([merchant, detail, amount], index) => window.createTransactionRow({
        merchant, detail, amount, flow: state.flow, status, density: state.density, tone: index + 1,
      })) }));
    } else {
      const rows = ar ? [["كرواسون", "زبدة", 18], ["قهوة", "وسط", 15], ["كيك", "تمر", 22]] : [["Croissant", "Butter", 18], ["Coffee", "Medium", 15], ["Cake", "Dates", 22]];
      rows.forEach(([name, sub, price], index) => card.append(window.createProductRow({ kind: state.kind, name, sub, price, selected: index === 0, lang: state.lang })));
    }
    screen.append(card);
    return { title: titles[state.lang][state.component], address: "app.hala.com", node: screen };
  }

  function snippets() {
    const c = state.component;
    if (c === "item") return {
      web: `createListItem({ title: "Cards", subtitle: "Limits and PIN", leading: { icon: "cards" }, onClick });`,
      ios: `NavigationLink(value: Route.cards) {\n  HalaListItem(title: "Cards", subtitle: "Limits and PIN", icon: .cards)\n}`,
      android: `HalaListItem(\n  title = "Cards",\n  subtitle = "Limits and PIN",\n  icon = R.drawable.cards,\n  onClick = onOpenCards,\n)`,
    };
    if (c === "tx") return {
      web: `createTransactionRow({ merchant: "Al Baik", detail: "12:41 · mada", amount: 64, flow: "${state.flow}", density: "${state.density}" });`,
      ios: `HalaTransactionRow(\n  merchant: "Al Baik",\n  amount: 64,\n  flow: .${state.flow},\n  density: .${state.density}\n)`,
      android: `HalaTransactionRow(\n  merchant = "Al Baik",\n  amount = 64.toBigDecimal(),\n  flow = HalaFlow.${state.flow[0].toUpperCase() + state.flow.slice(1)},\n  density = HalaDensity.${state.density[0].toUpperCase() + state.density.slice(1)},\n)`,
    };
    return {
      web: `createProductRow({ kind: "${state.kind}", name: "Croissant", sub: "Butter", price: 18 });`,
      ios: `HalaProductRow(kind: .${state.kind}, name: "Croissant", sub: "Butter", price: 18)`,
      android: `HalaProductRow(kind = HalaProductKind.${state.kind === "cart" ? "Cart" : "Select"}, name = "Croissant", sub = "Butter", price = 18.toBigDecimal())`,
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
          onChange: (value) => { state[key] = value; if (key === "component") props(); draw(); },
        }));
        return row;
      }

      function props() {
        const rows = [prop("Component", [["item", "List item"], ["tx", "Transaction row"], ["product", "Product row"]], "component")];
        if (state.component === "item") rows.push(prop("Lines", [["1", "1"], ["2", "2"], ["3", "3"]], "lines"));
        if (state.component === "tx") rows.push(prop("Flow", [["in", "In"], ["out", "Out"], ["declined", "Declined"]], "flow"), prop("Density", [["default", "Default"], ["compact", "Compact"]], "density"));
        if (state.component === "product") rows.push(prop("Kind", [["select", "Select"], ["cart", "Cart"]], "kind"));
        api.props.replaceChildren(...rows);
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, content));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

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
      const dodont = section("Do and don't", "Habits that keep lists easy to scan.");
      const ddList = el("div", "bd-dd");
      [
        ["Group transactions by day and show the day's total in the header.", "Mix dates inside one long ungrouped list."],
        ["Show the amount with the Riyal sign and its + / − sign at the end of the row.", "Write the currency as letters, colour-code without a sign, or mirror the digits in Arabic."],
        ["Use Compact rows for dense feeds and Default when status matters.", "Hide a Declined status in a Compact row; it must stay visible."],
        ["Build rows from List item. Transaction row and settings rows are presets of it.", "Draw a one-off row with its own padding and type for a single screen."],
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
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma properties and the code that sets them.");
      mapping.append(table(
        ["Figma component", "Property", "Values", "Web"],
        [
          ["List item", "Lines", "1, 2, 3", code("title, subtitle, meta")],
          ["List item", "Show leading, Leading", "Icon tile, Avatar, Logo", code("leading")],
          ["List item", "Show value, Show status", "Text, Status badge", code("value, status")],
          ["List item", "Show amount, Show action", "Amount, button", code("amount, masked, action")],
          ["Transaction row", "Flow, Density", "In, Out, Declined; Default, Compact", code("flow, density")],
          ["Day header", "Sticky, Show total", "On, Off", code("createListHeader({ sticky, total })")],
          ["Detail row", "Style", "Text, Mono, Amount, Total", code("createDetailRow({ style })")],
          ["Transaction detail", "Show actions", "On, Off", code("createTransactionDetail({ actions })")],
          ["Product row", "Kind, Selected", "Select, Cart; On, Off", code("createProductRow({ kind, selected })")],
          ["Product card", "State", "Default, In cart, Unavailable", code("createProductCard({ state })")],
          ["Quantity stepper", "Count, Quantity, Surface", "One, More, Min, Max; Sunken, Raised", code("createQuantityStepper({ quantity, min, max, surface })")],
        ]
      ));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Figma values and the tokens the code uses.");
      specs.append(table(
        ["Part", "Figma (HALA DNA)", "Code token"],
        [
          ["Row", "min 56, padding 12 / 16, gap 12, radius 12", code("--space-56, --space-12, --space-16, --radius-12")],
          ["Compact row", "48, padding 8 / 16", code("--space-48, --space-8")],
          ["Leading", "Icon tile 36, avatar 32 to 38", code("--size-list-tile, --size-avatar-m")],
          ["Title, subtitle", "Body/Medium, Body/Small", code("--type-body-medium-size, --type-body-small-size")],
          ["Day header", "Overline, padding 16 / 16 / 8", code("--type-overline-size")],
          ["Detail row", "padding 12, quiet line", code("--space-12, --border-quiet")],
          ["Product image", "48 row, 128 card", code("--space-48")],
          ["Quantity stepper", "Pill 36, buttons 28, gap 8; Raised has Shadow/Floating", code("--space-28, --space-8, --shadow-2")],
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

      const ax = section("Accessibility", "What a list must do for everyone.");
      ax.append(rowList([
        ["Semantics", "A list with role list; rows that open something are buttons or links."],
        ["Reading order", "VoiceOver reads title, subtitle, amount, then status. TalkBack merges the row."],
        ["Keyboard", "Tab moves between rows; Enter opens one."],
        ["Arabic and RTL", "The row starts from the right and the chevron flips. Amounts keep Latin digits, left to right, with the sign before the number."],
      ]));
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The STC Pay row is Settled, like the list in Figma."],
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
      draw();
    },
  });
})();

/* Navigation */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };

  function content() {
    const ar = state.lang === "ar";
    const platform = state.platform === "android" ? "android" : "ios";
    const type = state.component === "topbar" ? state.type : "standard";
    const part = (kind) => window.createNavPart(kind, { locale: state.lang, state: state.item, layout: state.layout, type, platform });
    const screen = el("div", "nv-screen");
    screen.dir = ar ? "rtl" : "ltr";
    screen.lang = state.lang;
    const main = el("div", "nv-screen-main");
    if (state.component === "sidebar") main.append(part("sidebar"));
    else {
      const rows = ar
        ? [["البيك", "12:41", -64, "ب"], ["المراعي", "10:05", 12500, "م"], ["STC Pay", "09:12", -300, "س"], ["كريم", "08:44", -42.5, "ك"]]
        : [["Al Baik", "12:41", -64, "AB"], ["Almarai", "10:05", 12500, "AS"], ["STC Pay", "09:12", -300, "SP"], ["Careem", "08:44", -42.5, "C"]];
      main.append(window.createList({ items: rows.map(([merchant, detail, amount, initials], index) => window.createTransactionRow({ merchant, initials, detail, amount: Math.abs(amount), flow: amount > 0 ? "in" : "out", tone: index + 1, density: "compact" })) }));
    }
    if (state.component === "sidebar") screen.append(main);
    else screen.append(part("topbar"), main);
    if (state.component === "tabbar") screen.append(part("tabbar"));
    return { title: ar ? "هلا للأعمال" : "Hala Business", address: "app.hala.com", node: screen };
  }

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
    updated: "24 Dec 2026",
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
          onChange: (value) => { state[key] = value; if (key === "component") props(); draw(); },
        }));
        return row;
      }

      function props() {
        const rows = [prop("Component", [["tabbar", "Tab bar"], ["topbar", "Top bar"], ["sidebar", "Sidebar item"]], "component")];
        if (state.component === "sidebar") rows.push(prop("State", [["default", "Default"], ["hover", "Hover"], ["focus", "Focus"]], "item"));
        if (state.component === "tabbar") rows.push(prop("Layout", [["docked", "Docked"], ["floating", "Floating"]], "layout"));
        if (state.component === "topbar") rows.push(prop("Type", [["standard", "Standard"], ["modal", "Modal"]], "type"));
        api.props.replaceChildren(...rows);
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, content));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const which = section("Which navigation to use", "Pick by where the person is.");
      which.append(table(["Context", "Web", "Mobile", "Notes"], [
        ["Hala Business app", "Sidebar + web top bar", "Tab bar (4) + mobile top bar", "Sidebar becomes the rail on tablet"],
        ["Marketing site", "Marketing header + full footer", "Header with menu sheet", "Products in a mega menu"],
        ["Task flow", "Flow header, no sidebar", "Modal top bar: close, title, Done", "Remove all other navigation"],
        ["Object detail", "Breadcrumb + Tabs (Hug)", "Back + Tabs (Fill)", "Tabs for sibling views only"],
        ["Forms", "Sticky action footer", "Action bar above the keyboard", "Appears with unsaved changes"],
        ["Long app page", "Slim app footer", "None", "Legal links and status only"],
      ]));
      const dodont = section("Do and don't", "Habits that keep navigation steady.");
      const ddList = el("div", "bd-dd");
      [
        ["Keep 4 tabs in the mobile tab bar and 5–8 main items in the sidebar.", "Add a fifth tab or nest menus inside the sidebar."],
        ["Collapse to the rail on tablet and show labels as tooltips.", "Hide the sidebar completely on tablet or truncate labels in the rail."],
        ["Put the sidebar on the right in Arabic and mirror back arrows.", "Mirror the logo, counters, close icons or amounts."],
        ["Keep labels identical across sidebar, tab bar, page titles and breadcrumbs.", "Show app navigation inside task flows; use the flow header or a modal top bar."],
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
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma properties and the code that sets them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Sidebar item", "Mode, State", "Expanded, Rail; Default, Hover, Active, Focus, Disabled", code("createNavShell()")],
        ["Sidebar", "Mode, Direction", "Expanded, Rail; LTR, RTL", code("locale")],
        ["Web top bar", "Direction", "LTR, RTL", code("createNavWebTopBar({ locale })")],
        ["Mobile top bar", "Type, Style, State", "Standard, Large title, Modal; Solid, Glass; Top, Scrolled, Over media", code("type, style")],
        ["Tab bar", "Layout, Style, Count", "Docked, Floating; Solid, Glass; 4, 5", code("layout, style")],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Sizes by part.");
      specs.append(table(["Part", "Size", "Notes"], [
        ["Sidebar", "272 expanded, 80 rail", "Rail on 600 to 1023; 1024 and up expanded"],
        ["Sidebar item", "44 tall, radius 12, gap 12", "Rail item 56 by 48"],
        ["Web top bar", "72 tall, padding 32", "Search 40 tall"],
        ["Mobile top bar", "iOS 52, large title 96. Android 64, large title 112", "Controls 44"],
        ["Tab bar", "iOS 58 above the home indicator. Android 80 above the system bar", "Icon 22, 2XS label"],
        ["Web on phones", "Below 600: drawer. Top bar 56. Drawer 86% width, 320 max", "Rows 44, menu button 44"],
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
      panes.specs.append(specs, glass, platforms, motion);

      const ax = section("Accessibility", "What navigation must do for everyone.");
      const rows = el("div", "studio-rows");
      [["Landmarks", "Sidebar and tab bar are navigation landmarks with a name; the current item has aria-current."],
        ["Keyboard", "Tab moves through items; Escape closes drawers, menus and the notifications panel. G then a letter jumps in the web shell."],
        ["Counts", "Counters are read with their label, such as \"Payments, 4\"."],
        ["Arabic and RTL", "The sidebar moves to the right and back arrows mirror. Logo, counters, close icons and amounts do not."]].forEach(([h, p]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", p));
        rows.append(row);
      });
      ax.append(rows);
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "The dots before a card number stay on the left of the number in Arabic. Same change in Figma."],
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
      draw();
    },
  });
})();

/* Breadcrumbs */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const NAMES = {
    en: { 2: ["Home", "Review"], 3: ["Home", "Transfers", "Review"], 4: ["Home", "Payments", "Transfers", "Review"], collapsed: ["Home", "Payments", "Local", "Transfers", "Review"], back: ["Home", "Transfers", "Review"] },
    ar: { 2: ["الرئيسية", "مراجعة"], 3: ["الرئيسية", "التحويلات", "مراجعة"], 4: ["الرئيسية", "المدفوعات", "التحويلات", "مراجعة"], collapsed: ["الرئيسية", "المدفوعات", "المحلية", "التحويلات", "مراجعة"], back: ["الرئيسية", "التحويلات", "مراجعة"] },
  };

  function content() {
    const ar = state.lang === "ar";
    const names = NAMES[state.lang][state.count];
    const screen = el("div", "bc-screen-studio");
    screen.dir = ar ? "rtl" : "ltr";
    screen.lang = state.lang;
    if (state.platform === "web") {
      screen.append(window.createBreadcrumbs({ items: names.map((label, index) => ({ label, home: index === 0 && state.home === "on", onClick: index < names.length - 1 ? () => {} : null })), back: state.count === "back", locale: state.lang }));
      screen.append(el("strong", "", names[names.length - 1]));
    }
    const rows = ar
      ? [["المستلم", "المراعي", "store"], ["من حساب", "الحساب الجاري", "cards"], ["التاريخ", "اليوم", "calendar"], ["المرجع", "TRF-88213", "receipt"], ["الرسوم", "بدون رسوم", "transfers"]]
      : [["Recipient", "Almarai", "store"], ["From account", "Current account", "cards"], ["Date", "Today", "calendar"], ["Reference", "TRF-88213", "receipt"], ["Fee", "No fee", "transfers"]];
    screen.append(window.createList({ divided: true, items: rows.map(([title, subtitle, icon]) => window.createListItem({ title, subtitle, leading: { icon } })) }));
    screen.append(window.createButton({ label: ar ? "تأكيد التحويل" : "Confirm transfer", variant: "primary", size: state.platform === "web" ? "md" : "lg" }));
    return { title: names[names.length - 1], address: "business.hala.com", node: screen };
  }

  const snippets = () => ({
    web: 'createBreadcrumbs({ items: [{ label: "Home", onClick }, { label: "Review" }]' + (state.count === "back" ? ", back: true" : "") + " });",
    ios: '// No breadcrumbs on iOS: the top bar back button goes up.\nHalaTopBar("Review", type: .standard)',
    android: '// No breadcrumbs on Android: the top bar back button goes up.\nHalaTopBar(title = "Review", type = HalaTopBarType.Standard)',
  });
  const codeNotes = {
    web: "Real API from components/breadcrumbs/breadcrumbs.js.",
    ios: "Suggested API. The Hala names are proposed until the iOS developer confirms them.",
    android: "Suggested API. The Hala names are proposed until the Android developer confirms them.",
  };

  build({
    page: "breadcrumbs",
    title: "Breadcrumbs",
    updated: "23 Dec 2026",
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
          onChange: (value) => { state[key] = value; draw(); },
        }));
        return row;
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, content));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      api.props.replaceChildren(
        prop("Count", [["2", "2"], ["3", "3"], ["4", "4"], ["collapsed", "Collapsed"], ["back", "Back"]], "count"),
        prop("Home icon", [["off", "Off"], ["on", "On"]], "home"),
      );

      const when = section("When to use", "Show where a web page sits and let people go back up one or more levels.");
      when.append(table(["Where", "Use"], [
        ["Web pages two or more levels deep", "Breadcrumbs, at the top of the page header above the title"],
        ["Narrow web", "Back: a chevron and the parent only"],
        ["iOS and Android apps", "The top bar back button, not breadcrumbs"],
      ]));
      const dodont = section("Do and don't", "Habits that keep pages easy to follow.");
      const list = el("div", "bd-dd");
      [
        [true, "Use on web pages two or more levels deep: detail pages, settings sub-pages."],
        [true, "Start from the section root (Dashboard, Cards), not from \"Home\" plus the company name."],
        [true, "Use the same names as the sidebar and page titles."],
        [true, "Make every crumb a link except the current page."],
        [true, "Collapse the middle with \"…\" after 4 levels."],
        [true, "On narrow web, show only the parent as a back link."],
        [false, "Don't use breadcrumbs for steps in a flow; use a progress bar."],
        [false, "Don't show breadcrumbs on top-level pages; the sidebar already says where you are."],
        [false, "Don't add breadcrumbs in the mobile app; use the back button."],
        [false, "Don't truncate the current page name."],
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
      const mapping = section("Figma → code properties", "The Figma properties and the code that sets them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Breadcrumbs", "Count", "2, 3, 4, Collapsed, Back", code("items, back")],
        ["Breadcrumbs", "Direction", "LTR, RTL", code("locale, dir")],
        ["Breadcrumb item", "Label, Label (Arabic)", "Text", code("label")],
        ["Breadcrumb item", "Show home icon", "On, Off", code("home")],
        ["Breadcrumb item", "State", "Default, Hover, Current, Focus", code("current")],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Sizes by part.");
      specs.append(table(["Part", "Size", "Notes"], [
        ["Item", "Padding 2 and 4, radius 4", "Label 14 on 20, Medium; current SemiBold"],
        ["Separator", "Chevron 16, gap 4", "Mirrors in Arabic"],
        ["Home icon", "16, gap 4", "First step only"],
        ["Truncation", "200", "Earlier levels only, with a tooltip"],
        ["Collapse", "More than 4 levels", "First, …, last two"],
        ["Back", "Under 600", "Chevron and parent"],
        ["Page header", "12 above the title", "Breadcrumbs sit first"],
      ]));
      panes.specs.append(specs);

      const ax = section("Accessibility", "What breadcrumbs must do for everyone.");
      const rows = el("div", "studio-rows");
      [["Landmark", "The path is a navigation landmark named Breadcrumb."],
        ["Current page", "It has aria-current=\"page\" and is not a link."],
        ["Separators", "Chevrons are hidden from screen readers."],
        ["Collapsed", "\"…\" is a button named \"Show hidden levels\" with aria-expanded; Escape closes the menu."],
        ["Arabic and RTL", "The path starts from the right and chevrons point left. Numbers stay left to right."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        rows.append(row);
      });
      ax.append(rows);
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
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

      draw();
    },
  });
})();

/* Pagination */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createPagination) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    pattern: "table",
    end: "loading",
    tone: "brand",
    page: 5,
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };

  let redraw = () => {};

  function content() {
    const ar = state.lang === "ar";
    const lang = state.lang;
    const web = state.platform === "web";
    const screen = el("div", "pgz-screen");
    screen.dir = ar ? "rtl" : "ltr";
    screen.lang = lang;
    const names = ar
      ? [["البيك", 12], ["بنده", -105.7], ["الدانوب", -199.4], ["إس تي سي باي", 293.1], ["كودو", -386.8]]
      : [["Al Baik", 12], ["Panda", -105.7], ["Danube", -199.4], ["STC Pay", 293.1], ["Kudu", -386.8]];
    /* Fewer rows on a phone, so the loading rows below them are never cut. */
    const rows = window.createList({
      divided: true,
      items: names.slice(0, web ? names.length : 3).map(([title, amount]) => window.createTransactionRow({ merchant: title, detail: ar ? "15 أكتوبر" : "15 Oct", amount: Math.abs(amount), flow: amount > 0 ? "in" : "out" })),
    });
    const go = (next) => { state.page = next; redraw(); };
    if (state.pattern === "dots") {
      const pageNow = ((state.page - 1) % 4) + 1;
      const card = window.createPaymentCard({ product: ["corporate", "purchase", "platinum", "expense"][pageNow - 1], last4: ["4417", "2086", "7731", "9902"][pageNow - 1], lang });
      card.classList.add("pgz-card-art");
      screen.append(card, window.createPagination({ kind: "dots", lang, tone: state.tone, page: ((state.page - 1) % 4) + 1, pages: 4, onPage: go }), rows);
    } else {
      screen.append(rows);
      /* Phones do not show page numbers: the list loads more as it scrolls. */
      if (!web || state.pattern === "scroll") screen.append(window.createListEnd({ state: state.end, lang }));
      else if (state.pattern === "table") screen.append(window.createPagination({ lang, page: state.page, pages: 50, total: 248, size: 5, sizes: [5, 10, 25], onPage: go }));
      else if (state.pattern === "step") screen.append(window.createPagination({ kind: "step", lang, page: state.page, pages: 248, total: 248, size: 1, onPage: go }));
      else screen.append(window.createPagination({ kind: "more", lang, page: 1, pages: 25, total: 248, size: 5 }));
    }
    return { title: ar ? "العمليات" : "Transactions", address: "business.hala.com", node: screen };
  }

  const WEB = {
    table: 'createPagination({ page: 5, pages: 50, total: 248, size: 5, sizes: [5, 10, 25], onPage, onSize });',
    step: 'createPagination({ kind: "step", page: 1, pages: 248, total: 248, size: 1, onPage });',
    more: 'createPagination({ kind: "more", page: 1, total: 248, size: 5, onMore });',
    dots: 'createPagination({ kind: "dots", page: 2, pages: 4, onPage });',
    scroll: 'createListEnd({ state: "loading" }); // "failed", "end", "filtered"',
  };
  const snippets = () => ({
    web: WEB[state.pattern] + (state.pattern === "dots" && state.tone === "neutral" ? ' // tone: "neutral"' : ""),
    ios: state.pattern === "dots"
      ? "HalaPageDots(count: 4, current: $page)"
      : "// No page numbers on iOS. Load the next batch near the end.\nList {\n  ForEach(items) { HalaTransactionRow($0) }\n  HalaListEnd(state: .loading)\n}",
    android: state.pattern === "dots"
      ? "HalaPageDots(count = 4, current = pagerState.currentPage)"
      : "// No page numbers on Android. Load the next batch near the end.\nLazyColumn {\n  items(transactions, key = { it.id }) { HalaTransactionRow(it) }\n  item { HalaListEnd(state = HalaListEndState.Loading) }\n}",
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
          onChange: (value) => { state[key] = value; draw(); },
        }));
        return row;
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The snippet follows the properties at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, content));
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
        props();
      }
      redraw = draw;

      /* Each pattern shows only the choices that change it. Phones have no page numbers, so they always end the list. */
      let shown = "";
      function props() {
        const list = state.platform !== "web" || state.pattern === "scroll";
        const now = `${list}-${state.pattern === "dots"}`;
        if (now === shown) return;
        shown = now;
        const inside = api.props.contains(document.activeElement);
        api.props.replaceChildren(...[
          prop("Pattern", [["table", "Numbered"], ["step", "Previous / next"], ["more", "Load more"], ["dots", "Page dots"], ["scroll", "Infinite scroll"]], "pattern"),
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
      const dodont = section("Do and don't", "Four habits for paging.");
      const list = el("div", "bd-dd");
      [
        [true, "Show the range and total: “41–50 of 248”. Keep the page in the URL so Back and shared links work."],
        [false, "Use infinite scroll for web tables that people export or audit."],
        [true, "Reset to page 1 when filters or search change."],
        [false, "Put pagination above and below the same table."],
        [true, "On mobile, prefetch before the end and show skeleton rows."],
        [false, "Hide the arrows on the first or last page; disable them."],
        [true, "Keep the first visible row in view when rows per page changes."],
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
      panes.overview.append(which, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma properties and the code that sets them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Page button", "State", "Default, Hover, Current, Focus, Gap", code("createPageButton")],
        ["Page arrow", "Arrow, State, Direction", "Previous or Next; Default, Hover, Focus, Disabled", code("createPageArrow")],
        ["Table pagination", "Size, Direction", "Full, Medium, Compact", code("layout, lang")],
        ["Table pagination", "Shown, Total, Label", "Text", code("page, size, total")],
        ["Card pager", "Shown, Total, Direction", "Text", code('kind: "card"')],
        ["Previous / next", "Current, Total, Direction", "Text", code('kind: "step"')],
        ["Page dots", "Tone, Count, Current", "Brand or Neutral; 3 to 5", code('kind: "dots", tone')],
        ["List end state", "State, Message, Direction", "Loading, Failed, End, Filtered", code("createListEnd")],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Sizes by part.");
      specs.append(table(["Part", "Size", "Notes"], [
        ["Page button and arrow", "36 × 36, radius 8, gap 4", "44 tap area. Numbers 15 mono"],
        ["Page slots", "7 at most", "Gaps included"],
        ["Table layout", "900 and up, 600 to 899, under 600", "Full, Medium, Compact"],
        ["Web page size", "10, 25, 50", "10 by default"],
        ["Mobile batch", "20 rows", "Prefetch 5 rows before the end"],
        ["Mobile row", "64 or taller", ""],
        ["Page dots", "6, active 18 × 6, gap 6", "Row 44 tall"],
        ["List end", "Minimum 56, radius 12, padding 12", ""],
        ["URL", "?page=5&size=25", "So Back and shared links work"],
      ]));
      panes.specs.append(specs);

      const ax = section("Accessibility", "What pagination must do for everyone.");
      const rows = el("div", "studio-rows");
      [["Landmark", "Each pager is a navigation landmark with a name."],
        ["Current page", "It has aria-current=\"page\"."],
        ["Arrows", "They are named Previous and Next, and stay in place when disabled."],
        ["Keyboard", "Every page and arrow is a button. Previous / next also takes J / K or the arrow keys while it has focus."],
        ["List end", "Failed is announced as an alert; the others as a status."],
        ["Arabic and RTL", "Page 1 sits on the right and Previous points right. Numbers stay left to right."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        rows.append(row);
      });
      ax.append(rows);
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "After an error, the button says Try again. Same change in Figma."],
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
        state.platform = platform;
        state.theme = theme;
        codeTab.setPlatform(platform);
        draw();
      });

      draw();
    },
  });
})();

/* Overlays */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createOverlay) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    pattern: "modal",
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const MOBILE = ["sheet", "action", "fullscreen", "alert"];
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const frameFor = () => {
    if (!MOBILE.includes(state.pattern)) return "web";
    return state.platform === "android" ? "android" : "ios";
  };

  function content() {
    const ar = state.lang === "ar";
    const lang = state.lang;
    const stage = el("div", "ov-web");
    stage.dir = ar ? "rtl" : "ltr";
    stage.lang = lang;
    /* Card actions open over cards; everything else over merchants. */
    const overCards = state.pattern === "menu" || MOBILE.includes(state.pattern);
    const names = overCards
      ? (ar ? ["التسويق \u200e•• 4417", "العمليات \u200e•• 2086", "السفر \u200e•• 7731", "الوقود \u200e•• 9902"] : ["Marketing •• 4417", "Operations •• 2086", "Travel •• 7731", "Fuel •• 9902"])
      : (ar ? ["البيك", "مكتبة جرير", "نور للتجارة", "كريم", "بنده"] : ["Al Baik", "Jarir Bookstore", "Nour Trading", "Careem", "Panda"]);
    names.forEach((name) => stage.append(el("div", "ov-web-row", name)));
    if (!MOBILE.includes(state.pattern)) {
      if (state.pattern === "menu") {
        const menu = window.createOverlay({ kind: "menu", inline: true, lang });
        menu.classList.add("ov-web-menu");
        /* The menu hangs from the button on the row it belongs to. */
        [...stage.children].forEach((row) => row.append(window.createButton({ variant: "ghost", size: "sm", iconOnly: true, icon: "more", ariaLabel: `${ar ? "خيارات" : "Options for"} ${row.textContent}` })));
        stage.append(menu);
      } else if (state.pattern === "tooltip") {
        const tip = el("div", "ov-web-tip");
        tip.append(el("span", "", ar ? "الرصيد المتاح" : "Available balance"), window.createOverlay({ kind: "tooltip", open: true, placement: "bottom", lang }));
        stage.prepend(tip);
      } else {
        stage.append(window.createOverlay({ kind: state.pattern, contained: true, open: true, fixed: true, lang }));
      }
      return { title: "", address: "business.hala.com", node: stage };
    }
    return { title: ar ? "البطاقات" : "Cards", address: "", node: stage };
  }

  const WEB = {
    modal: 'createOverlay({ kind: "modal", type: "medium", onSubmit });',
    drawer: 'createOverlay({ kind: "drawer", mode: "read" }); // "edit"',
    menu: 'const menu = createOverlay({ kind: "menu", open: false, onSelect });\nbutton.addEventListener("click", () => menu.toggle(button));',
    tooltip: 'createOverlay({ kind: "tooltip", text: "Balance minus pending card holds." });',
    sheet: 'createOverlay({ kind: "sheet", state: "half" });',
    action: 'createOverlay({ kind: "action" });',
    fullscreen: 'createOverlay({ kind: "fullscreen", step: "details" });',
    alert: 'createOverlay({ kind: "alert", type: "destructive" });',
  };
  const IOS = {
    sheet: 'content.sheet(isPresented: $show) {\n  HalaSheet("Pay from") { AccountChoices() }\n    .presentationDetents([.medium, .large])\n}',
    action: 'content.confirmationDialog("Marketing card", isPresented: $show, titleVisibility: .visible) {\n  Button("Freeze card", action: freeze)\n  Button("Cancel card", role: .destructive, action: cancelCard)\n}',
    fullscreen: 'content.fullScreenCover(isPresented: $show) {\n  NewTransferFlow()\n}',
    alert: 'content.alert("Leave without saving?", isPresented: $show) {\n  Button("Discard changes", role: .destructive, action: discard)\n  Button("Keep editing", role: .cancel) { }\n}',
  };
  const ANDROID = {
    sheet: 'ModalBottomSheet(onDismissRequest = onClose) {\n  HalaSheet(title = "Pay from") { AccountChoices() }\n}',
    action: 'ModalBottomSheet(onDismissRequest = onClose) {\n  HalaActionSheet(title = "Marketing card", actions = actions)\n}',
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
    updated: "24 Dec 2026",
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
          onChange: (value) => { state[key] = value; draw(); },
        }));
        return row;
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[frameFor()]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The snippet follows the pattern at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const shot = el("div", "studio-stage");
        const platform = frameFor();
        const frame = device({ ...state, platform }, null, content);
        if (platform !== "web") {
          frame.querySelector(".studio-screen").append(window.createOverlay({ kind: state.pattern, contained: true, open: true, fixed: true, lang: state.lang }));
        }
        shot.append(frame);
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      api.props.replaceChildren(
        prop("Pattern", [["modal", "Modal"], ["drawer", "Drawer"], ["menu", "Row menu"], ["tooltip", "Tooltip"], ["sheet", "Bottom sheet"], ["action", "Action sheet"], ["fullscreen", "Full-screen modal"], ["alert", "Alert dialog"]], "pattern"),
      );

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
      const perLayer = section("How each one behaves", "The rules that belong to one layer.");
      perLayer.append(table(["Layer", "Topic", "Rule"], [
        ["Modal", "Structure", "Title and a one-line description, body, then a footer with Cancel before the primary."],
        ["Modal", "Scrolling", "Only the body scrolls. Header and footer get a divider when content scrolls."],
        ["Modal", "Errors", "Keep the modal open, show an inline alert on top and the field error."],
        ["Modal", "Loading", "The primary shows a spinner and keeps its width. Cancel stays enabled."],
        ["Drawer", "Closing", "Clicking the backdrop closes it, unless there are unsaved changes."],
        ["Drawer", "Footer", "Fixed at the bottom, primary at the end. Disabled until something changes."],
        ["Drawer", "One at a time", "Opening another row replaces the content; never stack drawers."],
        ["Tooltip", "Trigger", "Shows on hover or keyboard focus, one or two lines. Never put links or buttons in it."],
        ["Bottom sheet", "Height", "Opens at the height its content needs. Drag or tap the handle to resize; × is there too."],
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
      const list = el("div", "bd-dd");
      [
        [true, "Use the least interruptive layer that works; most actions need none."],
        [false, "Open a modal from a modal, or a sheet from a sheet."],
        [true, "Name the primary by its result: “Add beneficiary”."],
        [false, "Use “OK” or “Submit” as the primary label."],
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
      panes.overview.append(which, decide, perLayer, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma properties and the code that sets them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Modal", "Type, Direction", "Small, Medium, Large, Error, Submitting, Confirm", code("type, lang")],
        ["Drawer", "Mode, Direction", "Read, Edit", code("mode, lang")],
        ["Row menu", "Direction", "LTR, RTL", code('kind: "menu", items')],
        ["Tooltip", "Placement, Label", "Top, Bottom; text", code("placement, text")],
        ["Bottom sheet", "State, Type", "Peek, Half, Full; Standard, Web view", code('state, type: "web"')],
        ["Action sheet", "Heading, Sub", "Text", code('kind: "action"')],
        ["Full-screen modal", "Step", "Details, Review", code("step")],
        ["Alert dialog", "Type", "Default, Destructive", code("type")],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Sizes by part.");
      specs.append(table(["Part", "Size", "Notes"], [
        ["Modal small / medium / large", "400 / 560 / 720", "Small for one field, large for 4 or more"],
        ["Confirmation", "420", "Closes only by a button"],
        ["Modal radius and padding", "20, 20 sides", "Footer buttons 44, gap 8"],
        ["Drawer read / edit", "480 / 640", "Full height, attached to the end edge"],
        ["Row menu", "210 wide, radius 12", "Items 44, 16 icon"],
        ["Tooltip", "240 max", "Radius 8, appears after 300 ms"],
        ["Bottom sheet heights", "Peek 38%, Half 58%, Full 92%", "Radius 28"],
        ["Sheet handle", "iOS 36 × 5, Android 32 × 4", "Platform tokens"],
        ["Sheet and full-screen action", "52 tall", "Full width"],
        ["Full-screen modal", "32 from the top", "Page behind still shows"],
        ["Alert dialog", "320 wide, radius 20", "Two stacked buttons, 52"],
      ]));
      const layers = section("Backdrop and motion", "Shared by every overlay.");
      layers.append(table(["Layer", "Value"], [
        ["Modal backdrop", "45% ink"], ["Drawer backdrop", "22% ink"], ["Sheet backdrop", "42% ink"],
        ["Backdrop motion", "Fades in 200 ms and out 130 ms. The panel follows 50 ms later."],
        ["Modal and alert motion", "In 320 ms, fade and scale 96 → 100%. Out 200 ms."], ["Drawer motion", "In 380 ms. Out 250 ms."], ["Sheet and full-screen motion", "In 480 ms, light spring. Out 310 ms."],
        ["Tooltip motion", "Fades in and rises 4 px, 200 ms"],
      ]));
      panes.specs.append(specs, layers);

      const ax = section("Behaviour and accessibility", "Behaviour that applies to every overlay.");
      const rows = el("div", "studio-rows");
      [["Focus", "Move focus into the overlay on open, keep it there, return it to the trigger on close."],
        ["Escape", "Esc closes modals, drawers and menus. Android back does the same on mobile."],
        ["Scroll lock", "The page behind doesn’t scroll while a modal or sheet is open."],
        ["Labels", "role=\"dialog\", aria-modal and aria-labelledby on the title."],
        ["Motion", "Smooth springs, no overshoot. With Reduce Motion, every overlay fades in and out in place."],
        ["Backdrop", "Never blur the page behind."],
        ["Leaving", "Closing with unsaved changes asks first."],
        ["Order of actions", "Most used first, destructive last."],
        ["Arabic and RTL", "The close button and drawer edge move to the left, actions read right to left, amounts keep the Riyal sign before the number."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        rows.append(row);
      });
      ax.append(rows);
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "In Dark, a drawer has a thin light edge, so it stands out from the page. Same change in Figma."],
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

      draw();
    },
  });
})();

/* Command menu */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const WEB_STATES = [["empty", "Empty query"], ["typing", "Typing"], ["scoped", "Scoped"], ["loading", "Loading"], ["none", "No results"]];
  const MOBILE_STATES = [["suggested", "Suggested"], ["results", "Results"]];

  const options = () => ({
    empty: {},
    typing: { query: state.lang === "ar" ? "نور" : "nour" },
    scoped: { scope: "Cards" },
    loading: { query: "SA44", loading: true },
    none: { query: "zzz" },
  })[state.web];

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
          onChange: (value) => { state[key] = value; draw(); },
        }));
        return row;
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The web snippet follows the state at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const web = state.platform === "web";
        api.props.replaceChildren(web ? prop("State", WEB_STATES, "web") : prop("State", MOBILE_STATES, "mobile"));
        const shot = el("div", "studio-stage");
        let frame;
        if (web) {
          const menu = window.createCommandMenu({ lang: state.lang, label: "Command menu example", ...options() });
          menu.querySelectorAll("button, input").forEach((node) => { node.tabIndex = -1; });
          frame = device(state, null, () => ({ title: "", address: "business.hala.com", node: menu }));
        } else {
          frame = window.halaCommandPhone(state.mobile, state);
        }
        shot.append(frame);
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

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
      const dodont = section("Do and don't", "Four habits that keep the command menu fast and safe.");
      const list = el("div", "bd-dd");
      [
        [true, "Show something useful before typing: recent items and top actions."],
        [false, "Run money actions straight from Enter; open the flow pre-filled."],
        [true, "Search names, IBANs, amounts and the last 4 card digits."],
        [false, "Show full card numbers or other users’ balances."],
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
      panes.overview.append(behaviour, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma properties and the code that sets them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Command menu", "State, Direction", "Empty query, Typing, Scoped, Loading, No results", code("query, scope, loading, lang")],
        ["Command menu mobile", "State, Direction", "Suggested, Results", code('variant: "mobile", query')],
        ["Command row", "Type, State, Direction", "Recent, Action, Risky action, Go to, Person, Transaction, Card, Document, Match", code("createCommandRow({ type, selected, lang })")],
        ["Search entry", "Type, State, Direction", "Web trigger, Mobile field; Default, Focused", code('createSearchEntry({ type, state: "focus" })')],
        ["Keycap", "Size", "Field, Key", code(".command-menu-kbd, .command-menu-key")],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs · web", "Sizes by part.");
      specs.append(table(["Part", "Size", "Notes"], [
        ["Menu", "640 wide, radius 24", "At most 70% of the screen height"],
        ["Position", "56 from the top", "Not centred"],
        ["Backdrop", "35% ink", "--overlay-scrim-command"],
        ["Field", "64 tall, 17 text", "Search icon at the start, ESC keycap at the end"],
        ["Row", "48 tall, radius 8", "Padding 6 × 10, gap 12"],
        ["Tile", "36, radius 12", "Avatar 32 for people and transactions"],
        ["Row text", "Title 14 medium, second line 13", "Amount at the end"],
        ["Groups", "12 rows at most", "Recent, Actions, Go to, Transactions, People, Cards, Documents"],
        ["Footer", "44 tall", "Key hints, result count at the end"],
        ["Keycap", "Field 22 tall, Key 20", "Radius 4"],
        ["Search entry", "Web 40, mobile 48", "Focused shows the green border"],
      ]));
      const mobileSpecs = section("Specs · mobile", "iOS and Android share one layout.");
      mobileSpecs.append(table(["Part", "Size", "Notes"], [
        ["Screen", "Full screen, 16 sides", "Field with Cancel at the end"],
        ["Field", "48 tall, pill", "Gap 12 to Cancel"],
        ["Scope chip", "28 tall", "Gap 6"],
        ["Row", "48 tall", "Same row as web, no shortcut keys"],
      ]));
      panes.specs.append(specs, mobileSpecs);

      const ax = section("Behaviour and accessibility", "Keyboard, screen readers and Arabic.");
      const rows = el("div", "studio-rows");
      [["Roles", "role=\"combobox\" on the field, listbox for results, aria-activedescendant follows the highlight."],
        ["Keyboard", "↑ ↓ to move, Enter to run, Esc clears the text and then the scope, Tab picks a scope, Shift + Tab leaves the field."],
        ["Status", "The result count and what Enter started are announced."],
        ["Money", "Enter never moves money on its own; it opens the flow pre-filled."],
        ["Motion", "Only the loading spinner moves. It keeps turning with Reduce Motion, so loading stays visible."],
        ["Arabic and RTL", "The menu mirrors: the search icon sits on the right, ESC and the result count on the left, tiles on the right of each row. Keycaps and amounts stay Latin and mono."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        rows.append(row);
      });
      ax.append(rows);
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "The loading state uses the Spinner, and says جارٍ البحث… in Arabic. The search words use text/placeholder. Same change in Figma."],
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

      draw();
    },
  });
})();

/* Filters */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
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
          onChange: (value) => { state[key] = value; draw(); },
        }));
        return row;
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The web snippet follows the state at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const web = state.platform === "web";
        api.props.replaceChildren(web ? prop("State", WEB_STATES, "web") : prop("State", MOBILE_STATES, "mobile"));
        const shot = el("div", "studio-stage");
        let frame;
        if (web) {
          const node = window.createTransactionFilters({ preset: state.web, lang: state.lang });
          frame = device(state, null, () => ({ title: "", address: "business.hala.com/transactions", node }));
        } else {
          frame = window.halaFiltersPhone({ sheet: state.mobile === "sheet", lang: state.lang, platform: state.platform, theme: state.theme });
        }
        shot.append(frame);
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const behaviour = section("Web and mobile", "The same filters, applied differently.");
      behaviour.append(table(["Moment", "Web", "Mobile"], [
        ["Apply", "Instantly on every change", "Collected in the sheet, one Apply button"],
        ["Entry", "Filter pills + More filters drawer", "Chip row + filter button with count"],
        ["Applied", "Tags under the bar + Clear all", "The button turns ink, chips are highlighted"],
        ["Result count", "Next to the tags", "In the Apply button: \"Show 5 results\""],
        ["Empty", "Empty state with \"Clear all filters\"", "Inline message with \"Reset filters\""],
      ]));
      const dodont = section("Do and don't", "Four habits that keep filtered views honest and easy to undo.");
      const list = el("div", "bd-dd");
      [
        [true, "Show at most 3 filters in the bar; put the rest in More filters."],
        [false, "Use a dropdown for a filter with 2–4 options; use chips or segments."],
        [true, "Put the value in the label once set: “Status: Settled”, or a count for several."],
        [false, "Reset filters when the search text changes."],
        [true, "Always show applied filters, the result count and Clear all."],
        [false, "Show “0 results” without a way out."],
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
      panes.overview.append(behaviour, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Filter pill", "Label, State, Direction", "Default, Hover, Open, Applied one, Applied many, Disabled", code("createFilterPill({ label, state, count, lang })")],
        ["Multi-select popover", "Summary, Direction", "LTR, RTL", code("createBranchMenu({ lang })")],
        ["Amount range popover", "Note, Direction", "LTR, RTL", code("createAmountMenu({ lang })")],
        ["Applied filters", "Count, Direction", "LTR, RTL", code("createAppliedFilters({ lang })")],
        ["Filter bar", "State, Direction", "Default, Applied, No results", code("createTransactionFilters({ preset, lang })")],
        ["More filters drawer", "Title, Direction", "LTR, RTL", code("createFilterDrawer({ lang })")],
        ["Chart filter header", "Direction", "LTR, RTL", code("createSalesFilters({ lang })")],
        ["Card list filter", "Direction", "LTR, RTL", code("createCardFilters({ lang })")],
        ["Mobile filter row", "State, Direction", "Default, Applied", code("createFilterRow({ applied, lang })")],
        ["Filter sheet", "State, Direction", "Results, No results", code("createFilterSheet({ results, lang })")],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs · web", "Sizes by part.");
      specs.append(table(["Part", "Size", "Notes"], [
        ["Filter pill", "44 tall, pill", "Padding 14 and 12, gap 6"],
        ["Search", "48 tall, pill", "Gap 12 to the pills"],
        ["Multi-select popover", "320 wide, radius 12", "Rows 40, checkbox 18"],
        ["Amount range popover", "340 wide, radius 12", "Padding 16, chips 36, knobs 20"],
        ["Applied tag", "28 tall", "Gap 8"],
        ["More filters drawer", "400 wide, radius 20", "Header, groups, footer"],
        ["Period switch", "Small segmented control", "In the chart header"],
      ]));
      const mobileSpecs = section("Specs · mobile", "iOS and Android share one layout.");
      mobileSpecs.append(table(["Part", "Size", "Notes"], [
        ["Search", "48 tall, pill", "Gap 8 to the filter button"],
        ["Filter button", "44, round", "Ink once a filter is set"],
        ["Chip", "36 tall", "Gap 8, the row scrolls"],
        ["Sheet", "Radius 28", "Handle, title, Reset"],
        ["Apply button", "52 tall, full width", "Disabled when nothing matches"],
      ]));
      panes.specs.append(specs, mobileSpecs);

      const ax = section("Behaviour and accessibility", "Keyboard, screen readers and Arabic.");
      const rows = el("div", "studio-rows");
      [["Roles", "Pills open a listbox. The drawer and the sheet are dialogs."],
        ["Keyboard", "↓ opens a popover, ↑ ↓ move between options, Esc closes and returns focus to the pill."],
        ["Status", "The result count is announced when it changes."],
        ["Remove", "Every × has its own name, such as “Remove Settled”."],
        ["Motion", "With Reduce Motion, popovers, the drawer and the sheet fade instead of moving."],
        ["Arabic and RTL", "Filters mirror: search on the start (right), pills read right to left, More filters and the result count move to the left. Tags keep “label: value” order. Amounts stay Latin and mono."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        rows.append(row);
      });
      ax.append(rows);
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "The ready amounts have the Riyal sign, and show whole numbers: 500 – 5,000 and > 5,000. Same change in Figma."],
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
        codeTab.setPlatform(platform);
        draw();
      });

      draw();
    },
  });
})();

/* Data tables */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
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
          onChange: (value) => { state[key] = value; draw(); },
        }));
        return row;
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The web snippet follows the state at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const web = state.platform === "web";
        api.props.replaceChildren(web ? prop("State", WEB_STATES, "web") : prop("State", MOBILE_STATES, "mobile"));
        const shot = el("div", "studio-stage");
        let frame;
        if (web) {
          const node = window.createDataTable({ ...webOptions(), lang: state.lang });
          frame = device(state, null, () => ({ title: "", address: "business.hala.com/transactions", node }));
        } else {
          frame = window.halaTablesPhone({ view: state.mobile, lang: state.lang, platform: state.platform, theme: state.theme });
        }
        shot.append(frame);
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const parts = section("The seven parts", "When to use each one, where it goes and how it behaves.");
      parts.append(table(["Part", "When", "Where", "How"], [
        ["Table header cell", "Top of every Table column.", "Web tables at 600 px and wider.", "Overline label. Sorted shows the arrow; one sorted column at a time. Align End for amounts. Height and padding follow Table density."],
        ["Table cell", "Inside a Table column, one per row.", "Web tables.", "Type sets the content: Text, Two-line, Avatar, Date, Amount, Status, Checkbox, Actions or Slot. State (Default, Hover, Selected) is set per row."],
        ["Slot", "Custom content inside a Table cell (Type = Slot).", "Any column that needs a control.", "Prefer Amount, Status badge, Avatar, Button, Toggle or Icon button. Any HALA DNA component works."],
        ["Table column", "Custom web-only tables: admin, reports, settings.", "Side by side in a row.", "Add a column, set its Type, give it a Priority so it hides at Tablet. Tables that must work on mobile use Responsive rows instead."],
        ["Responsive row", "Data tables that also ship on mobile: Transactions, Cards, Payroll.", "Inside the Data table preset.", "Below 800 the date and method move under the merchant and the status moves under the amount. The merchant, amount and row menu stay aligned."],
        ["Bulk bar", "While one or more rows are selected.", "Replaces the filters, at the top of the table.", "Count first, then actions; Destructive goes last, Clear ends the bar. Keep to three actions."],
        ["Table filters", "Above every Data table.", "Web pages and phone screens.", "Built from Filters: search, filter pills, applied tags with Clear all, and the result count. On Mobile it becomes the Mobile filter row."],
      ]));
      const dodont = section("Do and don't", "Habits that keep tables readable.");
      const list = el("div", "bd-dd");
      [
        [true, "Build from Table columns and change Type, Priority or Content."],
        [false, "Detach the table or draw cells by hand: you lose density, breakpoints and updates."],
        [true, "End-align amounts in mono with the Riyal sign and their + / − sign."],
        [false, "Centre amounts, drop the sign, or mirror the digits in Arabic."],
        [true, "Give every column a Priority and switch to Transaction rows under 600 px."],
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
      panes.overview.append(parts, dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Data table", "State, Direction", "Default, Bulk, Loading, Empty, Error", code("createDataTable({ state, selected, lang })")],
        ["Table column", "Type, Breakpoint, Direction", "Always, Tablet+, Desktop only", code("createColumnTable({ columns, rows, footer, density })")],
        ["Table header cell", "Sort, State, Align", "Sorted · Default, Hover, Focus · Start, End", code("createHeaderCell({ label, sort, state, align })")],
        ["Table cell", "Type, State", "Nine types · Default, Hover, Selected", code("createTableCell({ type, row, state })")],
        ["Bulk bar", "Scope, Count, Direction", "Selected, Page, All results", code("createBulkBar({ count, scope, every, pageCount, total, lang })")],
        ["Table filters", "State, Direction", "Default, Applied", code("createDataTable({ applied: true })")],
      ]));
      const platforms = section("Platforms", "One component, three implementations.");
      platforms.append(table(["Platform", "Parts", "Notes"], [
        ["Web", "Data table, Table column, Table header cell, Table cell, Responsive row, Bulk bar, Table filters", "Rows 44 / 56 / 64 by Table density · 44 px targets for checkbox, sort, row menu and pages · role table, row, columnheader with aria-sort · container queries restack below 800 and drop the outline at 600"],
        ["iOS", "Same names · List with Transaction rows, Table on iPad", "44 pt rows minimum · swipe actions replace the row menu · EditMode for bulk selection · VoiceOver reads merchant, amount, status, then date"],
        ["Android", "Same names · LazyColumn with Responsive rows", "48 dp rows minimum (Compact stays 48) · long-press starts selection and shows the bulk bar in the top app bar · contentDescription merges the row"],
      ]));
      panes.code.append(codeSection, mapping, platforms);

      const specs = section("Specs", "Sizes by part.");
      specs.append(table(["Part", "Size", "Notes"], [
        ["Row", "44 · 56 · 64", "Compact, Default, Comfortable"],
        ["Header", "32 · 40 · 44", "Follows Table density"],
        ["Cell padding", "12 · 16 · 20", "Follows Table density"],
        ["Bulk bar", "56 tall", "Padding 16, gap 8; the info line adds 36"],
        ["Skeleton row", "52 tall", "Padding 16, gap 24"],
        ["Table outline", "Radius 16", "No outline on Mobile"],
      ]));
      panes.specs.append(specs);

      const ax = section("Behaviour and accessibility", "Keyboard, screen readers and Arabic.");
      const rows = el("div", "studio-rows");
      [["Roles", "role table, row and columnheader; the sorted column carries aria-sort."],
        ["Keyboard", "Tab reaches the header box, sort, row boxes, row menus and pages. Space ticks a box."],
        ["Targets", "Checkbox, sort, row menu and pages are at least 44 px."],
        ["Status", "The selected count and the result count are announced when they change."],
        ["Motion", "Rows rise in on a page change. Nothing moves with reduced motion."],
        ["Arabic and RTL", "Columns mirror: the checkbox is on the right and the row menu on the left. The sort arrow follows the label. Amounts keep Latin digits, left to right, at the column’s end."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        rows.append(row);
      });
      ax.append(rows);
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "After an error, the button says Try again, and أعد المحاولة in Arabic. Same change in Figma."],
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
        codeTab.setPlatform(platform);
        draw();
      });

      draw();
    },
  });
})();

/* Date pickers */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const WEB = [["single", "Single date"], ["range", "Date range"]];
  const MOBILE = [["sheet", "Date sheet"], ["wheel", "Date wheel"]];

  const snippets = () => ({
    web: state.web === "range" ? "createDateRange({ start: [2026, 9, 1], end: [2026, 9, 14] });" : "createDatePicker({ value: [2026, 9, 18] });",
    ios: 'DatePicker(\n  "Transfer date",\n  selection: $date,\n  in: Date.now...,\n  displayedComponents: .date\n)\n.datePickerStyle(.graphical)',
    android: 'val dateState = rememberDatePickerState()\n\nDatePickerDialog(\n  onDismissRequest = onClose,\n  confirmButton = {\n    TextButton(onClick = { onPick(dateState.selectedDateMillis) }) { Text("Done") }\n  },\n  dismissButton = { TextButton(onClick = onClose) { Text("Cancel") } },\n) {\n  DatePicker(state = dateState)\n}',
  });
  const codeNotes = {
    web: "Real API from components/date-pickers/date-pickers.js.",
    ios: "Suggested: the system picker, styled with Hala tokens. Not confirmed by the iOS developer.",
    android: "Suggested: Material 3, styled with Hala tokens. Not confirmed by the Android developer.",
  };

  build({
    page: "date-pickers",
    title: "Date pickers",
    updated: "23 Dec 2026",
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
          onChange: (value) => { state[key] = value; draw(); },
        }));
        return row;
      }

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The web snippet follows the picker chosen at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const web = state.platform === "web";
        api.props.replaceChildren(web ? prop("Picker", WEB, "web") : prop("Picker", MOBILE, "mobile"));
        const shot = el("div", "studio-stage");
        let frame;
        if (web) {
          const node = state.web === "range"
            ? window.createDateRange({ lang: state.lang })
            : window.createDatePicker({ inline: true, lang: state.lang });
          frame = device(state, null, () => ({ title: "", address: "business.hala.com/transfers", node }));
        } else {
          frame = window.halaDatePhone({ view: state.mobile, lang: state.lang, platform: state.platform, theme: state.theme });
        }
        shot.append(frame);
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const which = section("Which picker to use", "Choose by how far away the date is.");
      which.append(table(["Case", "Web", "Mobile", "Example"], [
        ["One date, near future", "Popover calendar", "Sheet calendar + quick chips", "Schedule transfer, invoice due date"],
        ["Date range", "Presets + two months", "Preset chips, then sheet calendar", "Transaction filter, statement period"],
        ["Far past date", "Typed field with mask", "Wheel in a sheet", "Date of birth, CR issue date"],
        ["Month only", "Month grid popover", "Month wheel", "Statements, payroll month"],
        ["Exact known date", "Typed field", "Typed field, numeric keyboard", "ID expiry from a document"],
      ]));
      const dodont = section("Do and don't", "Four habits that keep dates easy to pick and hard to get wrong.");
      const list = el("div", "bd-dd");
      [
        [true, "Allow typing as well as picking. Format DD/MM/YYYY."],
        [false, "Use a calendar for a date of birth; it takes dozens of taps."],
        [true, "Disable dates that can’t work and say why in the helper text."],
        [false, "Make people pick a range when a preset covers it."],
        [true, "Mark today with a ring, not a fill, so it doesn’t look selected."],
        [false, "Mix Hijri and Gregorian in one picker; show Hijri as a secondary line."],
        [true, "Show the weekday next to the chosen date: “Sunday, 18 October”."],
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
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Day cell", "State, Size", "Ten states · Web, Mobile", code("createDateCell(state, day, size)")],
        ["Date field", "State, Direction", "Empty, Typing, Filled, Error, Disabled, Read-only", code('createInput({ trailingIcon: "calendar", state })')],
        ["Calendar popover", "Month, Direction", "Text · LTR, RTL", code("createDatePicker({ value, lang })")],
        ["Range trigger", "Label, State, Direction", "Closed, Open", code("createDateRange({ open, lang })")],
        ["Date range panel", "Days, Direction", "Text · LTR, RTL", code("createDateRange({ start, end, lang })")],
        ["Date sheet", "Title, Value, Month, Direction", "Text · LTR, RTL", code("createDateSheet({ value, lang })")],
        ["Date wheel", "Title, Note, Direction", "Text · LTR, RTL", code("createDateWheel({ value, lang })")],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Sizes by part.");
      specs.append(table(["Part", "Size", "Notes"], [
        ["Date field", "60 tall", "Helper under it: the weekday, or why the date isn’t allowed"],
        ["Day cell", "40 × 40 web · 44 × 44 mobile", "Radius 8 on web, 12 on range ends, pill on mobile"],
        ["Calendar popover", "328 wide", "Padding 16, gap 12, radius 20, month arrows 36"],
        ["Range trigger", "40 tall", "Pill; 1 border closed, 2 open"],
        ["Date range panel", "802 wide", "Presets 180, months 280 each, buttons 44"],
        ["Date sheet", "390 wide", "Month arrows 44, chips 28, Confirm full width"],
        ["Date wheel", "Rows 44, five shown", "Three equal columns, selection radius 12"],
      ]));
      panes.specs.append(specs);

      const ax = section("Behaviour and accessibility", "Keyboard, screen readers and Arabic.");
      const rows = el("div", "studio-rows");
      [["Typing", "Slashes are added as people type. The format is DD/MM/YYYY."],
        ["Keyboard", "Arrow keys move between days and weeks. Escape closes the calendar."],
        ["Targets", "Day cells are at least 44 px on mobile."],
        ["Weeks", "Weeks start on Sunday, as in Saudi Arabia."],
        ["Arabic and RTL", "The calendar mirrors: Sunday sits on the right and Friday–Saturday on the left, the first month is on the right, and “previous” points right. Dates stay DD/MM/YYYY in mono."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        rows.append(row);
      });
      ax.append(rows);
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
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
        codeTab.setPlatform(platform);
        draw();
      });

      draw();
    },
  });
})();

/* Time picker */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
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

  build({
    page: "time-picker",
    title: "Time picker",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=6083-134221`,
    source: `${REPO}/components/time-picker`,
    fill(panes, api) {
      lightReset();

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The web snippet follows the picker chosen at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      /* Web offers two pickers; each phone platform has one. */
      function draw() {
        const web = state.platform === "web";
        api.props.replaceChildren();
        if (web) {
          const row = el("div", "studio-prop");
          row.append(el("span", "", "Picker"), group({
            kind: "choice", size: "sm", label: "Picker",
            options: WEB.map(([value, text]) => ({ value, label: text })),
            value: state.web,
            onChange: (value) => { state.web = value; draw(); },
          }));
          api.props.append(row);
        }
        const shot = el("div", "studio-stage");
        let frame;
        if (web) {
          const node = state.web === "columns" ? window.createTimeColumns({ lang: state.lang }) : window.createTimeSlots({ lang: state.lang });
          frame = device(state, null, () => ({ title: "", address: "business.hala.com/payroll", node }));
        } else {
          frame = window.halaTimePhone({ view: state.platform === "android" ? "dial" : "wheel", lang: state.lang, theme: state.theme });
        }
        shot.append(frame);
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const which = section("Which picker to use", "Pick by how exact the time needs to be and where it is entered.");
      which.append(table(["Case", "Web", "Mobile", "Example"], [
        ["Fixed steps (15–60 min)", "Slot list under the field", "Same list in a bottom sheet", "Schedule transfer, appointment"],
        ["Exact minutes", "Hour / minute columns", "iOS wheel · Android dial", "Payroll run, report schedule"],
        ["Opening hours", "Day toggle + From–To rows", "Same rows, stacked", "Branch and POS hours"],
        ["Filter by time", "Time range in the date range panel", "Preset chips, then sheet", "Transactions after 6 PM"],
        ["Known exact time", "Typed field with mask hh:mm", "Typed field, numeric keyboard", "Time printed on a receipt"],
      ]));
      const dodont = section("Do and don't", "Four habits that keep times easy to pick and hard to get wrong.");
      const list = el("div", "bd-dd");
      [
        [true, "Show the time zone once on the page: “Riyadh time (GMT+3)”."],
        [false, "Use minute steps of 1 when 5 or 30 is enough."],
        [true, "Let people type the time as well as pick it, and offer quick picks (Now, 9:00 AM) first."],
        [false, "Mix 12-hour and 24-hour on one screen, or hide AM/PM in 12-hour."],
        [true, "Mark times that change the outcome: “Next day” after the cut-off, “+1” past midnight."],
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
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Time field", "State, Direction", "Empty, Typing, Filled, Error, Disabled, Read-only", code('createInput({ trailingIcon: "clock", state })')],
        ["Time slot list", "Note, Direction", "Text · LTR, RTL", code("createTimeSlots({ value, lang })")],
        ["Time columns", "Title, Direction", "Text · LTR, RTL", code("createTimeColumns({ lang })")],
        ["Opening hours row", "Day, Closed, State, Direction", "Open, Closed, Split shift, Past midnight", code("createOpeningHours({ lang })")],
        ["Opening hours card", "Title, Summary, Note, Direction", "Text · LTR, RTL", code("createOpeningHours({ lang })")],
        ["Time wheel", "Title, Note, Direction", "Text · LTR, RTL", code("createTimeWheel({ lang })")],
        ["Time dial", "Direction", "LTR, RTL", code("createTimeDial({ lang })")],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Sizes by part.");
      specs.append(table(["Part", "Size", "Notes"], [
        ["Time field", "60 tall", "Helper under it: the time zone once, or why a time isn’t allowed"],
        ["Slot list", "Options 44", "Menu radius 12, five rows shown"],
        ["Time columns", "328 wide, cells 40", "Six rows shown, minutes step by 5"],
        ["Opening hours", "Rows 56, times 36", "Week starts on Sunday"],
        ["Time wheel", "Rows 44, five shown", "Three equal columns, selection radius 12"],
        ["Time dial", "328 wide, face 256", "Chosen number 40, AM/PM 52 tall"],
      ]));
      panes.specs.append(specs);

      const ax = section("Behaviour and accessibility", "Keyboard, screen readers and Arabic.");
      const rows = el("div", "studio-rows");
      [["Typing", "The colon is added as people type, and typing filters the slot list."],
        ["Keyboard", "Arrow keys move through slots, columns and wheels. Escape closes the list."],
        ["Time zone", "Times are Riyadh time (GMT+3)."],
        ["Arabic and RTL", "Layouts mirror; digits stay Western and in Hala Mono, read left to right. AM/PM become ص/م. The clock dial itself does not mirror."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        rows.append(row);
      });
      ax.append(rows);
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "A time that is off says Outside transfer hours. In Arabic, +1 keeps its plus on the left. Same change in Figma."],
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
        codeTab.setPlatform(platform);
        draw();
      });

      draw();
    },
  });
})();

/* File upload */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createDropzone) return;

  const group = window.createButtonGroup;
  const scroll = document.querySelector(".docs-scroll");
  const state = {
    part: "dropzone",
    value: { dropzone: "default", compact: "default", row: "uploading", slot: "required", stat: "ready" },
    lang: "en",
    platform: scroll?.dataset.platform || "web",
    theme: scroll?.dataset.theme || "light",
  };
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const PARTS = [["dropzone", "Dropzone"], ["compact", "Compact dropzone"], ["row", "File row"], ["slot", "Document slot"], ["stat", "Import check"]];
  const STATES = {
    dropzone: [["default", "Default"], ["drag", "Drag over"], ["error", "Error"], ["disabled", "Disabled"]],
    compact: [["default", "Default"], ["drag", "Drag over"], ["error", "Error"], ["disabled", "Disabled"]],
    row: [["uploading", "Uploading"], ["uploaded", "Uploaded"], ["failed", "Failed"]],
    slot: [["required", "Required"], ["uploading", "Uploading"], ["review", "In review"], ["approved", "Approved"], ["rejected", "Rejected"]],
    stat: [["ready", "Ready"], ["fix", "Fix"], ["skipped", "Skipped"]],
  };

  /* Drag over and Error say what is happening, as in Usage. */
  const TEXT = {
    en: { drag: { title: "Drop to upload" }, error: { title: "This is a .docx file", hint: "Upload a PDF, JPG or PNG." } },
    ar: { drag: { title: "أفلت الملف لرفعه" }, error: { title: "هذا ملف DOCX", hint: "ارفع ملف PDF أو JPG أو PNG." } },
  };

  const snippets = () => ({
    web: {
      dropzone: 'createDropzone({ state: "default", onFiles: (files) => upload(files) });',
      compact: 'createDropzone({ size: "compact", title: "Drop CR document or browse", hint: "PDF, JPG · up to 10 MB" });',
      row: `createFileRow({ name: "Invoice-2041-Olaya.pdf", meta: "1.2 MB · Uploaded", state: "${state.value.row}" });`,
      slot: `createDocumentSlot({ title: "Owner ID / Iqama", detail: "PDF, JPG or PNG · up to 10 MB", status: "${state.value.slot}" });`,
      stat: `createImportStat({ tone: "${state.value.stat}", count: 39, label: "Ready to pay" });`,
    }[state.part],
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

  function node() {
    const lang = state.lang;
    const value = state.value[state.part];
    const box = el("div", "upl-stack");
    box.dir = lang === "ar" ? "rtl" : "ltr";
    if (state.part === "dropzone" || state.part === "compact") {
      const text = state.part === "compact" && lang === "en" ? { title: "Drop CR document or browse", hint: "PDF, JPG · up to 10 MB" } : {};
      box.append(window.createDropzone({ size: state.part === "compact" ? "compact" : "full", state: value, lang, ...text, ...TEXT[lang][value] }));
    } else if (state.part === "row") {
      const copy = lang === "ar"
        ? { uploading: "2.1 ميجابايت · بقي 3 ث", uploaded: "1.2 ميجابايت · تم الرفع", failed: "كبير جداً · 14.2 ميجابايت. الحد 10 ميجابايت." }
        : { uploading: "2.1 MB · 3 s left", uploaded: "1.2 MB · Uploaded", failed: "Too large · 14.2 MB. Max 10 MB." };
      box.append(window.createFileRow({ lang, state: value, name: "Contract-signed-final-v3.pdf", meta: copy[value], progress: 64 }));
    } else if (state.part === "slot") {
      const title = lang === "ar" ? "هوية المالك / الإقامة" : "Owner ID / Iqama";
      const detail = lang === "ar" ? "PDF أو JPG أو PNG · حتى 10 ميجابايت" : "PDF, JPG or PNG · up to 10 MB";
      box.append(window.createDocumentSlot({ lang, status: value, title, detail, progress: 64 }));
    } else {
      const label = (lang === "ar" ? { ready: "جاهز للدفع", fix: "يحتاج إلى تصحيح", skipped: "تم تخطيه" } : { ready: "Ready to pay", fix: "Need fixing", skipped: "Skipped" })[value];
      box.append(window.createImportStat({ tone: value, count: value === "ready" ? 39 : value === "fix" ? 3 : 0, label }));
    }
    return box;
  }

  build({
    page: "file-upload",
    title: "File upload",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4147-14`,
    source: `${REPO}/components/upload`,
    fill(panes, api) {
      lightReset();

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The web snippet follows the part chosen at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        api.props.replaceChildren();
        const choose = (label, options, current, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange }));
          api.props.append(row);
        };
        choose("Part", PARTS, state.part, (value) => { state.part = value; draw(); });
        choose("State", STATES[state.part], state.value[state.part], (value) => { state.value[state.part] = value; draw(); });
        const shot = el("div", "studio-stage");
        const frame = device(state, null, () => ({ title: state.platform === "web" ? "" : (state.lang === "ar" ? "رفع ملف" : "Upload"), address: "business.hala.com/documents", node: node() }));
        shot.append(frame);
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

      const dodont = section("Do and don't", "Four habits for uploads.");
      const list = el("div", "bd-dd");
      [
        [true, "State types, size and count limits before the user chooses a file."],
        [false, "Write “Upload failed”. Say why and what to do."],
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
      panes.overview.append(dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Dropzone", "Size, State, Direction", "Full, Compact; Default, Drag over, Error, Disabled", code('createDropzone({ size, state, lang })')],
        ["File row", "State, Show image preview, Direction", "Uploading, Uploaded, Failed", code('createFileRow({ state, preview, lang })')],
        ["Document slot", "Status, Direction", "Required, Uploading, In review, Approved, Rejected", code('createDocumentSlot({ status, lang })')],
        ["Import stat", "Tone, Direction", "Ready, Fix, Skipped", code('createImportStat({ tone })')],
        ["Import issue", "Direction", "LTR, RTL", code('createImportIssue({ row, name, reason, lang })')],
        ["File type", "Type", "PDF, JPG, PNG, CSV", code('createFileType("pdf")')],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Sizes by part.");
      specs.append(table(["Part", "Size", "Notes"], [
        ["Dropzone, full", "Padding 32 · 24, radius 16, tile 40", "Dashed 1.5 border. Browse button only in Default"],
        ["Dropzone, compact", "Padding 12, radius 8, tile 36", "One document inside a form"],
        ["File row", "Padding 12 · 14, radius 12", "File type 32, track 4, actions 28"],
        ["Document slot", "Padding 12 · 16, radius 12", "Status tile 36, one action on the end"],
        ["Import stat", "Padding 12 · 14, radius 12", "Count in Hala Mono"],
        ["Import issue", "Padding 10 · 14, radius 8", "Row number in Hala Mono, Fix and Skip at the end"],
      ]));
      panes.specs.append(specs);

      const ax = section("Behaviour and accessibility", "Keyboard, screen readers and Arabic.");
      const rows = el("div", "studio-rows");
      [["Choosing files", "The whole dropzone and Browse files open the file chooser. Dragging over it shows Drag over."],
        ["Progress", "The bar has role progressbar with its value. A failed file stays in the list with the reason and Try again."],
        ["Actions", "Cancel, Try again and Remove are buttons with names, so each works from the keyboard."],
        ["Arabic and RTL", "Rows mirror: file type on the right, actions on the left, progress fills right to left. File names, sizes and percentages stay Latin."]].forEach(([h, text]) => {
        const row = el("div");
        row.append(el("b", "", h), el("span", "", text));
        rows.append(row);
      });
      ax.append(rows);
      panes.accessibility.append(ax);

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "After an error, the button says Try again. Same change in Figma."],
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
        codeTab.setPlatform(platform);
        draw();
      });

      draw();
    },
  });
})();

/* Charts */
(function () {
  const { build, el, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
        : `createRankedRow({ style: "${state.value.rank}", label: "Nour Trading Co", amount: 25000, trend: "19%", tone: "positive", values: [12, 18, 15, 22, 25, 21, 25] });`,
      spark: `createSparkline({ shape: "${state.value.spark}", tone: "${{ rising: "positive", falling: "negative", flat: "neutral" }[state.value.spark]}" });`,
    }[state.part],
    ios: 'Chart(days) { day in\n  BarMark(\n    x: .value("Day", day.name),\n    y: .value("Sales", day.total)\n  )\n  .foregroundStyle(Color(.chart1))\n}\n.chartXSelection(value: $selectedDay)',
    android: 'HalaBarChart(\n  values = days.map { it.total },\n  selected = selectedIndex,\n  onSelect = { selectedIndex = it },\n)',
  });
  const codeNotes = {
    web: "Real API from components/charts/charts.js.",
    ios: "Suggested: Swift Charts, styled with Hala tokens. Not confirmed by the iOS developer.",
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

      const codeSection = section("Code", "The web snippet follows the part chosen at the top of the page.");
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

      const dodont = section("Do and don't", "Habits for charts: seven pairs from the Figma board, and one pair kept from the earlier page.");
      const list = el("div", "bd-dd");
      [
        [true, "Start bars at zero, keep one colour for past periods, and highlight only the latest or tapped bar."],
        [false, "Cut the axis or colour every bar differently."],
        [true, "Group small shares into Other, five or fewer."],
        [false, "Use ten thin segments."],
        [true, "Show the value on hover or tap, in Riyal and mono, with the same total in the header."],
        [false, "Make people estimate a value from the bar height."],
        [true, "Show the number next to every chart, and colour a change by whether it is good for the business."],
        [false, "Show a sparkline or a percentage without the amount."],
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
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Chart card", "Platform, State, Direction", "Web, App; Default, Empty; LTR, RTL", code('createChartCard({ platform, state, lang })')],
        ["Bar chart", "Count, Direction", "6, 7, 12, 24; LTR, RTL", code('createBarChart({ count, series, lang })')],
        ["_Bar", "Series, State", "Single, Pair; Default, Current, Selected, Muted", code('createBar({ series, state })')],
        ["Share bar", "Legend, Direction", "Inline, List; LTR, RTL", code('createShareBar({ legend, segments, lang })')],
        ["Ranked row", "Style, Direction", "Bar, Sparkline, Sparkline stacked", code('createRankedRow({ style, label, amount, lang })')],
        ["Sparkline", "Shape, Tone", "Rising, Falling, Flat; Positive, Negative, Neutral", code('createSparkline({ shape, tone })')],
        ["Line chart", "Show threshold, Show crosshair, Direction", "On, Off; LTR, RTL", code('createLineChart({ threshold, crosshair, lang })')],
        ["Line chart", "Threshold label, Amount text", "Text (Arabic pairs), amount", code('createLineChart({ thresholdLabel, threshold })')],
        ["Not in Figma", "Kept from the earlier page", "Cash flow with a hover tip, balance line, spark rows, category meter", code('createCashFlowChart(), createBalanceLine(), createSparkRows(), createCategoryMeter()')],
        ["Not in Figma", "Options on Bar chart", "Mute the other bars on select, values on the grid lines, In / Out / Net tip on a pair bar", code('createBarChart({ muteOthers, axisAmounts, flow })')],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Sizes and tokens by part.");
      specs.append(table(["Part", "Size", "Tokens"], [
        ["Bar chart", "Plot 160 high, grid line at the top and the middle, baseline at the bottom", "--chart-plot, --chart-grid, --border-default"],
        ["Bar", "Single: online on top, POS under. Pair: money in and money out side by side", "--chart-1, --chart-2, --background-inverse, --chart-bar-muted"],
        ["Chart card, web", "Padding 24, gap 24, radius 16", "--space-24, --radius-16, --border-default"],
        ["Chart card, app", "Padding 20, gap 16, radius 20, no border", "--space-20, --space-16, --radius-20"],
        ["Share bar", "Segments 10 high with a 3 gap, radius 5", "--chart-share-height, --chart-share-gap, --chart-share-radius"],
        ["Legend swatch", "8 dot", "--chart-swatch"],
        ["Ranked row", "Label, amount, then the bar or sparkline and trend", "--space-8, --size-input"],
        ["Sparkline", "Area at 18% under a 2 line", "--chart-1, --error, --text-tertiary"],
        ["Line chart", "Plot 160 high, dashed threshold with a label at the end", "--status-warning-solid, --chart-1"],
      ]));
      panes.specs.append(specs);

      panes.accessibility.append(bullets("Behaviour and accessibility", "Keyboard, screen readers and Arabic.", [
        ["Bars", "Each bar is a button named with its day and value. Selected is announced with aria-pressed."],
        ["Colour", "A change is never colour alone: the trend badge carries an arrow and the percent."],
        ["Totals", "Every chart sits next to its total, so the numbers can be read without the chart."],
        ["Arabic and RTL", "Time runs right to left, share segments start on the right, and the latest period sits on the left. Amounts and percentages stay left to right."],
        ["Motion", "Bars and lines animate once on first appearance and not on every update. Respect reduced motion."],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "Every chart now shows inside a whole screen, Sales or Cash flow, with example data that adds up. The browser window and each phone keep one size."],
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
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const PARTS = [["amount", "Amount text"], ["stat", "Key stat"]];
  const OPTIONS = {
    amount: [["plain", "Plain"], ["credit", "Credit"], ["debit", "Debit"], ["muted", "Muted"], ["declined", "Declined"], ["masked", "Masked"], ["usd", "USD"], ["eur", "EUR"]],
    stat: [["default", "Default"], ["loading", "Loading"], ["empty", "Empty"], ["error", "Error"]],
  };
  const SIZES = { amount: [["xs", "XS"], ["s", "S"], ["m", "M"], ["l", "L"], ["xl", "XL"]], stat: [["s", "S"], ["m", "M"], ["l", "L"]] };
  const LABEL = { amount: "Kind", stat: "State" };

  const amountValue = () => ({ debit: -8250, declined: -2150, muted: 2150, eur: 8250 }[state.value.amount] ?? 1240);
  const amountOptions = () => {
    const v = state.value.amount;
    const opts = { size: state.size.amount };
    if (["credit", "debit", "muted", "declined"].includes(v)) opts.kind = v;
    if (v === "credit" || v === "debit") opts.signed = true;
    if (v === "masked") opts.masked = true;
    if (v === "usd" || v === "eur") opts.currency = v;
    return opts;
  };
  const statOptions = () => ({
    label: state.lang === "ar" ? "إجمالي المبيعات" : "Total sales",
    value: 1240,
    size: state.size.stat,
    state: state.value.stat,
    lang: state.lang,
    trend: "12.4%",
    caption: state.lang === "ar" ? "مقارنة بالفترة السابقة" : "vs previous period",
    sparkline: true,
  });

  const snippets = () => ({
    web: state.part === "amount"
      ? `createAmount(${amountValue()}, ${JSON.stringify(amountOptions()).replace(/"(\w+)":/g, "$1: ").replace(/,/g, ", ")});`
      : `createKeyStat({ label: "Total sales", value: 1240, size: "${state.size.stat}", state: "${state.value.stat}", trend: "12.4%", caption: "vs previous period", sparkline: true });`,
    ios: 'HalaAmountText(1240, size: .m, kind: .credit)',
    android: 'HalaAmountText(1240.toBigDecimal(), size = HalaAmountSize.M, kind = HalaAmountKind.Credit)',
  });
  const codeNotes = {
    web: "Real API from components/lists/lists.js and components/key-stat/key-stat.js.",
    ios: "Suggested: not confirmed by the iOS developer. HalaAmountText draws the riyal mark from the Hala font. The system currency format can print letters instead.",
    android: "Suggested: not confirmed by the Android developer.",
  };

  function node() {
    const lang = state.lang;
    const box = el("div", "amd-view");
    box.dir = lang === "ar" ? "rtl" : "ltr";
    if (state.part === "amount") {
      box.append(window.createAmount(amountValue(), amountOptions()));
    } else {
      const card = el("div", "amd-card");
      card.append(window.createKeyStat(statOptions()));
      box.append(card);
    }
    return box;
  }

  build({
    page: "amounts",
    title: "Amounts",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4245-28607`,
    source: `${REPO}/components/lists`,
    fill(panes, api) {
      lightReset();

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The web snippet follows the part chosen at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        api.props.replaceChildren();
        const choose = (label, options, current, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange }));
          api.props.append(row);
        };
        choose("Part", PARTS, state.part, (value) => { state.part = value; draw(); });
        choose("Size", SIZES[state.part], state.size[state.part], (value) => { state.size[state.part] = value; draw(); });
        choose(LABEL[state.part], OPTIONS[state.part], state.value[state.part], (value) => { state.value[state.part] = value; draw(); });
        const shot = el("div", "studio-stage");
        const frame = device(state, null, () => ({ title: state.platform === "web" ? "" : (state.lang === "ar" ? "النشاط" : "Activity"), address: "business.hala.com/dashboard", node: node() }));
        shot.append(frame);
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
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

      const dodont = section("Do and don't", "Habits for amounts, from the Figma board.");
      const list = el("div", "bd-dd");
      [
        [true, "Use Amount text for every amount: the Riyal sign and mono digits."],
        [false, "Type the currency as letters, or an amount by hand, in a text layer."],
        [true, "Right-align amounts in rows and tables, in both directions."],
        [false, "Flip the sign to the right of the number in Arabic."],
        [true, "Hide every amount at once with Masked when the balance is hidden."],
        [false, "Hide the balance but leave the trend or card balances visible."],
      ].forEach(([ok, text]) => {
        const entry = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = ok ? "true" : "false";
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        entry.append(mark, el("span", "", text));
        list.append(entry);
      });
      dodont.append(list);
      panes.overview.append(dodont);

      codeSection.append(codeTab);
      const code = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Amount text", "Size", "XS, S, M, L, XL", code('createAmount(value, { size })')],
        ["Amount text", "Kind", "Plain, Credit, Debit, Muted, Declined", code('createAmount(value, { kind, signed })')],
        ["Amount text", "Masked, Show currency, Currency", "Off, On; On, Off; SAR, USD, EUR", code('createAmount(value, { masked, showCurrency, currency })')],
        ["Key stat", "Layout, Size", "Stack, Inline; S, M, L", code('createKeyStat({ layout, size })')],
        ["Key stat", "State", "Default, Loading, Empty, Error", code('createKeyStat({ state })')],
        ["Key stat", "Show trend, Show caption, Show sparkline", "On, Off", code('createKeyStat({ trend, caption, sparkline })')],
        ["Key stat", "Empty text, Error text, Direction", "Text; LTR, RTL", code('createKeyStat({ emptyText, errorText, lang })')],
        ["Not in Figma", "Currency as letters", "SAR code instead of the Riyal sign, for text channels", code('createAmount(value, { currency: "code" })')],
      ]));
      panes.code.append(codeSection, mapping);

      const specs = section("Specs", "Sizes and tokens by part.");
      specs.append(table(["Part", "Size", "Tokens"], [
        ["Amount text XS", "Digits Mono/Caption 13, sign 15", "--type-mono-caption-size, --type-body-regular-size"],
        ["Amount text S", "Digits Number/Medium 15, sign 17", "--type-number-medium-size, --type-body-large-size"],
        ["Amount text M", "Digits Number/Drawer 28, sign 34", "--type-number-drawer-size, --type-title-xlarge-size"],
        ["Amount text L", "Digits Number/Large 32, sign 34, tracking", "--type-number-large-size, --type-number-large-tracking"],
        ["Amount text XL", "Digits Number/Transfer 38, sign 48", "--type-number-transfer-size, --type-display-size"],
        ["Credit and Debit", "Credit adds + in green, Debit uses the true minus (−)", "--text-selected, --text-primary"],
        ["Muted and Declined", "Tertiary text, Declined struck through", "--text-tertiary"],
        ["Key stat", "Gap 6 (S: 2), chart padding 6 (S: 10), sparkline 44 high", "--space-6, --space-10, --space-4"],
        ["Key stat loading", "Skeleton blocks for label, value, chart and footer", "--space-4"],
      ]));
      panes.specs.append(specs);

      panes.accessibility.append(bullets("Behaviour and accessibility", "Screen readers, masked values and Arabic.", [
        ["Reading", "An amount is read as one phrase with its unit, such as 1,240.00 Saudi riyals. The Riyal glyph itself is hidden from screen readers."],
        ["Colour", "Credit and debit are never colour alone: the sign (+ or −) carries the meaning."],
        ["Masked", "A masked amount is read as hidden, not as dots."],
        ["Arabic and RTL", "The sign stays on the left of the digits, one left-to-right run. Labels and rows flip, amounts do not."],
        ["Errors", "Key stat Error announces with role alert and offers Try again."],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The example amounts, shops and days are the ones on the Figma board."],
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

      draw();
    },
  });
})();

/* Money entry */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const PARTS = [["entry", "Amount entry"], ["pad", "Keypad"], ["strip", "Recipient strip"], ["key", "Key"]];
  const OPTIONS = {
    entry: [["empty", "Empty"], ["filled", "Filled"], ["warning", "Warning"], ["error", "Error"]],
    pad: [["amount", "Amount"], ["pin", "PIN"], ["phone", "Phone"]],
    strip: [["on", "Shown"], ["off", "Hidden"]],
    key: [["digit", "Digit"], ["decimal", "Decimal"], ["delete", "Delete"], ["empty", "Empty"], ["biometric", "Biometric"]],
  };
  const LABEL = { entry: "State", pad: "Type", strip: "Account", key: "Kind" };
  const RECIPIENTS = [
    { name: "Almarai", nameAr: "المراعي", initials: "AS", initialsAr: "م", tone: 1, account: "SA44 8000 •••• 8812 · Al Rajhi", accountAr: "الراجحي · SA44 8000 •••• 8812" },
    { name: "STC", nameAr: "إس تي سي", initials: "ST", initialsAr: "س", tone: 2 },
    { name: "Khamis", nameAr: "خميس", initials: "KT", initialsAr: "خ", tone: 3 },
  ];

  const snippets = () => ({
    web: {
      entry: `createAmountEntry({ value: ${state.value.entry === "empty" ? '""' : state.value.entry === "error" ? 52000 : 1250}, balance: 45000${state.value.entry === "warning" ? ', state: "warning"' : ""} });`,
      pad: `createKeypad({ type: "${state.value.pad}", style: "${state.style.pad}", onKey: (kind, digit) => entry.press(kind, digit) });`,
      strip: `createRecipientStrip({ recipients, selected: "Almarai", showAccount: ${state.value.strip === "on"} });`,
      key: `createKey({ kind: "${state.value.key}", digit: "2", style: "${state.style.key}", state: "${state.keyState}" });`,
    }[state.part],
    ios: 'HalaAmountEntry(value: $amount, balance: 45_000) {\n  HalaKeypad(type: .amount, value: $amount)\n}',
    android: 'HalaAmountEntry(value = amount, balance = 45_000.toBigDecimal()) {\n  HalaKeypad(type = HalaKeypadType.Amount, onKey = onKey)\n}',
  });
  const codeNotes = {
    web: "Real API from components/money/money-entry.js.",
    ios: "Suggested: not confirmed by the iOS developer.",
    android: "Suggested: not confirmed by the Android developer.",
  };

  function node() {
    const lang = state.lang;
    const box = el("div", "med-view");
    box.dir = lang === "ar" ? "rtl" : "ltr";
    if (state.part === "entry") {
      const v = state.value.entry;
      box.append(window.createAmountEntry({ value: v === "empty" ? "" : v === "error" ? 52000 : 1250, balance: 45000, lang, ...(v === "warning" ? { state: "warning" } : {}) }));
    } else if (state.part === "pad") {
      box.append(window.createKeypad({ type: state.value.pad, style: state.style.pad, lang }));
    } else if (state.part === "strip") {
      box.append(window.createRecipientStrip({ recipients: RECIPIENTS, selected: "Almarai", showAccount: state.value.strip === "on", lang }));
    } else {
      const wrap = el("div", "med-key-stage");
      wrap.append(window.createKey({ kind: state.value.key, digit: "2", letters: "ABC", style: state.style.key, state: state.keyState === "default" ? "specimen" : state.keyState, lang }));
      box.append(wrap);
    }
    return box;
  }

  build({
    page: "money-entry",
    title: "Money entry",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4391-93323`,
    source: `${REPO}/components/money`,
    fill(panes, api) {
      lightReset();

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeSection = section("Code", "The web snippet follows the part chosen at the top of the page.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        api.props.replaceChildren();
        const choose = (label, options, current, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange }));
          api.props.append(row);
        };
        choose("Part", PARTS, state.part, (value) => { state.part = value; draw(); });
        choose(LABEL[state.part], OPTIONS[state.part], state.value[state.part], (value) => { state.value[state.part] = value; draw(); });
        if (state.part === "pad") choose("Style", [["plain", "Plain"], ["keys", "Keys"]], state.style.pad, (value) => { state.style.pad = value; draw(); });
        if (state.part === "key") {
          choose("Style", [["plain", "Plain"], ["keys", "Keys"]], state.style.key, (value) => { state.style.key = value; draw(); });
          choose("State", [["default", "Default"], ["pressed", "Pressed"], ["disabled", "Disabled"]], state.keyState, (value) => { state.keyState = value; draw(); });
        }
        const shot = el("div", "studio-stage");
        const app = state.platform !== "web" && state.part === "entry";
        const frame = device(state, null, () => ({
          title: state.platform === "web" ? "" : (state.lang === "ar" ? "إرسال الأموال" : "Send money"),
          address: "business.hala.com/transfers",
          node: node(),
          foot: app ? window.createKeypad({ type: "amount", lang: state.lang }) : undefined,
        }));
        if (state.platform !== "web" && window.halaMoneyBar) window.halaMoneyBar(frame, state.lang);
        shot.append(frame);
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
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

      const parts = bullets("Parts", "When, where and how each part is used.", [
        ["Amount entry", "When: entering how much to send, pay or request. Where: app, top of Send money above the Keypad; web, inside the transfer form card. How: Empty shows a grey 0; Filled; Error when it exceeds the balance (red and the reason). The caption shows the available balance; quick amounts use the existing amount Chip. The number never mirrors."],
        ["Keypad", "When: in-app number entry on phone and iPad. Where: under Amount entry (Amount, Plain), PIN screens (PIN, Keys), phone number entry (Phone, Keys). How: Western digits only. Never mirrors in Arabic, like the system keypads. Fills the screen width."],
        ["Recipient strip", "When: picking who to send to in the app. Where: top of Send money, under the mobile top bar. How: New and recent recipients (set names, mark one Selected) and the chosen account in mono. On web use the Dropdown field (Combobox) with Contact options instead."],
        ["Key", "Internal part, don't place it directly. Digit, Decimal, Delete, Empty and Biometric × Default, Pressed and Disabled × Plain and Keys. Used inside Keypad."],
      ]);

      const dodont = section("Do and don't", "Habits that keep money entry calm and safe, from the Figma board.");
      const list = el("div", "bd-dd");
      [
        [true, "Show the available balance under the amount and turn it red only when the amount is over it."],
        [false, "Let people continue with an amount over the balance, or hide the reason."],
        [true, "Keep the keypad in Western digits and the same layout in Arabic."],
        [false, "Mirror the keypad or switch to Arabic-Indic digits — muscle memory breaks."],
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
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Amount entry", "State, Direction", "Empty, Filled, Error, Warning; LTR, RTL", code('createAmountEntry({ value, balance, state, lang })')],
        ["Amount entry", "Show quick amounts, Show caption", "On, Off", code('createAmountEntry({ showQuick, showCaption })')],
        ["Keypad", "Type, Style", "Amount, PIN, Phone; Plain, Keys", code('createKeypad({ type, style, lang, onKey })')],
        ["_Key", "Kind, State, Style, Digit, Letters", "Digit, Decimal, Delete, Empty, Biometric; Default, Pressed, Disabled; Plain, Keys", code('createKey({ kind, digit, letters, style, state })')],
        ["Recipient strip", "Direction, Show account, Label, Account", "LTR, RTL; On, Off; text", code('createRecipientStrip({ recipients, selected, showAccount, label, lang })')],
        ["Not in code yet", "Keypad and _Key Style = POS", "Used for amounts on HALA PLUS", code('Not built: waiting for a decision')],
        ["Not in code yet", "Amount entry Caption text", "Text, Arabic text", code('Not built: the caption reads Available')],
      ]));
      const platforms = bullets("Platform notes", "Kept from the earlier page. Suggested, not confirmed by the iOS or Android developers.", [
        ["Web", "Amount entry is a text input with inputmode decimal, aria-invalid and the caption as its description. Quick amounts are the amount Chip with aria-pressed. The web uses a Combobox for recipients and the system keyboard; Keypad and Recipient strip are for the app."],
        ["iOS", "TextField with .keyboardType(.decimalPad) hidden behind a custom Keypad, ScrollView strip. Keys are 56 pt pill buttons with .sensoryFeedback(.selection). VoiceOver reads “1,250.00 Saudi riyals, more than your available balance”. The keypad keeps its layout in Arabic. Press scale on --motion-instant."],
        ["Android", "BasicTextField with a custom Keypad, LazyRow strip. Keys are 56 dp with ripple and HapticFeedbackType.TextHandleMove. contentDescription on Delete and Face ID. The keypad sets layoutDirection Ltr in Arabic. Honours the animator duration scale."],
      ]);
      panes.code.append(codeSection, mapping, platforms);

      const specs = section("Specs", "Sizes and tokens by part.");
      specs.append(table(["Part", "Size", "Tokens"], [
        ["Amount entry", "Amount text XL (232 × 52 for 1,250.00), gap 12, padding 16 top and bottom", "--type-display-size, --type-number-transfer-size, --space-12, --space-16"],
        ["Caption", "Body/Small, with the balance as Amount text XS", "--type-body-small-size, --type-mono-caption-size"],
        ["Quick amount chip", "36 high, padding 14, gap 8, pill, Amount text S", "--type-number-medium-size, --space-8, --background-sunken"],
        ["Error and Warning", "Amount and caption in the status text colour", "--status-error-text, --status-warning-text"],
        ["Keypad Plain", "Keys 56 high in three columns, rows 4 apart, padding 16 on the sides", "--size-key, --space-4, --space-16"],
        ["Keypad Keys", "Keys 48 high, radius 8, gap 6 and 8, on a sunken tray", "--size-key-compact, --gap-keys, --background-sunken"],
        ["Key", "Digit Number/Keypad 26, letters 11 with 1.5 tracking, Pressed fills hover, Disabled uses the disabled text", "--type-number-keypad-size, --background-hover, --text-disabled"],
        ["Recipient strip", "Item 76 wide, ring 64, gap 12, label Overline, name Label/XSmall, account Mono/Caption, strip gap 10", "--width-recipient, --size-recipient-ring, --space-10, --space-12"],
      ]));
      panes.specs.append(specs);

      panes.accessibility.append(bullets("Behaviour and accessibility", "Keyboard, screen readers and Arabic.", [
        ["Amount", "The amount input is named Amount in Saudi riyals and described by its caption. Error is announced with role alert and aria-invalid."],
        ["Keypad", "Every key is a button. Delete and Face ID have a label. The digits stay Western and the layout never mirrors in Arabic."],
        ["Quick amounts", "Each chip reads its amount with the unit and is a toggle with aria-pressed."],
        ["Recipient strip", "A radio group named by its label. Arrow keys move the selection, and the chosen account is announced politely."],
        ["Motion", "The amount and the selected check pop once. Respect reduced motion."],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "STC is إس تي سي in the Arabic list of people. Same change in Figma."],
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
        codeTab.setPlatform(platform);
        draw();
      });

      draw();
    },
  });
})();

/* Payment cards */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const PRODUCTS = [["purchase", "Purchase"], ["expense", "Expense"], ["corporate", "Corporate"], ["cash", "Cash"], ["platinum", "Platinum"], ["sdb", "SDB"], ["hurr-sadu", "Hurr Sadu"], ["hurr-najdi", "Hurr Najdi"], ["hurr-nafud", "Hurr Nafud"], ["hurr-asiri", "Hurr Asiri"]];
  const STATES = ["active", "frozen", "inactive", "expired", "placeholder", "locked", "shipped", "cancelled", "replaced"];
  const STATE_LABEL = { inactive: "Not activated" };
  const PARTS = [["card", "Payment card"], ["mini", "Card mini"], ["carousel", "Card carousel"], ["option", "Design option"], ["offer", "Card offer summary"]];
  const WALLET = [{ product: "purchase", last4: "3399", state: "active" }, { product: "expense", last4: "7710", state: "frozen" }, { product: "hurr-sadu", last4: "5842", state: "active" }];
  const OFFER = { product: "platinum", name: "Platinum Purchase Card", type: "Physical · pre-printed", facts: [["Delivery", "3 business days"], ["Delivery fee", "Free"]], reference: "042917001824", fees: [{ label: "Issuance fee", amount: 100 }, { label: "VAT (15%)", amount: 15 }, { label: "Launch offer", amount: -115, tone: "success" }] };
  const cap = (value) => (STATE_LABEL[value] || value[0].toUpperCase() + value.slice(1));

  const snippet = () => ({
    card: `createPaymentCard({ product: "${state.product}", size: "${state.size}", state: "${state.cardState}"${state.side === "details" ? ', side: "details"' : ""}${state.ribbon ? ', ribbon: "Virtual"' : ""}${state.contactless ? ", contactless: true" : ""} });`,
    mini: `createCardMini({ product: "${state.product}", size: "${state.miniSize}" });`,
    carousel: `createCardCarousel({ cards, style: "${state.carousel}" });`,
    option: `createDesignOption({ title, subtitle, product: "hurr-sadu", state: "${state.option}" });`,
    offer: "createCardOfferSummary({ product, name, type, facts, reference, fees });",
  }[state.part]);
  const snippets = () => ({
    web: snippet(),
    ios: "HalaPaymentCard(product: .purchase, size: .full, state: .active)",
    android: "HalaPaymentCard(\n  product = HalaCardProduct.Purchase,\n  size = HalaCardSize.Full,\n  state = HalaCardState.Active,\n)",
  });
  const codeNotes = {
    web: "Real API from components/cards/payment-cards.js.",
    ios: "Suggested: not confirmed by the iOS developer.",
    android: "Suggested: not confirmed by the Android developer.",
  };

  function node() {
    const box = el("div", "pcd-view");
    box.dir = state.lang === "ar" ? "rtl" : "ltr";
    if (state.part === "card") {
      box.append(window.createPaymentCard({ product: state.product, size: state.size, state: state.cardState, side: state.side, ribbon: state.ribbon ? "Virtual" : undefined, contactless: state.contactless, lang: state.lang }));
    } else if (state.part === "mini") {
      box.append(window.createCardMini({ product: state.product, size: state.miniSize }));
    } else if (state.part === "carousel") {
      box.append(window.createCardCarousel({ cards: WALLET, style: state.carousel, lang: state.lang }));
    } else if (state.part === "option") {
      box.append(window.createDesignOption({ title: "Sadu · Bedouin weave", subtitle: "السدو · نسيج البادية", titleAr: "السدو · نسيج البادية", subtitleAr: "Sadu · Bedouin weave", product: "hurr-sadu", state: state.option, lang: state.lang }));
    } else {
      box.append(window.createCardOfferSummary({ ...OFFER, lang: state.lang }));
    }
    return box;
  }

  build({
    page: "payment-cards",
    title: "Payment cards",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4386-80495`,
    source: `${REPO}/components/cards`,
    fill(panes, api) {
      lightReset();

      function stageBar() {
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        return bar;
      }

      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        api.props.replaceChildren();
        const choose = (label, options, current, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange }));
          api.props.append(row);
        };
        choose("Part", PARTS, state.part, (value) => { state.part = value; draw(); });
        if (state.part === "card" || state.part === "mini") choose("Product", PRODUCTS, state.product, (value) => { state.product = value; draw(); });
        if (state.part === "card") {
          choose("Size", [["full", "Full"], ["medium", "Medium"]], state.size, (value) => { state.size = value; draw(); });
          choose("State", STATES.map((value) => [value, cap(value)]), state.cardState, (value) => { state.cardState = value; draw(); });
          choose("Side", [["front", "Front"], ["details", "Details"]], state.side, (value) => { state.side = value; draw(); });
          choose("Show ribbon", [["off", "Off"], ["on", "On"]], state.ribbon ? "on" : "off", (value) => { state.ribbon = value === "on"; draw(); });
          choose("Show contactless", [["off", "Off"], ["on", "On"]], state.contactless ? "on" : "off", (value) => { state.contactless = value === "on"; draw(); });
        }
        if (state.part === "mini") choose("Size", [["s", "S"], ["m", "M"], ["l", "L"]], state.miniSize, (value) => { state.miniSize = value; draw(); });
        if (state.part === "carousel") choose("Style", [["carousel", "Carousel"], ["fanned", "Fanned"]], state.carousel, (value) => { state.carousel = value; draw(); });
        if (state.part === "option") choose("State", [["default", "Default"], ["selected", "Selected"]], state.option, (value) => { state.option = value; draw(); });
        const shot = el("div", "studio-stage");
        const frame = device(state, null, () => ({ title: state.platform === "web" ? "" : (state.lang === "ar" ? "البطاقات" : "Cards"), address: "business.hala.com/cards", node: node() }));
        shot.append(frame);
        api.stage.replaceChildren(stageBar(), shot);
        codeTab.refresh();
      }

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
      ]);

      const dodont = section("Do and don't", "Habits that keep cards recognisable and trustworthy, from the Figma board.");
      const list = el("div", "bd-dd");
      [
        [true, "Keep the chassis identical in Arabic — only the page around the card mirrors."],
        [false, "Flip the card, move the logo to the left or put the number on the right for RTL."],
        [true, "Show every state (Frozen, Not activated, Expired, Locked, Shipped, Cancelled, Replaced) with the status badge over the real artwork."],
        [false, "Hide a frozen card or grey it out with no label — people must see which card is affected."],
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
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Payment card", "Product, Size, State, Side", "10 products; Full, Medium; Active, Frozen, Inactive, Expired, Placeholder, Locked, Shipped, Cancelled, Replaced; Front, Details", code("createPaymentCard({ product, size, state, side })")],
        ["Payment card", "Show ribbon, Ribbon, Card number, Expiry, CVV, Name on card, Placeholder label", "On, Off; text", code("createPaymentCard({ ribbon, details, addLabel })")],
        ["_Card face", "Label, Last four, Show product identifier, Product identifier, Show contactless", "text; On, Off", code("label, last4, tier, contactless")],
        ["Card mini", "Product, Size", "10 products; S, M, L", code("createCardMini({ product, size })")],
        ["Card carousel", "Style, Direction", "Carousel, Fanned; LTR, RTL", code("createCardCarousel({ cards, style, lang })")],
        ["Design option", "Title, Subtitle, Title (Arabic), Subtitle (Arabic), State, Direction", "text; Default, Selected; LTR, RTL", code("createDesignOption({ title, subtitle, state, lang })")],
        ["Card offer summary", "Card name, Card name (Arabic), Card type, Card type (Arabic), Direction", "text; LTR, RTL", code("createCardOfferSummary({ name, type, facts, fees, lang })")],
        ["Add card", "Live card preview over the form", "Pattern, not a component. See the Bank card page", code("createAddCard({ networkOf, onAdd })")],
      ]));
      const platforms = rows("Platform notes", "Kept from the earlier page. Suggested, not confirmed by the iOS or Android developers.", [
        ["Web", "Artwork is an image; label and last four are live text; the network mark is the official file from media/networks (createNetworkMark). Aspect ratio var(--card-aspect), corner var(--radius-card). The card is role img with “Purchase card, Visa ending 3399, Frozen”. Design option is a radiogroup with arrow keys. Placeholder is a button. The card stays left to right inside an RTL page."],
        ["iOS", "HalaPaymentCard, HalaCardMini, TabView(.page) carousel, Picker rows. VoiceOver reads the card as one element. The carousel pages with system paging and .spring(duration: 0.32, bounce: 0.2) dots. Frozen uses .ultraThinMaterial under the badge. .aspectRatio(336/212) and a RoundedRectangle of 16 on Full (4.76% of the width). Network marks as PDF vector assets. Targets 44 pt."],
        ["Android", "HalaPaymentCard, HalaCardMini, HorizontalPager, RadioButton rows. contentDescription on the card. The pager snaps with Material 3 emphasized easing and honours the animator duration scale. Ripple on Design option and Placeholder. Modifier.aspectRatio(336f / 212f) with RoundedCornerShape(16.dp) on Full, 4.76% of the width at other sizes. Network marks as VectorDrawables. Targets 48 dp."],
      ]);
      panes.code.append(codeSection, mapping, platforms);

      const specs = section("Specs", "Sizes and tokens by part.");
      specs.append(table(["Part", "Size", "Tokens"], [
        ["Payment card", "Full 336 × 212, Medium 264 wide, aspect 1.586, corner 16 on Full and in scale on Medium, network mark 24 high, 21 from the edges", "--card-width-full, --card-width-medium, --card-aspect, --radius-card, --card-unit"],
        ["State veil and badge", "Frozen 38%, Not activated 45%, Expired 55%, Locked 22%, Shipped 18%, Cancelled 42%, Replaced 55%; badge pill", "--card-tint-frozen, --card-tint-inactive, --card-tint-expired, --card-on-dark, --card-on-light"],
        ["Show details", "Glass on media button over the art; the Details side is a dark veil with number, expiry, CVV, name and a copy button per field", "--glass-media-fill, --background-inverse"],
        ["Card mini", "S, M and L artwork only, same 1.586 ratio", "--radius-card"],
        ["Card carousel", "One card with neighbours peeking, dots 6 and 18 wide, fan step 14", "--card-peek, --card-dot, --card-dot-active, --card-fan-step"],
      ]));
      panes.specs.append(specs);

      panes.accessibility.append(rows("Behaviour and accessibility", "Screen readers, contrast and Arabic.", [
        ["Card", "The card is one image with a name like “Purchase card, Visa ending 3399, Frozen”. The badge text is part of that name."],
        ["Carousel and options", "Dots are named buttons that follow reading direction. Design option is a radio group with arrow keys. Placeholder is a button."],
        ["Arabic", "The card never mirrors; the page around it does."],
        ["Contrast check (Figma)", "Number and label against the artwork under them (WCAG AA 4.5 or more for small text): Purchase 12.1 · Expense 6.2 · Corporate 9.4 · Cash 6.6 · Platinum 8.1 (product line 4.5) · SDB 14.6 · Sadu 12.3 · Najdi 11.1 (product line now ink) · Nafud 5.6 · Asiri 13.9. Fixed in that pass: SDB teal wave and Nafud lower dune moved out from under the number; Najdi product line switched from foil to ink (foil was 3.8)."],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Docs", "The Hurr cards have the names from Figma, and the example is the Sadu design with 5842. Same change in Figma."],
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

      draw();
    },
  });
})();

/* Balance & receipts */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  };
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const PARTS = [["hero", "Balance hero"], ["account", "Account header"], ["header", "Balance header"], ["receipt", "Receipt card"], ["divider", "Perforated divider"]];
  const RECEIPT = { amount: 1250, recipient: "Mohammed Alotaibi", bank: "Al Rajhi Bank", iban: "SA03 8000 •••• 4519", date: "19 Oct 2026, 12:41", reference: "TRX-4471-0938", fee: 0 };
  const RECEIPT_AR = { amount: 1250, recipient: "محمد العتيبي", bank: "مصرف الراجحي", iban: "SA03 8000 •••• 4519", date: "19 أكتوبر 2026، 12:41", reference: "TRX-4471-0938", fee: 0 };

  const snippet = () => ({
    hero: `createBalanceHero({ style: "${state.style}", balance: 45000, received: 2530${state.masked ? ", masked: true" : ""}${state.onHold ? ", showOnHold: true" : ""}${state.actions ? ", showActions: true" : ""} });`,
    account: `createAccountHeader({ style: "${state.header}", company: "Khamis Arabia Trading" });`,
    header: `createBalanceHeader({ balance: 45000, trend: 8.1, layout: "${state.layout}"${state.masked ? ", masked: true" : ""} });`,
    receipt: `createReceiptCard({ state: "${state.receipt}", amount: 1250, recipient, bank, iban, date, reference, fee: 0 });`,
    divider: "createPerforatedDivider();",
  }[state.part]);
  const snippets = () => ({
    web: snippet(),
    ios: "HalaBalanceHero(style: .card, balance: 45_000, isHidden: $isHidden)",
    android: "HalaBalanceHero(\n  style = HalaBalanceStyle.Card,\n  balance = 45_000.toBigDecimal(),\n  isHidden = isHidden,\n  onToggle = { isHidden = !isHidden },\n)",
  });
  const codeNotes = {
    web: "Real API from components/balance/balance.js.",
    ios: "Suggested: not confirmed by the iOS developer.",
    android: "Suggested: not confirmed by the Android developer.",
  };

  function node() {
    const box = el("div", "brd-view");
    box.dir = state.lang === "ar" ? "rtl" : "ltr";
    const lang = state.lang;
    if (state.part === "hero") box.append(window.createBalanceHero({ style: state.style, lang, masked: state.masked, balance: 45000, received: 2530, iban: "SA57 3010 •••• 1951", showOnHold: state.onHold, showActions: state.actions, label: state.style === "card" ? undefined : (lang === "ar" ? "هلا للأعمال · محمد" : "Hala Business · Muhammad") }));
    else if (state.part === "account") box.append(window.createAccountHeader({ style: state.header, lang, company: lang === "ar" ? "خميس العربية للتجارة" : "Khamis Arabia Trading" }));
    else if (state.part === "header") box.append(window.createBalanceHeader({ balance: 45000, trend: 8.1, lang, layout: state.layout, masked: state.masked }));
    else if (state.part === "receipt") box.append(window.createReceiptCard({ state: state.receipt, lang, platform: state.platform, ...(lang === "ar" ? RECEIPT_AR : RECEIPT) }));
    else box.append(window.createPerforatedDivider());
    return box;
  }

  build({
    page: "balance-receipts",
    title: "Balance & receipts",
    updated: "24 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=4393-100093`,
    source: `${REPO}/components/balance`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        api.props.replaceChildren();
        const choose = (label, options, current, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange }));
          api.props.append(row);
        };
        const onOff = (label, key) => choose(label, [["off", "Off"], ["on", "On"]], state[key] ? "on" : "off", (value) => { state[key] = value === "on"; draw(); });
        choose("Part", PARTS, state.part, (value) => { state.part = value; draw(); });
        if (state.part === "hero") {
          choose("Style", [["plain", "Plain"], ["card", "Card"], ["hero", "Hero"]], state.style, (value) => { state.style = value; draw(); });
          onOff("Masked", "masked");
          if (state.style !== "plain") { onOff("Show on hold", "onHold"); onOff("Show actions", "actions"); }
        }
        if (state.part === "account") choose("Style", [["greeting", "Greeting"], ["compact", "Compact"]], state.header, (value) => { state.header = value; draw(); });
        if (state.part === "header") {
          choose("Layout", [["inline", "Inline"], ["stacked", "Stacked"]], state.layout, (value) => { state.layout = value; draw(); });
          onOff("Masked", "masked");
        }
        if (state.part === "receipt") choose("State", [["review", "Review"], ["success", "Success"], ["pending", "Pending"]], state.receipt, (value) => { state.receipt = value; draw(); });
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, () => ({ title: state.platform === "web" ? "" : (state.lang === "ar" ? "الرئيسية" : "Home"), address: "business.hala.com/dashboard", node: node() })));
        api.stage.replaceChildren(bar, shot);
        codeTab.refresh();
      }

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
      ]);

      const dodont = section("Do and don't", "Habits that keep balances private and receipts trustworthy, from the Figma board.");
      const list = el("div", "bd-dd");
      [
        [true, "Let people hide the balance with the eye, and keep the choice next time."],
        [false, "Show the balance with no way to mask it on a shared screen."],
        [true, "Use the same Receipt card for review and for the receipt, rows in the same order."],
        [false, "Reorder or drop rows between review and receipt — people compare them."],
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

      const code = (text) => ({ text, code: true });
      const codeSection = section("Code", "The web snippet follows the part chosen at the top of the page.");
      codeSection.append(codeTab);
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Balance hero", "Style, Masked, Direction", "Plain, Card, Hero; Off, On; LTR, RTL", code("createBalanceHero({ style, masked, lang })")],
        ["Balance hero", "Show trend, Show on hold, Show actions, Label, IBAN, Trend text, On hold text", "On, Off; text", code("showTrend, showOnHold, showActions, label, iban, onHoldText")],
        ["Account header", "Style, Direction, Hello", "Greeting, Compact; LTR, RTL; text", code("createAccountHeader({ style, greeting, lang })")],
        ["Balance header", "Layout, Masked, Direction, Trend caption", "Inline, Stacked; Off, On; LTR, RTL", code("createBalanceHeader({ layout, masked, lang })")],
        ["Receipt card", "State, Direction, Title, Recipient", "Review, Success, Pending; LTR, RTL; text", code("createReceiptCard({ state, recipient, lang })")],
        ["Detail row", "Amount and Total styles (Lists)", "Amount, Total", code("createDetails([{ style: \"amount\", signed, kind }])")],
      ]));
      const platforms = rows("Platform notes", "Kept from the earlier page. Suggested, not confirmed by the iOS or Android developers.", [
        ["Web", "BalanceHeader, ReceiptCard, PerforatedDivider. Balance header sits in App shell Content. The eye is an icon button with aria-pressed. Receipt card fills the existing Overlay drawer. The printable A4 reuses Receipt card without actions. Amounts use createAmount so digits never mirror."],
        ["iOS", "HalaAccountHeader, HalaBalanceHero, HalaReceiptCard. Account header Greeting on Home, Compact on inner tabs. Balance hero Card on Home, Plain on iPad. The eye is 44 pt including the hit area. VoiceOver reads “45,000.00 Saudi riyals” or “Balance hidden”. Notches sample the canvas behind the card."],
        ["Android", "HalaAccountHeader, HalaBalanceHero, HalaReceiptCard. Same hierarchy. 48 dp targets. contentDescription on the eye and Copy IBAN. The confirm button says Confirm with fingerprint. The IBAN and reference set layoutDirection Ltr. Honours the animator duration scale."],
      ]);
      panes.code.append(codeSection, mapping, platforms);

      const specs = section("Specs", "Sizes and tokens by part.");
      specs.append(table(["Part", "Size", "Tokens"], [
        ["Balance hero · Card", "358 wide, padding 20, gap 16, radius 24, gradient from card/purchase", "--gradient-balance, --radius-24, --card-on-dark"],
        ["Balance hero · Hero", "390 wide, padding 16 / 16 / 24, gap 8, no radius, Dark colour mode", "--gradient-balance, --space-16, --space-24"],
        ["Balance hero · Plain", "Label 14, amount 48 sign and 38 digits, eye 36", "--type-body-small-size, --text-secondary"],
        ["Account header", "Greeting 66 high, Compact 52 high, icon buttons 36, switcher 28", "--space-8, --space-12"],
        ["Balance header", "Inline gap 24, Stacked gap 16, actions 44 high", "--space-16, --space-24"],
        ["Receipt card", "Radius 24, notch cut at the divider, rows in the same order in every state", "--radius-20, --size-notch, --background-primary"],
      ]));
      panes.specs.append(specs);

      panes.accessibility.append(rows("Behaviour and accessibility", "Masking, screen readers and Arabic.", [
        ["Eye", "Icon button with aria-pressed that is true while hidden. The label changes between Show balance and Hide balance, and the choice is remembered."],
        ["Amounts", "Hidden amounts are announced as Balance hidden. Amounts, IBAN and reference stay mono and left to right in Arabic."],
        ["Receipt", "The card is labelled by its title. Confirm moves it to Success and the status tile pops once; reduced motion shows the change without animation."],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "The greeting shows MA and م by default. Download PDF is تنزيل PDF in Arabic. Same change in Figma."],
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
      draw();
    },
  });
})();

/* QR & links */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const PARTS = [["qr", "QR code"], ["scan", "Scan to pay"], ["chip", "Link chip"], ["card", "Payment link card"], ["preview", "Link preview"]];
  const DATA = "https://hala.link/albaik-64";
  const TITLE = { en: { qr: "QR code", scan: "Scan to pay", chip: "Receipt", card: "Payment link", preview: "Link preview" }, ar: { qr: "رمز QR", scan: "امسح للدفع", chip: "الإيصال", card: "رابط الدفع", preview: "معاينة الرابط" } };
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
      '            Text(verbatim: "hala.link/albaik-64").font(.halaMonoCaption).foregroundStyle(Color(.textSecondary))',
      "        }",
      "        .padding([.top, .horizontal], 24)",
      "        .padding(.bottom, 20)",
      '        .background(Color(.backgroundPrimary), in: RoundedRectangle(cornerRadius: 28))',
      "    }",
      "}",
    ].join("\n"),
    chip: () => [
      "struct LinkChip: View {",
      "    let link: URL // https://hala.link/albaik-64",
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
      '        Text("hala.link/albaik-64", style = HalaTheme.typography.monoCaption, color = colors.textSecondary)',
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
    scan: () => `createScanToPay({\n  merchant: "Al Baik · Olaya",\n  amount: 64,\n  link: { domain: "hala.link", slug: "albaik-64" },${state.pos ? "\n  light: true, // a POS scanner reads the light code" : ""}${state.lang === "ar" ? '\n  lang: "ar",' : ""}\n});`,
    chip: () => `createLinkChip({ domain: "hala.link", slug: "albaik-64"${state.copy ? "" : ", showCopy: false"}${ar()} });`,
    card: () => `createPaymentLinkCard({\n  merchant: "Al Baik · Olaya",\n  expiry: "Expires in 24h",\n  domain: "hala.link",\n  slug: "albaik-64",\n  amount: 64,\n  initials: "AB",\n  onShowQr: (link) => openScanToPay(link),${state.lang === "ar" ? '\n  lang: "ar",' : ""}\n});`,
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

  function node() {
    const { lang } = state;
    const box = el("div", "qrd-view");
    if (state.part === "qr") box.append(window.createQrCode({ data: DATA, size: state.size, logo: state.logo, light: state.pos, lang }));
    else if (state.part === "scan") box.append(window.createScanToPay({ lang, light: state.pos }));
    else if (state.part === "chip") box.append(window.createLinkChip({ lang, showCopy: state.copy }));
    else if (state.part === "card") box.append(window.createPaymentLinkCard({ lang }));
    else box.append(window.createLinkPreview({ lang }));
    return box;
  }

  build({
    page: "qr-links",
    title: "QR & links",
    updated: "23 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=6205-147645`,
    source: `${REPO}/components/qr`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        api.props.replaceChildren();
        const choose = (label, options, current, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange }));
          api.props.append(row);
        };
        const onOff = (label, key) => choose(label, [["off", "Off"], ["on", "On"]], state[key] ? "on" : "off", (value) => { state[key] = value === "on"; draw(); });
        choose("Part", PARTS, state.part, (value) => { state.part = value; draw(); });
        if (state.part === "qr") {
          choose("Size", [["s", "S"], ["m", "M"], ["l", "L"]], state.size, (value) => { state.size = value; draw(); });
          onOff("Show logo", "logo");
        }
        if (state.part === "qr" || state.part === "scan") onOff("Light code for POS", "pos");
        if (state.part === "chip") onOff("Show copy", "copy");
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, () => ({ title: state.platform === "web" ? "" : TITLE[state.lang][state.part], address: "business.hala.com/links", node: node() })));
        shot.querySelector(".studio-body")?.classList.add("qrd-body");
        api.stage.replaceChildren(bar, shot);
        codeTab.refresh();
      }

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

      const parts = section("Parts", "When and where each part is used.");
      parts.append(table(["Part", "When", "Where"], [
        ["QR code", "Any time people pay or connect by scanning.", "Inside Scan to pay, payment link screens and receipts. Always on its own tile."],
        ["Scan to pay", "A screen, receipt or printout that asks someone to pay by scanning.", "Success and payment link screens, receipts, POS displays, print (A6 or table tent)."],
        ["Link chip", "Showing a short link that people may copy.", "Receipt card, transaction detail, payment link list rows."],
        ["Payment link card", "After a payment link is created, or when viewing one.", "Payment link success screen, link detail sheet, merchant dashboard."],
        ["Link preview", "The image shown when a payment link is shared on WhatsApp, iMessage or email.", "Open Graph image for hala.link pages."],
      ]));

      const dodont = section("Do and don't", "Habits that keep codes scannable and links easy to trust.");
      const list = el("div", "bd-dd");
      [
        [true, "Keep the QR on its own tile with the margin around it. In dark mode use the inverted code; at a POS scanner show the light one."],
        [false, "Place the code straight on a background without its tile, or invert it by hand instead of using the dark mode tokens."],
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
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["QR code", "Size, Show logo", "S, M, L; On, Off", code("createQrCode({ data, size, logo, light })")],
        ["Scan to pay", "Title, Merchant, Link, Direction", "Text; LTR, RTL", code("createScanToPay({ title, merchant, amount, link, lang })")],
        ["Link chip", "Domain, Slug, Show copy, Direction", "Text; On, Off; LTR, RTL", code("createLinkChip({ domain, slug, showCopy, lang })")],
        ["Payment link card", "Merchant, Expiry, Domain, Slug, Direction", "Text; LTR, RTL", code("createPaymentLinkCard({ merchant, expiry, slug, lang })")],
        ["Link preview", "Title, Direction", "Text; LTR, RTL", code("createLinkPreview({ title, amount, lang })")],
      ]));
      const platforms = rows("Platform notes", "What each platform does its own way.", [
        ["Web", "Share uses the system share sheet where the browser has one, and copies the link where it does not. Show QR opens Scan to pay under the card, unless onShowQr opens it somewhere else."],
        ["iOS", "Use Core Image only for the grid of modules, then draw it with the Hala rules. Share is ShareLink, so people get the system share sheet. Copy shows the Link copied toast."],
        ["Android", "Use ZXing only for the grid. Share is an ACTION_SEND intent in the system Sharesheet. Android 13 and later confirm a copy themselves, so the toast is only for Android 12L and earlier."],
      ]);
      panes.code.append(codeSection, mapping, platforms);

      const specs = section("Sizes", "Points on screen. S is for cards and lists, M for Scan to pay, L for full screen and print.");
      specs.append(table(["QR code", "Tile", "Code", "Padding", "Radius", "Tokens"], [
        ["S", "136", "112", "12", "16", code("--qr-tile-s, --qr-pad-s, --qr-radius-s")],
        ["M", "224", "192", "16", "24", code("--qr-tile-m, --qr-pad-m, --qr-radius-m")],
        ["L", "312", "272", "20", "28", code("--qr-tile-l, --qr-pad-l, --qr-radius-l")],
      ]), table(["Part", "Size", "Tokens"], [
        ["Scan to pay", "272 wide, padding 24 / 24 / 20, gap 16, radius 28", code("--qr-scan-width, --space-24, --space-16")],
        ["Link chip", "48 high, padding 6, gap 10, app icon 32, copy area 36", code("--qr-chip-height, --action-soft")],
        ["Payment link card", "360 wide or the width of the phone, padding 20, gap 16, radius 24, link field 48 with radius 14", code("--qr-card-width, --radius-control")],
        ["Link preview", "320 × 168, padding 20 / 22, gap 8, radius 12, exported at 1200 × 630", code("--qr-preview-width, --qr-preview")],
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
      colours.append(table(["Token", "Light", "Dark", "Web"], [
        ["qr/surface", "#FFFFFF", "#0C1F1A", code("--qr-surface")],
        ["qr/module", "#0C1F1A", "#FFFFFF", code("--qr-module")],
        ["qr/eye", "#0B8F6E", "#40B39A", code("--qr-eye")],
        ["qr/eye-centre", "#0C1F1A", "#40B39A", code("--qr-eye-centre")],
      ]));
      panes.specs.append(specs, drawing, colours);

      panes.accessibility.append(rows("Behaviour and accessibility", "Scanning, copying and screen readers.", [
        ["Screen readers", "The code is one image: QR code for hala.link/albaik-64. The same link is always written under it or beside it, for people who cannot scan."],
        ["Dark mode", "The code inverts: white dots and green eyes on an ink tile. Some POS and older in-app scanners cannot read that, so show the light code when a phone is held up to one."],
        ["Arabic", "The card starts from the right. The code, the amount and the link never mirror."],
        ["Link chip", "The whole chip is one button, 48 high. It says Copy link and the address, then the toast confirms it."],
        ["Payment link card", "Share link and Show QR are normal buttons, 44 high. Show QR tells screen readers if the code is open."],
        ["Before release", "Scan every new code with the iPhone camera, an Android camera and a POS scanner, at size S from about 30 cm in low light. It must open the exact link."],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-23", "Code", "Dark icons have a lighter second tone, like Figma."],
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
      draw();
    },
  });
})();

/* Confirm & auth */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createConfirmDialog || !window.halaConfirmScreens) return;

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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const PARTS = [["dialog", "Confirm dialog"], ["biometric", "Biometric confirm"], ["wallet", "Wallet badge"], ["waiting", "Waiting for approval"]];
  const TITLE = {
    en: { dialog: "Review transfer", biometric: "Review transfer", wallet: "Purchase card", waiting: "Transfer" },
    ar: { dialog: "مراجعة التحويل", biometric: "مراجعة التحويل", wallet: "بطاقة المشتريات", waiting: "التحويل" },
  };

  const lines = (list) => list.filter((line) => line != null).join("\n");
  const ar = () => state.lang === "ar";

  const WEB = {
    dialog: () => lines([
      "const dialog = createConfirmDialog({",
      "  contained: false, // over the whole page",
      "  open: false,",
      state.step === "verify" ? '  step: "verify",' : null,
      ar() ? '  recipient: "شركة المراعي للتوريد",' : '  recipient: "Almarai Supply Co.",',
      ar() ? '  from: "هلا للأعمال \\u200e•• 1951",' : '  from: "Hala Business •• 1951",',
      ar() ? '  purpose: "دفعة مورّد",' : '  purpose: "Supplier payment",',
      "  amount: 8250,",
      "  fee: 0,",
      state.approver ? "  limit: 5000, // over it, the notice names the approver" : "  limit: 10000, // under it, no notice",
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
      state.approver ? "                        tone: .info," : null,
      state.approver ? '                        title: "Second approval needed",' : null,
      state.approver ? "                        message: transfer.approvalNotice(for: approver)" : null,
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
      state.approver ? "                    tone = HalaTone.Info," : null,
      state.approver ? "                    title = stringResource(R.string.second_approval_needed)," : null,
      state.approver ? "                    message = transfer.approvalNotice(approver)," : null,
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

      function node() {
        const { lang, platform, part } = state;
        const screens = window.halaConfirmScreens;
        const web = platform === "web";
        const box = el("div", "cad-view");
        box.lang = lang;
        box.dir = lang === "ar" ? "rtl" : "ltr";
        const finish = () => { state.part = "waiting"; draw(); };
        if (part === "dialog" && web) {
          const stage = el("div", "cad-stage");
          stage.append(window.createConfirmDialog({
            lang,
            step: state.step,
            limit: state.approver ? 5000 : 10000,
            onCancel: () => {},
            onContinue: () => { state.step = "verify"; props(); codeTab.refresh(); },
            onBack: () => { state.step = "review"; props(); codeTab.refresh(); },
            onConfirm: finish,
          }));
          box.append(stage);
        } else if (part === "dialog" || (part === "biometric" && !web)) box.append(screens.review(lang, platform, finish, part === "biometric" || state.approver));
        else if (part === "biometric") box.append(window.createBiometricConfirm({ platform: "ios", lang }), window.createBiometricConfirm({ platform: "android", lang }));
        else if (part === "wallet" && web) box.append(window.createWalletBadge({ wallet: state.wallet, lang }));
        else if (part === "wallet") box.append(screens.cardReady(lang, platform));
        else box.append(window.createWaitingApproval({ lang, amount: 8250, onBack: () => { Object.assign(state, { part: "dialog", step: "review" }); draw(); } }));
        return box;
      }

      function props() {
        api.props.replaceChildren();
        const choose = (label, options, current, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange }));
          api.props.append(row);
        };
        choose("Part", PARTS, state.part, (value) => { state.part = value; draw(); });
        if (state.part === "dialog") {
          if (state.platform === "web") choose("Step", [["review", "Review"], ["verify", "Verify"]], state.step, (value) => { state.step = value; draw(); });
          choose("Second approver", [["off", "Off"], ["on", "On"]], state.approver ? "on" : "off", (value) => { state.approver = value === "on"; draw(); });
        }
        if (state.part === "wallet" && state.platform === "web") choose("Platform", [["apple", "Apple"], ["google", "Google"]], state.wallet, (value) => { state.wallet = value; draw(); });
      }

      function draw() {
        props();
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        const shot = el("div", "studio-stage");
        shot.append(device(state, null, () => ({ title: state.platform === "web" ? "" : TITLE[state.lang][state.part], address: "business.hala.com/transfers", node: node() })));
        shot.querySelector(".studio-body")?.classList.add("cad-body");
        api.stage.replaceChildren(bar, shot);
        codeTab.refresh();
      }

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

      const parts = section("Parts", "When and where each part is used.");
      parts.append(table(["Part", "When", "Where"], [
        ["Confirm dialog", "Moving money on the web: review, then verify with a code.", "Web only. In the App shell overlay with a scrim, over the page that started the transfer."],
        ["Biometric confirm", "Confirming a transfer or a card action in the app.", "Receipt card in Review, and any last confirm button in the app."],
        ["Wallet badge", "Adding a card to the phone wallet.", "Card detail and card-ready screens, under the card."],
        ["Second approver", "A transfer over the approval limit.", "Before the confirm: an info alert in Review. After it: the waiting page."],
      ]));

      const dodont = section("Do and don't", "Habits that keep confirmation safe and calm.");
      const list = el("div", "bd-dd");
      [
        [true, "Show the full summary and the approver notice before the final confirm."],
        [false, "Tell people about a second approver only after they confirm."],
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
      panes.overview.append(parts, dodont);

      const code = (text) => ({ text, code: true });
      const codeSection = section("Code", "The snippet follows the part and the options chosen at the top of the page.");
      codeSection.append(codeTab);
      const mapping = section("Figma → code properties", "The Figma components and the code that builds them.");
      mapping.append(table(["Figma component", "Property", "Values", "Web"], [
        ["Confirm dialog", "Step, Title, Body, Direction", "Review, Verify; text; slot; LTR, RTL", code("createConfirmDialog({ step, recipient, from, purpose, amount, fee, limit, approver, lang })")],
        ["Button · Ink, L", "Icon, Label", "face-id, fingerprint; text", code("createBiometricConfirm({ platform, lang })")],
        ["Wallet badge", "Platform, Direction", "Apple, Google; LTR, RTL", code("createWalletBadge({ wallet, lang })")],
        ["Result hero", "Tone, Title, Body, Direction", "Success, Info, Warning, Error; text; LTR, RTL", code("createResultHero({ tone, title, body, lang })")],
        ["Result hero + Progress checklist", "The waiting page", "You confirmed, Approver, Sent", code("createWaitingApproval({ approver, amount, time, lang })")],
      ]));
      const platforms = rows("Platform notes", "What each platform does its own way.", [
        ["Web", "A dialog in two steps. Back keeps the code people typed. The code goes to your server from onConfirm; showCodeError shows what went wrong."],
        ["iOS", "No dialog: the review screen has the confirm button. The label follows the device, Face ID or Touch ID. Use PIN opens your own PIN screen. Wallet badge is Apple's AddPassToWalletButton."],
        ["Android", "No dialog: the review screen has the confirm button. The system shows its own biometric sheet, with Use PIN in it. Wallet badge is Google's own artwork."],
        ["iPad app", "Same as iPhone: the review screen, wider."],
        ["Security", "Face ID and fingerprint only prove the person is at the device. For a transfer, sign the request with a key that opens after the check, and let the server verify it."],
      ]);
      panes.code.append(codeSection, mapping, platforms);

      const specs = section("Specs", "Sizes and tokens by part.");
      specs.append(table(["Part", "Size", "Tokens"], [
        ["Confirm dialog", "480 wide, radius 20", code("--radius-20, --background-primary, --shadow-modal")],
        ["Confirm dialog · header", "Padding 20, 12 under it, gap 12. Close button Secondary S", code("--space-20, --space-12, --type-title-medium-size")],
        ["Confirm dialog · progress", "Progress bar S at 50% and 100%, padding 20 at the sides, 12 under it", code("--space-20, --space-12")],
        ["Confirm dialog · body", "Padding 4 / 20 / 8, gap 12", code("--space-4, --space-20, --space-8, --space-12")],
        ["Confirm dialog · footer", "Padding 14 / 20 / 20, gap 8. Buttons M, at the end of the row", code("--space-20, --space-8")],
        ["Code boxes", "6 boxes, 80 high, gap 10, radius 12. They share the width: 65 each in the dialog", code("--size-otp, --radius-12, --type-number-large-size")],
        ["Biometric confirm", "Button Ink L, 52 high, full width in the app", code("createButton({ variant: \"ink\", size: \"lg\" })")],
        ["Wallet badge", "52 high, the width of the card", code("createButton({ variant: \"ink\", size: \"lg\" })")],
        ["Result hero", "Ring 96, disc 64, icon 28, padding 24 above and below, gap 16", code("--status-info-tint, --status-info-text, --background-primary")],
        ["Waiting for approval", "Gap 24 between the hero, the checklist and the button", code("--space-24")],
      ]));
      panes.specs.append(specs);

      panes.accessibility.append(rows("Accessibility", "What this must do for everyone.", [
        ["Focus", "Opening the dialog moves the focus into it. Tab stays inside. Closing returns the focus to the button that opened it."],
        ["Closing", "Escape, Cancel and the close button close the dialog. A click outside does not, because money is on the line."],
        ["Names", "The dialog is named by its title, and each box says its place: “Digit 1 of 6”."],
        ["Code", "The first box asks for the one-time code, so phones and browsers can fill it. A pasted code fills all six boxes."],
        ["Errors", "A wrong or missing code is read out at once, and the focus goes to the box to fix."],
        ["Another way in", "Biometrics always have a PIN next to them. Nobody is locked out when a face or a finger is not read."],
        ["Arabic and RTL", "The dialog mirrors. Amounts, account numbers and the code stay left to right."],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-24", "Code", "The words before the time are إعادة الإرسال خلال, and the dots of an account number stay on the left of the number in Arabic. Same change in Figma."],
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
        draw();
      });
      draw();
    },
  });
})();

/* Bank card (Patterns) */
(function () {
  const { build, el, device, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = window.halaStudio;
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
  const caption = { web: "Web app", ios: "iOS app", android: "Android app" };
  const PARTS = [["details", "Card details"], ["add", "Add a card"], ["networks", "Networks"], ["list", "Cards in a list"]];
  const PRODUCTS = [["purchase", "Purchase"], ["expense", "Expense"], ["corporate", "Corporate"], ["cash", "Cash"], ["platinum", "Platinum"], ["sdb", "SDB"]];
  const SAMPLES = [["none", "Empty"], ["mada", "mada"], ["visa", "Visa"], ["mastercard", "Mastercard"]];
  const TITLE = {
    en: { details: "Card details", add: "Add card", networks: "Payment method", list: "Cards" },
    ar: { details: "تفاصيل البطاقة", add: "إضافة بطاقة", networks: "طريقة الدفع", list: "البطاقات" },
  };
  const lines = (rows) => rows.filter((row) => row !== null).join("\n");
  const cap = (value) => value[0].toUpperCase() + value.slice(1);

  const WEB = {
    details: () => lines([
      "const details = createCardDetails({",
      `  product: "${state.product}",`,
      '  last4: "3399",',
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
      '  title: "Main card",',
      '  subtitle: "Abdulaziz Ali · Visa •• 4821",',
      '  leadingNode: createCardMini({ product: "purchase", size: "m" }),',
      "  amount: 4200,",
      "  onClick: () => openCard(card.id),",
      "});",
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

  build({
    page: "card",
    group: ["Patterns", "#card"],
    title: "Bank card",
    updated: "22 Dec 2026",
    figma: `${FIGMA_FILE}?node-id=6617-13424`,
    source: `${REPO}/components/cards`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function node() {
        const { lang, platform, part } = state;
        if (part === "details") return bank.details(lang, platform, state.product);
        if (part === "add") return bank.add(lang, state.sample === "none" ? "" : state.sample);
        if (part === "networks") return bank.accepted(lang);
        return bank.cardList(lang);
      }

      function props() {
        api.props.replaceChildren();
        const choose = (label, options, current, onChange) => {
          const row = el("div", "studio-prop");
          row.append(el("span", "", label), group({ kind: "choice", size: "sm", label, options: options.map(([value, text]) => ({ value, label: text })), value: current, onChange }));
          api.props.append(row);
        };
        choose("Part", PARTS, state.part, (value) => { state.part = value; draw(); });
        if (state.part === "details") choose("Product", PRODUCTS, state.product, (value) => { state.product = value; draw(); });
        if (state.part === "add") choose("Card typed in", SAMPLES, state.sample, (value) => { state.sample = value; draw(); });
      }

      function draw() {
        props();
        const bar = el("div", "studio-stage-bar");
        bar.append(el("span", "studio-stage-name", caption[state.platform]));
        const tools = el("div", "studio-stage-tools");
        tools.append(
          group({ kind: "segment", size: "sm", label: "Language", options: [{ value: "en", label: "English" }, { value: "ar", label: "العربية" }], value: state.lang, onChange: (value) => { state.lang = value; draw(); } }),
          group({ kind: "segment", size: "sm", label: "Device theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: state.theme, onChange: (value) => { state.theme = value; draw(); } }),
        );
        bar.append(tools);
        const shot = el("div", "studio-stage");
        shot.append(bank.bell(device(state, null, () => ({ title: TITLE[state.lang][state.part], address: "business.hala.com/cards", node: node() })), state.lang));
        api.stage.replaceChildren(bar, shot);
        codeTab.refresh();
      }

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
      const list = el("div", "bd-dd");
      [
        [true, "Show only the last 4 digits until the holder confirms with Face ID, fingerprint or PIN."],
        [false, "Keep the full details open for more than 30 seconds, or after the app goes to the background."],
        [true, "List mada first, at the same height as the other networks."],
        [false, "Recolour, redraw or grey out a network mark on its own, or push people toward one network."],
        [true, "Use only the official files in media/networks: white on dark art, colour on light art, mada black on light colour art."],
        [false, "Mirror the card art or the mada logo in Arabic."],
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
      panes.overview.append(anatomy, content, dodont, confirm, sources);

      const code = (text) => ({ text, code: true });
      const codeSection = section("Code", "The snippet follows the part chosen at the top of the page.");
      codeSection.append(codeTab);
      const mapping = section("Figma → code properties", "The Figma boards and the code that builds them.");
      mapping.append(table(["Figma", "What it is", "Web"], [
        ["Payment card · Side=Front, Show details", "Button Glass on media, S, over the art", code("createCardDetails({ product, last4, authenticate, load })")],
        ["Payment card · Side=Details", "Number, Valid thru, CVV and name with a copy button each, and Hide", code("createPaymentCard({ side: \"details\", details, onHide, onCopy })")],
        ["Add card (pattern)", "Card preview over the form", code("createAddCard({ networkOf, onAdd })")],
        ["Scheme mark", "The official mada, Visa and Mastercard files", code("createNetworkMark({ network, surface })")],
        ["Card mini", "Art only, for rows and pickers", code("createCardMini({ product, size })")],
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
        ["Mini L", "120 × 76", "5.7", "Art only. Design picker and card offer summary."],
        ["Mini M", "88 × 56", "4.2", "Art only. Card rows and payment pickers."],
        ["Mini S", "48 × 30", "2.3", "Art only. Transaction rows. Fine for a generic card image (Mastercard: 36 or more), too small for an exact replica (54)."],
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
        ["Show details", "Button Glass on media, S, 69 from the top and 16 from the side of Full", code("createButton({ variant: \"glass-media\", size: \"sm\" })")],
        ["Details side", "Label 10, number 15 mono, copy button per field, Hide top-right", code("--card-on-light, --card-on-dark")],
        ["Time shown", "30 seconds", code("createCardDetails({ seconds: 30 })")],
        ["Turn", "The card turns once in 300 ms. With reduced motion it fades", code("--motion-standard, --ease-standard")],
        ["Add a card", "Preview Medium, then fields and Button L, 16 apart. Expiry and CVV share a row, 12 apart", code("--space-16, --space-12")],
      ]));
      const art = section("Artwork files", "In-app art in media/cards, with the logo and the product line. The network mark, last 4 and card type are live.");
      art.append(bank.artFiles());
      panes.specs.append(size, actual, sizing, stack, marks, parts, art);

      panes.accessibility.append(rows("Accessibility", "What this must do for everyone.", [
        ["Card", "One picture with a name such as “Purchase card, Visa ending 3399, Frozen”. The state is in the name, not only in the badge."],
        ["Show details", "When the details open, the focus moves to Hide and the screen reader says how long they stay. When they close, it says so and the focus goes back to Show details."],
        ["Time limit", "People can open the details again as many times as they need. Nothing they typed is lost."],
        ["Copy", "Each copy button names its field: “Copy Card number”. The result is read out."],
        ["Form", "Every field has a visible label, the right keyboard and card autofill. Errors say what to fix and are read out."],
        ["Networks", "Each mark has its name as text: mada, Visa, Mastercard."],
        ["Motion", "The card turns once. With reduced motion it fades."],
        ["Arabic and RTL", "The page mirrors. The card, the marks, the numbers and the dates stay left to right."],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-22", "Code", "New: Card details that hide again after 30 seconds, and Add a card with a live preview, both from the Figma board."],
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
      draw();
    },
  });
})();
