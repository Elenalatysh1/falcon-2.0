(function () {
  const page = document.querySelector('[data-page="lists"]');
  if (!page || !window.createListItem) return;

  const DAYS = [
    { en: "Today · 19 Oct", ar: "اليوم · 19 أكتوبر", total: -8463.75, rows: [
      { id: "albaik", merchant: "Al Baik · Olaya", ar: "البيك · العليا", time: "12:41", method: "mada •• 3301", amount: 86.25, flow: "in", status: "Settled", category: "Sales" },
      { id: "almarai", merchant: "Almarai Supply Co.", ar: "شركة المراعي للتوريد", time: "10:05", method: "Transfer", amount: 8250, flow: "out", status: "Pending", category: "Suppliers", ref: "TRF-88213" },
      { id: "stc", merchant: "STC Pay top-up", ar: "شحن STC Pay", time: "09:12", method: "Visa •• 3399", amount: 300, flow: "out", status: "Settled", category: "Wallet" },
    ] },
    { en: "Yesterday · 18 Oct", ar: "أمس · 18 أكتوبر", total: -38.5, rows: [
      { id: "jarir", merchant: "Jarir Bookstore", ar: "مكتبة جرير", time: "18:30", method: "Visa •• 3399", amount: 1249, flow: "declined", status: "Declined", category: "Office" },
      { id: "careem", merchant: "Careem", ar: "كريم", time: "08:44", method: "mada •• 3301", amount: 38.5, flow: "out", status: "Settled", category: "Travel" },
    ] },
  ];
  const TONE = { Pending: "pending", Settled: "settled", Declined: "declined" };
  const STATE_NOTES = {
    Default: "Nothing is happening to the row.",
    Hover: "Web only. The pointer is over the row.",
    Pressed: "Touch and click. The row scales down slightly.",
    Focus: "Keyboard. A ring inside the row.",
    Disabled: "Cannot be opened now. The row stays visible, with everything faded.",
  };
  const AR_STATUS = { Pending: "معلّق", Settled: "مُسدَّد", Declined: "مرفوض" };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function mount(name) {
    return page.querySelector(`[data-lists="${name}"]`);
  }

  function status(row, ar) {
    return { label: ar ? AR_STATUS[row.status] : row.status, tone: TONE[row.status], icon: true };
  }

  /* The way of payment. In Arabic the dots stay on the left of the digits. */
  const methodAr = (row) => row.method.replace("mada", "مدى").replace("Visa", "فيزا").replace("Transfer", "تحويل").replace("••", "\u200e••");

  function method(row, ar) {
    const [name, digits] = (ar ? methodAr(row).replace("\u200e", "") : row.method).split(/ (?=••)/);
    if (!digits) return name;
    const value = el("span", "", `${name} `);
    const number = el("bdi", "", digits);
    number.dir = "ltr";
    value.append(number);
    return value;
  }

  function txRow(row, options = {}) {
    const ar = options.ar;
    return createTransactionRow({
      merchant: ar ? row.ar : row.merchant,
      detail: `${row.time} · ${ar ? methodAr(row) : row.method}`,
      initials: ar ? window.dataTableInitials(row.ar, "ar") : window.companyInitials(row.merchant),
      amount: row.amount,
      flow: row.flow,
      status: row.flow === "in" && options.compact ? null : status(row, ar),
      density: options.compact ? "compact" : "default",
      selected: options.selected,
      state: options.state,
      masked: options.masked,
      key: options.key,
      onClick: options.onClick,
    });
  }

  function dayList(options = {}) {
    const items = [];
    DAYS.forEach((day) => {
      items.push(createListHeader({ label: options.ar ? day.ar : day.en, total: day.total, sticky: options.sticky }));
      day.rows.forEach((row) => items.push(txRow(row, { ...options, selected: options.selected === row.id, key: `tx-${row.id}`, onClick: options.onPick ? () => options.onPick(row) : null })));
    });
    return createList({ label: options.ar ? "العمليات" : "Transactions", items });
  }

  const { el: node, matrix, lines, rtl } = window.halaSpecimens;

  function box(...nodes) {
    const wrap = node("div", "lst-box");
    wrap.append(...nodes);
    return wrap;
  }
  function label(name, note) {
    const head = node("span", "spec-row", name);
    if (note) head.append(node("small", "", note));
    return head;
  }
  const arabic = (...nodes) => rtl(box(...nodes));

  function detail(row, options = {}) {
    const ar = options.ar;
    const day = DAYS[0].rows.includes(row) ? 19 : 18;
    const ref = row.ref || `TX-${row.time.replace(":", "")}-104`;
    return createTransactionDetail({
      merchant: ar ? row.ar : row.merchant,
      initials: ar ? window.dataTableInitials(row.ar, "ar") : window.companyInitials(row.merchant),
      amount: row.amount,
      flow: row.flow,
      status: status(row, ar),
      details: ar ? [
        { label: "التاريخ", value: `${day} أكتوبر 2026، ${row.time}` },
        { label: "طريقة الدفع", value: method(row, true) },
        { label: "الفئة", value: "المبيعات" },
        { label: "المرجع", value: ref, style: "mono" },
      ] : [
        { label: "Date", value: `${day} Oct 2026, ${row.time}` },
        { label: "Method", value: method(row) },
        { label: "Category", value: row.category },
        { label: "Reference", value: ref, style: "mono" },
      ],
      actions: options.actions === false ? null : ar ? ["تنزيل الإيصال", "الإبلاغ عن مشكلة"] : ["Download receipt", "Report a problem"],
    });
  }

  function fillWeb() {
    const host = mount("web");
    let current = DAYS[0].rows[0];
    const listHost = el("div", "lst-web-list");
    const side = el("aside", "lst-web-detail");
    side.setAttribute("aria-live", "polite");
    function paint(motion) {
      const list = dayList({ selected: current.id, onPick: (row) => { current = row; paint(true); focusRow(row.id); } });
      listHost.replaceChildren(list);
      const next = detail(current);
      if (motion) next.dataset.motion = "enter";
      side.replaceChildren(next);
    }
    function focusRow(id) {
      const target = listHost.querySelector(`[data-key="tx-${id}"]`);
      if (target) target.focus();
    }
    paint(false);
    host.append(listHost, side);
  }

  /* A list in a real screen: the phone, the top bar and the tab bar of the app. sheet: { title, node } opens over it. */
  let theme = document.querySelector(".docs-scroll")?.dataset.theme || "light";
  const painters = [];
  function phone(platform, title, body, { lang = "en", type = "standard", tabs, sheet } = {}) {
    const host = el("div", "lst-screen");
    painters.push(() => {
      const frame = window.halaScreens.phone({ lang, platform, theme, background: "primary", tabs, bar: { type, title, back: !tabs }, body: [body()] });
      if (sheet) frame.querySelector(".studio-screen").append(createOverlay({ kind: "sheet", contained: true, open: true, fixed: true, lang, title: sheet.title, content: [sheet.node()] }));
      host.replaceChildren(frame);
    });
    return host;
  }

  function settings(ar) {
    const rows = ar
      ? [["cards", "إعدادات البطاقة", "الحدود والرقم السري والتجميد"], ["bell", "الإشعارات", "المدفوعات والموافقات"], ["users", "الفريق", "6 أعضاء"], ["shield-check", "الأمان", "آخر تسجيل دخول اليوم", "حُدّث قبل يومين"]]
      : [["cards", "Card settings", "Limits, PIN and freeze"], ["bell", "Notifications", "Payments and approvals"], ["users", "Team", "6 members"], ["shield-check", "Security", "Last sign-in today", "Updated 2 days ago"]];
    return createList({
      label: ar ? "الإعدادات" : "Settings",
      divided: true,
      items: rows.map(([glyph, title, subtitle, meta]) => createListItem({ title, subtitle, meta, leading: { icon: glyph }, onClick: () => {} })),
    });
  }

  function fillMobile() {
    const ar = { lang: "ar" };
    mount("mobile").append(lines([
      [label("iOS · Home", "Compact rows"), phone("ios", "Activity", () => dayList({ compact: true }), { type: "large", tabs: "home" })],
      [label("Android · Transactions", "Sticky day headers"), phone("android", "Transactions", () => dayList({ sticky: true }))],
      [label("iOS and Android", "Settings list"), phone("ios", "Settings", () => settings(false)), phone("android", "Settings", () => settings(false))],
      [label("iOS · Transaction detail", "In a bottom sheet"), phone("ios", "Transactions", () => dayList(), { sheet: { title: "Transaction", node: () => detail(DAYS[0].rows[0]) } })],
      [label("Arabic · Transactions"), phone("ios", "العمليات", () => dayList({ ar: true }), ar)],
      [label("Arabic · Settings"), phone("android", "الإعدادات", () => settings(true), ar)],
      [label("Arabic · Transaction detail"), phone("ios", "العمليات", () => dayList({ ar: true }), { ...ar, sheet: { title: "العملية", node: () => detail(DAYS[0].rows[0], { ar: true }) } })],
    ]));
    painters.forEach((paint) => paint());
  }

  function eye(name) {
    return createButton({ label: name, icon: "eye", iconOnly: true, variant: "quiet", size: "sm" });
  }

  function fillComponents() {
    const lead = { icon: "cards" };
    const item = (extra) => createListItem({ title: "Card settings", leading: lead, onClick: () => {}, ...extra });
    const masked = () => createListItem({ title: "Main account", subtitle: "SA03 •• 7519", leading: { icon: "wallet" }, amount: window.halaSample.balance, masked: true, action: eye("Show balance") });
    const product = (extra) => createProductRow({ name: "Croissant", sub: "Butter", price: 18, ...extra });
    const productAr = (extra) => createProductRow({ name: "كرواسون", sub: "زبدة", price: 18, lang: "ar", ...extra });
    const card = (state, ar) => createProductCard({ state, name: ar ? "كرواسون" : "Croissant", sub: ar ? "زبدة" : "Butter", price: 18, lang: ar ? "ar" : "en" });
    const cards = (ar) => {
      const row = node("div", "lst-cards");
      row.append(card("default", ar), card("cart", ar), card("unavailable", ar));
      return row;
    };
    const steppers = (ar) => {
      const row = node("div", "lst-cards");
      const lang = ar ? "ar" : "en";
      row.append(
        createQuantityStepper({ quantity: 1, lang }),
        createQuantityStepper({ quantity: 3, lang }),
        createQuantityStepper({ quantity: 1, min: 1, lang }),
        createQuantityStepper({ quantity: 10, max: 10, lang }),
        createQuantityStepper({ quantity: 2, surface: "raised", lang }),
      );
      return row;
    };
    const facts = (ar) => createDetails(ar ? [
      { label: "طريقة الدفع", value: "تحويل بنكي" },
      { label: "المرجع", value: "TRF-88213", style: "mono" },
      { label: "الرسوم", value: 0, style: "amount" },
      { label: "الإجمالي", value: 8250, style: "total" },
    ] : [
      { label: "Method", value: "Bank transfer" },
      { label: "Reference", value: "TRF-88213", style: "mono" },
      { label: "Fee", value: 0, style: "amount" },
      { label: "Total", value: 8250, style: "total" },
    ]);

    mount("components").append(lines([
      [label("List item", "1 to 3 lines. A chevron, a value or a check at the end."), box(
        item({}),
        item({ subtitle: "Limits, PIN and freeze" }),
        item({ subtitle: "Limits, PIN and freeze", meta: "Updated 2 days ago" }),
        createListItem({ title: "International use", subtitle: "Purchase card", value: "On", leading: { icon: "wallet" } }),
      )],
      [label("List item · status", "One short state, never with a value."), box(
        createListItem({ title: "Qoyod", subtitle: "Accounting", leading: { icon: "file-text" }, status: { label: "Connected", tone: "settled" }, onClick: () => {} }),
        createListItem({ title: "Salla", subtitle: "Online store", leading: { icon: "store" }, status: { label: "Pending", tone: "pending" }, onClick: () => {} }),
        createListItem({ title: "Zid", subtitle: "Online store", leading: { icon: "store" }, status: { label: "Coming soon", tone: "draft" }, onClick: () => {} }),
      )],
      [label("List item · status · Arabic"), arabic(
        createListItem({ title: "قيود", subtitle: "المحاسبة", leading: { icon: "file-text" }, status: { label: "متصل", tone: "settled" }, onClick: () => {} }),
        createListItem({ title: "سلة", subtitle: "متجر إلكتروني", leading: { icon: "store" }, status: { label: "معلّق", tone: "pending" }, onClick: () => {} }),
        createListItem({ title: "زد", subtitle: "متجر إلكتروني", leading: { icon: "store" }, status: { label: "قريباً", tone: "draft" }, onClick: () => {} }),
      )],
      [label("List item · hidden value", "A masked amount with its own button."), box(masked())],
      [label("List item · hidden value · Arabic"), arabic(createListItem({ title: "الحساب الرئيسي", subtitle: "SA03 \u200e•• 7519", leading: { icon: "wallet" }, amount: window.halaSample.balance, masked: true, maskedLabel: "المبلغ مخفي", action: eye("إظهار الرصيد") }))],
      [label("List item · Arabic"), arabic(
        createListItem({ title: "إعدادات البطاقة", subtitle: "الحدود والرقم السري والتجميد", leading: lead, onClick: () => {} }),
        createListItem({ title: "استخدام دولي", subtitle: "بطاقة المشتريات", value: "مفعّل", leading: { icon: "wallet" } }),
      )],
      [label("Transaction row", "In is green with +, Out is primary with −, Declined is struck through and keeps its badge."), box(
        txRow(DAYS[0].rows[1]), txRow(DAYS[0].rows[0]), txRow(DAYS[1].rows[0]),
      )],
      [label("Transaction row · compact", "One line, 48 tall. The Declined badge sits before the amount."), box(
        txRow(DAYS[0].rows[1], { compact: true }), txRow(DAYS[0].rows[0], { compact: true }), txRow(DAYS[1].rows[0], { compact: true }),
      )],
      [label("Transaction row · compact · Arabic"), arabic(
        txRow(DAYS[0].rows[1], { compact: true, ar: true }), txRow(DAYS[0].rows[0], { compact: true, ar: true }), txRow(DAYS[1].rows[0], { compact: true, ar: true }),
      )],
      [label("Transaction row · hidden"), box(txRow(DAYS[0].rows[1], { masked: true }), txRow(DAYS[0].rows[0], { masked: true }))],
      [label("Transaction row · Arabic"), arabic(
        txRow(DAYS[0].rows[1], { ar: true }), txRow(DAYS[0].rows[0], { ar: true }), txRow(DAYS[1].rows[0], { ar: true }),
      )],
      [label("Day header", "Inline, and sticky on long lists."), box(
        createListHeader({ label: "Today · 19 Oct", total: -8463.75 }),
        createListHeader({ label: "Yesterday · 18 Oct", total: -38.5, sticky: true }),
        createListHeader({ label: "Cards" }),
      )],
      [label("Day header · Arabic"), arabic(createListHeader({ label: "اليوم · 19 أكتوبر", total: -8463.75 }), createListHeader({ label: "أمس · 18 أكتوبر", total: -38.5, sticky: true }))],
      [label("Detail row", "Text, mono, amount and total."), box(facts(false))],
      [label("Detail row · Arabic"), arabic(facts(true))],
      [label("Transaction detail", "A transaction once opened: in the Read drawer on web, a bottom sheet on mobile."), box(detail(DAYS[0].rows[0]))],
      [label("Product row · select", "Tick to pick products."), box(product({}), product({ selected: true }), product({ price: 36, oldPrice: 40, unitPrice: 18 }))],
      [label("Product row · cart", "The bin shows at 1, minus above 1."), box(product({ kind: "cart" }), product({ kind: "cart", quantity: 3, price: 54, unitPrice: 18 }))],
      [label("Product row · Arabic"), arabic(productAr({ selected: true }), productAr({ kind: "cart", quantity: 2, price: 36, unitPrice: 18 }))],
      [label("Product card", "Default, in cart, unavailable."), cards(false)],
      [label("Product card · Arabic"), rtl(cards(true))],
      [label("Quantity stepper", "With a lowest value there is no bin. The button that cannot go further is faded."), steppers(false)],
      [label("Quantity stepper · Arabic"), rtl(steppers(true))],
    ]));
  }

  function fillStates() {
    const states = ["Default", "Hover", "Pressed", "Focus", "Disabled"];
    const host = mount("states");
    const grid = matrix(["List item", "Transaction row"], states.map((name) => [name, name.toLowerCase()]), (column, state) => box(
      column === "List item"
        ? createListItem({ title: "Card settings", subtitle: "Limits, PIN and freeze", leading: { icon: "cards" }, state })
        : txRow(DAYS[0].rows[0], { state }),
    ));
    grid.querySelectorAll(".spec-row").forEach((head, index) => head.append(node("small", "", STATE_NOTES[states[index]])));
    const settingAr = (state) => createListItem({ title: "إعدادات البطاقة", subtitle: "الحدود والرقم السري والتجميد", leading: { icon: "cards" }, state });
    host.append(grid, lines([
      [label("Arabic · Hover"), arabic(settingAr("hover"), txRow(DAYS[0].rows[0], { ar: true, state: "hover" }))],
      [label("Arabic · Focus"), arabic(settingAr("focus"), txRow(DAYS[0].rows[0], { ar: true, state: "focus" }))],
      [label("Arabic · Disabled"), arabic(settingAr("disabled"), txRow(DAYS[0].rows[0], { ar: true, state: "disabled" }))],
      [label("Selected", "Pickers. A checked box at the end."), box(createListItem({ title: "Card settings", subtitle: "Limits, PIN and freeze", leading: { icon: "cards" }, state: "selected" }))],
      [label("Selected · Arabic"), arabic(settingAr("selected"))],
      [label("Loading", "Uses Skeleton · List row"), box(createListSkeleton({ rows: 2 }))],
    ]));
  }

  fillWeb();
  /* The screens load after this file. */
  document.addEventListener("DOMContentLoaded", fillMobile);
  document.addEventListener("docs:modes", (event) => {
    if (event.detail.theme === theme) return;
    theme = event.detail.theme;
    painters.forEach((paint) => paint());
  });
  fillComponents();
  fillStates();
})();
