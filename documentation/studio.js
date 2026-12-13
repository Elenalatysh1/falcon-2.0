/* Component studio. Turns a component page into the new layout:
   header with links and sync chips, tabs (Overview, Usage, Code, Specs, Accessibility, Changelog),
   a playground in a real iPhone, Android phone or browser, code for Web, iOS and Android,
   the Figma → code props table and the Figma vs live Mirror.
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
    frame.dataset.finish = state.finish;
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

    const crumb = el("p", "studio-crumb");
    crumb.textContent = `Components / ${config.title}`;
    const title = head.querySelector("h1");
    const titleRow = el("div", "studio-title");
    title.replaceWith(titleRow);
    titleRow.append(title);
    const links = el("div", "studio-links");
    [["Open in Figma", config.figma], ["Source", config.source]].forEach(([label, href]) => {
      const link = el("a");
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener";
      link.append(window.createButton({ label: `${label} ↗`, variant: "secondary", size: "sm" }));
      const inner = link.querySelector("button");
      inner.tabIndex = -1;
      links.append(link);
    });
    titleRow.append(links);
    head.querySelector(".kicker")?.replaceWith(crumb);
    head.querySelector(".lede").textContent = config.lede;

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
    head.append(chips);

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

    function selectFromHash() {
      const raw = location.hash.replace(/^#/, "");
      const [first, second] = raw.split("/");
      if (first !== config.page && !(second && document.getElementById(second)?.closest(`[data-page="${config.page}"]`))) return;
      if (!second) return;
      const match = second.match(new RegExp(`^${config.page}-tab-(.+)$`));
      if (match && panes[match[1]]) {
        tabs.select(match[1]);
        return;
      }
      const target = document.getElementById(second);
      const pane = target && target.closest(".studio-pane");
      if (pane) tabs.select(pane.dataset.pane);
    }
    window.addEventListener("hashchange", selectFromHash);
    selectFromHash();

    config.fill(panes, { select: (key) => tabs.select(key) });
  }

  window.halaStudio = { build, el, amount, sar, pills, device, codeBlock, table, section, FIGMA_FILE, REPO };
})();

/* ---------- Button ---------- */
(function () {
  const { build, el, amount, pills, device, codeBlock, table, section, FIGMA_FILE, REPO } = window.halaStudio;
  if (!window.createButton || !window.createTabs) return;

  const scroll = document.querySelector(".docs-scroll");
  const state = {
    variant: "primary",
    size: "lg",
    status: "default",
    showAmount: true,
    lang: "en",
    finish: "green",
    platform: scroll?.dataset.platform || "ios",
    theme: scroll?.dataset.theme || "light",
  };
  if (!["ios", "android", "web"].includes(state.platform)) state.platform = "ios";

  const sizeName = { xs: "XS", sm: "S", md: "M", lg: "L" };
  const variantName = (value) => value.charAt(0).toUpperCase() + value.slice(1);

  function payButton(options, t, platform, look) {
    const size = platform === "web" && options.size === "lg" ? "md" : options.size;
    const button = window.createButton({
      label: options.status === "loading" ? (options.lang === "ar" ? "جاري الدفع…" : "Paying…") : t.button,
      variant: options.variant,
      size,
      block: platform !== "web",
      loading: options.status === "loading",
      disabled: look !== "figma" && options.status === "disabled",
    });
    if (options.showAmount && options.status !== "loading") {
      const label = button.querySelector(".button-label");
      const tail = el("span", "studio-button-amount");
      tail.append(window.halaStudio.sar(), document.createTextNode("44.00"));
      label.append(tail);
    }
    if (look === "figma" && options.status === "disabled") button.classList.add("studio-figma-disabled");
    return button;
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
      loading ? "  loading: true," : null,
      disabled ? "  disabled: true," : null,
      amountOn ? '  // amount: 44.00 — "Show amount" is in Figma, not in code yet' : null,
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

  build({
    page: "button",
    title: "Button",
    lede: "The main way to act. One primary button per screen; put it in the footer on mobile, full width.",
    figma: `${FIGMA_FILE}?node-id=179-32`,
    source: `${REPO}/components/button`,
    chips: [
      { label: "Figma 0.3" },
      { label: "Web ✓" },
      { label: "iOS · Android: suggested API", tone: "neutral" },
      { label: "3 differences with Figma →", tone: "warning", onClick: () => { location.hash = "#button/button-tab-specs"; } },
      { label: "Updated 8 Dec 2026", tone: "neutral" },
    ],
    fill(panes) {
      /* Overview */
      const play = section("Playground", "Change the properties and see the button in a real screen. The phone follows the Web / iOS / Android switch in the top bar.");
      const studio = el("div", "studio");
      const stage = el("div", "studio-stage");
      const controls = el("div", "studio-controls");
      studio.append(stage, controls);
      play.append(studio);

      const live = codeBlock(snippets, codeNotes, state.platform === "web" ? "web" : state.platform);
      live.style.marginTop = "var(--space-4)";
      play.append(live);

      const caption = {
        web: "Web · Chrome · checkout card",
        ios: "iPhone 16 Pro · iOS 26",
        android: "Pixel 9 · Android 16 · 3-button nav",
      };

      function draw() {
        stage.replaceChildren(
          device(state, (t, platform) => payButton(state, t, platform)),
          el("div", "studio-cap", `${caption[state.platform]} · ${state.theme === "dark" ? "Dark" : "Light"} · ${state.lang === "ar" ? "Arabic RTL" : "English"}`)
        );
        sizeControl.setOptions(state.platform === "web" ? ["xs", "sm", "md", "lg"] : ["sm", "md", "lg"]);
        if (state.platform !== "web" && state.size === "xs") {
          state.size = "sm";
          sizeControl.setValue("sm");
        }
        live.refresh();
        codeTab.refresh();
        drawMirror();
      }

      const variantControl = pills("Variant", [["primary", "Primary"], ["ink", "Ink"], ["secondary", "Secondary"], ["tonal", "Tonal"], ["ghost", "Ghost"], ["destructive", "Destructive"]], state.variant, (v) => { state.variant = v; draw(); });
      const sizeControl = pills("Size", [["xs", "XS"], ["sm", "S"], ["md", "M"], ["lg", "L"]], state.size, (v) => { state.size = v; draw(); });
      const stateControl = pills("State", [["default", "Default"], ["loading", "Loading"], ["disabled", "Disabled"]], state.status, (v) => { state.status = v; draw(); });
      const langControl = pills("Language", [["en", "English"], ["ar", "العربية"]], state.lang, (v) => { state.lang = v; draw(); });
      const finishControl = pills("Phone finish", [["green", "Hala green"], ["ink", "Ink"], ["mint", "Mint"]], state.finish, (v) => { state.finish = v; draw(); });
      const amountWrap = el("div", "studio-control");
      amountWrap.append(el("span", "", "Show amount"));
      const amountToggle = window.createChoice
        ? window.createChoice({ kind: "switch", label: "Riyal sign + amount", checked: state.showAmount, onChange: () => { state.showAmount = !state.showAmount; draw(); } })
        : el("span");
      amountWrap.append(amountToggle);
      controls.append(variantControl, sizeControl, stateControl, amountWrap, langControl, finishControl,
        el("p", "studio-note", "Web uses Medium where the phone uses Large. XS is web only."));

      const when = section("When to use");
      const whenGrid = el("div", "studio-grid-2");
      [["For the one main action", "Pay, Continue, Confirm. One primary button per screen or sheet."],
        ["Where it goes", "Mobile: in the footer, full width, Large. Web: at the end of the form or dialog, Medium, primary on the right (left in Arabic)."],
        ["Anatomy", "Container (pill) · Label · optional Amount (riyal sign + Hala Mono) · optional Icon · Loading spinner."],
        ["Use something else", "Navigation → Link. Several equal choices → Button group. A step forward in onboarding → Arrow button."]].forEach(([h, p]) => {
        const card = el("div", "studio-card");
        card.append(el("h3", "", h), el("p", "", p));
        whenGrid.append(card);
      });
      when.append(whenGrid);

      const dodont = section("Do and don't");
      const ddGrid = el("div", "studio-grid-2");
      const doSample = el("div", "studio-dodont-sample");
      doSample.append(payButton({ ...state, variant: "primary", size: "md", status: "default", showAmount: true }, { button: "Pay" }, "web"));
      const dontSample = el("div", "studio-dodont-sample");
      dontSample.append(window.createButton({ label: "Pay SAR 44.00", variant: "primary", size: "md" }));
      const doCard = el("div", "studio-dodont");
      doCard.append(doSample, el("b", "", "Do"), el("p", "", "Show the amount with the riyal sign inside the button when the user pays."));
      const dontCard = el("div", "studio-dodont");
      dontCard.dataset.kind = "dont";
      dontCard.append(dontSample, el("b", "", "Don't"), el("p", "", "Don't write \"SAR\" as text, and don't put two primary buttons on one screen."));
      ddGrid.append(doCard, dontCard);
      dodont.append(ddGrid);
      panes.overview.append(play, when, dodont);

      /* Usage: the existing detailed sections are already inside. Add a short intro. */
      const usageIntro = el("div", "wrap");
      usageIntro.append(el("p", "studio-sub", "Every size, variant and state, and the special buttons: arrow, dashboard, chips, mobile small buttons, quick actions and Arabic."));
      panes.usage.prepend(usageIntro);

      /* Code */
      const codeSection = section("Code", "The snippet follows the playground. Change a property in Overview and it changes here.");
      const codeTab = codeBlock(snippets, codeNotes, state.platform === "web" ? "web" : state.platform);
      codeSection.append(codeTab);
      const propsSection = section("Figma → code properties", "One name everywhere: the Figma property is the code prop. Values in Figma win when they differ.");
      propsSection.append(table(
        ["Figma property", "Values", "Default", "Web (createButton)", "iOS", "Android"],
        [
          ["Variant", "Primary, Ink, Secondary, Quiet, Tonal, Ghost, Destructive, Glass, Glass on media", "Primary", { text: "variant", code: true }, { text: "variant:", code: true }, { text: "variant =", code: true }],
          ["Size", "XS, S, M, L", "L app · M web", { text: "size: xs | sm | md | lg", code: true }, { text: "size:", code: true }, { text: "size =", code: true }],
          ["State", "Default, Hover, Pressed, Focus, Loading, Disabled", "Default", { text: "loading, disabled", code: true }, { text: ".disabled(), isLoading", code: true }, { text: "enabled, loading", code: true }],
          ["Show amount", "On / Off", "Off", { text: "not built", className: "studio-bad" }, { text: "amount:", code: true }, { text: "amount =", code: true }],
          ["Label", "Text", "Button", { text: "label", code: true }, { text: "title", code: true }, { text: "text =", code: true }],
          ["Icon", "Leading / Trailing", "None", { text: "icon, iconPosition", code: true }, { text: "icon:", code: true }, { text: "icon =", code: true }],
        ]
      ));
      panes.code.append(codeSection, propsSection);

      /* Specs + Mirror */
      const mirror = section("Mirror: Figma and live code side by side", "Both phones use the same properties: Primary, Large, Disabled, Show amount on. The left one follows the Figma spec; the right one is the button from the repo.");
      const mirrorGrid = el("div", "studio-mirror");
      const figmaSide = el("div", "studio-mirror-side");
      const liveSide = el("div", "studio-mirror-side");
      mirrorGrid.append(figmaSide, liveSide);
      mirror.append(mirrorGrid);
      if (window.createFeedback) {
        const alert = window.createFeedback({
          kind: "alert",
          tone: "warning",
          style: "subtle",
          title: "3 differences",
          description: "Disabled is a grey fill in code, not the 45% fade. Show amount is not built. Quiet is a Figma variant but only an option (quiet: true) in code.",
        });
        alert.classList.add("studio-mirror-alert");
        mirror.append(alert);
      }
      function drawMirror() {
        const base = { ...state, variant: "primary", size: "lg", status: "disabled", showAmount: true, platform: state.platform === "web" ? "ios" : state.platform };
        figmaSide.replaceChildren(el("p", "", "Figma · Hala DNA 0.3"), device(base, (t, platform) => payButton(base, t, platform, "figma")));
        const liveBase = { ...base, showAmount: false };
        liveSide.replaceChildren(el("p", "", "Live code · falcon-2.0 (no amount yet)"), device(liveBase, (t, platform) => payButton(liveBase, t, platform)));
      }

      const specTable = section("Specs");
      specTable.append(table(
        ["Spec", "Figma", "Code", "Match"],
        [
          ["Disabled look", "Faded to 45% (opacity/45), no shadow", { text: "grey fill --border-subtle", code: true }, { text: "✕ differs", className: "studio-bad" }],
          ["Show amount", "On / Off, riyal sign + Hala Mono after the label", "not built", { text: "✕ missing", className: "studio-bad" }],
          ["Quiet", "A Variant", { text: "quiet: true option", code: true }, { text: "✕ differs", className: "studio-bad" }],
          ["Size L", "52 high · 16/600 · padding 28", { text: "52 · 16/600 · 28", code: true }, { text: "✓", className: "studio-ok" }],
          ["Size M", "44 high · 15/600 · padding 22", { text: "44 · 15/600 · 22", code: true }, { text: "✓", className: "studio-ok" }],
          ["Size S", "36 high · 13.5/500 · padding 14", { text: "36 · 13.5/500 · 14", code: true }, { text: "✓", className: "studio-ok" }],
          ["Size XS", "28 high · 12.5/600 · padding 10, web only", { text: "28 · 12.5/600 · 10", code: true }, { text: "✓", className: "studio-ok" }],
          ["Radius", "Pill", { text: "--radius-pill", code: true }, { text: "✓", className: "studio-ok" }],
        ]
      ));
      panes.specs.append(mirror, specTable);

      /* Accessibility */
      const ax = section("Accessibility", "What the button must do for keyboard, screen reader and touch users.");
      const axList = el("div", "studio-list");
      [["Touch target", "At least 44 × 44 pt on iOS and 48 × 48 dp on Android. Small buttons keep a bigger hit area."],
        ["Keyboard (web)", "Tab reaches it, Enter and Space press it. The focus ring is always visible."],
        ["Screen readers", "Reads the label then the amount: \"Pay, 44 riyals\". Loading reads \"Paying, please wait\" and sets aria-busy."],
        ["VoiceOver / TalkBack in Arabic", "\"ادفع، ٤٤ ريال\". The amount is read as riyals, never as \"SAR\"."],
        ["Contrast", "White label on the green gradient passes 4.5:1. Disabled is exempt but still readable."],
        ["Arabic", "The button and label mirror. The amount and the riyal sign never mirror."],
        ["Icon only", "Always add an aria-label, for example \"Next step\"."]].forEach(([title, text]) => {
        const row = el("div");
        row.append(el("b", "", title), el("span", "", text));
        axList.append(row);
      });
      ax.append(axList);
      panes.accessibility.append(ax);

      /* Changelog */
      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const logList = el("div", "studio-log");
      [["2026-12-13", "Docs", "This page moved to the new component layout: playground, code, Mirror."],
        ["2026-12-08", "Figma", "Liquid Glass: one recipe for every glass surface (Glass/Control)."],
        ["2026-11-17", "Figma", "Show amount: riyal sign + Mono digits after the label. Not in code yet."],
        ["2026-11-08", "Figma", "Disabled: each variant fades to 45% with no shadow. Code still uses a grey fill."],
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
        state.platform = platform;
        state.theme = theme;
        live.setPlatform(platform);
        codeTab.setPlatform(platform);
        draw();
      });

      draw();
    },
  });
})();
