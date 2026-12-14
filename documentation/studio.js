/* Component studio. Turns a component page into the new layout:
   header with links and sync chips, tabs (Overview, Usage, Code, Specs, Accessibility, Changelog),
   a playground in a real iPhone, Android phone or browser, code for Web, iOS and Android,
   and the Figma → code props table.
   Load after the component scripts and before docs.js. */
(function () {
  const FIGMA_FILE = "https://www.figma.com/design/hE5eJlOYwcbR5hHDbDxbxg";
  const REPO = "https://github.com/Elenalatysh1/falcon-2.0/tree/main";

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

  function device(state, makeButton) {
    const t = copy[state.lang];
    const dir = state.lang === "ar" ? "rtl" : "ltr";
    if (state.platform === "web") {
      const frame = el("div", "studio-browser");
      const bar = el("div", "studio-browser-bar");
      bar.append(el("i"), el("i"), el("i"), el("span", "", "pay.hala.com/checkout"));
      const page = el("div", "studio-browser-page");
      page.dataset.theme = state.theme;
      page.dir = dir;
      page.lang = state.lang;
      const box = el("div", "studio-box");
      box.append(el("h4", "", t.title));
      const to = el("div", "studio-row");
      to.append(el("span", "", t.to), el("span", "", t.merchant));
      const pay = el("div", "studio-row");
      pay.append(el("span", "", t.pay), amount("44.00"));
      const actions = el("div", "studio-actions");
      actions.append(window.createButton({ label: t.cancel, variant: "secondary", size: "md" }), makeButton(t, "web"));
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
    const appbar = el("div", "studio-appbar");
    const back = window.createButton({ label: "Back", icon: "back", iconOnly: true, variant: ios ? "glass" : "ghost", size: "sm" });
    appbar.append(back, el("strong", "", t.title));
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
    body.append(hero, box);
    const foot = el("div", "studio-foot");
    foot.append(el("div", "studio-hint", t.hint), makeButton(t, state.platform));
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
      const at = line.indexOf("//");
      const code = at < 0 ? line : line.slice(0, at);
      const comment = at < 0 ? "" : `<span class="tk-c">${escapeHtml(line.slice(at))}</span>`;
      return escapeHtml(code)
        .replace(/("[^"]*")/g, '<span class="tk-s">$1</span>')
        .replace(/\b(true|false|const|HalaButton|createButton|enabled)\b/g, '<span class="tk-k">$1</span>') + comment;
    }).join("\n");
  }

  function codeBlock(getSnippets, notes, initial) {
    const block = el("div", "studio-code");
    const bar = el("div", "studio-code-bar");
    const pre = el("pre");
    const note = el("div", "studio-code-note");
    let current = initial;
    const tabs = [["web", "Web"], ["ios", "iOS · SwiftUI"], ["android", "Android · Compose"]].map(([key, label]) => {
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
      const text = getSnippets()[current];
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
      tabs.forEach((tab) => tab.setAttribute("aria-pressed", tab.dataset.platform === current ? "true" : "false"));
      pre.innerHTML = highlight(getSnippets()[current]);
      note.textContent = notes[current] || "";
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
    const crumbLink = el("a", "", "Components");
    crumbLink.href = "#components";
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
    [["Open in Figma", config.figma, "secondary"], ["View source", config.source, "ghost"]].forEach(([label, href, variant]) => {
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
    const tabsSpec = [["overview", "Overview"], ["usage", "Usage"], ["code", "Code"], ["specs", "Specs"], ["accessibility", "Accessibility"], ["changelog", "Changelog"]];
    tabsSpec.forEach(([key]) => {
      const pane = el("div", "studio-pane");
      pane.id = `${config.page}-tab-${key}`;
      pane.dataset.pane = key;
      panes[key] = pane;
    });
    const tabs = window.createTabs({
      label: `${config.title} sections`,
      options: tabsSpec.map(([value, label]) => ({ value, label, panel: panes[value] })),
      value: "overview",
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
    if (oldMain) panes.usage.append(oldMain);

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
    selectFromHash();

    config.fill(panes, { select: (key) => tabs.select(key), props, stage: stageCard });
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
    [...document.styleSheets].forEach((sheet) => {
      let rules;
      try { rules = sheet.cssRules; } catch (error) { return; }
      [...rules].forEach((rule) => {
        if (!rule.media || !/max-width:\s*599px/.test(rule.conditionText || rule.media.mediaText)) return;
        [...rule.cssRules].forEach((inner) => {
          if (inner.selectorText !== ":root") return;
          for (let i = 0; i < inner.style.length; i += 1) {
            const name = inner.style[i];
            if (name.startsWith("--")) mobile.push(`${name}:${inner.style.getPropertyValue(name).trim()};`);
          }
        });
      });
    });
    const style = el("style");
    style.id = "studio-light-reset";
    style.textContent = `.studio-screen[data-theme="light"], .studio-browser-page[data-theme="light"] {${lines.join("")}}`
      + (mobile.length ? `.studio-screen:not(:lang(ar)) {${mobile.join("")}}` : "");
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
      label: loading ? (options.lang === "ar" ? "جاري الدفع…" : "Paying…") : t.button,
      variant: options.variant,
      size,
      amount: options.showAmount && !loading ? "44.00" : undefined,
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
      amountOn ? `  amount: 44.00${loading ? "," : ""}` : null,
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
      amountOn ? "  amount = 44.00," : null,
      loading ? "  loading = true," : null,
      `  enabled = ${disabled ? "false" : "true"},`,
      "  onClick = { submit() }",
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
    updated: "14 Dec 2026",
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
        live.refresh();
        codeTab.refresh();
      }

      /* Overview */
      const play = section("Code for this setup", "Follows the properties above. Web is the real API; iOS and Android are suggested.");
      const live = codeBlock(snippets, codeNotes, state.platform === "web" ? "web" : state.platform);
      play.append(live);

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
      panes.overview.append(when, dodont, play);

      /* Usage: the existing detailed sections are already inside. Add a short intro. */
      const usageIntro = el("div", "wrap");
      usageIntro.append(el("p", "studio-sub", "Every size, variant and state, and the special buttons: arrow, dashboard, chips, mobile small buttons, quick actions and Arabic."));
      panes.usage.prepend(usageIntro);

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
          ["Shadow", "Shadow/Brand on Hover and Loading only", { text: "--shadow-brand", code: true }, { text: "✓", className: "studio-ok" }],
          ["Focus", "Focus/Ring: 2 px ring, 4 px white gap", { text: "--focus-ring, offset --space-1", code: true }, { text: "✓", className: "studio-ok" }],
          ["Disabled", "opacity/45, no shadow. Glass and Glass on media stay 100%", { text: "--opacity-disabled", code: true }, { text: "✓", className: "studio-ok" }],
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
      const labelColor = rootStyle.getPropertyValue("--text-on-brand").trim();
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
      [["2026-12-14", "Code", "The button now matches Figma: Disabled fades to 45% with no shadow (Glass stays 100%), Show amount uses the Amount text component, Quiet is a variant (quiet: true still works), the default has no shadow, and Large keeps 28 padding on phones."],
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
        live.setPlatform(platform);
        codeTab.setPlatform(platform);
        if (platformChanged) renderProps();
        draw();
      });

      renderProps();
      draw();
    },
  });
})();
