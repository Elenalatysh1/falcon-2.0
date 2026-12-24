/* Drop down, Usage tab: field states, open menus and contact options as on the Figma board (4140:352). */
(function () {
  const page = document.querySelector('[data-page="dropdown"]');
  if (!page || !window.createSelect || !window.halaSpecimens) return;
  const { el, lines } = window.halaSpecimens;
  const mount = (name) => page.querySelector(`[data-ddn="${name}"]`);

  const data = {
    en: {
      purpose: "Transfer purpose", value: "Supplier payment", helper: "Shown on the receipt", error: "Choose a purpose to continue",
      purposes: ["Salaries", "Supplier payment", "Rent", "Family support", "Investment"], reason: "Not available on your plan",
      bank: "Bank", search: "Type the name or SWIFT", bankHelp: "Type a name or SWIFT code", query: "Ba",
      banks: [["snb", "Saudi National Bank", "NCBKSAJE", "SN"], ["rjhi", "Al Rajhi Bank", "RJHISARI", "RJ"], ["ribl", "Riyad Bank", "RIBLSARI", "RB"], ["sabb", "Saudi Awwal Bank", "SABBSARI", "SA"]],
      branches: "Branches", branchHelp: "Reports include these branches", all: "All branches", clear: "Clear all",
      count: (n, total) => `${n} of ${total} selected`,
      branchList: [["Olaya", "4 POS"], ["Al Malqa", "2 POS"], ["Jeddah Corniche", "3 POS"], ["Khobar Mall", "1 POS"], ["Online store", "0 POS"]],
      contact: "Almarai Supply Co.", iban: "SA44 •••• 8812 · Al Rajhi", beneficiary: "Beneficiary", initials: "AS",
    },
    ar: {
      purpose: "غرض التحويل", value: "دفعة مورّد", helper: "يظهر في الإيصال",
      purposes: ["رواتب", "دفعة مورّد", "إيجار", "دعم عائلي", "استثمار"],
      bank: "البنك", search: "اكتب الاسم أو رمز السويفت", bankHelp: "اكتب الاسم أو رمز السويفت", query: "ال",
      banks: [["snb", "البنك الأهلي السعودي", "NCBKSAJE", "أ"], ["rjhi", "مصرف الراجحي", "RJHISARI", "ر"], ["ribl", "بنك الرياض", "RIBLSARI", "ر"], ["sabb", "البنك السعودي الأول", "SABBSARI", "س"]],
      branches: "الفروع", branchHelp: "التقارير تشمل هذه الفروع", all: "كل الفروع", clear: "مسح الكل",
      count: (n, total) => `${n} من ${total} محددة`,
      branchList: [["العليا", "4 نقاط بيع"], ["الملقا", "نقطتا بيع"], ["كورنيش جدة", "3 نقاط بيع"], ["الخبر مول", "نقطة بيع واحدة"], ["المتجر الإلكتروني", "0 نقاط بيع"]],
      contact: "شركة المراعي للتوريد", iban: "SA44 •••• 8812 · الراجحي", beneficiary: "المستفيد", initials: "م", reason: "غير متاح في باقتك",
    },
  };

  /* Builders shared with the hero in studio.js. */
  function select(extra = {}, lang = "en") {
    const t = data[lang];
    const options = [...t.purposes.map((label, index) => ({ label, value: label, disabled: index === 4, reason: index === 4 ? t.reason : undefined }))];
    return window.createSelect({ kind: "select", label: t.purpose, value: t.value, helper: t.helper, options, ...extra });
  }
  function combobox(extra = {}, lang = "en") {
    const t = data[lang];
    return window.createSelect({
      kind: "combobox", label: t.bank, placeholder: t.search, helper: t.bankHelp, query: t.query, open: true,
      options: t.banks.map(([value, label, code, initials]) => ({ value, label, code, initials })), ...extra,
    });
  }
  function multi(extra = {}, lang = "en") {
    const t = data[lang];
    return window.createSelect({
      kind: "multi", label: t.branches, helper: t.branchHelp, emptyLabel: t.all, clearLabel: t.clear, countLabel: t.count, open: true,
      options: t.branchList.map(([label, meta]) => ({ label, value: label, meta })), value: t.branchList.slice(0, 2).map(([label]) => label), ...extra,
    });
  }
  window.halaDropdownDemo = { data, select, combobox, multi };

  function cell(node, className) {
    const wrap = el("div", `ddn-cell ${className || ""}`.trim());
    wrap.append(node);
    return wrap;
  }

  function arabic(...nodes) {
    const wrap = el("div", "spec-items ddn-arabic");
    wrap.dir = "rtl";
    wrap.lang = "ar";
    nodes.forEach((node) => wrap.append(cell(node)));
    return wrap;
  }

  /* A menu on its own: the four option states of one contact. */
  function contacts(lang) {
    const t = data[lang];
    const items = ["a", "b", "c", "d"].map((value, index) => ({
      value, label: t.contact, code: t.iban, initials: t.initials, disabled: index === 3, reason: index === 3 ? t.reason : undefined,
    }));
    const node = window.createSelect({ kind: "combobox", label: t.beneficiary, options: items, value: "c", inline: true });
    const [first, hover] = node.querySelectorAll(".input-option");
    if (first) delete first.dataset.active;
    if (hover) hover.dataset.active = "true";
    return node;
  }

  mount("states").append(lines([
    ["Placeholder", cell(select({ value: "" }))],
    ["Filled", cell(select())],
    ["Open", cell(select({ open: true, inline: true }), "ddn-field-only")],
    ["Error", cell(select({ value: "Choose a purpose", error: data.en.error }))],
    ["Disabled", cell(select({ disabled: true }))],
  ]));

  mount("menus").append(lines([
    ["Select", cell(select({ open: true, inline: true, helper: data.en.helper }))],
    ["Combobox", cell(combobox({ inline: true }))],
    ["Multi-select", cell(multi({ inline: true }))],
    ["Arabic", arabic(combobox({ inline: true }, "ar"), multi({ inline: true }, "ar"))],
  ]));

  const method = window.createSelect({
    kind: "select",
    label: "Contact method",
    value: "Email",
    options: [
      { label: "Email", value: "Email" },
      { label: "SMS", value: "SMS" },
      { label: "WhatsApp", value: "WhatsApp", disabled: true, reason: "Not available on your plan" },
    ],
  });

  mount("contacts").append(lines([
    ["Contact method", cell(method)],
    ["Contact", cell(contacts("en"), "ddn-menu-only")],
    ["Arabic", arabic(contacts("ar"))],
  ]));
  mount("contacts").querySelectorAll(".ddn-arabic .ddn-cell").forEach((node) => node.classList.add("ddn-menu-only"));
})();
