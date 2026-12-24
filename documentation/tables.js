(function () {
  const page = document.querySelector('[data-page="data-tables"]');
  if (!page || !window.createDataTable || !window.createTransactionRow || !window.halaSpecimens) return;
  const { el, matrix, lines } = window.halaSpecimens;

  const { rows: ROWS, table: createTable } = window.halaSample;
  const TONE = { Settled: "settled", Pending: "pending", Processing: "processing", Scheduled: "scheduled", Declined: "declined", Refunded: "refunded" };
  const AR = { Settled: "مُسدَّد", Pending: "معلّق", Declined: "مرفوض", Refunded: "مُسترد" };
  const PICKED = ["albaik-0", "stc-2", "careem-4"];

  const mount = (name) => page.querySelector(`[data-dt="${name}"]`);
  const label = (name, note) => {
    const node = el("span", "spec-row", name);
    if (note) node.append(el("small", "", note));
    return node;
  };
  const surface = (node, className) => {
    const card = el("div", className ? `dtd-surface ${className}` : "dtd-surface");
    card.append(node);
    return card;
  };
  const group = (title, content) => {
    const node = el("div", "dtd-group");
    node.append(el("h3", "dtd-sub", title), content);
    return node;
  };

  /* Specimens don't take focus or join the tab order. */
  function still(node) {
    node.querySelectorAll("button, input").forEach((control) => { control.tabIndex = -1; });
    return node;
  }

  function reviewButton(row, ar) {
    const label = ar ? "مراجعة" : "Review";
    const button = createButton({ label, variant: "secondary", size: "sm" });
    button.setAttribute("aria-label", `${label} ${ar ? row.ar : row.name}`);
    return button;
  }

  function approvals(density, rows = ROWS, lang) {
    const ar = lang === "ar";
    /* The net of the rows that moved money: a declined payment is not counted. */
    const counted = rows.filter((row) => row.status !== "Declined");
    const total = counted.reduce((sum, row) => sum + row.amount, 0);
    return createColumnTable({
      lang,
      label: ar ? "الموافقات" : "Approvals",
      density,
      rows,
      columns: [
        { type: "checkbox" },
        { type: "avatar", label: ar ? "مقدّم الطلب" : "Requester" },
        { type: "date", label: ar ? "تاريخ الطلب" : "Requested", sort: "desc", priority: "tablet" },
        { type: "status", label: ar ? "الحالة" : "Status", priority: "desktop" },
        { type: "amount", label: ar ? "المبلغ" : "Amount" },
        { type: "slot", label: ar ? "الإجراء" : "Action", render: (row) => reviewButton(row, ar), priority: "tablet" },
        { type: "actions", priority: "tablet" },
      ],
      footer: { label: ar ? `الإجمالي · ${counted.length} عمليات` : `Total · ${counted.length} transactions`, total },
    });
  }

  function txRow(row, ar) {
    const declined = row.status === "Declined";
    return createTransactionRow({
      merchant: ar ? row.ar : row.name,
      detail: `${row.time} · ${row.last ? `${ar ? (row.method === "visa" ? "فيزا" : "مدى") : row.method === "visa" ? "Visa" : "mada"} ${ar ? "\u200e" : ""}•• ${row.last}` : ar ? "تحويل بنكي" : "Bank transfer"}`,
      initials: ar ? window.dataTableInitials(row.ar, "ar") : window.dataTableInitials(row.name),
      tone: row.tone,
      amount: Math.abs(row.amount),
      flow: declined ? "declined" : row.amount > 0 ? "in" : "out",
      status: { label: ar ? AR[row.status] || row.status : row.status, tone: TONE[row.status], icon: true },
    });
  }

  function dayList(ar) {
    /* A day's total is the sum of its rows; a declined payment moves no money. */
    const day = (text, rows) => [
      createListHeader({ label: text, total: rows.filter((row) => row.status !== "Declined").reduce((sum, row) => sum + row.amount, 0) }),
      ...rows.map((row) => txRow(row, ar)),
    ];
    const items = [
      ...day(ar ? "اليوم · 19 أكتوبر" : "Today · 19 Oct", ROWS.slice(0, 3)),
      ...day(ar ? "أمس · 18 أكتوبر" : "Yesterday · 18 Oct", ROWS.slice(3, 6)),
    ];
    return createList({ label: ar ? "العمليات" : "Transactions", items, divided: true });
  }

  /* Full tables take the whole column, under a sub-heading, so nothing is cut. */
  function stack(name, groups) {
    mount(name).append(...groups.map(([title, content]) => group(title, content)));
  }

  function fillWeb() {
    stack("web", [
      ["Preset", createTable({})],
      ["Filtered", createTable({ applied: true })],
      ["Arabic", createTable({ lang: "ar", applied: true })],
    ]);
  }

  function fillCustom() {
    stack("custom", [
      ["Default", approvals("default")],
      ["Compact", approvals("compact", ROWS.slice(0, 4))],
      ["Comfortable", approvals("comfortable", ROWS.slice(0, 4))],
      ["Arabic", approvals("default", ROWS.slice(0, 4), "ar")],
    ]);
  }

  function fillWidths() {
    const at = (width) => {
      const frame = el("div", "dtd-frame");
      frame.dataset.width = width;
      frame.append(createTable({ pageSize: 10 }));
      return frame;
    };
    stack("widths", [["Desktop", at("desktop")], ["Tablet", at("tablet")], ["Mobile", at("mobile")]]);
  }

  function fillParts() {
    const host = mount("states");
    const header = (options) => surface(createHeaderCell(options), "dtd-hug");
    host.append(group("Table header cell", lines([
      [label("Default"), header({ label: "Merchant" })],
      [label("Hover", "Web only"), header({ label: "Merchant", state: "hover" })],
      [label("Focus"), header({ label: "Merchant", state: "focus" })],
      [label("Sorted"), header({ label: "Date", sort: "desc" })],
      [label("Align end", "Amounts and numbers"), header({ label: "Amount", align: "end" })],
      [label("Arabic"), Object.assign(header({ label: "التاريخ", sort: "desc" }), { dir: "rtl", lang: "ar" })],
    ])));

    host.append(group("What each state means", lines([
      ["Default", "The rows are ready. One column is sorted, and the newest date comes first."],
      ["Bulk", "At least one row is ticked. The Bulk bar takes the place of the filters."],
      ["Loading", "The rows are on their way. The header and the pages stay."],
      ["Empty", "No row matches the filters. One button clears them."],
      ["Error", "The rows could not load. Try again asks for them once more."],
      ["Cell hover", "Web only. The pointer is on the row."],
      ["Cell selected", "The row is ticked, so every cell in it has the green tint."],
    ].map(([name, text]) => [label(name), el("p", "dtd-meaning", text)]))));

    const types = [["Avatar", "avatar"], ["Two line", "two-line"], ["Text", "text"], ["Date", "date"], ["Status", "status"], ["Amount", "amount"], ["Checkbox", "checkbox"], ["Actions", "actions"], ["Slot", "slot"]];
    const cells = matrix(["Default", "Hover", "Selected"], types, (state, type) => createTableCell({ type, row: ROWS[1], state: state === "Default" ? undefined : state.toLowerCase() }));
    cells.classList.add("dtd-matrix");
    host.append(group("Table cell", surface(cells)));
    const arabicCells = matrix(["الافتراضي", "عند المرور", "محدد"], [["صورة رمزية", "avatar"], ["سطران", "two-line"], ["نص", "text"], ["تاريخ", "date"], ["حالة", "status"], ["مبلغ", "amount"]], (state, type) => createTableCell({ lang: "ar", type, row: ROWS[1], state: { "عند المرور": "hover", محدد: "selected" }[state] }));
    arabicCells.classList.add("dtd-matrix");
    host.append(group("Table cell · Arabic", Object.assign(surface(arabicCells), { dir: "rtl", lang: "ar" })));
    host.append(group("Slot", lines([
      [label("Empty", "Swap it for any component"), createTableCell({ type: "slot" })],
      [label("Button"), createTableCell({ type: "slot", node: reviewButton(ROWS[0]) })],
    ])));

    host.append(group("Bulk bar", lines([
      [label("Selected", "Some rows"), surface(still(createBulkBar({ scope: "selected" })), "dtd-flush")],
      [label("Page", "The header box is ticked"), surface(still(createBulkBar({ count: 25, scope: "page", pageCount: 25, total: 248 })), "dtd-flush")],
      [label("All results", "Every row, across pages"), surface(still(createBulkBar({ count: 248, scope: "all", pageCount: 25, total: 248 })), "dtd-flush")],
      [label("Arabic"), surface(still(createBulkBar({ lang: "ar", count: 25, scope: "page", pageCount: 25, total: 248 })), "dtd-flush")],
    ])));

    [
      ["Loading", createTable({ state: "loading", filters: false })],
      ["Empty", createTable({ state: "empty", filters: false, live: true })],
      ["Error", createTable({ state: "error", filters: false })],
      ["Loading · Arabic", createTable({ lang: "ar", state: "loading", filters: false })],
      ["Empty · Arabic", createTable({ lang: "ar", state: "empty", filters: false })],
      ["Error · Arabic", createTable({ lang: "ar", state: "error", filters: false })],
      ["Bulk · Arabic", createTable({ lang: "ar", selected: PICKED })],
    ].forEach(([title, table]) => host.append(group(title, table)));
  }

  function fillMore() {
    const host = mount("more");
    const split = el("div", "tbl-split");
    split.append(createTeamTable(), createInvoiceTable());
    const phones = el("div", "tbl-phones");
    phones.append(createReviewList(), createTerminalCards(), createStatementTable());
    host.append(createSpendTable(), split, phones);
  }

  /* Phones are built from the studio blocks, which load after this script. */
  const modes = { platform: "ios", theme: "light" };
  const scroll = document.querySelector(".docs-scroll");
  if (scroll?.dataset.platform === "android") modes.platform = "android";
  if (scroll?.dataset.theme) modes.theme = scroll.dataset.theme;

  function phone({ view = "rows", lang = "en", platform, theme }) {
    const node = view === "rows" ? dayList(lang === "ar")
      : createTable({ lang, state: view === "loading" ? "loading" : undefined, filters: view !== "loading" });
    const frame = window.halaStudio.device({ lang, platform, theme }, null, () => ({ title: lang === "ar" ? "العمليات" : "Transactions", node }));
    frame.querySelector(".studio-body").classList.add("dtd-phone-body");
    return frame;
  }
  window.halaTablesPhone = phone;
  window.halaDayList = dayList;

  const painters = [];
  function host(options) {
    const node = el("div", "dtd-phone");
    painters.push(() => node.replaceChildren(phone({ ...options, ...modes })));
    return node;
  }

  function fillPhones() {
    mount("mobile").append(lines([
      [label("Transaction rows", "A simple list, with day headers"), host({}), host({ lang: "ar" })],
      [label("Data table", "When the screen needs filters, bulk actions or pages"), host({ view: "table" }), host({ view: "table", lang: "ar" })],
      [label("Loading"), host({ view: "loading" })],
    ]));
    painters.forEach((paint) => paint());
  }

  /* Every script has run by then: filters, icon tiles and lists are used here. */
  function ready() {
    fillWeb();
    fillCustom();
    fillWidths();
    fillParts();
    fillPhones();
    fillMore();
  }
  if (window.halaStudio) ready();
  else window.addEventListener("DOMContentLoaded", ready);

  document.addEventListener("docs:modes", (event) => {
    modes.platform = event.detail.platform === "android" ? "android" : "ios";
    modes.theme = event.detail.theme;
    painters.forEach((paint) => paint());
  });
})();
