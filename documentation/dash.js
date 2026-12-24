/* Data and dashboards docs page. Load after fintech.js, which shares its helpers.
   Three screens of a business account, each built once and used on the stage and in the Overview.
   Home and Sales follow the Figma templates, Cash flow follows the Dashboard board of the Charts page. */
(function () {
  const studio = window.halaStudio;
  const screens = window.halaScreens;
  const shared = window.halaPatterns;
  if (!studio || !screens || !shared || !document.querySelector('[data-page="dash"]')) return;
  const { build, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = studio;
  const { scope, pageHeader, web, phone, fit } = screens;
  const { el, button, money, card, withId, pair, lines, segment, choose, rows, dos } = shared;
  const scroll = document.querySelector(".docs-scroll");
  const sum = (list) => list.reduce((total, value) => total + value, 0);

  /* ---------- Copy ---------- */

  const T = {
    en: {
      home: "Home", flow: "Cash flow", sales: "Sales", retry: "Try again", loading: "Loading", moneyIn: "Money in", moneyOut: "Money out", net: "Net", total: "Total",
      company: "Khamis Arabia Trading", initials: "KA", activity: "Recent activity",
      rows: [["Al Baik", "12:41 · mada •• 3301", 86.25, "in", "Settled", "settled", 1], ["Nour Trading", "09:30 · Al Rajhi", 25000, "out", "Pending", "pending", 2], ["Careem", "08:15 · Visa •• 2086", 38.5, "in", "Refunded", "neutral", 3], ["Amazon.sa", "07:52 · Visa •• 4417", 420, "declined", "Declined", "declined", 4]],
      noActivity: ["No transactions yet", "Share your IBAN to get your first payment.", "Share IBAN"], badActivity: ["Couldn't load your activity", "Your money is safe. Try again in a moment."],
      stats: ["Total balance", "Money in", "Money out", "Pending approvals"], ago: "vs 30 days ago", month: "October · vs September", monthShort: "vs Sep", now: "October 2026", waiting: "Transfers waiting for you",
      none: ["", "No money in yet.", "No money out yet.", "Nothing to approve."], noFlow: ["No cash flow yet", "Your first payment in or out shows here.", "Add money"], failed: "Couldn't load this figure",
      cardSpend: "Card spend", noCards: "No card payments this month.", createCard: "Create a card",
      range: "Range", ranges: ["6 months", "12 months"], hidden: "amount hidden",
      balance: "Balance", today: "today", closing: "closing balance", moved: { up: "Up", down: "Down", flat: "No change" }, since: "since 22 Sep", riyals: "riyals",
      parties: "Top counterparties", categories: "Spend by category · October", categoryNames: ["Suppliers", "Payroll", "Advertising", "Travel", "Other"],
      partyNames: ["Nour Trading Co", "Elm Software", "Careem Business", "Google Ads"],
      accounts: "Accounts", accountNames: ["Main account", "Payroll account", "Savings"], saving: "4.1% a year", menu: ["Statement", "Account details"],
      scheme: "By card scheme", branches: "Top branches", branchNames: ["Olaya, Riyadh", "Al Malqa, Riyadh", "Jeddah Corniche"], all: "See all", badSales: ["Couldn't load your sales", "Your payments are safe. Try again in a moment."],
      periods: ["7 days", "30 days", "12 months"], counts: ["Day", "Week", "6 months", "Year"], salesTotal: "Total sales value", pos: "POS", online: "Online", previous: "vs previous period", weeks: ["25 Sep", "2 Oct", "9 Oct", "16 Oct"],
      months: ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"],
      did: (action, account) => `${action} · ${account}`,
    },
    ar: {
      home: "الرئيسية", flow: "التدفق النقدي", sales: "المبيعات", retry: "أعد المحاولة", loading: "جارٍ التحميل", moneyIn: "الوارد", moneyOut: "الصادر", net: "الصافي", total: "الإجمالي",
      company: "خميس العربية للتجارة", initials: "خ", activity: "آخر العمليات",
      rows: [["البيك", "12:41 · مدى \u200e•• 3301", 86.25, "in", "مكتمل", "settled", 1], ["نور للتجارة", "09:30 · الراجحي", 25000, "out", "معلّق", "pending", 2], ["كريم", "08:15 · فيزا \u200e•• 2086", 38.5, "in", "مُسترد", "neutral", 3], ["أمازون", "07:52 · فيزا \u200e•• 4417", 420, "declined", "مرفوض", "declined", 4]],
      noActivity: ["لا توجد عمليات بعد", "شارك الآيبان لاستلام أول دفعة.", "مشاركة الآيبان"], badActivity: ["تعذّر تحميل العمليات", "أموالك في أمان. أعد المحاولة بعد قليل."],
      stats: ["الرصيد الإجمالي", "الوارد", "الصادر", "موافقات معلّقة"], ago: "مقارنة بآخر 30 يوماً", month: "أكتوبر · مقارنة بسبتمبر", monthShort: "مقارنة بسبتمبر", now: "أكتوبر 2026", waiting: "تحويلات بانتظارك",
      none: ["", "لا يوجد وارد بعد.", "لا يوجد صادر بعد.", "لا يوجد ما ينتظر موافقتك."], noFlow: ["لا يوجد تدفق نقدي بعد", "تظهر هنا أول دفعة واردة أو صادرة.", "إضافة أموال"], failed: "تعذّر تحميل هذا الرقم",
      cardSpend: "إنفاق البطاقات", noCards: "لا توجد مدفوعات بالبطاقة هذا الشهر.", createCard: "أنشئ بطاقة",
      range: "المدة", ranges: ["6 أشهر", "12 شهراً"], hidden: "المبلغ مخفي",
      balance: "الرصيد", today: "اليوم", closing: "الرصيد الختامي", moved: { up: "ارتفاع", down: "انخفاض", flat: "بلا تغيير" }, since: "منذ 22 سبتمبر", riyals: "ريال",
      parties: "أعلى الأطراف", categories: "الإنفاق حسب الفئة · أكتوبر", categoryNames: ["الموردون", "الرواتب", "الإعلانات", "السفر", "أخرى"],
      partyNames: ["نور للتجارة", "علم للبرمجيات", "كريم للأعمال", "إعلانات جوجل"],
      accounts: "الحسابات", accountNames: ["الحساب الرئيسي", "حساب الرواتب", "الادخار"], saving: "4.1% سنوياً", menu: ["كشف الحساب", "تفاصيل الحساب"],
      scheme: "حسب نوع البطاقة", branches: "أعلى الفروع", branchNames: ["العليا، الرياض", "الملقا، الرياض", "كورنيش جدة"], all: "عرض الكل", badSales: ["تعذّر تحميل المبيعات", "مدفوعاتك في أمان. أعد المحاولة بعد قليل."],
      periods: ["7 أيام", "30 يوماً", "12 شهراً"], counts: ["يوم", "أسبوع", "6 أشهر", "سنة"], salesTotal: "إجمالي قيمة المبيعات", pos: "نقاط البيع", online: "أونلاين", previous: "مقارنة بالفترة السابقة", weeks: ["25 سبتمبر", "2 أكتوبر", "9 أكتوبر", "16 أكتوبر"],
      months: ["نوفمبر", "ديسمبر", "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر"],
      did: (action, account) => `${action} · ${account}`,
    },
  };

  /* ---------- Example data: every part adds up to the total above it ---------- */

  const MONEY_IN = [412000, 388000, 455000, 430000, 498000, 520000, 476000, 540000, 565000, 512000, 590000, 612000];
  const MONEY_OUT = [365000, 402000, 398000, 421000, 450000, 470000, 488000, 455000, 510000, 530000, 520000, 548200];
  const OPENING = 1164000;
  const ACCOUNTS = [
    { last: "7519", balance: 1284530.2, received: 25000, hold: 18400, iban: "SA0380000000608010167519", icon: "landmark" },
    { last: "2086", balance: 268400, hold: 0, iban: "SA3080000000608010162086", icon: "users" },
    { last: "4410", balance: 520000, hold: 0, iban: "SA4180000000608010164410", icon: "piggy-bank" },
  ];
  const PARTIES = [
    { amount: 25000, trend: "19%", values: [12, 18, 15, 22, 25, 21, 25], tone: "positive" },
    { amount: 12000, trend: "0%", values: [12, 12, 12, 12, 12, 12, 12], tone: "neutral", trendTone: "flat" },
    { amount: 2412.75, trend: "34%", values: [1.1, 1.3, 1.2, 1.6, 1.8, 1.8, 2.4], tone: "negative", trendTone: "down", trendDirection: "up" },
    { amount: 2000, trend: "9%", values: [4, 3.2, 3.8, 2.6, 2.4, 2.2, 2], tone: "positive", trendDirection: "down" },
  ];
  const SPEND = [[268400, "1"], [182000, "2"], [52000, "3"], [28300, "4"], [17500, "muted"]];
  const MONTH_SALES = [842300, 968400, 871200, 858900, 934500, 902700, 961800, 986400, 1021300, 1048200, 1072600, 1110240];
  /* 7 days, 1 month, 3 months, 1 year. The first one is the week inside the Chart card. */
  const PERIODS = [
    { trend: "6.2", total: 288410, average: 52.5, refunds: 1240 },
    { trend: "3.5", values: [268900, 281350, 271580, 288410], labels: (t) => t.weeks, average: 52.1, refunds: 5120 },
    { trend: "8.8", values: MONTH_SALES.slice(-3), labels: (t) => t.months.slice(-3), average: 52.13, refunds: 14860 },
    { trend: "12.4", values: MONTH_SALES, labels: (t) => t.months, average: 51.9, refunds: 52300 },
  ];
  /* The same sales in 6, 7, 12 and 24 bars, for the Bar chart. The 24 hours add up to Thursday, the last bar of the week. */
  const HOURS = [1370, 780, 390, 200, 200, 290, 590, 1170, 1950, 2540, 2930, 3320, 4290, 5070, 4680, 4100, 4490, 5470, 6640, 3910, 2150, 1560, 1170, 775];
  const BARS = {
    24: { trend: "64.4", values: HOURS, average: 52.2 },
    7: { ...PERIODS[0] },
    6: { trend: "15.3", values: MONTH_SALES.slice(-6), labels: (t) => t.months.slice(-6), average: 52 },
    12: { ...PERIODS[3] },
  };
  /* What a Sparkline shows in the Money in tile. October stays the same. Falling and Flat draw the shape of the component,
     and their last 8 months follow it. */
  const RISING = { values: MONEY_IN, trend: "3.7%", tone: "positive", sparkline: { values: MONEY_IN.slice(-7) } };
  const SHAPES = {
    rising: RISING,
    falling: { values: [742000, 755000, 748000, 760000, 762000, 727000, 742000, 687000, 662000, 672000, 627000, 612000], trend: "2.4%", trendTone: "down", tone: "negative", sparkline: { shape: "falling" } },
    flat: { values: [611000, 612500, 611500, 613000, 612000, 614000, 611000, 613000, 612000, 613500, 611500, 612000], trend: "0%", trendTone: "flat", tone: "neutral", sparkline: { shape: "flat" } },
  };
  const BRANCH_SHARES = [83400, 64220, 53380].map((value) => value / 288410);

  /* ---------- What the screens share: the chosen account, and if balances are hidden ---------- */

  const wallet = { hidden: false, account: 0 };
  const views = new Set();
  const FOCUS = [".br-eye", '.list-item[aria-pressed="true"]'];

  /* views holds the parts weakly: a screen that left the page takes its parts with it. */
  function live(className, make) {
    const host = el("div", className);
    const paint = () => {
      const focus = host.contains(document.activeElement) && FOCUS.find((name) => document.activeElement.matches(name.replace(/\[.*/, "")));
      host.replaceChildren(...make());
      if (focus) host.querySelector(focus)?.focus({ preventScroll: true });
    };
    paint();
    host.repaint = paint;
    views.add(new WeakRef(host));
    return host;
  }
  function change(next) {
    Object.assign(wallet, next);
    views.forEach((view) => {
      const host = view.deref();
      if (host?.isConnected) host.repaint();
      else views.delete(view);
    });
  }

  /* ---------- Parts ---------- */

  const heading = (text, end) => {
    const row = el("div", "ft-head");
    row.append(el("h3", "scr-section", text));
    if (end) row.append(end);
    return row;
  };
  const box = (className, ...nodes) => {
    const node = el("div", className);
    node.append(...nodes);
    return node;
  };
  const failure = (lang, [title, body], onAction) => window.createEmptyState({ lang, icon: "circle-alert", title, body, action: T[lang].retry, onAction });
  const bones = (...shapes) => {
    const node = box("db-bones", ...shapes.map((shape) => window.createSkeleton({ shape })));
    node.setAttribute("aria-busy", "true");
    return node;
  };
  const count = { showCurrency: false, whole: true, unit: "" };

  function activity(lang, state, retry) {
    const t = T[lang];
    if (state === "loading") return window.createListSkeleton({ rows: 4, label: t.loading });
    if (state === "empty") return window.createEmptyState({ lang, icon: "arrow-left-right", title: t.noActivity[0], body: t.noActivity[1], action: t.noActivity[2] });
    if (state === "error") return failure(lang, t.badActivity, retry);
    return window.createList({ label: t.activity, items: t.rows.map(([merchant, detail, amount, flow, label, tone, avatar]) => window.createTransactionRow({ merchant, detail, amount, flow, tone: avatar, lang, status: { label, tone } })) });
  }

  /* The four numbers of the month. brief: a shorter caption. short: a tile of the phone, which follows the hidden balance. */
  function tile(lang, index, { state = "default", retry, short = false, brief = short, moneyIn = RISING } = {}) {
    const t = T[lang];
    const spec = [
      { value: 1284530.2, trend: "10.4%", caption: t.ago, sparkline: { values: [1164, 1186, 1172, 1192, 1208, 1236, 1285] } },
      { value: 612000, trend: moneyIn.trend, trendTone: moneyIn.trendTone, caption: brief ? t.monthShort : t.month, sparkline: { ...moneyIn.sparkline, tone: moneyIn.tone } },
      { value: 548200, trend: "5.4%", trendTone: "down", trendDirection: "up", caption: brief ? t.monthShort : t.month, sparkline: { values: MONEY_OUT.slice(-7), tone: "negative" } },
      { value: 6, caption: t.waiting, sparkline: { values: [2, 4, 3, 5, 4, 7, 6], tone: "neutral" } },
    ][index];
    const amount = index === 3 ? count : { masked: short && wallet.hidden, maskedLabel: t.hidden };
    const empty = state === "empty" && index === 0 ? { state: "default", value: 0, trend: "", caption: "", sparkline: undefined } : {};
    const stat = window.createKeyStat({ lang, size: "s", label: t.stats[index], state, amount, ...spec, emptyText: t.none[index], emptyTextAr: t.none[index], errorText: t.failed, errorTextAr: t.failed, actionLabel: t.retry, onAction: retry, ...empty });
    if (state === "empty") stat.querySelector(".button")?.remove();
    const node = card(stat);
    node.classList.add("db-tile");
    return node;
  }

  /* Bars with no amounts, for a phone that hides its balances. */
  function quiet(chart, lang, labels) {
    chart.querySelectorAll(".ch-tip").forEach((tip) => tip.remove());
    chart.querySelectorAll(".ch-bar").forEach((bar, index) => bar.setAttribute("aria-label", `${labels[index]}: ${T[lang].hidden}`));
    return chart;
  }

  const TOP = 800000;
  function flowBars(lang, months, hidden, moneyIn = MONEY_IN) {
    const labels = T[lang].months.slice(-months);
    const values = moneyIn.slice(-months).map((value, index) => ({ in: value / TOP, out: MONEY_OUT.slice(-months)[index] / TOP }));
    const chart = window.createBarChart({ series: "pair", lang, labels, values, scale: TOP, labelEvery: months === 12 ? 3 : 0, axisAmounts: !hidden, muteOthers: true });
    return hidden ? quiet(chart, lang, labels) : chart;
  }

  function flowLegend(lang) {
    const t = T[lang];
    return box("ft-inline", ...[[t.moneyIn, "1"], [t.moneyOut, "inverse"]].map(([label, tone]) => window.createLegendItem({ label, labelAr: label, tone }, { lang, percent: false })));
  }

  function cashFlow(lang, start = 12, received = MONEY_IN) {
    const t = T[lang];
    const sums = el("div", "db-sums");
    const slot = el("div", "db-chart");
    sums.setAttribute("aria-live", "polite");
    function show(months) {
      const [moneyIn, moneyOut] = [received, MONEY_OUT].map((list) => sum(list.slice(-months)));
      sums.replaceChildren(...[[t.moneyIn, moneyIn], [t.moneyOut, moneyOut], [t.net, moneyIn - moneyOut, { signed: true }]].map(([label, value, amount]) => window.createKeyStat({ lang, size: "s", label, value, amount })));
      slot.replaceChildren(flowBars(lang, months, false, received));
    }
    show(start);
    const range = window.createButtonGroup({ kind: "segment", size: "md", label: t.range, value: String(start), options: [6, 12].map((value, index) => ({ value: String(value), label: t.ranges[index] })), onChange: (value) => show(Number(value)) });
    return card(box("ft-head", sums, range), slot, flowLegend(lang));
  }

  const dayName = (lang, index) => (index < 9 ? `${22 + index} ${T[lang].months[10]}` : `${index - 8} ${T[lang].months[11]}`);

  function balance(lang) {
    const t = T[lang];
    const words = el("div", "db-figure");
    const last = 1284530.2;
    function show(index, value = last) {
      const away = index != null;
      const moved = Math.round((value - OPENING) * 100) / 100;
      const way = moved > 0 ? "up" : moved < 0 ? "down" : "flat";
      const line = el("p", "ft-note ft-inline");
      line.append(t.moved[way], ...(moved ? [money(Math.abs(moved), { size: "xs" })] : []), t.since);
      words.replaceChildren(window.createKeyStat({ lang, size: "l", label: away ? `${dayName(lang, index)} · ${t.closing}` : `${t.accountNames[0]} · ${t.today}`, value }), line);
    }
    show();
    const chart = window.createLineChart({ lang, label: `${t.balance}, ${t.closing}`, describe: (index, value) => `${dayName(lang, index)}: ${Math.round(value).toLocaleString("en-US")} ${t.riyals}`, onHover: (index, value) => show(index, value) });
    return card(words, chart);
  }

  function parties(lang, style = "sparkline") {
    const t = T[lang];
    return card(heading(t.parties), box("db-rows", ...PARTIES.map((row, index) => window.createRankedRow({ ...row, lang, label: t.partyNames[index], labelAr: t.partyNames[index], style }))));
  }

  function categories(lang) {
    const t = T[lang];
    return card(heading(t.categories), window.createShareBar({ lang, legend: "list", segments: SPEND.map(([value, tone], index) => ({ label: t.categoryNames[index], labelAr: t.categoryNames[index], value, amount: value, tone })) }));
  }

  /* ---------- Account ---------- */

  const accountOf = (lang) => ({ ...ACCOUNTS[wallet.account], name: T[lang].accountNames[wallet.account] });
  const spaced = (iban) => `${iban.slice(0, 4)} ${iban.slice(4, 8)} •••• ${iban.slice(-4)}`;

  function hero(lang, extra) {
    const { name, last, balance: value, received, hold, iban } = accountOf(lang);
    return window.createBalanceHero({ lang, style: "card", label: `${name} · ${lang === "ar" ? "\u200e" : ""}•• ${last}`, balance: value, received, showTrend: Boolean(received), iban: spaced(iban), ibanFull: iban, masked: wallet.hidden, showOnHold: hold > 0, onHold: hold, onToggle: (hidden) => change({ hidden }), ...extra });
  }

  function accountCard(lang) {
    const t = T[lang];
    const slot = el("div", "db-said");
    slot.setAttribute("role", "status");
    let timer;
    const tell = (action) => {
      clearTimeout(timer);
      slot.replaceChildren(window.createFeedback({ kind: "snackbar", tone: "success", title: t.did(action, accountOf(lang).name) }));
      timer = setTimeout(() => slot.replaceChildren(), 4000);
    };
    const main = live("db-hero", () => {
      const node = hero(lang, { showActions: true });
      const actions = [...node.querySelectorAll(".br-hero-actions > .button")];
      const more = actions.pop();
      actions.forEach((item) => item.addEventListener("click", () => tell(item.textContent.trim())));
      const menu = window.createOverlay({ kind: "menu", open: false, lang, items: [[t.menu[0], "file-text"], [t.menu[1], "info"]], onSelect: tell });
      menu.setAttribute("aria-label", more.getAttribute("aria-label"));
      more.setAttribute("aria-haspopup", "menu");
      more.setAttribute("aria-expanded", "false");
      more.addEventListener("click", () => menu.toggle(more));
      return [node, menu];
    });
    return box("db-stack", main, slot);
  }

  function accountList(lang) {
    const t = T[lang];
    const masked = () => ({ masked: wallet.hidden, maskedLabel: t.hidden });
    const list = live("bk-list", () => [
      window.createList({ items: ACCOUNTS.map(({ last, balance: value, icon }, index) => window.createListItem({
        title: t.accountNames[index], subtitle: `${lang === "ar" ? "\u200e" : ""}•• ${last}${index === 2 ? ` · ${t.saving}` : ""}`, leading: { icon },
        side: money(value, { size: "s", ...masked() }), selected: index === wallet.account, trailing: index === wallet.account ? "check" : "none", onClick: () => change({ account: index }),
      })) }),
    ]);
    const total = live("", () => [window.createKeyStat({ lang, size: "s", layout: "inline", label: t.total, value: sum(ACCOUNTS.map((item) => item.balance)), amount: masked() })]);
    return card(heading(t.accounts), list, total);
  }

  /* ---------- Sales ---------- */

  function chartCard(lang, platform, index, options) {
    const { trend, values, labels, average, refunds, total = sum(values) } = PERIODS[index];
    const top = values && Math.ceil(Math.max(...values) / 200000) * 200000;
    return window.createChartCard({
      ...options, platform, lang, total, trend, period: index, stats: { transactions: Math.round(total / average), average, refunds },
      ...(values ? { values: values.map((value) => ({ height: value / top })), labels: labels(T[lang]), scale: top } : {}),
    });
  }

  function branches(lang, total) {
    const t = T[lang];
    return card(heading(t.branches, window.createLink({ label: t.all })), box("db-rows", ...BRANCH_SHARES.map((share, index) => window.createRankedRow({ lang, label: t.branchNames[index], labelAr: t.branchNames[index], amount: Math.round(share * total), share: Math.round((share / BRANCH_SHARES[0]) * 100) }))));
  }

  /* The sales in 6, 7, 12 or 24 bars. The phone has them in the Chart card, the web in a card of their own under the total. */
  function salesBars(lang, app, count, onCount) {
    const t = T[lang];
    const { trend, values, labels, average, total = sum(values) } = BARS[count];
    const step = count === 24 ? 2000 : 200000;
    const top = values && Math.ceil(Math.max(...values) / step) * step;
    const bars = { count, lang, selected: count === 7 ? 6 : undefined, ...(values ? { values: values.map((value) => ({ height: value / top })), scale: top } : {}), ...(labels ? { labels: labels(t) } : {}) };
    const range = window.createButtonGroup({ kind: "segment", size: "md", block: app, label: t.range, value: String(count), options: [24, 7, 6, 12].map((value, index) => ({ value: String(value), label: t.counts[index] })), onChange: (value) => onCount(Number(value)) });
    const lower = [card(heading(t.scheme), window.createShareBar({ lang })), branches(lang, total)];
    if (app) return [range, window.createChartCard({ ...bars, platform: "app", total, trend, stats: { transactions: Math.round(total / average), average } }), ...lower];
    const figure = window.createKeyStat({ lang, size: "l", label: t.salesTotal, value: total, trend: `${trend}%`, caption: t.previous });
    const legend = box("ft-inline", ...[[t.pos, "1"], [t.online, "2"]].map(([label, tone]) => window.createLegendItem({ label, labelAr: label, tone }, { lang, percent: false })));
    return [card(box("ft-head", figure, range), window.createBarChart(bars), legend), box("bk-split", ...lower)];
  }

  const salesRange = (lang, onChange) => window.createButtonGroup({ kind: "segment", size: "md", label: T[lang].range, value: "0", options: [0, 1, 3].map((value, index) => ({ value: String(value), label: T[lang].periods[index] })), onChange });

  /* The period changes the chart, the total and the branches together. */
  function sales(lang, platform, { count, onCount, selected } = {}) {
    const t = T[lang];
    const app = platform === "app";
    if (count) return salesBars(lang, app, count, onCount);
    const slot = el("div", "ft-slot");
    /* The comparison and the channels stay the same in every period. The branches follow the channels. */
    let filters = {};
    let share = 1;
    function show(index, focus) {
      const { values, total = sum(values) } = PERIODS[index];
      const chart = chartCard(lang, platform, index, { ...filters, selected: index === 0 ? selected : undefined, onPeriod: (next) => show(next, true), onFilter });
      let top = branches(lang, total * share);
      function onFilter(next, part) {
        filters = next;
        share = part;
        const fresh = branches(lang, total * share);
        top.replaceWith(fresh);
        top = fresh;
      }
      const lower = [card(heading(t.scheme), window.createShareBar({ lang })), top];
      slot.replaceChildren(chart, ...(app ? lower : [box("bk-split", ...lower)]));
      if (focus) chart.querySelector('[role="radio"][aria-checked="true"]')?.focus({ preventScroll: true });
    }
    show(0);
    if (!app) return [slot];
    return [salesRange(lang, (value) => show(Number(value))), slot];
  }

  /* ---------- Screens ---------- */

  /* show: what a component page asks for. Sales: count, onCount, selected. Cash flow: shape, and rank for the style of the ranked rows. */
  function webScreen(id, { lang, theme, state = "default", retry, show = {} }) {
    const t = T[lang];
    const head = pageHeader({ lang, crumbs: [t.home, t[id]], title: t[id], note: id === "flow" ? t.now : "" });
    if (id === "home") {
      const main = `${t.accountNames[0]} ${lang === "ar" ? "\u200e" : ""}•• 7519`;
      const top = state === "loading" ? bones("line", "line") : window.createBalanceHeader({ lang, account: main, balance: state === "empty" ? 0 : 1284530.2, trend: state === "empty" ? 0 : 10.4 });
      return web({ lang, theme, body: [top, card(heading(t.activity), box("bk-list", activity(lang, state, retry)))] });
    }
    if (id === "sales") {
      const body = state === "loading" ? [card(bones("line", "line", "block")), box("bk-split", card(bones("line", "block")), card(bones("line", "block")))]
        : state === "empty" ? [window.createChartCard({ platform: "web", state: "empty", lang })]
          : state === "error" ? [card(failure(lang, t.badSales, retry))] : sales(lang, "web", show);
      return web({ lang, theme, active: "pos", body: [head, ...body] });
    }
    const moneyIn = SHAPES[show.shape] || RISING;
    /* One tile fails, the rest of the page still works. */
    const tiles = box("db-tiles", ...[0, 1, 2, 3].map((index) => tile(lang, index, { state: state === "error" && index !== 2 ? "default" : state, retry, brief: true, moneyIn })));
    const body = state === "loading" ? [card(bones("line", "block")), card(bones("line", "block"))]
      : state === "empty" ? [card(window.createEmptyState({ lang, icon: "chart-line", title: t.noFlow[0], body: t.noFlow[1], action: t.noFlow[2] }))]
        : [cashFlow(lang, 12, moneyIn.values), balance(lang), box("bk-split", parties(lang, show.rank), categories(lang))];
    return web({ lang, theme, body: [head, tiles, ...body] });
  }

  /* show: a component page adds the counterparties and the spending, which the phone reaches by scrolling. */
  function phoneFlow(lang, show) {
    const t = T[lang];
    const moneyIn = SHAPES[show?.shape] || RISING;
    const cover = (node) => {
      if (wallet.hidden) node.querySelectorAll(".list-amount").forEach((amount) => amount.replaceWith(money(0, { size: "s", masked: true, maskedLabel: t.hidden })));
      return node;
    };
    return live("ft-slot", () => {
      const net = sum(moneyIn.values.slice(-6)) - sum(MONEY_OUT.slice(-6));
      return [
        box("db-two", tile(lang, 1, { short: true, moneyIn }), tile(lang, 2, { short: true })),
        card(heading(t.ranges[0], box("ft-inline", el("span", "ft-near", t.net), money(net, { size: "s", signed: true, masked: wallet.hidden, maskedLabel: t.hidden }))), flowBars(lang, 6, wallet.hidden, moneyIn.values), flowLegend(lang)),
        ...(show ? [cover(parties(lang, show.rank || "stacked")), cover(categories(lang))] : []),
      ];
    });
  }

  function appScreen(id, { lang, theme, platform, state = "default", retry, show }) {
    const t = T[lang];
    const common = { lang, platform, theme, tabs: "home" };
    const top = state === "loading" ? () => [bones("line", "line")]
      : () => [hero(lang, state === "empty" ? { balance: 0, showTrend: false, showOnHold: false } : {})];
    const header = window.createAccountHeader({ lang, initials: t.initials, company: t.company });
    if (id === "home") return phone({ ...common, body: [header, live("ft-slot", top), card(heading(t.activity), box("bk-list", activity(lang, state, retry)))] });
    if (id === "sales") {
      const body = state === "loading" ? [card(bones("line", "line", "block")), card(bones("line", "block"))]
        : state === "empty" ? [salesRange(lang), window.createChartCard({ platform: "app", state: "empty", lang })]
          : state === "error" ? [card(failure(lang, t.badSales, retry))] : sales(lang, "app", show);
      return phone({ ...common, bar: { type: "large", title: t.sales, back: false }, body });
    }
    const body = state === "loading" ? [box("db-two", tile(lang, 1, { state }), tile(lang, 2, { state })), card(bones("line", "block"))]
      : state === "empty" ? [card(window.createEmptyState({ lang, icon: "chart-line", title: t.noFlow[0], body: t.noFlow[1], action: t.noFlow[2] }))]
        : state === "error" ? [box("db-two", tile(lang, 1, { short: true }), tile(lang, 2, { state, retry }))] : [phoneFlow(lang, show)];
    return phone({ ...common, bar: { type: "standard", title: t.flow }, body: [live("ft-slot", top), ...body] });
  }

  /* On a phone, a tap outside the chart closes its tooltip. */
  document.addEventListener("pointerdown", (event) => {
    document.querySelectorAll('.scr-phone .ch-bar[data-state="selected"]').forEach((bar) => { if (!bar.closest(".ch-cols").contains(event.target)) bar.click(); });
  });

  /* ---------- Page ---------- */

  const NAMES = { home: "Home", flow: "Cash flow", sales: "Sales" };
  const STATES = { default: "Default", loading: "Loading", empty: "No data", error: "Error" };
  const now = () => (["ios", "android"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "web");
  const state = { platform: now(), screen: "flow", state: "default", lang: "en", theme: scroll?.dataset.theme === "dark" ? "dark" : "light" };

  const SNIPPETS = {
    web: {
      home: ["createBalanceHeader({", `  account: "Main account •• 7519",`, "  balance: 1284530.2,", "  trend: 10.4,", `  remember: "hide-balance",`, "  onTopUp: openTopUp,", "  onTransfer: openTransfer,", "});", "", "createList({ items: activity.map(createTransactionRow) });"],
      flow: ["createKeyStat({", `  size: "s",`, `  label: "Money out",`, "  value: 548200,", `  trend: "5.4%",`, `  trendTone: "down",      // bad for the business`, `  trendDirection: "up",   // the number went up`, `  sparkline: { values: lastSevenMonths, tone: "negative" },`, "});", "", "createBarChart({", `  series: "pair",`, "  labels: months,", "  values: flow.map((month) => ({ in: month.in / top, out: month.out / top })),", "  scale: top,", "  axisAmounts: true,", "});", "", "createLineChart({", "  values: closingBalances,", "  low: 300000,", "  high: 1400000,", "  threshold: 340000,", `  label: "Balance",`, "  describe: (index, value) => `${days[index]}: ${value} riyals`,", "});"],
      sales: ["createChartCard({", `  platform: "web",`, "  total: 288410,", `  trend: "6.2",`, "  values, labels,", "  scale: 200000,", "  stats: { transactions: 5494, average: 52.5, refunds: 1240 },", "  onPeriod: (index) => load(index),", "});", "", `createRankedRow({ label: "Olaya, Riyadh", amount: 83400, share: 100 });`],
    },
    ios: {
      home: ["HalaBalanceHero(balance: account.balance, isHidden: $isHidden)", "    .privacySensitive()", "", "List(activity) { transaction in", "    HalaTransactionRow(transaction)", "}", ".redacted(reason: isLoading ? .placeholder : [])", ".refreshable { await reload() }"],
      flow: ["Chart(months) { month in", "    BarMark(", `        x: .value("Month", month.name),`, `        y: .value("Amount", month.moneyIn)`, "    )", `    .foregroundStyle(by: .value("Flow", "Money in"))`, `    .position(by: .value("Flow", "Money in"))`, "", "    BarMark(", `        x: .value("Month", month.name),`, `        y: .value("Amount", month.moneyOut)`, "    )", `    .foregroundStyle(by: .value("Flow", "Money out"))`, `    .position(by: .value("Flow", "Money out"))`, "}", ".chartForegroundStyleScale([", `    "Money in": Color(.chart1),`, `    "Money out": Color(.backgroundInverse),`, "])", ".chartXSelection(value: $selectedMonth)", ".frame(minHeight: 160)"],
      sales: [`Picker("Range", selection: $range) {`, "    ForEach(SalesRange.allCases) { range in", "        Text(range.title).tag(range)", "    }", "}", ".pickerStyle(.segmented)", "", "Chart {", "    ForEach(days) { day in", `        BarMark(x: .value("Day", day.name), y: .value("Sales", day.total))`, "    }", `    RuleMark(y: .value("Average", average))`, "        .lineStyle(StrokeStyle(lineWidth: 1, dash: [4]))", "}", ".frame(minHeight: 160)"],
    },
    android: {
      home: ["var isHidden by rememberSaveable { mutableStateOf(false) }", "", "PullToRefreshBox(isRefreshing = isLoading, onRefresh = onReload) {", "    LazyColumn {", "        item {", "            HalaBalanceHero(", "                balance = account.balance,", "                isHidden = isHidden,", "                onToggle = { isHidden = !isHidden },", "            )", "        }", "        items(activity, key = { it.id }) { HalaTransactionRow(it) }", "    }", "}"],
      flow: ["Row(", "    modifier = Modifier.fillMaxWidth().height(160.dp),", "    verticalAlignment = Alignment.Bottom,", ") {", "    months.forEach { month ->", "        HalaPairBar(", "            month = month,", "            modifier = Modifier", "                .weight(1f)", "                .selectable(selected = month == selected, onClick = { onSelect(month) })", "                .semantics { contentDescription = month.spokenSummary },", "        )", "    }", "}"],
      sales: ["SingleChoiceSegmentedButtonRow {", "    ranges.forEachIndexed { index, item ->", "        SegmentedButton(", "            selected = item == range,", "            onClick = { onRangeChange(item) },", "            shape = SegmentedButtonDefaults.itemShape(index, ranges.size),", "        ) { Text(stringResource(item.title)) }", "    }", "}", "", "HalaChartCard(sales = sales, average = average)"],
    },
  };
  const snippets = () => Object.fromEntries(Object.entries(SNIPPETS).map(([platform, list]) => [platform, list[state.screen].join("\n")]));
  const codeNotes = {
    web: "Bar heights are a share of scale, from 0 to 1. Everything else is an amount.",
    ios: "The charts are Swift Charts. The Hala names are suggested until the iOS library is ready.",
    android: "The Hala names are suggested until the Android library is ready.",
  };

  /* The two screens that show the charts at work, on the Charts page. */
  ["sales", "flow"].forEach((id) => {
    screens.examples[id] = (view) => (view.platform === "web" ? webScreen : appScreen)(id, view);
  });

  screens.samples.dash = (view) => (view.platform === "web" ? fit(webScreen("home", view), 1120) : appScreen("home", view));

  build({
    page: "dash",
    group: ["Patterns", "#card"],
    title: "Data and dashboards",
    updated: "24 Dec 2026",
    lede: "How Hala shows money over time: tiles, charts, accounts and sales.",
    figma: `${FIGMA_FILE}?node-id=7926-121341`,
    source: `${REPO}/documentation/dash.js`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      let timer;

      function draw() {
        api.props.replaceChildren();
        choose(api.props, "Screen", Object.entries(NAMES), state.screen, (value) => { state.screen = value; draw(); });
        choose(api.props, "State", Object.entries(STATES), state.state, (value) => { clearTimeout(timer); state.state = value; draw(); });
        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(
          segment("Platform", [["web", "Web"], ["ios", "iOS"], ["android", "Android"]], state.platform, (value) => { state.platform = value; codeTab.setPlatform(value); draw(); }),
          segment("Language", [["en", "English"], ["ar", "العربية"]], state.lang, (value) => { state.lang = value; draw(); }),
          segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, (value) => { state.theme = value; draw(); }),
        );
        bar.append(tools);
        /* Try again loads for a moment, then works. */
        const retry = () => {
          const show = (next) => {
            state.state = next;
            draw();
            const content = api.stage.querySelector(".scr-content");
            content.tabIndex = -1;
            content.focus({ preventScroll: true });
          };
          show("loading");
          timer = setTimeout(() => {
            if (api.stage.contains(document.activeElement)) show("default");
            else { state.state = "default"; draw(); }
          }, 1200);
        };
        const shot = el("div", "ft-shot");
        shot.append(state.platform === "web" ? fit(webScreen(state.screen, { ...state, retry }), state.screen === "flow" ? 1280 : 1120) : appScreen(state.screen, { ...state, retry }));
        const stage = el("div", "ty-stage ft-stage");
        stage.append(shot);
        api.stage.replaceChildren(bar, stage);
        codeTab.refresh();
      }

      /* Overview */
      const both = (id, title, sub, make) => {
        const block = withId(id, section(title, sub));
        ["en", "ar"].forEach((lang) => {
          const cell = scope(el("div", "bk-both"), lang);
          cell.append(...[].concat(make(lang)));
          block.append(cell);
        });
        return block;
      };
      const two = (make) => ["en", "ar"].map((lang) => scope(box("db-case", make(lang)), lang));

      const tiles = both("dash-kpi", "KPI tiles", "A name, a number, a small chart and the change. The colour says good or bad, the arrow says up or down.", (lang) => box("db-tiles", ...[0, 1, 2, 3].map((index) => tile(lang, index))));
      const failing = (lang) => {
        const host = box("ft-slot", tile(lang, 2, { state: "error", retry }));
        function retry() {
          const next = tile(lang, 2, { state: "loading" });
          next.tabIndex = -1;
          host.replaceChildren(next);
          next.focus({ preventScroll: true });
          setTimeout(() => {
            const done = tile(lang, 2);
            const focus = host.contains(document.activeElement);
            host.replaceChildren(done);
            done.tabIndex = -1;
            if (focus) done.focus({ preventScroll: true });
          }, 1200);
        }
        return host;
      };
      const spendless = (lang) => {
        const t = T[lang];
        const node = card(window.createKeyStat({ lang, size: "s", state: "empty", label: t.cardSpend, emptyText: t.noCards, emptyTextAr: t.noCards, actionLabel: t.createCard }));
        node.classList.add("db-tile");
        return node;
      };
      tiles.append(lines([
        ["Loading", "Grey shapes in the place of the name, the number and the chart.", ...two((lang) => tile(lang, 1, { state: "loading" }))],
        ["No data", "Say why it is empty, and what to do next.", ...two(spendless)],
        ["Error", "Only this tile fails. Try again works here.", ...two(failing)],
      ]));

      const bars = both("dash-bars", "Cash flow", "Green is money in, black is money out. Point at a month, or press it, to read it.", (lang) => cashFlow(lang));
      const line = pair("dash-line", "Balance", "The closing balance of each day. The dashed line is money that will be needed, here the payroll.", balance);
      const parts = both("dash-spark", "Sparkline and share bar", "A sparkline shows a trend in one row. A share bar shows the parts of one total.", (lang) => box("bk-split", parties(lang), categories(lang)));
      const accounts = both("dash-account", "Account", "Hiding the balance hides it everywhere. Choose an account, and the phones below follow.", (lang) => box("bk-split", accountCard(lang), accountList(lang)));

      const modes = { theme: state.theme, platform: state.platform };
      const phones = withId("dash-mobile", section("In the app", "The same blocks in one column, with 6 months instead of 12."));
      const host = el("div", "ft-phones bk-phones");
      phones.append(host);
      const paintPhones = () => host.replaceChildren(...["en", "ar"].flatMap((lang) => ["home", "flow", "sales"].map((id) => box("ft-phone", appScreen(id, { lang, theme: modes.theme, platform: modes.platform === "android" ? "android" : "ios" })))));

      const list = withId("dash-rules", section("Do and don't", ""));
      list.append(dos([
        [true, "Show the number next to every chart. The chart only explains its shape."],
        [false, "Show a percentage without the amount it is about."],
        [true, "Colour a change by good or bad. More money out is red, with an arrow up."],
        [false, "Use a pie or a donut for more than 3 parts. Use a share bar."],
        [true, "Compare the same kind of period, such as October with September."],
        [false, "Use more than two colours in one chart, plus a dashed line."],
        [true, "Start bars at zero. A line can start higher if the page says so."],
        [false, "Animate a chart on every update. Animate it once, when it first shows."],
        [true, "Give every block a loading, an empty and an error state."],
        [false, "Hide the whole page because one block failed."],
      ]));
      panes.overview.append(tiles, bars, line, parts, accounts, phones, list);

      /* Usage */
      const which = section("Which chart", "Start from the question.");
      which.append(table(["To show", "Use"], [
        ["Money in and out for each month", "Bars, in pairs"],
        ["A balance changing over time", "Line"],
        ["A trend inside a tile or a row", "Sparkline"],
        ["The parts of one total", "Share bar"],
        ["One number against a limit", "Progress bar"],
      ]));
      panes.usage.replaceChildren(
        which,
        rows("Parts of a tile", "", [
          ["Name", "One line, in the secondary colour."],
          ["Number", "Hala Mono, with the riyal sign first. A count has no sign."],
          ["Sparkline", "The same period as the change. It has no axis."],
          ["Change", "The percentage, then what it is compared with."],
        ]),
        rows("Order of the page", "", [
          ["First", "The balance, or the one number people come for."],
          ["Then", "The tiles, the charts, and the lists last."],
          ["Hidden balances", "The numbers, the axis and the tooltips are hidden together."],
        ]),
        rows("Charts on a phone", "", [
          ["Period", "6 months on a phone, 12 on the web."],
          ["Tooltip", "A tap shows it. A tap outside closes it."],
          ["Size", "At least 160 pt high, with labels of 11 pt or more."],
          ["Total", "Every chart has its total, so it can be read without the chart."],
          ["Scrolling", "Let people swipe sideways only when the chart does not fit. No pinch to zoom."],
        ]),
      );

      /* Code */
      const codeSection = section("Code", "The screen chosen above.");
      codeSection.append(codeTab);
      panes.code.append(codeSection);

      /* Specs */
      const token = (text) => ({ text, code: true });
      const layout = section("Layout", "");
      layout.append(table(["Item", "Web", "App"], [
        ["Page padding", "32", "16"],
        ["Space between cards", "16 in a row, 24 between rows", "24"],
        ["Card padding", "20", "20, and 16 in a tile"],
        ["Card corner", "20", "20"],
        ["Chart height", "160", "160"],
        ["Months", "12", "6"],
      ]));
      const colours = section("Colours", "");
      colours.append(table(["Item", "Token"], [
        ["Money in, balance", token("--chart-1")],
        ["Money out", token("--background-inverse")],
        ["Parts of a share bar", token("--chart-1 to --chart-4, then --chart-average")],
        ["Dashed line", token("--status-warning-solid")],
        ["Good change", token("--status-success-text")],
        ["Bad change", token("--status-error-text")],
      ]));
      const changes = section("Colour and arrow of a change", "");
      changes.append(table(["Case", "Tone", "Arrow"], [
        ["More money in", "Good", "Up"],
        ["More money out", "Bad", "Up"],
        ["Lower ad cost", "Good", "Down"],
        ["No change", "Neutral", "Dash"],
      ]));
      panes.specs.append(layout, colours, changes);

      /* Accessibility */
      panes.accessibility.append(rows("For screen readers and keyboards", "", [
        ["Bars", "Each month is a button. It is read with money in, money out and the net."],
        ["Line", "One stop with Tab, then the arrow keys move day by day. Home and End go to the first and the last day."],
        ["Sparkline", "Skipped, because the number and the change say the same."],
        ["Change", "The arrow and the words carry the meaning too, not only the colour."],
        ["Hidden amounts", "Read as hidden, never as dots."],
        ["Range", "The new totals are read after the range changes."],
        ["Try again", "The focus stays on the tile while it loads."],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const entries = el("div", "studio-log");
      const entry = el("div");
      const news = el("div");
      const day = el("time", "", "2026-12-24");
      day.dateTime = "2026-12-24";
      news.append(day, el("b", "", "Docs"), el("span", "", "The names under Top counterparties are in the same order as in Figma, and Google Ads is إعلانات جوجل in Arabic."));
      entries.append(news);
      const time = el("time", "", "2026-12-23");
      time.dateTime = "2026-12-23";
      entry.append(time, el("b", "", "Docs"), el("span", "", "Page rebuilt from the real components, now also in Arabic, with Home, Cash flow and Sales screens. The line chart works with the keyboard, and more money out shows an arrow up in red."));
      entries.append(entry);
      log.append(entries);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        state.platform = event.detail.platform;
        state.theme = event.detail.theme === "dark" ? "dark" : "light";
        Object.assign(modes, { theme: state.theme, platform: state.platform });
        codeTab.setPlatform(state.platform);
        draw();
        paintPhones();
      });
      draw();
      paintPhones();
    },
  });
})();
