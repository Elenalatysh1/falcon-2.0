(function () {
  const page = document.querySelector('[data-page="charts"]');
  if (!page || !window.createChartCard || !window.halaSpecimens) return;
  const { el, lines, rtl } = window.halaSpecimens;
  const DAYS = window.halaSample.days;

  const mount = (name) => page.querySelector(`[data-ch="${name}"]`);
  const group = (title, ...content) => {
    const node = el("div", "chd-group");
    node.append(el("h3", "chd-sub", title), ...content);
    return node;
  };
  const stack = (className, ...nodes) => {
    const node = el("div", className);
    node.append(...nodes);
    return node;
  };
  const pair = (...nodes) => stack("chd-pair", ...nodes);
  const view = (lang, ...nodes) => {
    const node = stack("chd-view", ...nodes);
    node.dir = lang === "ar" ? "rtl" : "ltr";
    node.lang = lang;
    return node;
  };

  /* Specimens don't take focus or join the tab order. */
  function still(node) {
    node.querySelectorAll("button, input, a, [tabindex]").forEach((control) => { control.tabIndex = -1; });
    return node;
  }

  const T = {
    en: {
      scheme: "By card scheme", branches: "Top branches", all: "See all", counterparties: "Top counterparties",
      category: "Spend by category · October", main: "Main account · today", up: ["Up", "since 20 Sep"],
      balance: "Main account", moneyIn: "Money in", moneyOut: "Money out", pending: "Pending approvals", net: "Net",
      balanceCaption: "vs 30 days ago", monthCaption: "October · vs September", pendingCaption: "Transfers waiting for you",
      six: "6 months", twelve: "12 months", range: ["7 days", "30 days", "12 months"], sales: "Sales", rangeLabel: "Range",
    },
    ar: {
      scheme: "حسب نوع البطاقة", branches: "أعلى الفروع", all: "عرض الكل", counterparties: "أعلى الأطراف",
      category: "الإنفاق حسب الفئة · أكتوبر", main: "الحساب الرئيسي · اليوم", up: ["ارتفع", "منذ 20 سبتمبر"],
      balance: "الحساب الرئيسي", moneyIn: "الوارد", moneyOut: "الصادر", pending: "موافقات معلّقة", net: "الصافي",
      balanceCaption: "مقارنة بما قبل 30 يوماً", monthCaption: "أكتوبر · مقارنة بسبتمبر", pendingCaption: "تحويلات بانتظارك",
      six: "6 أشهر", twelve: "12 شهراً", range: ["7 أيام", "30 يوماً", "12 شهراً"], sales: "المبيعات", rangeLabel: "المدة",
    },
  };

  const BRANCHES = [
    { label: "Olaya, Riyadh", labelAr: "العليا، الرياض", amount: 83400, share: 100 },
    { label: "Al Malqa, Riyadh", labelAr: "الملقا، الرياض", amount: 64220, share: 77 },
    { label: "Jeddah Corniche", labelAr: "كورنيش جدة", amount: 53380, share: 64 },
  ];
  const COUNTERPARTIES = [
    { label: "Nour Trading Co", labelAr: "نور للتجارة", amount: 25000, trend: "19%", shape: "rising", tone: "negative", trendTone: "down", trendDirection: "up" },
    { label: "Elm Software", labelAr: "علم للبرمجيات", amount: 12000, trend: "0%", shape: "flat", tone: "neutral", trendTone: "flat" },
    { label: "Careem Business", labelAr: "كريم للأعمال", amount: 2412.75, trend: "34%", shape: "rising", tone: "negative", trendTone: "down", trendDirection: "up" },
    { label: "Google Ads", labelAr: "إعلانات جوجل", amount: 2000, trend: "9%", shape: "falling", tone: "positive", trendTone: "up", trendDirection: "down" },
  ];
  const CATEGORIES = [
    { label: "Suppliers", labelAr: "الموردون", value: 268400, percent: 49, tone: "1" },
    { label: "Payroll", labelAr: "الرواتب", value: 182000, percent: 33, tone: "2" },
    { label: "Advertising", labelAr: "الإعلانات", value: 52000, percent: 9, tone: "3" },
    { label: "Travel", labelAr: "السفر", value: 28300, percent: 5, tone: "4" },
    { label: "Other", labelAr: "أخرى", value: 17500, percent: 3, tone: "muted" },
  ];

  /* Money in and out, month by month, so the bars add up to the totals above them. */
  const FLOW = {
    scale: 800000,
    months: {
      en: ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"],
      ar: ["نوفمبر", "ديسمبر", "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر"],
    },
    in: [412000, 388000, 455000, 430000, 498000, 520000, 476000, 540000, 565000, 512000, 590000, 612000],
    out: [365000, 402000, 398000, 421000, 450000, 470000, 488000, 455000, 510000, 530000, 520000, 548200],
  };
  const flowValues = (count) => FLOW.in.slice(-count).map((value, index) => ({ in: value / FLOW.scale, out: FLOW.out.slice(-count)[index] / FLOW.scale }));

  const label = (lang, row) => (lang === "ar" ? row.labelAr : row.label);

  function schemes(lang, legend) {
    return view(lang, el("h3", "chd-h", T[lang].scheme), createShareBar({ lang, legend }));
  }

  function branches(lang) {
    const box = view(lang);
    const head = el("div", "chd-head");
    head.append(el("h3", "chd-h", T[lang].branches), window.createLink ? window.createLink({ label: T[lang].all }) : el("span", "", T[lang].all));
    box.append(head);
    BRANCHES.forEach((row) => box.append(createRankedRow({ ...row, lang })));
    return box;
  }

  function analytics(lang, empty) {
    return still(stack("chd-analytics",
      createChartCard({ platform: "web", state: empty ? "empty" : "default", lang, selected: empty ? undefined : 6 }),
      stack("chd-below", schemes(lang, "inline"), branches(lang)),
    ));
  }

  function kpi(lang, spec) {
    const card = el("div", "chd-kpi");
    card.dir = lang === "ar" ? "rtl" : "ltr";
    card.lang = lang;
    const body = el("div", "chd-kpi-body");
    body.append(el("span", "chd-caption", spec.label));
    if (spec.count != null) body.append(el("span", "chd-count", String(spec.count)));
    else body.append(createAmount(spec.value, { size: "m" }));
    const row = el("div", "chd-kpi-row");
    if (spec.trend) row.append(createBadge({ variant: "trend", tone: spec.bad ? "down" : "up", icon: "arrow-up-right", label: spec.trend }));
    row.append(el("span", "chd-caption", spec.caption));
    body.append(row);
    card.append(body);
    if (spec.spark) card.append(createSparkline({ shape: spec.spark, tone: spec.bad ? "negative" : "positive" }));
    return card;
  }

  function cashFlow(lang, count) {
    const t = T[lang];
    const card = el("div", "chd-card");
    card.dir = lang === "ar" ? "rtl" : "ltr";
    card.lang = lang;
    const head = el("div", "chd-card-head");
    const sums = el("div", "chd-sums");
    [[t.moneyIn, 5998000], [t.moneyOut, 5557200]].forEach(([name, value]) => {
      const sum = el("div", "chd-sum");
      sum.append(el("span", "chd-caption", name), createAmount(value, { size: "m" }));
      sums.append(sum);
    });
    const net = el("div", "chd-sum");
    net.append(el("span", "chd-caption", t.net), createAmount(440800, { size: "m", signed: true }));
    sums.append(net);
    head.append(sums, window.createButtonGroup({ kind: "segment", size: "md", label: t.six, options: [{ value: "6", label: t.six }, { value: "12", label: t.twelve }], value: String(count) }));
    card.append(head, createBarChart({ count: 12, series: "pair", lang, labels: FLOW.months[lang], labelEvery: 3, values: flowValues(12), scale: FLOW.scale, axisAmounts: true }));
    return card;
  }

  function balance(lang) {
    const t = T[lang];
    const card = el("div", "chd-card");
    card.dir = lang === "ar" ? "rtl" : "ltr";
    card.lang = lang;
    const stat = el("div", "chd-kpi-body");
    const change = el("span", "chd-caption chd-change");
    change.append(el("span", "", t.up[0]), createAmount(120530.2, { size: "xs" }), el("span", "", t.up[1]));
    stat.append(el("span", "chd-caption", t.main), createAmount(1284530.2, { size: "l" }), change);
    card.append(stat, createLineChart({ lang, labels: DAYS[lang] }));
    return card;
  }

  function counterparties(lang) {
    const card = el("div", "chd-card");
    card.dir = lang === "ar" ? "rtl" : "ltr";
    card.lang = lang;
    card.append(el("h3", "chd-h", T[lang].counterparties));
    COUNTERPARTIES.forEach((row) => card.append(createRankedRow({
      ...row, lang, style: "sparkline", trend: row.trend, trendTone: row.trendTone || "up",
    })));
    return card;
  }

  function categories(lang) {
    const card = el("div", "chd-card");
    card.dir = lang === "ar" ? "rtl" : "ltr";
    card.lang = lang;
    card.append(el("h3", "chd-h", T[lang].category), createShareBar({
      lang, legend: "list",
      segments: CATEGORIES.map((row) => ({ ...row, amount: row.value })),
    }));
    return card;
  }

  function dashboard(lang) {
    const t = T[lang];
    const tiles = el("div", "chd-kpis");
    tiles.append(
      kpi(lang, { label: t.balance, value: 1284530.2, trend: "10.4%", caption: t.balanceCaption, spark: "rising" }),
      kpi(lang, { label: t.moneyIn, value: 612000, trend: "3.7%", caption: t.monthCaption, spark: "rising" }),
      kpi(lang, { label: t.moneyOut, value: 548200, trend: "5.4%", bad: true, caption: t.monthCaption, spark: "rising" }),
      kpi(lang, { label: t.pending, count: 6, caption: t.pendingCaption }),
    );
    const split = el("div", "chd-split");
    split.append(counterparties(lang), categories(lang));
    return still(stack("chd-dash", tiles, cashFlow(lang, 12), balance(lang), split));
  }

  /* Phones are built from the studio blocks, which load after this script. */
  const modes = { theme: "light" };
  const scroll = document.querySelector(".docs-scroll");
  if (scroll?.dataset.theme) modes.theme = scroll.dataset.theme;

  function salesBody(lang, options = {}) {
    const t = T[lang];
    const body = el("div", "chd-screen");
    const range = window.createButtonGroup({
      kind: "segment", size: "sm", label: t.rangeLabel,
      options: t.range.map((text, index) => ({ value: String(index), label: text })), value: "0",
    });
    const card = createChartCard({
      platform: "app", lang, state: options.empty ? "empty" : "default", selected: options.selected,
    });
    body.append(range, card);
    if (!options.empty) body.append(schemes(lang, "inline"), branches(lang));
    return body;
  }

  function flowBody(lang) {
    const t = T[lang];
    const body = el("div", "chd-screen");
    const card = el("div", "chd-card");
    const sums = el("div", "chd-sums");
    [[t.moneyIn, 612000, "3.7%", "up"], [t.moneyOut, 548200, "5.4%", "down"]].forEach(([name, value, change, tone]) => {
      const sum = el("div", "chd-sum");
      sum.append(el("span", "chd-caption", name), createAmount(value, { size: "m" }), createBadge({ variant: "trend", tone, icon: "arrow-up-right", label: change }));
      sums.append(sum);
    });
    card.append(sums, createBarChart({ count: 6, series: "pair", lang, labels: FLOW.months[lang].slice(-6), values: flowValues(6), scale: FLOW.scale }));
    const list = el("div", "chd-card");
    list.append(el("h3", "chd-h", t.counterparties));
    COUNTERPARTIES.slice(0, 3).forEach((row) => list.append(createRankedRow({ ...row, lang, style: "stacked", trend: row.trend, trendTone: row.trendTone || "up" })));
    body.append(card, list);
    return body;
  }

  const PHONES = {
    sales: { platform: "ios", lang: "en", titleKey: "sales", body: (lang) => salesBody(lang) },
    tapped: { platform: "ios", lang: "en", titleKey: "sales", body: (lang) => salesBody(lang, { selected: 4 }) },
    empty: { platform: "android", lang: "en", titleKey: "sales", body: (lang) => salesBody(lang, { empty: true }) },
    flow: { platform: "android", lang: "en", title: "Cash flow", body: (lang) => flowBody(lang) },
    "sales-ar": { platform: "ios", lang: "ar", titleKey: "sales", body: (lang) => salesBody(lang) },
    "flow-ar": { platform: "android", lang: "ar", title: "التدفق النقدي", body: (lang) => flowBody(lang) },
  };

  function phone(name, theme) {
    const spec = PHONES[name];
    const frame = window.halaStudio.device(
      { lang: spec.lang, platform: spec.platform, theme },
      null,
      () => ({ title: spec.title || T[spec.lang][spec.titleKey], node: spec.body(spec.lang) }),
    );
    frame.querySelector(".studio-body").classList.add("chd-body");
    return still(frame);
  }
  window.halaChartPhone = phone;

  const painters = [];
  function host(name) {
    const node = el("div", "chd-phone-host");
    painters.push(() => node.replaceChildren(phone(name, modes.theme)));
    return node;
  }

  function fillWeb() {
    mount("web").append(
      group("Analytics", analytics("en", false)),
      group("No sales yet", still(createChartCard({ platform: "web", state: "empty" }))),
    );
  }

  function fillDash() {
    const legacy = stack("chd-legacy", createCashFlowChart(), createBalanceLine(), createSparkRows(), createCategoryMeter());
    mount("dash").append(
      dashboard("en"),
      group("Earlier dashboard charts", legacy),
    );
  }

  function fillMobile() {
    mount("mobile").append(
      group("Sales · iOS", pair(host("sales"), host("tapped"))),
      group("Empty period and cash flow · Android", pair(host("empty"), host("flow"))),
    );
  }

  function fillStates() {
    const host = mount("states");
    const { matrix } = window.halaSpecimens;
    const bars = matrix(["Default", "Current", "Selected", "Muted"], [["Single", "single"], ["Pair", "pair"]], (name, series) => {
      /* Pair has no Current: the latest period is not told apart in a pair. */
      if (series === "pair" && name === "Current") return el("span");
      return still(createBar({ series, state: name.toLowerCase(), solo: true }));
    });
    const meanings = el("div", "studio-rows");
    [
      ["Default", "A past period."],
      ["Current", "The latest period. Single only, because a pair does not tell it apart."],
      ["Selected", "The bar that was tapped or hovered. It shows its value."],
      ["Muted", "A period with no data yet, or the other bars while one is selected."],
    ].forEach(([name, text]) => {
      const line = el("div");
      line.append(el("b", "", name), el("span", "", text));
      meanings.append(line);
    });
    const counts = [[6, "6 months"], [7, "7 days"], [12, "12 months"], [24, "24 hours"]];
    const barCharts = lines(counts.flatMap(([count, name]) => [
      [name, still(createBarChart({ count, lang: "en", selected: count === 7 ? 6 : undefined }))],
      [`${name} · Arabic`, still(createBarChart({ count, lang: "ar" }))],
    ]));
    const cards = lines([
      ["Web", still(createChartCard({ platform: "web" })), still(createChartCard({ platform: "web", state: "empty" }))],
      ["App", still(createChartCard({ platform: "app" })), still(createChartCard({ platform: "app", state: "empty" }))],
      ["App · Arabic", still(createChartCard({ platform: "app", lang: "ar" })), still(createChartCard({ platform: "app", lang: "ar", state: "empty" }))],
    ]);
    const shares = lines([
      ["Inline", still(createShareBar({ legend: "inline" }))],
      ["Inline · Arabic", still(createShareBar({ legend: "inline", lang: "ar" }))],
      ["List", still(createShareBar({ legend: "list", segments: CATEGORIES.map((row) => ({ ...row, amount: row.value })) }))],
      ["List · Arabic", still(createShareBar({ legend: "list", lang: "ar", segments: CATEGORIES.map((row) => ({ ...row, amount: row.value })) }))],
    ]);
    const rank = (style, lang) => still(createRankedRow({ ...(style === "bar" ? BRANCHES[0] : COUNTERPARTIES[0]), style, lang, share: 100, trend: "12.4%" }));
    const ranked = lines([
      ["Bar", rank("bar", "en")],
      ["Bar · Arabic", rank("bar", "ar")],
      ["Sparkline", rank("sparkline", "en")],
      ["Sparkline · Arabic", rank("sparkline", "ar")],
      ["Sparkline stacked", rank("stacked", "en")],
      ["Sparkline stacked · Arabic", rank("stacked", "ar")],
    ]);
    const sparks = lines([
      ["Positive", ...["rising", "falling", "flat"].map((shape) => createSparkline({ shape, tone: "positive" }))],
      ["Negative", ...["rising", "falling", "flat"].map((shape) => createSparkline({ shape, tone: "negative" }))],
      ["Neutral", ...["rising", "falling", "flat"].map((shape) => createSparkline({ shape, tone: "neutral" }))],
    ]);
    const lineCharts = lines([
      ["Threshold", still(createLineChart({ labels: DAYS.en }))],
      ["Crosshair", still(createLineChart({ labels: DAYS.en, crosshair: true }))],
      ["No threshold", still(createLineChart({ labels: DAYS.en, threshold: false }))],
      ["Threshold · Arabic", still(createLineChart({ lang: "ar", labels: DAYS.ar }))],
      ["Crosshair · Arabic", still(createLineChart({ lang: "ar", labels: DAYS.ar, crosshair: true }))],
    ]);
    const legend = lines(["en", "ar"].map((lang) => [lang === "en" ? "Legend item" : "Legend item · Arabic", still(createLegendItem({ label: "mada", labelAr: "مدى", value: 38.8, tone: "1" }, { lang }))]));
    host.append(
      group("Bar", bars), group("What each bar state means", meanings), group("Bar chart", barCharts), group("Chart card", cards), group("Share bar", shares),
      group("Ranked row", ranked), group("Sparkline", sparks), group("Line chart", lineCharts), group("Legend item", legend),
    );
  }

  function fillArabic() {
    mount("arabic").append(
      group("Analytics", analytics("ar", false)),
      group("No sales yet", still(createChartCard({ platform: "web", state: "empty", lang: "ar" }))),
      group("Dashboard", dashboard("ar")),
      group("Phone app · Arabic", pair(host("sales-ar"), host("flow-ar"))),
    );
  }

  function fillResponsive() {
    const web = still(createChartCard({ platform: "web" }));
    web.classList.add("chd-w-web");
    const ipad = view("en", still(createChartCard({ platform: "app" })));
    ipad.classList.add("chd-w-ipad");
    const small = view("en", still(createChartCard({ platform: "app" })));
    small.classList.add("chd-w-phone");
    mount("responsive").append(
      group("Web", web),
      group("iPad app", ipad),
      group("Phone app", small),
    );
  }

  function ready() {
    fillWeb();
    fillDash();
    fillMobile();
    fillStates();
    fillArabic();
    fillResponsive();
    painters.forEach((paint) => paint());
    document.addEventListener("docs:modes", (event) => {
      modes.theme = event.detail.theme;
      painters.forEach((paint) => paint());
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
