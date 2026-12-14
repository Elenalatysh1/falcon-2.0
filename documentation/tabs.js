(function () {
  const page = document.querySelector('[data-page="tabs"]');
  if (!page || !window.createTabs || !window.halaSpecimens) return;
  const { lines, matrix } = window.halaSpecimens;

  /* An amount: riyal sign and Hala Mono digits. */
  function money(value) {
    return { amount: value };
  }

  const web = [
    ["Overview", [
      ["Card", "•••• 4821", true],
      ["Holder", "Nour Trading Co."],
      ["Status", "Active"],
      ["Available", money("18,400.00")],
    ]],
    ["Limits", [
      ["Monthly limit", money("25,000.00")],
      ["Per transaction", money("5,000.00")],
      ["Spent this month", money("6,600.00")],
    ]],
    ["Settings", [
      ["Online payments", "On"],
      ["International use", "On"],
      ["ATM withdrawals", "Off"],
    ]],
    ["Activity", [
      ["Oct 21 · Office supplies", money("1,240.00")],
      ["Oct 19 · Cloud hosting", money("3,180.00")],
      ["Oct 14 · Courier", money("2,180.00")],
    ]],
  ];

  const inbox = [
    ["Tasks", 3, [
      ["Approve transfer", "Nour Trading · due today"],
      ["Review invoice", "INV-2041 · due Oct 30"],
      ["Confirm beneficiary", "Al Noor Logistics"],
    ]],
    ["Updates", 4, [
      ["Card limit raised", "Purchase card · today"],
      ["Statement ready", "September 2026"],
      ["Payroll sent", "42 employees"],
      ["New sign-in", "Riyadh · Chrome on Mac"],
    ]],
  ];

  const card = [
    ["Overview", [["Available", money("18,400.00")], ["Status", "Active"]]],
    ["Limits", [["Monthly", money("25,000.00")], ["Per transaction", money("5,000.00")]]],
    ["Settings", [["Online payments", "On"], ["ATM withdrawals", "Off"]]],
  ];

  const states = [
    ["Default", "default"],
    ["Hover", "hover"],
    ["Active", "active"],
    ["Pressed", "pressed"],
    ["Focus", "focus"],
    ["Disabled", "disabled"],
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function mount(name) {
    return page.querySelector(`[data-tabs="${name}"]`);
  }

  function rows(list, kind) {
    const panel = el("div", "tbs-rows");
    panel.dataset.kind = kind || "pairs";
    list.forEach(([label, value, mono]) => {
      const row = el("div", "tbs-row");
      const end = el("span", "tbs-value", typeof value === "string" ? value : "");
      if (value && value.amount) {
        const mark = el("span", "list-sar");
        mark.setAttribute("role", "img");
        mark.setAttribute("aria-label", "riyals");
        end.append(mark, value.amount);
        end.dataset.mono = "true";
      } else if (mono) end.dataset.mono = "true";
      row.append(el("span", "tbs-key", label), end);
      panel.append(row);
    });
    return panel;
  }

  function live(host, fit, label, data, kind) {
    const panels = el("div", "tbs-panels");
    const options = data.map((item) => {
      const list = item[item.length - 1];
      const panel = rows(list, kind);
      panels.append(panel);
      return { label: item[0], count: typeof item[1] === "number" ? item[1] : 0, panel };
    });
    host.append(createTabs({ label, fit, options, value: options[0].label }), panels);
  }

  function arabic(node) {
    const wrap = el("div", "spec-items tbs-arabic");
    wrap.dir = "rtl";
    wrap.lang = "ar";
    wrap.append(node);
    return wrap;
  }

  function cell(node, className) {
    const wrap = el("div", `tbs-cell-box ${className || ""}`.trim());
    wrap.append(node);
    return wrap;
  }

  function webHeader() {
    const box = el("div", "tbs-page");
    box.append(el("span", "tbs-quiet", "Cards · Corporate"), el("span", "tbs-page-title", "Purchase card"));
    live(box, "hug", "Purchase card sections", web);
    box.append(el("span", "tbs-hint", "Arrow keys move between tabs and switch the view. Tab moves into the content."));
    return box;
  }

  function webHeaderArabic() {
    const box = el("div", "tbs-page");
    box.append(el("span", "tbs-page-title", "بطاقة المشتريات"), createTabs({
      label: "أقسام البطاقة",
      options: ["نظرة عامة", "الحدود", "الإعدادات"],
      value: "نظرة عامة",
    }));
    return box;
  }

  function phone(title, label, data, kind) {
    const box = el("div", "tbs-phone");
    box.append(el("span", "tbs-phone-title", title));
    live(box, "fill", label, data, kind);
    return box;
  }

  function phoneArabic() {
    const box = el("div", "tbs-phone");
    box.append(el("span", "tbs-phone-title", "الوارد"), createTabs({
      label: "الوارد",
      fit: "fill",
      options: [{ label: "المهام", count: 3 }, { label: "التحديثات", count: 4 }],
      value: "المهام",
    }));
    return box;
  }

  function stateTab(name, state, label) {
    return createTabs({ label: `${name} tab`, options: [{ label, count: 4 }], state });
  }

  mount("web").append(lines([
    ["Page header", cell(webHeader(), "tbs-wide")],
    ["Arabic", arabic(cell(webHeaderArabic(), "tbs-wide"))],
  ]));

  mount("mobile").append(lines([
    ["With counters", cell(phone("Inbox", "Inbox", inbox, "list"))],
    ["Three views", cell(phone("Purchase card", "Purchase card sections", card))],
    ["Arabic", arabic(cell(phoneArabic()))],
  ]));

  /* One row per language, one column per Figma state. */
  mount("states").append(matrix(
    states.map(([name]) => name),
    [["English", ["Tasks", "en"]], ["Arabic", ["المهام", "ar"]]],
    (name, [label, lang]) => {
      const box = el("div", "tbs-state-cell");
      box.lang = lang;
      box.dir = lang === "ar" ? "rtl" : "ltr";
      box.append(stateTab(name, name.toLowerCase(), label));
      return box;
    },
  ));
})();
