/* Specimen layouts shared by component pages: column and row labels once, components in the cells.
   Load before the page scripts that use window.halaSpecimens. */
(function () {
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function matrix(columns, rows, cell) {
    const grid = el("div", "spec-matrix");
    grid.style.setProperty("--cols", columns.length);
    grid.append(el("span"));
    columns.forEach((name) => grid.append(el("span", "spec-matrix-head", name)));
    rows.forEach(([label, value]) => {
      grid.append(el("span", "spec-row", label));
      columns.forEach((name) => grid.append(cell(name, value)));
    });
    return grid;
  }

  /* The label once on the left, the components on the right. A label may be a node. */
  function lines(rows) {
    const list = el("div", "spec-lines");
    rows.forEach(([label, ...items]) => {
      const head = typeof label === "string" ? el("span", "spec-row", label) : label;
      const row = el("div", "spec-items");
      items.forEach((item) => row.append(item));
      list.append(head, row);
    });
    return list;
  }

  function rtl(...nodes) {
    const wrap = el("div", "spec-items");
    wrap.dir = "rtl";
    wrap.lang = "ar";
    nodes.forEach((node) => wrap.append(node));
    return wrap;
  }

  /* A sentence that names an amount: U+20C1 becomes the Riyal sign, in the size and colour of the text. */
  function money(text) {
    const node = document.createDocumentFragment();
    text.split("\u20C1").forEach((part, index) => {
      if (index) {
        const mark = el("span", "list-sar spec-riyal");
        mark.setAttribute("role", "img");
        mark.setAttribute("aria-label", "riyals");
        node.append(mark);
      }
      node.append(part);
    });
    return node;
  }

  window.halaSpecimens = { el, matrix, lines, rtl, money };

  /* The one company of every real screen in these docs, on Monday 19 Oct 2026.
     The components keep the sample of Figma as their default, so a screen passes these values. */
  const PURCHASE = { last: "3399" };
  const OWN = {
    albaik: { status: "Settled", amount: 86.25 },
    almarai: { ar: "شركة المراعي للتوريد", sub: "Supplier invoice", subAr: "فاتورة مورّد", status: "Pending", amount: -8250, ref: "TRF-88213" },
    stc: PURCHASE,
    jarir: { ...PURCHASE, amount: -1249 },
    careem: { amount: -38.5 },
    amazon: PURCHASE,
  };
  const rows = (window.DATA_TABLE_ROWS || []).map((row) => ({ ...row, ...OWN[row.id] }));
  window.halaSample = {
    balance: 1284530.2, trend: 10.4, received: 124.75, iban: "SA03 8000 •••• 7519", today: [2026, 9, 19],
    account: { en: "Main account •• 7519", ar: "الحساب الرئيسي \u200e•• 7519" },
    /* The rows of the Pay from sheet. */
    accounts: {
      en: [["Main account", "SA03 •• 7519", 1284530.2], ["Payroll account", "SA30 •• 2086", 268400], ["Savings", "SA41 •• 4410", 520000]],
      ar: [["الحساب الرئيسي", "SA03 •• 7519", 1284530.2], ["حساب الرواتب", "SA30 •• 2086", 268400], ["الادخار", "SA41 •• 4410", 520000]],
    },
    /* A payment link of the company, for its card and for Scan to pay. */
    payLink: {
      en: { merchant: "Khamis Arabia Trading", initials: "KT", slug: "khamis-64", link: { domain: "hala.link", slug: "khamis-64" } },
      ar: { merchant: "خميس العربية للتجارة", initials: "خ", slug: "khamis-64", link: { domain: "hala.link", slug: "khamis-64" } },
    },
    /* The balance chart has 30 days and ends today. */
    days: { en: ["20 Sep", "27 Sep", "4 Oct", "11 Oct", "19 Oct"], ar: ["20 سبتمبر", "27 سبتمبر", "4 أكتوبر", "11 أكتوبر", "19 أكتوبر"] },
    rows,
    table: (options) => window.createDataTable({ rows, ...options }),
  };
})();
