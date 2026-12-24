(function () {
  const page = document.querySelector('[data-page="money-entry"]');
  if (!page || !window.createAmountEntry) return;

  const BALANCE = window.halaSample.balance;
  const RECIPIENTS = [
    { name: "Almarai", nameAr: "المراعي", initials: "AS", initialsAr: "م", tone: 1, account: "SA44 8000 •••• 8812 · Al Rajhi", accountAr: "الراجحي · SA44 8000 •••• 8812" },
    { name: "STC", nameAr: "إس تي سي", initials: "ST", initialsAr: "س", tone: 2, account: "SA03 1000 •••• 2210 · SNB", accountAr: "الأهلي · SA03 1000 •••• 2210" },
    { name: "Khamis", nameAr: "خميس", initials: "KT", initialsAr: "خ", tone: 3, account: "SA61 0500 •••• 0457 · Alinma", accountAr: "الإنماء · SA61 0500 •••• 0457" },
    { name: "Faisal", nameAr: "فيصل", initials: "FA", initialsAr: "ف", tone: 4, account: "SA12 2000 •••• 3391 · Riyad Bank", accountAr: "بنك الرياض · SA12 2000 •••• 3391" },
  ];
  const CONTACTS = {
    en: [
      { value: "almarai-supply", label: "Almarai Supply Co.", code: "SA44 •••• 8812 · Al Rajhi", initials: "AS", mark: "contact" },
      { value: "almarai-restaurants", label: "Almarai Restaurants", code: "SA03 •••• 2210 · SNB", initials: "AR", mark: "contact" },
      { value: "almarai-dairy", label: "Almarai Dairy", code: "SA61 •••• 0457 · Alinma", initials: "AD", mark: "contact" },
    ],
    ar: [
      { value: "almarai-supply", label: "شركة المراعي للتوريد", code: "SA44 •••• 8812 · الراجحي", initials: "م", mark: "contact" },
      { value: "almarai-restaurants", label: "مطاعم المراعي", code: "SA03 •••• 2210 · الأهلي", initials: "م", mark: "contact" },
      { value: "almarai-dairy", label: "المراعي للألبان", code: "SA61 •••• 0457 · الإنماء", initials: "م", mark: "contact" },
    ],
  };
  const T = {
    en: {
      title: "Send money",
      sub: "Pay a supplier or another business from your Hala account.",
      to: "To",
      toValue: "Almarai Supply Co.",
      toHint: "Search by name, IBAN or phone",
      reference: "Reference (optional)",
      referenceHint: "Shown on the receipt",
      draft: "Changes stay a draft until you submit.",
      cancel: "Cancel",
      next: "Continue",
      combobox: "Recipient combobox on web",
      search: "Search by name, IBAN or phone",
    },
    ar: {
      title: "إرسال الأموال",
      sub: "ادفع لمورد أو منشأة أخرى من حسابك في هلا.",
      to: "إلى",
      toValue: "شركة المراعي للتوريد",
      toHint: "ابحث بالاسم أو الآيبان أو رقم الجوال",
      reference: "المرجع (اختياري)",
      referenceHint: "يظهر في الإيصال",
      draft: "تبقى التغييرات مسودة حتى ترسلها.",
      cancel: "إلغاء",
      next: "متابعة",
      combobox: "اختيار المستفيد على الويب",
      search: "ابحث بالاسم أو الآيبان أو رقم الجوال",
    },
  };

  const { el, lines, matrix } = window.halaSpecimens;

  function mount(name) {
    return page.querySelector(`[data-me="${name}"]`);
  }

  const group = (title, ...content) => {
    const node = el("div", "med-group");
    node.append(el("h3", "med-group-title", title), ...content);
    return node;
  };

  /* Specimens don't join the tab order. */
  function still(node) {
    node.querySelectorAll("button, input, a, [tabindex]").forEach((control) => { control.tabIndex = -1; });
    return node;
  }

  function transferForm(lang = "en") {
    const t = T[lang];
    const root = el("div", "med-web");
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    const head = el("div", "med-head");
    head.append(el("h3", "med-title", t.title), el("p", "med-sub", t.sub));

    const card = el("div", "med-card");
    const submit = createButton({ label: t.next, variant: "primary", size: "md" });
    const amount = createAmountEntry({
      value: 1250,
      balance: BALANCE,
      lang,
      onChange: (_, state) => { submit.disabled = state !== "filled"; },
    });
    card.append(
      createInput({ label: t.to, value: t.toValue, leadingIcon: "search", hint: t.toHint }),
      amount,
      createInput({ label: t.reference, value: "INV-2026-1043", hint: t.referenceHint, mono: true }),
    );
    submit.disabled = amount.getState() !== "filled";

    const bar = el("div", "med-bar");
    const actions = el("div", "med-actions");
    actions.append(createButton({ label: t.cancel, variant: "secondary", size: "md" }), submit);
    bar.append(el("span", "med-note", t.draft), actions);
    root.append(head, card, bar);
    return root;
  }

  function combobox(lang = "en") {
    const t = T[lang];
    const panel = el("div", "med-combo");
    panel.lang = lang;
    panel.dir = lang === "ar" ? "rtl" : "ltr";
    const select = createSelect({
      kind: "combobox",
      label: t.to,
      placeholder: t.search,
      query: lang === "ar" ? "المر" : "Alm",
      value: "almarai-supply",
      options: CONTACTS[lang],
    });
    select.dataset.state = "focus";
    panel.append(el("strong", "med-combo-title", t.combobox), select, el("span", "med-hint", t.toHint));
    return panel;
  }

  /* Phones: real screens from the studio device. The app bar follows Figma: Close, title, Done. */
  const modes = { theme: document.querySelector(".docs-scroll")?.dataset.theme || "light" };

  const PHONES = {
    send: { platform: "ios", lang: "en", title: "Send money", body: (lang) => sendMoney(lang), foot: (lang) => sendFoot(lang) },
    pin: { platform: "android", lang: "en", title: "Verify", body: () => pinTop(), foot: () => pinKeys() },
    arabic: { platform: "ios", lang: "ar", theme: "dark", title: "إرسال الأموال", body: (lang) => sendMoney(lang), foot: (lang) => sendFoot(lang) },
  };

  function sendMoney(lang) {
    const body = el("div", "med-screen");
    body.dir = lang === "ar" ? "rtl" : "ltr";
    body.append(
      createRecipientStrip({ recipients: RECIPIENTS, selected: "Almarai", lang }),
      createAmountEntry({ value: 1250, balance: BALANCE, keypad: true, lang }),
    );
    return body;
  }

  function sendFoot(lang) {
    const foot = el("div", "med-foot");
    foot.dir = lang === "ar" ? "rtl" : "ltr";
    const next = createButton({ label: T[lang].next, variant: "primary", size: "lg" });
    next.classList.add("med-wide");
    foot.append(next, createKeypad({ type: "amount", lang }));
    return foot;
  }

  function pinTop() {
    const top = el("div", "med-pin-top");
    const host = el("div", "med-otp");
    host.append(createOtp({
      length: 6,
      value: "482",
      active: 3,
      interactive: false,
      title: "Enter the code",
      description: "Sent by SMS to +966 50 ••• •• 26",
    }));
    const resend = el("p", "med-resend");
    resend.append(document.createTextNode("Didn't get it? Resend in "), el("span", "med-mono", "0:40"));
    top.append(host, resend);
    return top;
  }

  function pinKeys() {
    return createKeypad({ type: "code", style: "keys", label: "Code keypad" });
  }

  function phone(name, theme) {
    const spec = PHONES[name];
    const frame = window.halaStudio.device(
      { lang: spec.lang, platform: spec.platform, theme: spec.theme || theme },
      null,
      () => ({ title: spec.title, node: spec.body(spec.lang), foot: spec.foot(spec.lang) }),
    );
    figmaBar(frame, spec.lang);
    return frame;
  }

  /* The Figma top bar for app screens: Close, title, Done. Also used by the studio phone. */
  function figmaBar(frame, lang) {
    const bar = frame.querySelector(".studio-appbar");
    const title = bar.querySelector("strong");
    const close = createButton({ variant: "ghost", size: "sm", icon: "close", iconOnly: true, ariaLabel: lang === "ar" ? "إغلاق" : "Close" });
    const done = createButton({ label: lang === "ar" ? "تم" : "Done", variant: "ghost", size: "sm", role: "inline" });
    bar.replaceChildren(close, title, done);
    frame.querySelector(".studio-body").classList.add("med-body");
    return frame;
  }
  window.halaMoneyBar = figmaBar;

  const painters = [];
  function host(name) {
    const node = el("div", "med-phone-host");
    node.dataset.view = name;
    painters.push(() => node.replaceChildren(phone(name, modes.theme)));
    return node;
  }

  function fillWeb() {
    const split = el("div", "med-split");
    split.append(transferForm(), combobox());
    mount("web").append(split);
  }

  function fillMobile() {
    mount("mobile").append(
      group("Send money · iOS", host("send")),
      group("Verification code · Android", host("pin")),
      group("Send money · Arabic · iOS · dark", host("arabic")),
    );
  }

  const cellOf = (node, className) => {
    const cell = el("div", className || "med-cell");
    cell.append(node);
    return cell;
  };

  function keyOf(kind, state) {
    return createKey({ kind, digit: "1", state: state === "default" ? "specimen" : state });
  }

  function fillStates() {
    const host = mount("states");

    const pads = matrix(["Plain", "Keys"], [["Amount", "amount"], ["PIN", "pin"], ["Phone", "phone"], ["Code", "code"]], (style, type) => {
      return cellOf(still(createKeypad({ type, style: style.toLowerCase(), label: `${type} keypad, ${style}` })), "med-cell med-pad");
    });

    const keys = matrix(["Default", "Pressed", "Disabled"], [["Digit", "digit"], ["Decimal", "decimal"], ["Delete", "delete"], ["Biometric", "biometric"]], (state, kind) => {
      return cellOf(still(keyOf(kind, state.toLowerCase())), "med-cell med-key");
    });

    const ENTRIES = [["Empty", "", false], ["Filled", 1250, false], ["Warning", 1250, true], ["Error", 1500000, false]];
    const entries = matrix(["English", "Arabic"], ENTRIES.map(([label]) => [label, label]), (column, label) => {
      const [, value, warning] = ENTRIES.find(([name]) => name === label);
      const lang = column === "Arabic" ? "ar" : "en";
      return cellOf(createAmountEntry({ value, balance: BALANCE, lang, ...(warning ? { state: "warning" } : {}) }), "med-cell med-entry");
    });

    const meanings = lines([
      ["Empty", "Nothing typed yet. The 0 is grey."],
      ["Filled", "The amount is inside the balance, so people can continue."],
      ["Warning", "Set by the product, never by typing. Only the caption turns amber."],
      ["Error", "The amount is over the balance. The caption gives the reason and Continue is off."],
    ].map(([name, text]) => [name, el("p", "med-note med-meaning", text)]));

    const chips = lines([["Default", false], ["Selected", true]].map(([label, selected]) => {
      const chip = createButton({ label: "1,000", variant: "ghost", size: "sm", role: "amount", selected });
      chip.prepend(Object.assign(el("span", "list-sar"), { ariaHidden: "true" }));
      return [label, still(chip)];
    }));

    const strips = lines([
      ["English", cellOf(createRecipientStrip({ recipients: RECIPIENTS, selected: "Almarai" }), "med-cell med-strip")],
      ["Arabic", cellOf(createRecipientStrip({ recipients: RECIPIENTS, selected: "Almarai", lang: "ar" }), "med-cell med-strip")],
    ]);

    host.append(
      group("Keypad · Amount, PIN, Phone, Code", pads),
      group("Key", keys),
      group("Amount entry", entries),
      group("What each state means", meanings),
      group("Chip · role amount", chips),
      group("Recipient strip", strips),
    );
  }

  function fillArabic() {
    const split = el("div", "med-split");
    split.append(transferForm("ar"), combobox("ar"));
    mount("arabic").append(split);
  }

  function fillResponsive() {
    const frames = el("div", "med-frames");
    const make = (width, body) => {
      const frame = el("div", "med-frame");
      frame.dataset.width = width;
      frame.append(body);
      return frame;
    };
    const app = () => {
      const body = el("div", "med-app");
      body.append(sendMoney("en"), sendFoot("en"));
      return body;
    };
    const entries = [
      ["desktop", "Web · desktop", () => transferForm()],
      ["tablet", "Send money · iPad app · 760", app],
      ["mobile", "Send money · phone app · 390", app],
    ];
    const groups = entries.map(([width, title, body]) => ({ width, node: group(title, make(width, body())) }));
    function paint(choice) {
      frames.replaceChildren(...groups.filter((item) => choice === "all" || item.width === choice).map((item) => item.node));
    }
    paint("all");
    const switcher = window.createButtonGroup({
      kind: "segment",
      size: "sm",
      label: "Breakpoint",
      options: [{ value: "all", label: "All" }, { value: "desktop", label: "Web" }, { value: "tablet", label: "iPad" }, { value: "mobile", label: "Phone" }],
      value: "all",
      onChange: paint,
    });
    switcher.classList.add("med-switcher");
    mount("responsive").append(switcher, frames);
  }

  function ready() {
    fillWeb();
    fillMobile();
    fillStates();
    fillArabic();
    fillResponsive();
    painters.forEach((paint) => paint());
    document.addEventListener("docs:modes", (event) => {
      modes.theme = event.detail.theme;
      painters.forEach((paint) => paint());
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
