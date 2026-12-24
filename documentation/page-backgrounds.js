/* Page backgrounds docs page. Load after screens.js.
   The screens follow the Templates page in Figma. The background rule is the one agreed on 18 Nov 2026. */
(function () {
  const studio = window.halaStudio;
  const screens = window.halaScreens;
  if (!studio || !screens || !document.querySelector('[data-page="page-backgrounds"]')) return;
  const { build, el, codeBlock, table, section, access, arabic, contrast, doDont, lightReset, FIGMA_FILE, REPO } = studio;
  const { pageHeader, actionBar, web, phone, fit } = screens;
  const group = (options) => window.createButtonGroup(options);
  const button = (label, variant = "primary", extra = {}) => window.createButton({ label, variant, size: "md", ...extra });
  const scroll = document.querySelector(".docs-scroll");
  const code = (text) => ({ text, code: true });

  const BALANCE = 1284530.2;
  /* What came in today, from the rows of the example. */
  const receivedIn = (rows) => rows.reduce((total, [, , amount, flow]) => total + (flow === "in" ? amount : 0), 0);

  /* ---------- Copy, from the templates in Figma ---------- */

  const T = {
    en: {
      crumbs: ["Home", "Transfers", "New transfer"], send: "Send money", sendNote: "Pay a supplier or another business from your Hala account.",
      to: "To", supplier: "Almarai Supply Co.", find: "Search by name, IBAN or phone", reference: "Reference (optional)", referenceHint: "Shown on the receipt",
      draft: "Changes stay a draft until you submit.", cancel: "Cancel", next: "Continue",
      topUp: "Top up", transfer: "Transfer", activity: "Recent activity", account: "Main account •• 7519", company: "Khamis Arabia Trading",
      hello: "Good afternoon", initials: "MA", status: { in: ["Settled", "settled"], out: ["Settled", "settled"], declined: ["Declined", "declined"] },
      rows: [
        ["Al Baik · Olaya", "12:41 · mada •• 3301", 86.25, "in", "AB"],
        ["Jarir Bookstore", "11:08 · Visa •• 3399", 1249, "out", "JB"],
        ["Tamimi · Malqa", "10:15 · mada •• 7720", 1290, "in", "TM"],
        ["Amazon.sa", "07:52 · Visa •• 4417", 420, "declined", "AM"],
      ],
      inbox: "Inbox",
      messages: [
        ["Approve transfer to Almarai", "Faisal A. needs your approval · 2 min", "notifications", "warning"],
        ["Card •• 3399 frozen", "Frozen by Sara at 09:10", "freeze", "info"],
        ["September statement is ready", "PDF and CSV in Statements", "document-text", "brand"],
        ["Payment failed · Careem", "Card declined · retry or update the card", "receipt", "error"],
      ],
      people: [["Almarai", "AS", "SA44 8000 •••• 8812 · Al Rajhi", 1], ["STC", "ST", "SA03 1000 •••• 2210 · SNB", 2], ["Khamis", "KT", "SA61 0500 •••• 0457 · Alinma", 3]],
      stepsCrumbs: ["Home", "Cards", "New card"], steps: "Request a card", stepsNote: "Each group is its own card.",
      group1: "Steps", group1Rows: [["Choose the card", "Employee"], ["Set the limit", "Employee"], ["Approve", "Manager"]],
      group2: "Who approves", group2Rows: [["Faisal A.", "Finance manager"], ["Sara M.", "Owner"]],
    },
    ar: {
      crumbs: ["الرئيسية", "التحويلات", "تحويل جديد"], send: "إرسال الأموال", sendNote: "ادفع لمورد أو منشأة أخرى من حسابك في هلا.",
      to: "إلى", supplier: "شركة المراعي للتوريد", find: "ابحث بالاسم أو الآيبان أو رقم الجوال", reference: "المرجع (اختياري)", referenceHint: "يظهر في الإيصال",
      draft: "تبقى التغييرات مسودة حتى ترسلها.", cancel: "إلغاء", next: "متابعة",
      topUp: "إيداع", transfer: "تحويل", activity: "آخر العمليات", account: "الحساب الرئيسي \u200e•• 7519", company: "خميس العربية للتجارة",
      hello: "مساء الخير", initials: "م", status: { in: ["مُسدَّد", "settled"], out: ["مُسدَّد", "settled"], declined: ["مرفوض", "declined"] },
      rows: [
        ["البيك · العليا", "12:41 · مدى \u200e•• 3301", 86.25, "in", "ب"],
        ["مكتبة جرير", "11:08 · فيزا \u200e•• 3399", 1249, "out", "م"],
        ["التميمي · الملقا", "10:15 · مدى \u200e•• 7720", 1290, "in", "ت"],
        ["أمازون", "07:52 · فيزا \u200e•• 4417", 420, "declined", "أ"],
      ],
      inbox: "الوارد",
      messages: [
        ["اعتماد تحويل إلى المراعي", "فيصل أ. ينتظر موافقتك · قبل دقيقتين", "notifications", "warning"],
        ["تم تجميد البطاقة \u200e•• 3399", "جمّدتها سارة الساعة 09:10", "freeze", "info"],
        ["كشف حساب سبتمبر جاهز", "PDF وCSV في كشوف الحساب", "document-text", "brand"],
        ["فشل الدفع · كريم", "رُفضت البطاقة · أعد المحاولة أو حدّث البطاقة", "receipt", "error"],
      ],
      people: [["المراعي", "م", "الراجحي · SA44 8000 •••• 8812", 1], ["إس تي سي", "س", "الأهلي · SA03 1000 •••• 2210", 2], ["خميس", "خ", "الإنماء · SA61 0500 •••• 0457", 3]],
      stepsCrumbs: ["الرئيسية", "البطاقات", "بطاقة جديدة"], steps: "طلب بطاقة", stepsNote: "كل مجموعة في بطاقة مستقلة.",
      group1: "الخطوات", group1Rows: [["اختر البطاقة", "الموظف"], ["حدّد الحد", "الموظف"], ["الموافقة", "المدير"]],
      group2: "من يوافق", group2Rows: [["فيصل أ.", "المدير المالي"], ["سارة م.", "المالكة"]],
    },
  };

  /* key, name, background, cards, tab bar, footer */
  const APP = [
    ["home", "Home", "canvas", "No card around the list", "home", false],
    ["inbox", "Inbox", "primary", "None", "inbox", false],
    ["send", "Send money", "primary", "None", "", true],
  ];
  const WEB = [
    ["dashboard", "Dashboard", "canvas", "Recent activity", "", false],
    ["send", "Send money", "canvas", "The form, 640 wide", "", true],
    ["groups", "Groups", "canvas", "One for each group", "", false],
  ];

  /* ---------- Content ---------- */

  function activity(lang, count = 4) {
    const t = T[lang];
    return window.createList({
      label: t.activity,
      items: t.rows.slice(0, count).map(([merchant, detail, amount, flow, initials, tone]) => window.createTransactionRow({
        merchant, detail, initials, tone, amount, flow,
        status: { label: t.status[flow][0], tone: t.status[flow][1], icon: true },
      })),
    });
  }

  function messages(lang, count = 4) {
    return T[lang].messages.slice(0, count).map(([title, subtitle, icon, tone]) => window.createListItem({ title, subtitle, leadingNode: window.createIconTile({ icon, tone }), trailing: "chevron" }));
  }

  function card(kind, nodes, fill) {
    const node = el("section", "scr-card");
    node.dataset.kind = kind;
    if (fill) node.dataset.fill = fill;
    node.append(...nodes);
    return node;
  }

  const plainRows = (rows) => window.createList({ items: rows.map(([title, subtitle]) => window.createListItem({ title, subtitle, trailing: "none" })) });

  const groupCard = (lang, index, fill) => card("list", [el("h4", "scr-section", T[lang][`group${index}`]), plainRows(T[lang][`group${index}Rows`].slice(0, 2))], fill);

  /* A small piece of a screen: the page, its cards and the bar at the bottom. */
  function piece(background, nodes, footer) {
    const node = el("div", "pb-piece");
    node.dataset.background = background;
    node.inert = true;
    const content = el("div", "pb-piece-content");
    content.append(...nodes);
    node.append(content);
    if (footer) node.append(footer);
    return node;
  }

  function webScreen(id, lang, theme) {
    const t = T[lang];
    if (id === "dashboard") {
      return web({
        lang, theme, active: "dashboard",
        body: [
          window.createBalanceHeader({ lang, balance: BALANCE, trend: 10.4, account: t.account }),
          card("list", [el("h4", "scr-section", t.activity), activity(lang)]),
        ],
      });
    }
    if (id === "groups") {
      return web({
        lang, theme, active: "cards",
        body: [
          pageHeader({ lang, crumbs: t.stepsCrumbs, title: t.steps, note: t.stepsNote }),
          card("list", [el("h4", "scr-section", t.group1), plainRows(t.group1Rows)]),
          card("list", [el("h4", "scr-section", t.group2), plainRows(t.group2Rows)]),
        ],
      });
    }
    return web({
      lang, theme, active: "transfers",
      body: [
        pageHeader({ lang, crumbs: t.crumbs, title: t.send, note: t.sendNote }),
        card("form", [
          window.createInput({ label: t.to, value: t.supplier, hint: t.find, leadingIcon: "search", trailingIcon: "expand", size: "lg" }),
          window.createAmountEntry({ lang, value: 1250, balance: BALANCE }),
          window.createInput({ label: t.reference, value: "INV-2026-1043", hint: t.referenceHint, size: "lg" }),
        ]),
      ],
      footer: actionBar({ note: t.draft, actions: [button(t.cancel, "secondary"), button(t.next)] }),
    });
  }

  function appScreen(id, lang, platform, theme, { tabs, footer } = {}) {
    const t = T[lang];
    const [, , background, , tab, foot] = APP.find(([key]) => key === id);
    const showTabs = tabs === undefined ? Boolean(tab) : tabs;
    const showFooter = footer === undefined ? foot : footer;
    const common = { lang, platform, theme, background, tabs: showTabs ? tab || "payments" : "" };
    const go = () => actionBar({ actions: [button(t.next, "primary", { size: "md" })] });
    if (id === "home") {
      const recent = el("section");
      recent.append(el("h4", "scr-section", t.activity), activity(lang));
      return phone({
        ...common,
        body: [
          window.createAccountHeader({ lang, greeting: t.hello, initials: t.initials, tone: 3, company: t.company }),
          window.createBalanceHero({ lang, style: "card", balance: BALANCE, received: receivedIn(t.rows), label: t.account, iban: "SA03 8000 •••• 7519" }),
          recent,
        ],
        footer: showFooter ? [go()] : undefined,
      });
    }
    if (id === "inbox") {
      return phone({ ...common, bar: { type: "large", title: t.inbox, back: false }, body: messages(lang), footer: showFooter ? [go()] : undefined });
    }
    const entry = window.createAmountEntry({ lang, value: 1250, balance: BALANCE, keypad: true });
    const pad = window.createKeypad({ type: "amount", lang, onKey: (kind, digit) => entry.press(kind, digit) });
    return phone({
      ...common,
      bar: { type: "modal", title: t.send },
      body: [
        window.createRecipientStrip({ lang, label: t.to, recipients: t.people.map(([name, initials, account, tone]) => ({ name, initials, account, tone })), selected: t.people[0][0] }),
        entry,
      ],
      footer: showFooter ? [go(), pad] : undefined,
    });
  }

  /* ---------- Small helpers ---------- */

  const segment = (label, options, value, onChange) => group({ kind: "segment", size: "sm", label, value, onChange, options: options.map(([key, text]) => ({ value: key, label: text })) });

  function choose(host, title, options, value, onChange) {
    const row = el("div", "studio-prop");
    row.append(el("span", "", title), group({ kind: "choice", size: "sm", label: title, options: options.map(([key, text]) => ({ value: key, label: text })), value, onChange }));
    host.append(row);
  }

  function rules(items) {
    const list = el("div", "bd-dd");
    items.forEach(([ok, text]) => {
      const entry = el("div", "bd-dd-item");
      const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
      mark.dataset.ok = String(ok);
      mark.setAttribute("aria-label", ok ? "Do" : "Don't");
      entry.append(mark, el("span", "", text));
      list.append(entry);
    });
    return list;
  }

  function rows(title, sub, items) {
    const block = section(title, sub);
    const list = el("div", "studio-rows");
    items.forEach(([head, text]) => {
      const row = el("div");
      row.append(el("b", "", head), el("span", "", text));
      list.append(row);
    });
    block.append(list);
    return block;
  }

  const withId = (id, node) => {
    node.id = id;
    return node;
  };

  function head(title, text) {
    const node = el("div", "sp-head");
    node.append(el("h3", "", title), el("p", "", text));
    return node;
  }

  /* ---------- Page ---------- */

  const now = () => (["ios", "android"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "web");
  const state = { platform: now(), web: "dashboard", app: "home", tabs: true, footer: false, lang: "en", theme: scroll?.dataset.theme === "dark" ? "dark" : "light" };

  const snippets = () => {
    const spec = state.platform === "web" ? WEB.find(([key]) => key === state.web) : APP.find(([key]) => key === state.app);
    const primary = spec[2] === "primary";
    const token = primary ? "backgroundPrimary" : "backgroundCanvas";
    return {
      web: [
        ".page {",
        "  display: flex;",
        "  flex-direction: column;",
        "  gap: var(--space-24);",
        "  padding: var(--layout-page-padding); /* 32, and 16 below 600 px */",
        `  background: var(--background-${primary ? "primary" : "canvas"});`,
        "}",
        ...(primary ? [] : ["", ".page > .card {", "  border: var(--stroke-default) solid var(--border-quiet);", "  border-radius: var(--radius-20);", "  background: var(--background-primary);", "}"]),
      ].join("\n"),
      ios: [
        "ScrollView {",
        "    VStack(alignment: .leading, spacing: 24) {",
        "        // The content of the screen",
        "    }",
        "    .padding(16)",
        "}",
        `.background(Color(.${token}))`,
        ...(spec[5] ? [".safeAreaInset(edge: .bottom) {", "    // The main button and the keypad", "}"] : []),
      ].join("\n"),
      android: [
        "Scaffold(",
        `    containerColor = HalaTheme.colors.${token},`,
        ...(spec[5] ? ["    bottomBar = { /* The main button and the keypad */ },"] : []),
        ") { innerPadding ->",
        "    LazyColumn(",
        "        modifier = Modifier.padding(innerPadding),",
        "        contentPadding = PaddingValues(16.dp),",
        "        verticalArrangement = Arrangement.spacedBy(24.dp),",
        "    ) {",
        "        // The content of the screen",
        "    }",
        "}",
      ].join("\n"),
    };
  };
  const codeNotes = {
    web: "Set the background on the page only. The bars and the cards bring their own.",
    ios: "The background fills the safe areas by itself. The colours are in the asset catalog, under the names on the Colors page.",
    android: "HalaTheme is the name we suggest for your app, see the Colors page. Scaffold keeps the content clear of the bars.",
  };

  screens.samples["page-backgrounds"] = ({ lang, theme, platform }) => (platform === "web" ? fit(webScreen("send", lang, theme), 1120) : appScreen("inbox", lang, platform, theme));

  build({
    page: "page-backgrounds",
    group: ["Patterns", "#card"],
    title: "Page backgrounds",
    updated: "24 Dec 2026",
    lede: "Grey page with white cards, or white page with soft cards. One choice for each screen.",
    figma: `${FIGMA_FILE}?node-id=435-383`,
    source: `${REPO}/documentation/page-backgrounds.js`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const isWeb = state.platform === "web";
        const list = isWeb ? WEB : APP;
        const id = isWeb ? state.web : state.app;
        const spec = list.find(([key]) => key === id);
        api.props.replaceChildren();
        choose(api.props, "Screen", list.map(([key, name]) => [key, name]), id, (value) => {
          if (isWeb) state.web = value;
          else {
            state.app = value;
            const next = APP.find(([key]) => key === value);
            state.tabs = Boolean(next[4]);
            state.footer = next[5];
          }
          draw();
        });
        if (!isWeb) {
          choose(api.props, "Tab bar", [["on", "Show"], ["off", "Hide"]], state.tabs ? "on" : "off", (value) => { state.tabs = value === "on"; draw(); });
          choose(api.props, "Footer", [["on", "Show"], ["off", "Hide"]], state.footer ? "on" : "off", (value) => { state.footer = value === "on"; draw(); });
        }

        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(
          segment("Platform", [["web", "Web"], ["ios", "iOS"], ["android", "Android"]], state.platform, (value) => { state.platform = value; codeTab.setPlatform(value); draw(); }),
          segment("Language", [["en", "English"], ["ar", "العربية"]], state.lang, (value) => { state.lang = value; draw(); }),
          segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, (value) => { state.theme = value; draw(); }),
        );
        bar.append(tools);
        const shot = el("div", "pb-shot");
        shot.append(isWeb ? fit(webScreen(id, state.lang, state.theme), 1120) : appScreen(id, state.lang, state.platform, state.theme, { tabs: state.tabs, footer: state.footer }));
        const facts = el("dl", "ty-facts sp-facts");
        [["Page", code(`background/${spec[2]}`)], ["Cards", spec[3]]].forEach(([term, value]) => {
          const fact = el("div");
          const dd = el("dd");
          if (value.code) dd.append(el("code", "", value.text));
          else dd.textContent = value;
          fact.append(el("dt", "", term), dd);
          facts.append(fact);
        });
        const stage = el("div", "ty-stage pb-stage");
        stage.append(shot, facts);
        api.stage.replaceChildren(bar, stage);
        codeTab.refresh();
      }

      /* Overview */
      const pairs = withId("pb-choose", section("Pick one pair", "The page and the cards always differ, in light and in dark."));
      const board = el("div", "pb-board");
      [
        ["Grey page, white cards", "Dashboards, tables and forms on the web.", "canvas", () => [card("list", [el("h4", "scr-section", T.en.activity), activity("en", 2)])]],
        ["White page, soft cards", "When the grey page feels heavy.", "primary", () => [card("list", [el("h4", "scr-section", T.en.activity), activity("en", 2)], "sunken")]],
        ["White page, no cards", "Lists, codes and app forms.", "primary", () => messages("en", 2)],
      ].forEach(([title, text, background, content]) => {
        const row = el("div", "pb-row");
        row.append(head(title, text));
        ["light", "dark"].forEach((theme) => {
          const cell = el("div", `pb-cell${theme === "light" ? " studio-light" : ""}`);
          cell.dataset.theme = theme;
          cell.dataset.background = background;
          cell.append(...content());
          row.append(cell);
        });
        board.append(row);
      });
      pairs.append(board);

      const pageTheme = () => state.theme;
      const live = [];
      const paired = (id) => {
        const wrap = el("div", "pb-stack");
        live.push(() => wrap.replaceChildren(webScreen(id, "en", modes.theme), webScreen(id, "ar", modes.theme)));
        return wrap;
      };
      const modes = { theme: pageTheme(), platform: now() };

      const send = withId("pb-canvas", section("Web: send money", "The form is the card. The main button waits in the bar at the bottom."));
      send.append(paired("send"));
      const dash = withId("pb-gradient", section("Web: dashboard", "The balance sits on the page. Only the list gets a card."));
      dash.append(paired("dashboard"));

      const mobile = withId("pb-mobile", section("App: home, inbox, send money", "Home is grey. Inbox and send money are white."));
      const phones = el("div", "pb-phones");
      live.push(() => {
        const platform = modes.platform === "android" ? "android" : "ios";
        phones.replaceChildren(...["en", "ar"].flatMap((lang) => APP.map(([id]) => {
          const cell = el("div", "pb-phone");
          cell.append(appScreen(id, lang, platform, modes.theme));
          return cell;
        })));
      });
      mobile.append(phones);

      const dodont = withId("pb-rules", section("Do and don't", ""));
      const soft = el("div", "pb-soft");
      soft.append(plainRows(T.en.group1Rows.slice(0, 2)));
      dodont.append(doDont(
        ["Give each group of content its own card.", piece("canvas", [groupCard("en", 1), groupCard("en", 2)])],
        ["Put a soft item inside a soft card. It disappears.", piece("primary", [card("list", [el("h4", "scr-section", T.en.group1), soft], "sunken")])],
      ), rules([
        [true, "Use one background for the whole screen, in light and in dark."],
        [false, "Count a payment card as a card. It sits on a white page."],
        [true, "Keep the main button and the keypad in the footer."],
        [false, "Leave the footer on when it is empty. It leaves a blank band."],
        [true, "Show the tab bar on the main screens."],
        [false, "Show the tab bar next to a keypad."],
      ]));
      panes.overview.append(pairs, send, dash, mobile, dodont);

      /* Usage */
      const choice = section("Which background", "What the template screens use.");
      choice.append(table(["Screen", "Web", "App"], [
        ["Dashboard and home", "Grey", "Grey"],
        ["Transactions", "Grey", "Grey"],
        ["Sales", "Grey", "Grey"],
        ["Send money", "Grey, form in a card", "White"],
        ["Cards", "White", "White"],
        ["Card detail", "Grey, card and limits in cards", "Grey, card and limits in cards"],
        ["Review", "White with a green glow, soft cards", "Grey, receipt in a card"],
        ["Success", "Grey, receipt in a card", "Grey, receipt in a card"],
        ["Inbox", "–", "White"],
        ["One-time code", "–", "White"],
      ]));
      panes.usage.replaceChildren(
        choice,
        rows("Parts of the shell", "Turn each part on only when the screen needs it.", [
          ["Tab bar", "On for the main screens. Off for details, for sending money and for codes."],
          ["Footer", "On for a main button or a keypad. It sits outside the padding of the page."],
          ["Overlay", "On only while a sheet, a drawer or a dialog is open. It covers the whole screen."],
          ["Platform", "Pick iOS or Android once. The status bar, the back icon and the bars follow together."],
          ["Glass", "Only on iOS, and only if you choose it. Bars on Android stay solid."],
          ["Floating tab bar", "Only on Home and Cards on iOS. Turn off the white area under it."],
        ]),
      );

      /* Code */
      const codeSection = section("Code", "The screen chosen above.");
      codeSection.append(codeTab);
      const mapping = section("Figma → code properties", "The App shell in Figma, and what sets the same thing in code.");
      mapping.append(table(["Figma property", "Values", "Default", "Web (CSS)", "iOS", "Android"], [
        ["Background", "Canvas, Primary", "Canvas", code("background"), code(".background()"), code("containerColor")],
        ["Breakpoint", "Desktop, Tablet, Mobile", "Desktop", code("@media"), code("horizontalSizeClass"), code("WindowSizeClass")],
        ["Direction", "LTR, RTL", "LTR", code("dir"), code("layoutDirection"), code("LayoutDirection")],
        ["Platform", "iOS, Android", "iOS", "App only", "The app itself", "The app itself"],
        ["Show footer", "On, Off", "On", "The action bar, after the content", code(".safeAreaInset(edge: .bottom)"), code("bottomBar")],
        ["Show tab bar", "On, Off", "On", "App only", code("TabView"), code("NavigationBar")],
        ["Docked fill", "On, Off", "On", "App only", "Off for the floating tab bar", "Always on"],
        ["Show overlay", "On, Off", "Off", code("createOverlay()"), code(".sheet()"), code("ModalBottomSheet()")],
        ["Show scrim", "On, Off", "Off", "Comes with the overlay", "Comes with the sheet", code("scrimColor")],
      ]));
      panes.code.append(codeSection, mapping);

      /* Specs */
      const spacing = section("Spacing", "The same on every screen.");
      spacing.append(table(["Item", "Token", "Web", "App"], [
        ["Around the content", code("layout/page-padding"), "32", "16"],
        ["Between blocks", code("space/24"), "24", "24"],
        ["Inside a form card", code("space/24"), "24", "–"],
        ["Action bar, sides", "–", "32", "32"],
        ["Action bar, top and bottom", code("space/16"), "16", "16"],
      ]));
      const bars = section("Bars", "");
      bars.append(table(["Item", "Web", "iOS", "Android"], [
        ["Status bar", "–", "44", "28"],
        ["Top bar", "72", "52", "64"],
        ["Side menu", "272, or 80 when closed", "–", "–"],
        ["Tab bar with the system area", "–", "92", "128"],
      ]));
      const colours = section("Colours", "");
      colours.append(table(["Item", "Token", "Light", "Dark"], [
        ["Grey page", code("background/canvas"), code("#EEF3F1"), code("#000000")],
        ["White page, white card", code("background/primary"), code("#FFFFFF"), code("#171717")],
        ["Soft card", code("background/sunken"), code("#F7FAF9"), code("#232323")],
        ["Soft item in a white card", code("background/subtle"), code("#F4F7F6"), code("#262626")],
      ]));
      const corners = section("Cards", "");
      corners.append(table(["Item", "Value"], [
        ["Form card", "640 wide, corner 20"],
        ["List card", "Full width, corner 16"],
        ["Border", "1, on both"],
      ]));
      panes.specs.append(spacing, bars, colours, corners);

      /* Accessibility */
      const nextBar = () => actionBar({ actions: [button(T.en.next)] });
      const edge = (theme) => {
        const node = piece("canvas", [groupCard("en", 1)]);
        node.dataset.theme = theme;
        if (theme === "light") node.classList.add("studio-light");
        return [node, theme === "light" ? "Light" : "Dark", "Border of 1 around the card"];
      };
      const covered = piece("canvas", [groupCard("en", 1), groupCard("en", 2)]);
      covered.classList.add("pb-covered");
      covered.append(window.createOverlay({ kind: "modal", type: "confirm", contained: true, fixed: true }));
      const large = piece("canvas", [card("list", [plainRows(T.en.group1Rows.slice(0, 2))])], nextBar());
      large.dataset.large = "true";
      const surfaces = [["Grey page", "--background-canvas"], ["White", "--background-primary"], ["Soft card", "--background-sunken"]];
      panes.accessibility.append(access("Structure first. The background is only a hint: the order and the titles do the work.", [
        ["Groups", "Give every card a title that a screen reader can jump to.",
          [1, 2].map((index) => [piece("canvas", [groupCard("en", index)]), "Screen readers say", `“${T.en[`group${index}`]}, heading”`]), { stack: true }],
        ["Edges", "Page and card are close in colour. Keep the border of the card, in light and in dark.",
          ["light", "dark"].map(edge), { stack: true }],
        ["Footer", "It must not cover the content. Leave room for the last row to scroll above it.",
          [[piece("canvas", [card("list", [plainRows(T.en.group1Rows.slice(1))])], nextBar()), "Scrolled to the end", "The last row is above the bar"]]],
        ["Overlay", "When it is open, nothing behind it can be reached. The focus stays inside it and goes back when it closes.",
          [[covered, "Dialog", 'aria-modal="true"']]],
        ["Large text", "The content scrolls. The bars stay in place.",
          [[piece("canvas", [card("list", [plainRows(T.en.group1Rows)])], nextBar()), "Default text", "Three rows fit"], [large, "Larger text", "Two fit, the rest scrolls"]], { stack: true }],
        ["Arabic and RTL", "The page, the cards and the bars mirror. The background stays the same.",
          [[piece("canvas", [groupCard("en", 2)], nextBar()), "English", "Starts at the left"], [arabic(piece("canvas", [groupCard("ar", 2)], actionBar({ actions: [button(T.ar.next)] }))), "العربية", "Starts at the right"]], { stack: true }],
        ["Contrast", "The second line of a row on each background, measured from the tokens in both themes. Words need 4.5 : 1.",
          surfaces.flatMap(([name, fill]) => ["light", "dark"].map((theme) => contrast({ text: "--text-tertiary", fill, theme, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}` }))),
          { wide: true, columns: 6 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const entries = el("div", "studio-log");
      [
        ["2026-12-24", "Docs", "Which background lists Cards and Card detail apart: the list is white, one card is grey."],
        ["2026-12-24", "Docs", "The phones have the size of the real devices, and the activity list shows four different payments."],
        ["2026-12-24", "Docs", "The Accessibility tab now shows each rule with a real piece of a screen. The rules have a drawn Do and Don't, and the Code tab lists the properties of the App shell."],
        ["2026-12-24", "Docs", "The example words match Figma, and STC has its Arabic name."],
        ["2026-12-23", "Docs", "Page rebuilt with the real side menu, top bar and tab bar. The rule now has two pairs."],
        ["2026-11-18", "Figma", "Soft cards on a white page are allowed, next to white cards on a grey page."],
        ["2026-11-17", "Figma", "The soft card colour is lighter: #F7FAF9 in light, #232323 in dark."],
      ].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        entries.append(row);
      });
      log.append(entries);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        state.platform = event.detail.platform;
        state.theme = event.detail.theme === "dark" ? "dark" : "light";
        Object.assign(modes, { theme: state.theme, platform: state.platform });
        codeTab.setPlatform(state.platform);
        draw();
        live.forEach((paint) => paint());
      });
      draw();
      live.forEach((paint) => paint());
    },
  });
})();
