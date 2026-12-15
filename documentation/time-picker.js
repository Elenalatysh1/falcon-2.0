(function () {
  const page = document.querySelector('[data-page="time-picker"]');
  if (!page || !window.createTimeSlots || !window.createInput || !window.halaSpecimens) return;
  const { el, lines } = window.halaSpecimens;

  const mount = (name) => page.querySelector(`[data-time="${name}"]`);
  const group = (title, content) => {
    const node = el("div", "tp-group");
    node.append(el("h3", "tp-sub", title), content);
    return node;
  };

  /* Specimens don't take focus or join the tab order. */
  function still(node) {
    node.querySelectorAll("button, input").forEach((control) => { control.tabIndex = -1; });
    return node;
  }

  const clock = { trailingIcon: "clock", mono: true };
  const FIELDS = [
    ["Empty",
      { label: "Opening time", hint: "Riyadh time (GMT+3)", trailingIcon: "clock", state: "empty" },
      { label: "وقت الفتح", hint: "بتوقيت الرياض (GMT+3)", trailingIcon: "clock", state: "empty" }],
    ["Typing",
      { ...clock, label: "Opening time", value: "09:3", hint: "The colon is added for you", state: "focus" },
      { ...clock, label: "وقت الفتح", value: "09:3", hint: "تُضاف النقطتان تلقائيًا", state: "focus" }],
    ["Filled",
      { ...clock, label: "Opening time", value: "09:30 AM", hint: "Riyadh time (GMT+3)", state: "filled" },
      { ...clock, label: "وقت الفتح", value: "09:30 ص", hint: "بتوقيت الرياض (GMT+3)", state: "filled" }],
    ["Error",
      { ...clock, label: "Closing time", value: "08:00 AM", hint: "Must be after the opening time (09:30 AM)", state: "error", fill: "error" },
      { ...clock, label: "وقت الإغلاق", value: "08:00 ص", hint: "يجب أن يكون بعد وقت الفتح (09:30 ص)", state: "error", fill: "error" }],
    ["Disabled",
      { ...clock, label: "Cut-off time", value: "04:00 PM", hint: "Set by the bank", state: "disabled" },
      { ...clock, label: "وقت الإيقاف", value: "04:00 م", hint: "يحدده البنك", state: "disabled" }],
    ["Read-only",
      { label: "Last payroll run", value: "10:42 AM", state: "readonly", mono: true },
      { label: "آخر تشغيل للرواتب", value: "10:42 ص", state: "readonly", mono: true }],
  ];

  function field(spec, ar) {
    const node = el("div", "tp-field-box");
    if (ar) { node.dir = "rtl"; node.lang = "ar"; }
    node.append(createInput({ ...spec }));
    return still(node);
  }

  function fillFields() {
    const grid = el("div", "tp-field-grid");
    FIELDS.forEach(([, , ar]) => grid.append(field(ar, true)));
    mount("states").append(
      lines(FIELDS.map(([name, en]) => [name, field(en)])),
      group("Arabic", grid),
    );
  }

  function pair(...nodes) {
    const row = el("div", "tp-pair");
    row.append(...nodes);
    return row;
  }

  function fillWeb() {
    mount("web").append(
      group("Time slot list", pair(createTimeSlots(), createTimeSlots({ lang: "ar" }))),
      group("Time columns", pair(createTimeColumns(), createTimeColumns({ lang: "ar" }))),
    );
  }

  function fillHours() {
    mount("hours").append(createOpeningHours(), group("Arabic", createOpeningHours({ lang: "ar" })));
  }

  /* Phones are built from the studio blocks, which load after this script. */
  const modes = { theme: "light" };
  const scroll = document.querySelector(".docs-scroll");
  if (scroll?.dataset.theme) modes.theme = scroll.dataset.theme;

  /* The wheel is the iOS picker and the dial is Android's, whatever the page is set to. */
  function phone({ view = "wheel", lang = "en", theme }) {
    const platform = view === "dial" ? "android" : "ios";
    const node = view === "dial" ? createTimeDial({ lang }) : createTimeWheel({ lang });
    const title = lang === "ar" ? "تشغيل الرواتب" : "Schedule payroll";
    const frame = window.halaStudio.device({ lang, platform, theme }, null, () => ({ title, node }));
    frame.querySelector(".studio-body").classList.add(view === "dial" ? "tp-dial-body" : "tp-wheel-body");
    return frame;
  }
  window.halaTimePhone = phone;

  const painters = [];
  function host(options) {
    const node = el("div", "tp-phone-host");
    painters.push(() => node.replaceChildren(phone({ ...options, theme: modes.theme })));
    return node;
  }

  function fillPhones() {
    mount("mobile").append(
      group("Time wheel · iOS", pair(host({}), host({ lang: "ar" }))),
      group("Time dial · Android", pair(host({ view: "dial" }), host({ view: "dial", lang: "ar" }))),
    );
    painters.forEach((paint) => paint());
  }

  function ready() {
    fillFields();
    fillWeb();
    fillHours();
    fillPhones();
    document.addEventListener("docs:modes", (event) => {
      modes.theme = event.detail.theme;
      painters.forEach((paint) => paint());
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
