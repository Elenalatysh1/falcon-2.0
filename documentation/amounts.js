(function () {
  const page = document.querySelector('[data-page="amounts"]');
  if (!page || !window.createAmount || !window.createKeyStat || !window.halaSpecimens) return;
  const { el, lines, matrix } = window.halaSpecimens;

  const mount = (name) => page.querySelector(`[data-am="${name}"]`);
  const group = (title, ...content) => {
    const node = el("div", "amd-group");
    node.append(el("h3", "amd-sub", title), ...content);
    return node;
  };
  const stack = (className, ...nodes) => {
    const node = el("div", className);
    node.append(...nodes);
    return node;
  };
  const view = (lang, ...nodes) => {
    const node = stack("amd-view", ...nodes);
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
      balance: "Available balance", balanceCaption: "vs yesterday", sales: "Total sales · 7 days", count: "Transactions",
      previous: "vs previous period", recent: "Recent activity", settled: "Settled", pending: "Pending", total: "Total sales",
      spent: "Spent this month", resets: "resets in 20 days", send: "Send money", activity: "Activity", available: "Available",
      to: "To", account: "SA44 8000 •••• 8812 · Al Rajhi",
    },
    ar: {
      balance: "الرصيد المتاح", balanceCaption: "مقارنة بالأمس", previous: "مقارنة بالفترة السابقة", recent: "آخر العمليات",
      settled: "مُسدَّد", total: "إجمالي المبيعات",
    },
  };

  const ACTIVITY = [
    { name: "Almarai Supply Co.", nameAr: "شركة المراعي للتوريد", detail: "Transfer · 10:42", detailAr: "تحويل · 10:42", initials: "AS", tone: 1, status: "settled", amount: -8250 },
    { name: "POS settlement · Olaya", nameAr: "تسوية نقاط البيع · العليا", detail: "Today · 00:14", detailAr: "اليوم · 00:14", initials: "OL", tone: 3, status: "settled", amount: 21384.5 },
    { name: "STC Business", detail: "SADAD · 25 Feb", initials: "ST", tone: 2, status: "pending", amount: -3120 },
  ];

  function activityRow(row, lang) {
    const t = T[lang];
    const side = el("span", "amd-side");
    side.append(
      window.createBadge({ label: t[row.status], tone: row.status, variant: "subtle", size: "sm", icon: true }),
      window.createAmount(row.amount, { signed: true, size: "s" }),
    );
    return window.createListItem({
      title: lang === "ar" ? row.nameAr : row.name,
      subtitle: lang === "ar" ? row.detailAr : row.detail,
      leading: { initials: lang === "ar" && row.nameAr ? window.dataTableInitials(row.nameAr, lang) : row.initials, tone: row.tone },
      side,
      trailing: "none",
    });
  }

  function activity(lang, picks) {
    const card = el("div", "amd-card");
    card.dir = lang === "ar" ? "rtl" : "ltr";
    card.lang = lang;
    const list = window.createList({ items: (picks || ACTIVITY).map((row) => activityRow(row, lang)) });
    card.append(el("h3", "amd-title", T[lang].recent), list);
    return card;
  }

  function kpi(lang, spec) {
    const card = el("div", "amd-card");
    card.append(window.createKeyStat({ size: "l", lang, trend: "12.4%", ...spec }));
    return card;
  }

  function kpis(lang) {
    const t = T[lang];
    const row = el("div", "amd-kpis");
    row.append(
      kpi(lang, { label: t.balance, value: 45000, caption: t.balanceCaption }),
      kpi(lang, { label: t.sales, value: 288410, trend: "6.2%", caption: t.previous }),
      kpi(lang, { label: t.count, value: 5494, caption: t.previous, amount: { showCurrency: false, whole: true, unit: "" } }),
    );
    return row;
  }

  function fillSizes() {
    mount("sizes").append(lines([
      ["XS", window.createAmount(45000, { size: "xs" })],
      ["S", window.createAmount(45000, { size: "s" })],
      ["M", window.createAmount(45000, { size: "m" })],
      ["L", window.createAmount(45000, { size: "l" })],
      ["XL", window.createAmount(45000, { size: "xl" })],
    ]));
  }

  function fillWeb() {
    mount("web").append(stack("amd-stack", kpis("en"), activity("en")));
  }

  /* Phones: Send money on iOS and Activity on Android. */
  const RECIPIENTS = [
    { initials: "AS", name: "Almarai", tone: 1, account: T.en.account },
    { initials: "ST", name: "STC", tone: 2, account: "SA12 2000 •••• 4410 · Riyad Bank" },
    { initials: "KT", name: "Khamis", tone: 3, account: "SA61 0500 •••• 0457 · Alinma" },
  ];

  function sendBody(lang) {
    const t = T[lang];
    const body = el("div", "amd-screen");
    body.append(window.createRecipientStrip({ recipients: RECIPIENTS, selected: "Almarai", lang, label: t.to }));
    const money = el("div", "amd-send");
    money.dir = lang === "ar" ? "rtl" : "ltr";
    const available = el("div", "amd-available");
    available.append(el("span", "", t.available), window.createAmount(45000, { size: "xs" }));
    money.append(window.createAmount(8250, { size: "xl" }), available);
    body.append(money);
    return body;
  }

  function activityBody(lang) {
    const t = T[lang];
    const body = el("div", "amd-screen");
    body.dir = lang === "ar" ? "rtl" : "ltr";
    const spent = el("div", "amd-spent");
    spent.append(window.createKeyStat({ size: "m", lang, label: t.spent, value: 6400, caption: t.resets }));
    const rows = [
      { merchant: "Olaya POS", detail: "mada •• 3391", icon: "cards", flow: "in", amount: 1240, status: { label: T.en.settled, tone: "settled", icon: true } },
      { merchant: "Web checkout", detail: "Visa •• 8812", icon: "receipt", flow: "in", amount: 389.5, status: { label: T.en.settled, tone: "settled", icon: true } },
      { merchant: "Almarai", detail: "IBAN transfer", icon: "arrow-up", flow: "out", amount: 8250, status: { label: T.en.settled, tone: "settled", icon: true } },
    ];
    const list = window.createList({
      items: [
        ...rows.map((row) => window.createTransactionRow({ ...row, tone: 1 })),
        window.createSkeleton({ shape: "list-row" }),
        window.createSkeleton({ shape: "list-row" }),
      ],
    });
    const card = el("div", "amd-list");
    card.append(list);
    body.append(spent, card);
    return body;
  }

  const PHONES = {
    send: { platform: "android", lang: "en", title: () => T.en.send, body: sendBody },
    activity: { platform: "ios", lang: "en", title: () => T.en.activity, body: activityBody },
  };

  const modes = { theme: document.querySelector(".docs-scroll")?.dataset.theme || "light" };
  function phone(name, theme) {
    const spec = PHONES[name];
    const frame = window.halaStudio.device(
      { lang: spec.lang, platform: spec.platform, theme },
      null,
      () => ({ title: spec.title(), node: spec.body(spec.lang) }),
    );
    frame.querySelector(".studio-body").classList.add("amd-body");
    return still(frame);
  }
  window.halaAmountPhone = phone;

  const painters = [];
  function host(name) {
    const node = el("div", "amd-phone-host");
    node.dataset.view = name;
    painters.push(() => node.replaceChildren(phone(name, modes.theme)));
    return node;
  }

  function fillMobile() {
    mount("mobile").append(
      group("Send money · Android", stack("amd-pair", host("send"))),
      group("Activity · iOS", stack("amd-pair", host("activity"))),
    );
  }

  const STATE_LABELS = [["Default · Show sparkline", "default"], ["Loading", "loading"], ["Empty", "empty"], ["Error", "error"]];

  function keyStat(name, lang) {
    const t = T[lang];
    const base = { size: "m", lang, label: t.total, caption: t.previous };
    if (name === "default") return still(window.createKeyStat({ ...base, value: 1240, trend: "12.4%", sparkline: true }));
    return still(window.createKeyStat({ ...base, state: name }));
  }

  function fillStates() {
    const kinds = lines([
      ["Plain", window.createAmount(45000, { size: "m" })],
      ["Credit", window.createAmount(1240, { size: "m", signed: true })],
      ["Debit", window.createAmount(-8250, { size: "m", signed: true })],
      ["Muted · reversed", window.createAmount(2150, { size: "m", kind: "muted" })],
      ["Declined", window.createAmount(-2150, { size: "m", signed: true, kind: "declined" })],
      ["Masked", window.createAmount(1240, { size: "m", masked: true })],
    ]);
    const currency = lines([
      ["Riyal sign", window.createAmount(45000, { size: "m" })],
      ["USD · $", window.createAmount(1240, { size: "m", currency: "usd" })],
      ["EUR · €", window.createAmount(8250, { size: "m", currency: "eur" })],
    ]);
    const stats = matrix(STATE_LABELS.map(([label]) => label), [["English", "en"], ["Arabic", "ar"]], (column, lang) => {
      const name = STATE_LABELS.find(([label]) => label === column)[1];
      const cell = el("div", "amd-cell");
      cell.append(view(lang, keyStat(name, lang)));
      return cell;
    });
    mount("states").append(group("Amount text kinds", kinds), group("Currency", currency), group("Key stat · size M, stack", stats));
  }

  function fillArabic() {
    const card = el("div", "amd-card");
    card.append(window.createKeyStat({ size: "l", lang: "ar", label: T.ar.balance, value: 45000, trend: "12.4%", caption: T.ar.balanceCaption }));
    const states = el("div", "amd-states");
    states.dir = "rtl";
    ["default", "loading", "empty", "error"].forEach((name) => states.append(view("ar", keyStat(name, "ar"))));
    mount("arabic").append(
      stack("amd-stack", card, activity("ar", [ACTIVITY[0], ACTIVITY[1]])),
      group("Key stat · size M, stack", states),
    );
  }

  function ready() {
    fillSizes();
    fillWeb();
    fillMobile();
    fillStates();
    fillArabic();
    painters.forEach((paint) => paint());
    document.addEventListener("docs:modes", (event) => {
      modes.theme = event.detail.theme;
      painters.forEach((paint) => paint());
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
