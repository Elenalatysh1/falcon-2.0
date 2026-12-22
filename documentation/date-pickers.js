(function () {
  const page = document.querySelector('[data-page="date-pickers"]');
  if (!page || !window.createDatePicker || !window.createInput || !window.halaSpecimens) return;
  const { el, matrix, lines } = window.halaSpecimens;

  const mount = (name) => page.querySelector(`[data-dates="${name}"]`);
  const label = (name, note) => {
    const node = el("span", "spec-row", name);
    if (note) node.append(el("small", "", note));
    return node;
  };
  const group = (title, content) => {
    const node = el("div", "dp-group");
    node.append(el("h3", "dp-sub", title), content);
    return node;
  };
  const surface = (node, className) => {
    const card = el("div", className ? `dp-surface ${className}` : "dp-surface");
    card.append(node);
    return card;
  };

  /* Specimens don't take focus or join the tab order. */
  function still(node) {
    node.querySelectorAll("button, input").forEach((control) => { control.tabIndex = -1; });
    return node;
  }

  const calendar = { trailingIcon: "calendar", mono: true };
  const FIELDS = [
    ["Empty",
      { label: "Date of birth", placeholder: "DD/MM/YYYY", hint: "Type or pick", trailingIcon: "calendar", state: "empty" },
      { label: "تاريخ الميلاد", placeholder: "DD/MM/YYYY", hint: "اكتب التاريخ أو اختره", trailingIcon: "calendar", state: "empty" }],
    ["Typing",
      { ...calendar, label: "Date of birth", value: "12/12/19", hint: "Slashes are added for you", state: "focus" },
      { ...calendar, label: "تاريخ الميلاد", value: "12/12/19", hint: "تُضاف الشرطات تلقائياً", state: "focus" }],
    ["Filled",
      { ...calendar, label: "Transfer date", value: "18/10/2026", hint: "Sunday", state: "filled" },
      { ...calendar, label: "تاريخ التحويل", value: "18/10/2026", hint: "الأحد", state: "filled" }],
    ["Error",
      { ...calendar, label: "Transfer date", value: "17/10/2026", hint: "Saturday: banks are closed. Pick Sun–Thu.", state: "error", fill: "error" },
      { ...calendar, label: "تاريخ التحويل", value: "17/10/2026", hint: "السبت: البنوك مغلقة. اختر من الأحد إلى الخميس.", state: "error", fill: "error" }],
    ["Disabled",
      { ...calendar, label: "Statement date", value: "30/09/2026", hint: "Set by the bank", state: "disabled" },
      { ...calendar, label: "تاريخ الكشف", value: "30/09/2026", hint: "يحدده البنك", state: "disabled" }],
    ["Read-only",
      { label: "Account opened", value: "03/03/2024", state: "readonly", mono: true },
      { label: "تاريخ فتح الحساب", value: "03/03/2024", state: "readonly", mono: true }],
  ];

  function field(spec, ar) {
    const node = el("div", "dp-field");
    if (ar) { node.dir = "rtl"; node.lang = "ar"; }
    node.append(createInput({ ...spec }));
    return still(node);
  }

  function fillFields() {
    mount("fields").append(lines([
      ...FIELDS.map(([name, en]) => [label(name), field(en)]),
    ]), group("Arabic", (() => {
      const grid = el("div", "dp-fields");
      FIELDS.forEach(([, , ar]) => grid.append(field(ar, true)));
      return grid;
    })()));
  }

  const CELLS = [
    ["Default", "default", "12", "Available day"],
    ["Hover", "hover", "12", "Web only"],
    ["Today", "today", "15", "Green ring"],
    ["Selected", "selected", "18", "Ink fill"],
    ["Focus", "focus", "19", "Keyboard ring"],
    ["In range", "range", "21", "Between start and end"],
    ["Range start", "range-start", "1", "Ink end on the band"],
    ["Range end", "range-end", "14", "Ink end on the band"],
    ["Past", "past", "9", "Struck through"],
    ["Unavailable", "unavailable", "23", "Weekend or holiday"],
  ];

  function fillCells() {
    const grid = matrix(["Web", "Mobile"], CELLS.map(([name, state, day]) => [name, [state, day]]),
      /* Touch has no hover, so the Mobile cell stays empty. */
      (size, [state, day]) => (state === "hover" && size === "Mobile" ? el("span", "", "–") : createDateCell(state, day, size.toLowerCase())));
    grid.classList.add("dp-matrix");
    grid.querySelectorAll(".spec-row").forEach((row, index) => row.append(el("small", "", CELLS[index][3])));
    mount("cells").append(surface(grid));
  }

  function fillSingle() {
    mount("single").append(lines([
      [label("English", "Schedule a transfer"), createDatePicker({ inline: true })],
      [label("Arabic"), createDatePicker({ inline: true, lang: "ar" })],
    ]));
  }

  function fillRange() {
    mount("range").append(
      lines([
        [label("Closed"), still(createDateRange({ open: false })), still(createDateRange({ open: false, lang: "ar" }))],
        [label("Open", "Ink border, chevron up"), still(openTrigger()), still(openTrigger("ar"))],
      ]),
      group("Panel", createDateRange()),
      group("Panel · Arabic", createDateRange({ lang: "ar" })),
    );
  }

  /* The trigger alone, as it looks while the panel is open. */
  function openTrigger(lang) {
    const node = createDateRange({ lang });
    node.querySelector(".date-range-panel").remove();
    node.dataset.panel = "false";
    return node;
  }

  /* Phones are built from the studio blocks, which load after this script. */
  const modes = { platform: "ios", theme: "light" };
  const scroll = document.querySelector(".docs-scroll");
  if (scroll?.dataset.platform === "android") modes.platform = "android";
  if (scroll?.dataset.theme) modes.theme = scroll.dataset.theme;

  function phone({ view = "sheet", lang = "en", platform, theme }) {
    const node = view === "wheel" ? createDateWheel({ lang }) : createDateSheet({ lang });
    const title = view === "wheel" ? (lang === "ar" ? "بيانات المالك" : "Owner details") : lang === "ar" ? "تحويل جديد" : "New transfer";
    const frame = window.halaStudio.device({ lang, platform, theme }, null, () => ({ title, node }));
    frame.querySelector(".studio-body").classList.add("dp-phone-body");
    return frame;
  }
  window.halaDatePhone = phone;

  const painters = [];
  function host(options) {
    const node = el("div", "dp-phone");
    painters.push(() => node.replaceChildren(phone({ ...options, ...modes })));
    return node;
  }

  /* Two phones side by side need the whole column, so each pair sits under a sub-heading. */
  function fillPhones() {
    const pair = (title, ...phones) => {
      const row = el("div", "dp-phones");
      row.append(...phones);
      return group(title, row);
    };
    mount("mobile").append(
      pair("Date sheet", host({}), host({ lang: "ar" })),
      pair("Date wheel", host({ view: "wheel" }), host({ view: "wheel", lang: "ar" })),
    );
    painters.forEach((paint) => paint());
  }

  function ready() {
    fillFields();
    fillCells();
    fillSingle();
    fillRange();
    fillPhones();
    document.addEventListener("docs:modes", (event) => {
      const { platform, theme } = event.detail;
      modes.platform = platform === "android" ? "android" : "ios";
      modes.theme = theme;
      painters.forEach((paint) => paint());
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
