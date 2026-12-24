(function () {
  const page = document.querySelector('[data-page="overlays"]');
  if (!page || !window.createOverlay || !window.halaSpecimens) return;
  const { el, lines } = window.halaSpecimens;

  const mount = (name) => page.querySelector(`[data-overlays="${name}"]`);
  const label = (name, note) => {
    const node = el("span", "spec-row", name);
    if (note) node.append(el("small", "", note));
    return node;
  };
  const box = (className, ...nodes) => {
    const node = el("div", className);
    node.append(...nodes);
    return node;
  };
  const inline = (options) => box("ov-inline", createOverlay({ inline: true, ...options }));

  function fakePage() {
    const fake = el("div", "ov-fake");
    fake.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 6; i += 1) fake.append(el("span", "ov-tile"));
    return fake;
  }

  /* One dialog over a page: it closes and opens again. */
  function modalStage() {
    const stage = el("div", "ov-stage");
    const open = createButton({ label: "Add beneficiary", variant: "primary", size: "md" });
    open.classList.add("ov-opener");
    const modal = createOverlay({ kind: "modal", type: "medium", contained: true, open: true, trigger: open });
    open.addEventListener("click", () => modal.open());
    stage.append(fakePage(), open, modal);
    return stage;
  }

  mount("modal").append(lines([
    [label("Medium", "Open, over the page"), modalStage()],
    [label("Small", "One field"), inline({ kind: "modal", type: "small" })],
    [label("Large", "Longer forms"), inline({ kind: "modal", type: "large", from: window.halaSample.account.en })],
    [label("Error", "The dialog stays open and keeps the typed data"), inline({ kind: "modal", type: "error" })],
    [label("Submitting", "The primary shows a spinner and keeps its width"), inline({ kind: "modal", type: "submitting" })],
    [label("Confirmation", "Closes only by a button"), inline({ kind: "modal", type: "confirm" })],
    [label("Arabic"), box("ov-stack", inline({ kind: "modal", type: "medium", lang: "ar" }), inline({ kind: "modal", type: "confirm", lang: "ar" }))],
    [label("Arabic, all types", "Small, Large, Error and Submitting"), box("ov-stack", ...["small", "large", "error", "submitting"].map((type) => inline({ kind: "modal", type, from: window.halaSample.account.ar, lang: "ar" })))],
  ]));

  const transactions = [
    ["Al Baik · Olaya", 86.25],
    ["Jarir Bookstore", -1249],
    ["Nour Trading", -25000],
    ["Careem", -38.5],
    ["Online store #2041", 420],
    ["STC Pay top-up", -300],
  ];

  function drawerStage() {
    const stage = el("div", "ov-stage ov-stage-tall");
    const list = el("div", "ov-list");
    const drawer = createOverlay({ kind: "drawer", mode: "read", tabs: true, contained: true, open: true });
    drawer.activity.append(el("p", "ov-copy", "No earlier activity on this card today."));
    const title = drawer.querySelector(".overlay-title");
    const figure = drawer.body.querySelector(".overlay-figure");
    transactions.forEach(([merchant, value]) => {
      const row = el("button", "ov-tx");
      row.type = "button";
      row.append(el("span", "", merchant), createAmount(value, { signed: true }));
      row.addEventListener("click", () => {
        [...list.children].forEach((child) => child.removeAttribute("aria-current"));
        row.setAttribute("aria-current", "true");
        title.textContent = merchant;
        figure.replaceChildren(createAmount(value, { signed: true, size: "l" }));
        drawer.open();
      });
      list.append(row);
    });
    stage.append(list, drawer);
    return stage;
  }

  mount("drawer").append(lines([
    [label("Read", "Pick a row to open it"), drawerStage()],
    [label("Edit", "Change the note, then close"), inline({ kind: "drawer", mode: "edit" })],
    [label("Arabic"), inline({ kind: "drawer", mode: "read", lang: "ar" })],
    [label("Arabic, edit"), inline({ kind: "drawer", mode: "edit", lang: "ar" })],
  ]));

  function liveMenu() {
    const row = el("div", "ov-row");
    row.append(el("span", "", "Marketing card •• 4417"));
    const more = createButton({ icon: "more", iconOnly: true, variant: "ghost", size: "sm", ariaLabel: "Card actions" });
    const menu = createOverlay({ kind: "menu", open: false });
    more.setAttribute("aria-haspopup", "menu");
    more.setAttribute("aria-expanded", "false");
    more.addEventListener("click", () => menu.toggle(more));
    row.append(more, menu);
    return row;
  }

  function popover() {
    const pop = el("div", "ov-pop");
    const trigger = createButton({ label: "1 – 14 Oct", variant: "secondary", size: "sm", icon: "collapse", iconPosition: "trailing" });
    const cal = el("div", "ov-cal");
    const chips = el("div", "ov-cal-row");
    [["Today", false], ["This month", true], ["Last 90 days", false]].forEach(([text, on]) => {
      chips.append(createButton({ label: text, variant: on ? "ink" : "secondary", size: "xs" }));
    });
    const days = el("div", "ov-days");
    for (let day = 1; day <= 14; day += 1) {
      const cell = el("span", "ov-day", String(day));
      cell.dataset[day === 1 || day === 14 ? "edge" : "in"] = "true";
      days.append(cell);
    }
    const actions = el("div", "ov-cal-row");
    actions.append(createButton({ label: "Cancel", variant: "secondary", size: "xs" }), createButton({ label: "Apply", variant: "ink", size: "xs" }));
    cal.append(chips, days, actions);
    pop.append(trigger, cal);
    return pop;
  }

  const tip = (options) => {
    const row = box("ov-tip-row", el("span", "", options.lang === "ar" ? "الرصيد المتاح" : "Available balance"), createOverlay({ kind: "tooltip", open: true, ...options }));
    if (options.lang === "ar") {
      row.dir = "rtl";
      row.lang = "ar";
    }
    return row;
  };
  const tipSpace = (placement, node) => {
    const holder = box("ov-tip-space", node);
    holder.dataset.placement = placement;
    return holder;
  };

  mount("pops").append(lines([
    [label("Row menu", "Open it from the row"), liveMenu()],
    [label("Row menu, open", "Destructive action last"), createOverlay({ kind: "menu", inline: true })],
    [label("Tooltip", "Above the icon"), tipSpace("top", tip({}))],
    [label("Tooltip", "Below the icon"), tipSpace("bottom", tip({ placement: "bottom" }))],
    [label("Popover", "Date range"), popover()],
    [label("Arabic"), createOverlay({ kind: "menu", inline: true, lang: "ar" }), tipSpace("top", tip({ lang: "ar" }))],
    [label("Arabic, tooltip below"), tipSpace("bottom", tip({ placement: "bottom", lang: "ar" }))],
  ]));

  /* Phones: a screen from the studio blocks with the overlay on top of it. */
  const phoneHosts = [];
  const scroll = document.querySelector(".docs-scroll");
  const platformNow = () => (scroll?.dataset.platform === "android" ? "android" : "ios");
  const modes = { platform: platformNow(), theme: scroll?.dataset.theme || "light" };

  function behind(lang) {
    const ar = lang === "ar";
    return window.createList({
      divided: true,
      items: (ar
        ? [["البيك", 86.25], ["بنده", -105.7], ["كريم", -38.5], ["كودو", -54]]
        : [["Al Baik", 86.25], ["Panda", -105.7], ["Careem", -38.5], ["Kudu", -54]])
        .map(([merchant, value]) => window.createTransactionRow({ merchant, detail: ar ? "15 أكتوبر" : "15 Oct", amount: Math.abs(value), flow: value > 0 ? "in" : "out" })),
    });
  }

  function phone(options) {
    const host = el("div", "ov-phone");
    const lang = options.lang || "en";
    const paint = () => {
      const state = { lang, platform: modes.platform, theme: modes.theme };
      const frame = window.halaStudio.device(state, null, () => ({ title: lang === "ar" ? "النشاط" : "Activity", node: behind(lang) }));
      const overlay = createOverlay({ contained: true, open: true, fixed: true, ...options });
      overlay.querySelectorAll("button, input").forEach((node) => { if (!node.classList.contains("overlay-handle")) node.tabIndex = -1; });
      frame.querySelector(".studio-screen").append(overlay);
      host.replaceChildren(frame);
    };
    phoneHosts.push(paint);
    return host;
  }

  const freeze = {
    kind: "alert", type: "default", lang: "ar",
    copy: ["تجميد البطاقة؟", "تتوقف العمليات فوراً. يمكنك إلغاء التجميد في أي وقت."],
    actions: ["تجميد البطاقة", "إلغاء"],
  };

  const OWN = window.halaSample;
  function buildPhones() {
    mount("mobile").append(lines([
      [label("Bottom sheet", "Peek for two choices, half for more"), phone({ kind: "sheet", state: "peek", rows: 2, accounts: OWN.accounts.en }), phone({ kind: "sheet", state: "half", rows: 3, pay: true, accounts: OWN.accounts.en })],
      [label("Full height", "All choices, or a partner page"), phone({ kind: "sheet", state: "full", accounts: [...OWN.accounts.en, ["Branch Jeddah", "SA30 •• 7710", 12900]] }), phone({ kind: "sheet", type: "web" })],
      [label("Choices and actions", "A sheet and an action sheet"), phone({ kind: "sheet", type: "methods" }), phone({ kind: "action" })],
      [label("Full-screen modal", "Two steps"), phone({ kind: "fullscreen", step: "details", balance: OWN.balance }), phone({ kind: "fullscreen", step: "review", from: OWN.account.en })],
      [label("Alert dialog", "Default asks, destructive warns that something is lost"), phone({ kind: "alert" }), phone({ kind: "alert", type: "destructive" })],
      [label("Arabic"), phone({ kind: "sheet", state: "half", rows: 3, pay: true, accounts: OWN.accounts.ar, lang: "ar" }), phone({ kind: "action", lang: "ar" })],
      [label("Arabic"), phone(freeze), phone({ kind: "fullscreen", step: "details", balance: OWN.balance, lang: "ar" })],
      [label("Arabic, full height"), phone({ kind: "sheet", state: "full", accounts: [...OWN.accounts.ar, ["فرع جدة", "SA30 •• 7710", 12900]], lang: "ar" }), phone({ kind: "sheet", type: "web", lang: "ar" })],
      [label("Arabic, peek and review"), phone({ kind: "sheet", state: "peek", rows: 2, accounts: OWN.accounts.ar, lang: "ar" }), phone({ kind: "fullscreen", step: "review", from: OWN.account.ar, lang: "ar" })],
      [label("Arabic, choices and alert"), phone({ kind: "sheet", type: "methods", lang: "ar" }), phone({ kind: "alert", type: "destructive", lang: "ar" })],
    ]));
    phoneHosts.forEach((paint) => paint());
  }

  /* The studio blocks load after this script. */
  if (window.halaStudio) buildPhones();
  else window.addEventListener("DOMContentLoaded", buildPhones);

  document.addEventListener("docs:modes", (event) => {
    modes.platform = event.detail.platform === "android" ? "android" : "ios";
    modes.theme = event.detail.theme;
    phoneHosts.forEach((paint) => paint());
  });

  mount("handle").append(lines(["iOS", "Android"].map((name) => {
    const holder = el("div", "ov-handle-demo");
    holder.dataset.platform = name.toLowerCase();
    const handle = el("span", "overlay-handle");
    handle.append(el("span"));
    holder.append(handle);
    return [label(name, name === "iOS" ? "Grabber" : "Drag handle"), holder];
  })));
})();
