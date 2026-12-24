/* Typography docs page. Load after studio.js.
   STYLES lists every Figma text style except the Card/* ones. The sizes are the Responsive
   variables behind each style, in the order Web, Mobile, Arabic web, Arabic mobile. */
(function () {
  const studio = window.halaStudio;
  if (!studio || !document.querySelector('[data-page="typography"]')) return;
  const { build, el, sar, codeBlock, table, section, access, arabic: rightToLeft, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = studio;
  const group = (options) => window.createButtonGroup(options);
  const scroll = document.querySelector(".docs-scroll");

  const MODES = ["Web", "Mobile", "Arabic web", "Arabic mobile"];
  const WEIGHTS = { 400: ["Regular", "regular", "Normal"], 500: ["Medium", "medium", "Medium"], 600: ["SemiBold", "semibold", "SemiBold"], 700: ["Bold", "bold", "Bold"] };
  const same = (size, line) => [[size, line], [size, line], [size, line], [size, line]];

  /* css: the variables behind size and line. cls: the ready class. ios: the system text style it scales with. */
  const STYLES = [
    { name: "Display/Large", kind: "titles", weight: 700, sizes: [[48, 52], [34, 40], [48, 52], [34, 40]], tracking: [-1.44, -1.02, 0, 0], css: "display", cls: "type-display", ios: "largeTitle", use: "Covers, onboarding, marketing", en: "Welcome", ar: "مرحبًا بك" },
    { name: "Title/XLarge", kind: "titles", weight: 700, sizes: [[34, 40], [28, 34], [36, 48], [36, 48]], tracking: [-0.68, -0.56, 0, 0], css: "title-xlarge", cls: "type-title-xlarge", ios: "title", use: "Page title", en: "Transactions", ar: "العمليات" },
    { name: "Title/Large", kind: "titles", weight: 700, sizes: [[26, 32], [22, 28], [26, 32], [22, 28]], tracking: [-0.26, -0.22, 0, 0], css: "title-large", cls: "type-title-large", ios: "title2", use: "Section title", en: "Recent activity", ar: "آخر العمليات" },
    { name: "Title/Medium", kind: "titles", weight: 600, sizes: same(20, 26), css: "title-medium", ios: "title3", use: "Smaller section title", en: "Payment details", ar: "تفاصيل الدفعة" },
    { name: "Title/Small", kind: "titles", weight: 700, sizes: [[18, 24], [19, 24], [19, 28], [19, 28]], css: "title-small", cls: "type-title-small", ios: "headline", use: "Card and modal title", en: "Add beneficiary", ar: "إضافة مستفيد" },
    { name: "Body/Large", kind: "reading", weight: 400, sizes: [[17, 26], [17, 24], [17, 26], [17, 24]], css: "body-large", cls: "type-body-large", ios: "body", use: "Intro paragraphs", en: "We check the IBAN with the bank before saving.", ar: "نتحقق من رقم الآيبان مع البنك قبل الحفظ." },
    { name: "Body/Regular", kind: "reading", weight: 400, sizes: [[15, 22], [16, 22], [16, 28], [16, 28]], css: "body-regular", cls: "type-body-regular", ios: "body", use: "Default text", en: "Payments you send and receive appear here.", ar: "تظهر هنا المدفوعات التي ترسلها وتستلمها." },
    { name: "Body/Medium", kind: "reading", weight: 500, sizes: same(16, 22), css: "body-medium", ios: "body", use: "A sentence that needs weight", en: "Your card is ready to use.", ar: "بطاقتك جاهزة للاستخدام." },
    { name: "Body/Small", kind: "reading", weight: 400, sizes: [[14, 20], [14, 20], [15, 24], [15, 24]], css: "body-small", cls: "type-body-small", ios: "subheadline", use: "Descriptions, helper text", en: "Must be registered to the owner’s ID.", ar: "يجب أن يكون مسجلًا بهوية المالك." },
    { name: "Caption/Large", kind: "reading", weight: 400, sizes: same(13, 18), css: "caption-large", ios: "footnote", use: "Captions that wrap", en: "Updated 2 minutes ago", ar: "آخر تحديث قبل دقيقتين" },
    { name: "Caption/Regular", kind: "reading", weight: 400, sizes: same(13, 16), css: "caption", cls: "type-caption", ios: "footnote", use: "Meta, timestamps", en: "Today, 12:41 · mada", ar: "اليوم، 12:41 · مدى" },
    { name: "Label/Medium", kind: "labels", weight: 600, sizes: [[15, 20], [16, 20], [16, 24], [16, 24]], css: "label-medium", cls: "type-label-medium", ios: "body", use: "Buttons, row titles", en: "Continue", ar: "متابعة" },
    { name: "Label/Regular", kind: "labels", weight: 400, sizes: same(14, 20), css: "label-regular", ios: "subheadline", use: "Second line in a row", en: "Business account", ar: "حساب الأعمال" },
    { name: "Label/Small", kind: "labels", weight: 500, sizes: [[14, 20], [14, 20], [15, 24], [15, 24]], css: "body-small", ios: "subheadline", use: "Small buttons and chips", en: "Download", ar: "تنزيل" },
    { name: "Label/Small Strong", kind: "labels", weight: 600, sizes: [[14, 20], [14, 20], [15, 24], [15, 24]], css: "body-small", ios: "subheadline", use: "Active tab", en: "Cards", ar: "البطاقات" },
    { name: "Label/XSmall", kind: "labels", weight: 600, sizes: same(13, 16), css: "caption", ios: "footnote", use: "Extra-small buttons", en: "Undo", ar: "تراجع" },
    { name: "Label/2XSmall", kind: "labels", weight: 600, sizes: [[11, 16], [11, 16], [12, 16], [12, 16]], css: ["overline-size", "caption-line"], ios: "caption2", use: "Small status badge", en: "Pending", ar: "معلّق" },
    { name: "Label/Badge", kind: "labels", weight: 600, sizes: same(11, 14), css: "label-badge", ios: "caption2", use: "Counts in buttons", en: "12", ar: "12" },
    { name: "Overline/Regular", kind: "labels", weight: 500, sizes: [[11, 14], [11, 14], [12, 16], [12, 16]], tracking: [1.32, 1.32, 0, 0], upper: true, css: "overline", cls: "type-overline", ios: "caption2", use: "Label above a section", en: "Accept payments", ar: "قبول المدفوعات" },
    { name: "Number/Large", kind: "numbers", weight: 600, mono: true, money: true, sizes: [[32, 36], [30, 34], [32, 36], [30, 34]], tracking: [-0.64, -0.6, 0, 0], css: "number-large", cls: "type-number-large", ios: "title", use: "Balances, totals", en: "175,000.00" },
    { name: "Number/Medium", kind: "numbers", weight: 500, mono: true, money: true, sizes: same(15, 20), css: "number-medium", cls: "type-number-medium", ios: "subheadline", use: "Amounts in lists", en: "−25,000.00" },
    { name: "Number/Drawer", kind: "numbers", weight: 600, mono: true, money: true, sizes: same(28, 32), css: "number-drawer", ios: "title", use: "Amount at the top of a drawer", en: "1,250.00" },
    { name: "Number/Transfer", kind: "numbers", weight: 600, mono: true, money: true, sizes: same(38, 42), css: "number-transfer", ios: "largeTitle", use: "Amount being typed", en: "5,000.00" },
    { name: "Number/Keypad", kind: "numbers", weight: 400, mono: true, sizes: same(26, 32), css: "number-keypad", ios: "title", use: "Digits on the keypad", en: "5" },
    { name: "Number/Keypad POS", kind: "numbers", weight: 700, sizes: [[34, 40], [28, 34], [34, 40], [28, 34]], tracking: [-0.68, -0.56, -0.68, -0.56], css: null, ios: "title", use: "Digits on the POS keypad", en: "5" },
    { name: "Number/Keypad letters", kind: "numbers", weight: 600, sizes: [[11, 16], [11, 16], [12, 16], [12, 16]], tracking: [1.5, 1.5, 1.5, 1.5], css: ["overline-size", "caption-line"], ios: "caption2", use: "Letters under the digits", en: "JKL" },
    { name: "Mono/Caption", kind: "numbers", weight: 400, mono: true, sizes: same(13, 18), css: "mono-caption", ios: "footnote", use: "IBAN, card digits and times in rows", en: "SA03 •••• 7519" },
    { name: "Mono/Body", kind: "numbers", weight: 400, mono: true, sizes: same(15, 22), css: null, ios: "subheadline", use: "A link or code to read out", en: "INV-2041-88" },
  ];
  const KINDS = [
    ["titles", "Titles", "One Title/XLarge per page."],
    ["reading", "Reading text", "Sentences, helper text and captions."],
    ["labels", "Labels", "Short words on controls and rows."],
    ["numbers", "Numbers", "The same in Arabic, except the letters on a keypad: they are 1 px larger. Always left to right."],
  ];
  const ofKind = (kind) => STYLES.filter((style) => style.kind === kind);
  const byName = new Map(STYLES.map((style) => [style.name, style]));
  const cssNames = (style) => {
    if (!style.css) return null;
    if (Array.isArray(style.css)) return style.css.map((name) => `--type-${name}`);
    return [`--type-${style.css}-size`, `--type-${style.css}-line`];
  };
  const modeOf = (screen, lang) => (lang === "ar" ? 2 : 0) + (screen === "mobile" ? 1 : 0);
  const trackingOf = (style, mode) => (style.tracking ? style.tracking[mode] : 0);
  const signed = (value) => (value < 0 ? `−${Math.abs(value)}` : String(value));

  /* ---------- Shared parts ---------- */

  const themed = (mode, className) => {
    const node = el("div", `${className}${mode === "light" ? " studio-light" : ""}`);
    node.dataset.theme = mode;
    return node;
  };

  const segment = (label, options, value, onChange) => group({ kind: "segment", size: "sm", label, value, onChange, options: options.map(([key, text]) => ({ value: key, label: text })) });
  const SCREENS = [["web", "Web"], ["mobile", "Mobile"]];

  function choose(host, title, options, value, onChange) {
    const row = el("div", "studio-prop");
    row.append(el("span", "", title), group({ kind: "choice", size: "sm", label: title, options: options.map(([key, text]) => ({ value: key, label: text })), value, onChange }));
    host.append(row);
  }

  /* A real sample at the size of one Responsive mode. */
  function sample(style, screen, lang, zoom = 1) {
    const arabic = lang === "ar" && style.ar;
    const mode = modeOf(screen, lang);
    const [size, line] = style.sizes[mode];
    const node = el("span", "ty-sample");
    node.lang = arabic ? "ar" : "en";
    node.dir = arabic ? "rtl" : "ltr";
    node.style.fontFamily = `var(${style.mono ? "--font-mono" : arabic ? "--font-arabic" : "--font-sans"})`;
    node.style.fontSize = `${size * zoom}px`;
    node.style.lineHeight = `${line * zoom}px`;
    node.style.fontWeight = style.weight;
    node.style.letterSpacing = `${trackingOf(style, mode) * zoom}px`;
    if (style.upper && !arabic) node.style.textTransform = "uppercase";
    if (style.money) node.append(sar(), el("span", "", style.en));
    else if (arabic) {
      /* Times keep their own direction inside an Arabic line. */
      style.ar.split(/(\d+:\d+)/).forEach((part) => {
        if (!/\d:/.test(part)) node.append(part);
        else {
          const time = el("bdi", "", part);
          time.dir = "ltr";
          node.append(time);
        }
      });
    } else node.textContent = style.en;
    return node;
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

  function changelog(items) {
    const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
    const list = el("div", "studio-log");
    items.forEach(([date, where, text]) => {
      const row = el("div");
      const time = el("time", "", date);
      time.dateTime = date;
      row.append(time, el("b", "", where), el("span", "", text));
      list.append(row);
    });
    log.append(list);
    return log;
  }

  /* ---------- Overview ---------- */

  const FAMILIES = [
    ["Interface", "Hala DS Font", "--font-sans", "Aa", "Business banking for Saudi companies", [300, 400, 500, 600, 700], "ltr"],
    ["Numbers and codes", "Hala Mono", "--font-mono", "0 1", "175,000.00", [400, 500, 600], "ltr"],
    ["Arabic", "Hala DS Font", "--font-arabic", "أب", "خدمات مصرفية للشركات", [400, 500, 600, 700], "rtl"],
  ];

  function families() {
    const list = el("div", "ty-families");
    FAMILIES.forEach(([role, name, css, glyph, line, weights, dir]) => {
      const row = el("div", "ty-family");
      row.style.setProperty("--ty-family", `var(${css})`);
      const head = el("div", "ty-head");
      head.append(el("h3", "", role), el("p", "", name), el("code", "", css));
      const body = el("div", "ty-family-body");
      const text = el("p", "ty-family-line");
      text.dir = dir;
      if (dir === "rtl") text.lang = "ar";
      if (css === "--font-mono") text.append(sar());
      text.append(el("span", "", line));
      const set = el("div", "ty-weights");
      weights.forEach((weight) => {
        const item = el("span", "ty-weight");
        const mark = el("b", "", glyph);
        mark.style.fontWeight = weight;
        item.append(mark, el("small", "", String(weight)));
        set.append(item);
      });
      body.append(text, set);
      row.append(head, body);
      list.append(row);
    });
    return list;
  }

  function scale(screen) {
    const list = el("div", "ty-scale");
    KINDS.forEach(([kind, title, sub]) => {
      const part = el("div", "ty-group");
      const head = el("div", "ty-group-head");
      head.append(el("h3", "", title), el("p", "", sub));
      part.append(head);
      ofKind(kind).forEach((style) => {
        const row = el("div", "ty-row");
        const name = el("div", "ty-head");
        name.append(el("b", "", style.name), el("p", "", style.use));
        row.append(name);
        ["en", "ar"].forEach((lang) => {
          if (lang === "ar" && !style.ar) return;
          const cell = el("div", "ty-cell");
          if (!style.ar) cell.dataset.wide = "true";
          const [size, line] = style.sizes[modeOf(screen, lang)];
          cell.append(sample(style, screen, lang), el("small", "", `${size}/${line}`));
          row.append(cell);
        });
        part.append(row);
      });
      list.append(part);
    });
    return list;
  }

  /* ---------- Usage ---------- */

  function sideBySide() {
    const COPY = {
      en: { label: "English", title: "Good morning, Abdulaziz", body: ["Your POS sales grew ", "12.4%", " compared with last month."], name: "Nour Trading", initials: "NT", detail: "Today, 09:30 · Transfer", button: "Continue" },
      ar: { label: "العربية", title: "صباح الخير، عبدالعزيز", body: ["نمت مبيعات نقاط البيع بنسبة ", "12.4%", " مقارنة بالشهر الماضي."], name: "نور للتجارة", initials: "ن", detail: "اليوم، 09:30 · تحويل", button: "متابعة" },
    };
    const wrap = el("div", "ty-pair");
    ["en", "ar"].forEach((lang) => {
      const copy = COPY[lang];
      const panel = el("div", "ty-panel");
      panel.lang = lang;
      panel.dir = lang === "ar" ? "rtl" : "ltr";
      const text = el("p", "ty-panel-body");
      const number = el("bdi", "", copy.body[1]);
      number.dir = "ltr";
      text.append(copy.body[0], number, copy.body[2]);
      const list = window.createList({ label: copy.label, items: [window.createTransactionRow({ merchant: copy.name, initials: copy.initials, detail: copy.detail, amount: 25000, flow: "out" })] });
      panel.append(el("small", "", copy.label), el("h3", "", copy.title), text, list, window.createButton({ label: copy.button, icon: "forward", iconPosition: "trailing" }));
      wrap.append(panel);
    });
    return wrap;
  }

  /* Every style whose Arabic differs on web, with the difference spelled out. */
  function arabicTable() {
    const changed = STYLES.filter((style) => style.ar && (String(style.sizes[0]) !== String(style.sizes[2]) || trackingOf(style, 0) !== trackingOf(style, 2)));
    const pair = ([size, line]) => ({ text: `${size}/${line}`, className: "mono" });
    return table(["Style", "English", "Arabic", "What changes"], changed.map((style) => {
      const [en, , ar] = style.sizes;
      const notes = [];
      if (ar[0] !== en[0]) notes.push(`${ar[0] - en[0]} px larger`);
      if (ar[1] !== en[1]) notes.push(`line ${ar[1] - en[1]} px taller`);
      if (trackingOf(style, 0)) notes.push("no letter spacing");
      if (style.upper) notes.push("no capitals");
      const text = notes.join(", ");
      return [style.name, pair(en), pair(ar), text[0].toUpperCase() + text.slice(1)];
    }));
  }

  /* ---------- Code ---------- */

  const pascal = (name) => name.split(/[/ ]/).map((part) => part[0].toUpperCase() + part.slice(1)).join("");
  const camel = (name) => { const text = pascal(name); return text[0].toLowerCase() + text.slice(1); };
  const TAGS = { "Display/Large": "h1", "Title/XLarge": "h1", "Title/Large": "h2", "Title/Medium": "h3", "Title/Small": "h3" };

  function webCode(style) {
    const tag = TAGS[style.name] || (style.kind === "reading" ? "p" : "span");
    const names = cssNames(style);
    const cls = style.cls || camel(style.name).replace(/[A-Z]+(?![a-z])|[A-Z]/g, (char) => `-${char.toLowerCase()}`);
    const inner = style.money ? `${"<!-- Riyal mark -->"} ${style.en}` : style.en;
    const lines = [`<${tag} class="${cls}">${inner}</${tag}>`];
    if (style.ar && style.ar !== style.en) lines.push("", "<!-- Arabic: the same class. lang and dir switch the sizes. -->", `<${tag} class="${cls}" lang="ar" dir="rtl">${style.ar}</${tag}>`);
    if (style.money) lines.splice(0, lines.length, "// In a component, let createAmount draw the Riyal mark and the digits.", `createAmount(${style.en.replace(/,|\.00$/g, "").replace("−", "-")}, { size: "${{ "Number/Large": "l", "Number/Medium": "s", "Number/Drawer": "m", "Number/Transfer": "xl" }[style.name]}" });`);
    if (!style.cls) {
      const family = style.mono ? "--font-mono" : "--font-sans";
      lines.push("", `.${cls} {`, `  font-family: var(${family});`);
      if (names) lines.push(`  font-size: var(${names[0]});`, `  line-height: var(${names[1]});`);
      else lines.push(`  font-size: ${style.sizes[0][0]}px;`, `  line-height: ${style.sizes[0][1]}px;`);
      lines.push(`  font-weight: var(--font-weight-${WEIGHTS[style.weight][1]});`);
      if (style.tracking) lines.push(`  letter-spacing: ${style.tracking[0]}px;`);
      if (style.mono) lines.push("  font-variant-numeric: tabular-nums;");
      lines.push("}");
    }
    return lines.join("\n");
  }

  const fontName = (style) => `${style.mono ? "HalaMono" : "HalaDSFont"}-${WEIGHTS[style.weight][0]}`;

  const spoken = (style) => `${style.en.replace("−", "minus ")} Saudi riyals`;

  function iosCode(style) {
    const [, en, , ar] = style.sizes;
    const [enTrack, arTrack] = [trackingOf(style, 1), trackingOf(style, 3)];
    const pick = (a, b) => (a === b ? String(a) : `arabic ? ${b} : ${a}`);
    const differs = String(en) !== String(ar) || enTrack !== arTrack || style.upper;
    const out = [
      `// Add ${fontName(style)}.ttf to the app target`,
      "// and list it in Info.plist under UIAppFonts.",
      "",
      `struct ${pascal(style.name)}: ViewModifier {`,
    ];
    if (differs) out.push("    @Environment(\\.locale) private var locale", "");
    out.push("    func body(content: Content) -> some View {");
    if (differs) out.push("        let arabic = locale.language.languageCode == .arabic");
    out.push(`        let size: CGFloat = ${pick(en[0], ar[0])}`, `        let line: CGFloat = ${pick(en[1], ar[1])}`, "", "        content",
      `            .font(.custom("${fontName(style)}", size: size, relativeTo: .${style.ios}))`);
    if (enTrack || arTrack) out.push(`            .tracking(${pick(enTrack, arTrack)})`);
    if (style.upper) out.push("            .textCase(arabic ? nil : .uppercase)");
    out.push("            .lineHeight(.multiple(factor: line / size)) // iOS 26 and later", "    }", "}", "");
    if (style.money) out.push("// U+E100 is the Riyal mark in the Hala fonts.");
    out.push(`Text("${style.money ? "\\u{E100} " : ""}${style.en}")`, `    .modifier(${pascal(style.name)}())`);
    if (style.mono) out.push("    .environment(\\.layoutDirection, .leftToRight)");
    if (style.money) out.push(`    .accessibilityLabel("${spoken(style)}")`);
    return out.join("\n");
  }

  function androidCode(style) {
    const [, en, , ar] = style.sizes;
    const [enTrack, arTrack] = [trackingOf(style, 1), trackingOf(style, 3)];
    const differs = String(en) !== String(ar) || enTrack !== arTrack;
    const family = style.mono ? "HalaMono" : "HalaSans";
    const file = `${style.mono ? "hala_mono" : "hala_ds"}_${WEIGHTS[style.weight][1]}`;
    const weight = `FontWeight.${WEIGHTS[style.weight][2]}`;
    const prop = camel(style.name);
    const set = (name, [size, line], tracking) => [
      `private val ${name} = HalaTypography(`,
      `    ${prop} = TextStyle(`,
      `        fontFamily = ${family},`,
      `        fontWeight = ${weight},`,
      `        fontSize = ${size}.sp,`,
      `        lineHeight = ${line}.sp,`,
      `        letterSpacing = ${tracking < 0 ? `(${tracking})` : tracking}.sp,`,
      "        lineHeightStyle = LineHeightStyle(",
      "            alignment = LineHeightStyle.Alignment.Center,",
      "            trim = LineHeightStyle.Trim.None,",
      "        ),",
      ...(style.mono ? ["        textDirection = TextDirection.Ltr,"] : []),
      "    ),",
      ")",
      "",
    ];
    const text = style.upper ? `"${style.en}".uppercase()` : `"${style.money ? "\\uE100 " : ""}${style.en}"`;
    return [
      `// res/font/${file}.ttf`,
      `val ${family} = FontFamily(Font(R.font.${file}, ${weight}))`,
      "",
      "@Immutable",
      `data class HalaTypography(val ${prop}: TextStyle)`,
      "",
      ...set("Latin", en, enTrack),
      ...(differs ? set("Arabic", ar, arTrack) : []),
      "val LocalHalaTypography = staticCompositionLocalOf { Latin }",
      "",
      "@Composable",
      "fun HalaTheme(content: @Composable () -> Unit) {",
      ...(differs ? ['    val arabic = LocalConfiguration.current.locales[0].language == "ar"', "    val typography = if (arabic) Arabic else Latin"] : ["    val typography = Latin"]),
      "    CompositionLocalProvider(LocalHalaTypography provides typography) {",
      "        MaterialTheme(content = content)",
      "    }",
      "}",
      "",
      "object HalaTheme {",
      "    val typography: HalaTypography",
      "        @Composable",
      "        get() = LocalHalaTypography.current",
      "}",
      "",
      "@Composable",
      "fun Sample() {",
      ...(style.money ? ["    // U+E100 is the Riyal mark in the Hala fonts."] : []),
      "    Text(",
      `        text = ${text},`,
      `        style = HalaTheme.typography.${prop},`,
      ...(style.money ? [`        modifier = Modifier.semantics { contentDescription = "${spoken(style)}" },`] : []),
      "    )",
      "}",
    ].join("\n");
  }

  const codeNotes = {
    web: "Classes and variables from styles/foundations.css. The sizes switch to Mobile below 600 px, and to Arabic inside lang=\"ar\" or dir=\"rtl\".",
    ios: "Apple's Font.custom(_:size:relativeTo:) keeps Dynamic Type working. The font name must be the PostScript name that Font Book shows. Before iOS 26 the line height comes from the font.",
    android: "Follows the Android guide Custom design systems in Compose. Sizes in sp grow with the phone's font size. HalaTheme and the file names are the ones we suggest for your app.",
  };

  /* ---------- Page ---------- */

  const startPlatform = ["ios", "android", "web"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "ios";
  const screenOf = (platform) => (platform === "web" ? "web" : "mobile");
  const state = {
    kind: "titles",
    style: "Title/XLarge",
    lang: "en",
    screen: screenOf(startPlatform),
    platform: startPlatform,
    theme: scroll?.dataset.theme === "dark" ? "dark" : "light",
  };

  build({
    page: "typography",
    group: ["Foundations", "#typography"],
    title: "Typography",
    updated: "24 Dec 2026",
    lede: "Hala DS Font for interface text in English and Arabic, and Hala Mono for amounts, IBANs and codes. They share the same proportions, so mixed text lines up.",
    figma: `${FIGMA_FILE}?node-id=3-4`,
    source: `${REPO}/styles/foundations.css`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(() => ({ web: webCode(byName.get(state.style)), ios: iosCode(byName.get(state.style)), android: androidCode(byName.get(state.style)) }), codeNotes, state.platform);
      const scaleTools = el("div", "ty-tools");
      const scaleSlot = el("div");

      function setScreen(value) {
        state.screen = value;
        draw();
      }

      function drawScale() {
        scaleTools.replaceChildren(segment("Screen", SCREENS, state.screen, setScreen));
        scaleSlot.replaceChildren(scale(state.screen));
      }

      function draw(only) {
        const style = byName.get(state.style);
        const lang = style.ar ? state.lang : "en";
        api.props.replaceChildren();
        choose(api.props, "Group", KINDS.map(([key, title]) => [key, title]), state.kind, (value) => { state.kind = value; state.style = ofKind(value)[value === "titles" ? 1 : 0].name; draw("stage"); });
        choose(api.props, "Style", ofKind(state.kind).map(({ name }) => [name, name]), state.style, (value) => { state.style = value; draw("stage"); });
        choose(api.props, "Screen", SCREENS, state.screen, setScreen);
        choose(api.props, "Language", [["en", "English"], ["ar", "Arabic"]], state.lang, (value) => { state.lang = value; draw("stage"); });

        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, (value) => { state.theme = value; draw("stage"); }));
        bar.append(el("span", "studio-stage-name", style.name), tools);

        const mode = modeOf(state.screen, state.lang);
        const [size, line] = style.sizes[mode];
        const stage = themed(state.theme, "ty-stage");
        const box = el("div", "ty-box");
        /* Small text is hard to judge in a big stage, so it also shows enlarged. */
        const zoom = size < 24 ? (style.kind === "reading" ? 2 : 3) : 1;
        (zoom > 1 ? [1, zoom] : [1]).forEach((times) => {
          const part = el("div", "ty-part");
          const shown = sample(style, state.screen, lang, times);
          shown.style.setProperty("--ty-line", `${line * times}px`);
          shown.classList.add("ty-lines");
          if (zoom > 1) part.append(el("small", "", times === 1 ? "Real size" : `${times} times larger`));
          if (times > 1) shown.setAttribute("aria-hidden", "true");
          part.append(shown);
          box.append(part);
        });
        const facts = el("dl", "ty-facts");
        [["Size", size], ["Line", line], ["Weight", `${style.weight} ${WEIGHTS[style.weight][0]}`], ["Letter spacing", signed(trackingOf(style, mode))]].forEach(([term, value]) => {
          const item = el("div");
          item.append(el("dt", "", term), el("dd", "", String(value)));
          facts.append(item);
        });
        stage.append(box, facts);
        api.stage.replaceChildren(bar, stage);
        codeTab.refresh();
        if (only !== "stage") drawScale();
      }

      const fonts = section("Fonts", "One family for words in both languages, one for numbers. Until the Hala font files are added, the samples on this page show in IBM Plex.");
      fonts.append(families());
      const type = section("Type scale", "Real sizes. Web and Mobile switch with the screen, and Arabic has its own size where it needs one.");
      type.append(scaleTools, scaleSlot);
      const dodont = section("Do and don't", "Habits that keep type the same in Figma and in code.");
      const screen = (title) => {
        const node = panel(sample({ ...byName.get(title), en: "Cards" }, "web", "en"), sample(byName.get("Title/Large"), "web", "en"),
          window.createListItem({ title: "Nour Trading", subtitle: "Today, 09:30", leading: { initials: "NT" } }));
        node.classList.add("ty-dd-screen");
        return node;
      };
      dodont.append(doDont(
        ["Use Title/XLarge for the page title and Title/Large for section titles.", screen("Title/XLarge")],
        ["Use Display for a screen title inside the app.", screen("Display/Large")],
      ), rules([
        [true, "Use Display for covers and marketing."],
        [false, "Set a local font size for a screen title."],
        [true, "Set amounts, IBANs and codes in a Number or Mono style. The Riyal mark is in the font at U+E100 and U+20C1."],
        [false, "Set amounts in a word style such as Body/Medium, or take the Riyal mark from another font."],
      ]));
      panes.overview.append(fonts, type, dodont);

      const both = section("English and Arabic", "The same screen in both languages. The components pick the Arabic sizes by themselves.");
      both.append(sideBySide());
      const arabic = section("What Arabic changes", "Arabic letters look smaller at the same size, so most small text grows and gets a taller line. On a phone most English sizes are already closer. Title/XLarge is the exception: it stays much larger in Arabic. See Specs.");
      arabic.append(arabicTable());
      panes.usage.replaceChildren(
        rows("Which style to pick", "Look at what the words do on the screen.", [
          ["They name the page", "Title/XLarge, once per page. Display/Large is only for covers, onboarding and marketing."],
          ["They name a part of it", "Title/Large for a section, Title/Medium for a smaller one, Title/Small for a card or a modal."],
          ["People read them", "Body/Regular by default, Body/Small for descriptions and helper text, Caption for meta and times."],
          ["They sit on a control", "Label/Medium on buttons and row titles, Label/Small on small buttons and chips."],
          ["They are digits", "A Number style for amounts, a Mono style for IBANs, card digits and codes."],
        ]),
        rows("Numbers and weights", "How to set amounts, codes and emphasis.", [
          ["Numbers in Mono", "Amounts, IBANs, card digits, numeric dates and codes use Hala Mono, so columns line up."],
          ["Amount format", "Riyal mark first, then the sign, then the number: thousands comma and 2 decimals, in English and Arabic alike."],
          ["Weights", "Use 400, 500, 600 and 700. 300 is only for the HALA wordmark in headers."],
          ["On phones", "Default text is 16, not 15. On the mobile web, iOS Safari zooms in on a field with text below 16 px."],
        ]),
        both,
        arabic,
        rows("Right to left", "What turns around in Arabic, and what stays.", [
          ["Mirror the layout", "The sidebar moves to the right, the back arrow points right, and progress fills from right to left."],
          ["Don't mirror", "Numbers, IBANs, card numbers, the time axis of charts, media controls and the logo."],
          ["Icons", "Mirror the ones with a direction, like arrows and send. Keep the rest, like check, search and bell."],
          ["Gradients", "Reverse the button gradient so the darker side stays at the start."],
          ["Letter spacing", "Never add it to Arabic. It breaks the connected letters."],
          ["Mixed text", "Wrap numbers and Latin names in a bdi element, so they keep their own direction inside the line."],
        ]),
      );

      const code = section("Code", "The style chosen above, in English and Arabic sizes.");
      code.append(codeTab);
      panes.code.append(code);

      const specs = section("All styles", "Size and line height in the four modes. Lighter values are the same as Web. Figma measures in px, phones use pt on iOS and sp on Android. A ✓ means the variables give the Figma value in all four modes.");
      specs.append(table(["Style", "CSS variables", "Weight", ...MODES, "Letter spacing", "Match"], STYLES.map((style) => {
        const names = cssNames(style);
        const css = names ? el("span", "ty-css") : "No CSS variable";
        if (names) names.forEach((name) => css.append(el("code", "", name)));
        const [web, mobile, inArabic] = style.tracking || [0, 0, 0];
        const tracking = `${signed(web)}${mobile === web ? "" : `, mobile ${signed(mobile)}`}${inArabic === web ? "" : ", Arabic 0"}`;
        return [
          el("span", "ty-name", style.name), css, `${style.weight} ${WEIGHTS[style.weight][0]}`,
          ...style.sizes.map((pair, index) => ({ text: pair.join("/"), className: `mono ty-size${index && String(pair) === String(style.sizes[0]) ? " ty-same" : ""}` })),
          tracking, names ? { text: "✓", className: "studio-ok" } : "",
        ];
      })));
      specs.append(el("p", "studio-sub ty-after", "Figma has 8 more styles named Card/*. They belong to the payment card art and are not for screens."));
      const files = section("Font variables", "Use the family by its variable, so the Hala fonts replace the stand-in everywhere at once.");
      files.append(table(["CSS variable", "Font", "Stand-in", "Weights"], [
        [{ text: "--font-sans", code: true }, "Hala DS Font", "IBM Plex Sans", "300, 400, 500, 600, 700"],
        [{ text: "--font-arabic", code: true }, "Hala DS Font", "IBM Plex Sans Arabic", "400, 500, 600, 700"],
        [{ text: "--font-mono", code: true }, "Hala Mono", "IBM Plex Mono", "400, 500, 600"],
      ]));
      panes.specs.append(specs, files);

      const row = (large) => {
        const node = panel(window.createListItem({ title: "Payment details", subtitle: "Sent today" }));
        if (large) node.classList.add("ty-ax-large");
        return node;
      };
      const shown = (name, lang = "en", zoom = 1) => sample(byName.get(name), "web", lang, zoom);
      const mixed = el("span", "ty-ax-mixed");
      const latin = el("bdi", "", "Nour Trading");
      latin.lang = "en";
      latin.dir = "ltr";
      mixed.append("تم التحويل إلى ", latin);
      const sent = window.createAmount(-25000, { signed: true, size: "l" });
      panes.accessibility.append(access("What keeps text readable for everyone.", [
        ["Text that grows", "On iOS and Android the sizes follow the person's text size. Let rows and buttons grow with it, and never cut a line.",
          [[row(false), "Usual text size", "Usual height"], [row(true), "Larger text", "The row grows"]], { stack: true }],
        ["Zoom on web", "Sizes are in px, so test the page at 200% browser zoom. Nothing may overlap or disappear.",
          [[shown("Body/Medium"), "100%", "One line"], [shown("Body/Medium", "en", 2), "200%", "Wraps, nothing is cut"]], { stack: true }],
        ["Real headings", "Use h1, h2 and h3 in order. Pick the style by look, and the tag by structure.",
          [[shown("Title/XLarge"), "Title/XLarge", "h1"], [shown("Title/Large"), "Title/Large", "h2"]], { stack: true }],
        ["Language", 'Set lang="ar" on Arabic text, and lang="en" on English inside it, so a screen reader uses the right voice.',
          [[rightToLeft(shown("Title/Small", "ar")), "Arabic text", 'lang="ar"'], [rightToLeft(mixed), "English inside it", 'lang="en" on the name']], { stack: true }],
        ["Capitals", "Type the overline in normal case and let the style make it capital. Arabic has no capitals, so its text stays as typed.",
          [[shown("Overline/Regular"), "Typed", "“Accept payments”"], [rightToLeft(shown("Overline/Regular", "ar")), "العربية", "Stays as typed"]]],
        ["Amounts", "Give the amount a spoken label. The mark alone may not be read.",
          [[sent, "Screen readers say", `“${sent.getAttribute("aria-label")}”`]]],
        ["Smallest text", "11 px is only for badges and overlines. Never put a sentence below 13.",
          [[window.createBadge({ label: "Pending", tone: "pending", size: "sm" }), "Small badge", "11 px"], [shown("Overline/Regular"), "Overline", "11 px"], [shown("Caption/Large"), "Sentence", "13 px"]]],
        ["Contrast", "Text needs 4.5 : 1. Only large text may go down to 3 : 1: from 24 px, or from 19 px in bold.",
          [contrast({ text: "--text-secondary", fill: "--background-primary", label: "Body, 4.5 : 1", sample: "Aa" }),
            contrast({ text: "--action-primary", fill: "--background-primary", need: 3, label: "Large, 3 : 1", sample: el("span", "ty-ax-big", "Aa") })]],
      ]));

      panes.changelog.append(changelog([
        ["2026-12-24", "Docs", "The Accessibility tab shows each rule on real text. New: a drawn Do and Don't for titles, which style to pick, and a Match column in Specs."],
        ["2026-12-24", "Docs", "Added Number/Keypad POS, the digits on the POS keypad. It has no CSS variable yet."],
        ["2026-12-22", "Code", "Type variables and ready classes now have the same names as in Figma. The old names are in the table below."],
        ["2026-12-22", "Code", "Arabic titles and large amounts no longer carry letter spacing, as in Figma."],
        ["2026-12-22", "Docs", "Page rebuilt: all 27 styles with English and Arabic samples, the four modes with their CSS names, and iOS and Android code."],
        ["2026-12-22", "Docs", "Label/Small Strong is listed as 15/24 in Arabic, the value its Figma variables give."],
      ]));
      if (window.halaRenames) panes.changelog.append(window.halaRenames("type"));

      document.addEventListener("docs:modes", (event) => {
        state.platform = event.detail.platform;
        state.screen = screenOf(event.detail.platform);
        state.theme = event.detail.theme === "dark" ? "dark" : "light";
        codeTab.setPlatform(state.platform);
        draw();
      });
      draw();
    },
  });
})();
