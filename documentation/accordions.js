(function () {
  const page = document.querySelector('[data-page="accordions"]');
  if (!page || !window.createAccordion) return;

  const faq = [
    ["How long do transfers take?", "Between Hala accounts: instantly. To other Saudi banks: within minutes via sarie. International: 1–3 business days."],
    ["When do POS sales reach my account?", "Next business day by default. With instant settlement, within seconds for 0.2% per transaction."],
    ["Can I set limits for each card?", "Yes. Admins set daily, monthly and per-transaction limits for each card and can change them any time."],
    ["Which documents do I need?", "Your CR, the owner's national ID or Iqama, and the VAT certificate if you are registered."],
  ];

  const anatomy = [
    ["1", "Leading icon (optional)", "An icon tile. Use in settings and cards, not in FAQs."],
    ["2", "Title and subtitle", "The title names the section; the subtitle summarises what is inside."],
    ["3", "Meta (optional)", "A badge or count, e.g. \"3 set\". Updates when content changes."],
    ["4", "Chevron", "On the end, turns 180° when the section opens."],
    ["5", "Content", "Indented to the title. Height animates; never jumps."],
    ["6", "Hit area", "The whole header row is the button."],
  ];

  const states = [
    ["Collapsed", "Default.", { state: "collapsed" }],
    ["Hover", "Web only. Cursor pointer on the whole row.", { state: "hover" }],
    ["Focus", "Keyboard. Enter or Space toggles; arrow keys move between headers.", { state: "focus" }],
    ["Expanded", "aria-expanded is true. A Divided title becomes semibold.", { state: "expanded" }],
    ["Loading", "Content fetched on first open, e.g. card transactions.", { state: "loading" }],
    ["Disabled", "Section not available for this role. Add a reason in the subtitle.", { state: "disabled" }],
  ];

  const mobileSpecs = [
    ["Touch target", "The full row."],
    ["Chevron", "On a circle that turns ink when open, so the open state is clear at a glance."],
    ["Haptics", "Light impact on open and close (iOS UIImpactFeedback, Android CLOCK_TICK)."],
    ["Scrolling", "When a section opens below the fold, scroll so its header stays visible."],
  ];

  const faqAr = [
    ["كم تستغرق التحويلات؟", "بين حسابات هلا: فوراً. إلى البنوك السعودية الأخرى: خلال دقائق عبر سريع."],
    ["متى تصل مبيعات نقاط البيع إلى حسابي؟", "في يوم العمل التالي افتراضياً. مع التسوية الفورية خلال ثوانٍ مقابل 0.2% لكل عملية."],
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function mount(name) {
    return page.querySelector(`[data-accordions="${name}"]`);
  }

  function faqItems(list, openIndex) {
    return list.map(([title, body], index) => ({ title, body, open: index === openIndex }));
  }

  const { matrix, lines, rtl } = window.halaSpecimens;

  function box(node) {
    const wrap = el("div", "ac-box");
    wrap.append(node);
    return wrap;
  }

  function label(name, note) {
    const head = el("span", "spec-row", name);
    if (note) head.append(el("small", "", note));
    return head;
  }

  function arabic(node) {
    return rtl(box(node));
  }

  function cardItems(icons) {
    return [
      {
        title: "Card limits",
        subtitle: "Daily, monthly, per payment",
        meta: "3 set",
        icon: "cards",
        open: true,
        lines: [{ label: "Daily", amount: 5000 }, { label: "Monthly", amount: 20000 }, { label: "Per transaction", amount: 2500 }],
      },
      { title: "Where it works", subtitle: "Online, in store, abroad", icon: "language", lines: [{ label: "Online", value: "On" }, { label: "In store", value: "On" }, { label: "Abroad", value: "Off" }] },
      { title: "Notifications", subtitle: "Push and email", icon: "notifications", lines: [{ label: "Every payment", value: "Push" }, { label: "Declined payment", value: "Push + email" }] },
    ].slice(0, icons);
  }

  function options(names, checked) {
    return names.map((name, index) => ({ label: name, checked: index === checked }));
  }

  function fillAnatomy() {
    const sample = mount("anatomy");
    const frame = createAccordion({ variant: "card", interactive: false, items: [cardItems(1)[0]] });
    const notes = el("div", "ac-notes");
    anatomy.forEach(([n, title, body]) => {
      const row = el("div", "ac-note-row");
      const copy = el("div");
      copy.append(el("strong", "", title), el("span", "", body));
      row.append(el("span", "ac-num", n), copy);
      notes.append(row);
    });
    const split = el("div", "ac-split");
    split.append(frame, notes);
    sample.append(split);
  }

  function fillStates() {
    const root = mount("states");
    const grid = matrix(["Divided", "Card"], states.map(([name, , item]) => [name, item]), (style, item) => {
      const data = style === "Card"
        ? { title: "Card limits", subtitle: "Daily and monthly", meta: "3 set", icon: "cards", lines: [{ label: "Daily", amount: 5000 }] }
        : { title: faq[0][0], body: "Between Hala accounts: instantly. To other Saudi banks: within minutes via sarie." };
      return box(createAccordion({ variant: style.toLowerCase(), interactive: false, items: [{ ...data, ...item }] }));
    });
    grid.querySelectorAll(".spec-row").forEach((head, index) => head.append(el("small", "", states[index][1])));
    const status = (state) => createAccordion({ variant: "compact", interactive: false, items: [{ title: "Status", state, options: options(["Settled", "Pending", "Declined"], 0) }] });
    const statusAr = (state) => createAccordion({ variant: "compact", interactive: false, items: [{ title: "الحالة", state, options: options(["مُسدَّد", "معلّق", "مرفوض"], 0) }] });
    const limitsAr = (state) => createAccordion({ variant: "card", interactive: false, items: [{ title: "حدود البطاقة", subtitle: "يومي وشهري", meta: "3 محددة", icon: "cards", lines: [{ label: "يومي", amount: 5000 }], state }] });
    const questionAr = (state) => createAccordion({ variant: "divided", interactive: false, items: [{ title: faqAr[0][0], body: faqAr[0][1], state }] });
    const arabicRow = (make, names) => rtl(...names.map((state) => box(make(state))));
    root.append(grid, lines([
      [label("Compact", "Collapsed, hover and expanded."), ...["collapsed", "hover", "expanded"].map((state) => box(status(state)))],
      [label("Compact · Arabic"), arabicRow(statusAr, ["collapsed", "hover", "expanded"])],
      [label("Card · Arabic", "Collapsed, loading and disabled."), arabicRow(limitsAr, ["collapsed", "loading", "disabled"])],
      [label("Divided · Arabic", "Collapsed, focus and expanded."), arabicRow(questionAr, ["collapsed", "focus", "expanded"])],
    ]));
  }

  function fillVariants() {
    mount("variants").append(lines([
      [label("Divided", "FAQ and help. One open at a time."), box(createAccordion({ variant: "divided", exclusive: true, items: faqItems(faq, 0) }))],
      [label("Divided · Arabic"), arabic(createAccordion({ variant: "divided", items: faqItems(faqAr, 0) }))],
      [label("Card", "Settings and forms. Several can be open."), box(createAccordion({ variant: "card", exclusive: false, items: cardItems(3) }))],
      [label("Card · Arabic"), arabic(createAccordion({
        variant: "card",
        items: [
          { title: "حدود البطاقة", subtitle: "يومي وشهري ولكل دفعة", meta: "3 محددة", icon: "cards", open: true, lines: [{ label: "يومي", amount: 5000 }, { label: "شهري", amount: 20000 }, { label: "لكل عملية", amount: 2500 }] },
          { title: faqAr[0][0], subtitle: "بين حسابات هلا فوراً", icon: "language", body: faqAr[0][1] },
        ],
      }))],
      [label("Compact", "Filters and sidebars. The header shows how many are selected."), box(createAccordion({
        variant: "compact",
        exclusive: false,
        items: [
          { title: "Status", open: true, options: options(["Settled", "Pending", "Declined"], 0) },
          { title: "Method", options: options(["mada", "Visa", "Apple Pay"], 0) },
          { title: "Branch", options: options(["Olaya", "Al Malqa", "Jeddah Corniche"], -1) },
        ],
      }))],
      [label("Compact · Arabic"), arabic(createAccordion({
        variant: "compact",
        items: [{ title: "الحالة", open: true, options: options(["مُسدَّد", "معلّق", "مرفوض"], 0) }],
      }))],
    ]));
  }

  function fillMobile() {
    const help = createAccordion({ variant: "grouped", exclusive: true, items: faqItems(faq.slice(0, 3), 1) });

    const sheet = el("div", "ac-device");
    const hero = el("div", "ac-hero");
    hero.append(el("span", "ac-avatar", "NT"), el("span", "ac-party", "Nour Trading"), window.createAmount(-25000, { signed: true, size: "xl" }));
    if (window.createBadge) hero.append(createBadge({ label: "Pending approval", tone: "pending", variant: "subtle" }));
    sheet.append(hero, createAccordion({
      variant: "detail",
      exclusive: false,
      items: [
        { title: "Details", meta: "Today, 09:30", open: true, lines: [{ label: "From", value: window.halaSample.account.en }, { label: "To", value: "SA03 •• 6080" }, { label: "Reference", value: "INV-2026-0912" }] },
        { title: "Approvals", meta: "1 of 2", lines: [{ label: "Omar Bakr", value: "Approved" }, { label: "Abdulaziz Ali", value: "Waiting" }] },
        { title: "Fees", meta: window.createAmount(0, { size: "s" }), lines: [{ label: "Transfer fee", value: "Free" }, { label: "VAT", amount: 0 }] },
      ],
    }));

    const help2 = el("div", "ac-device");
    help2.append(el("h3", "", "Help"), el("span", "ac-group-label", "Payments"), help);

    const sheetAr = el("div", "ac-device");
    sheetAr.append(createAccordion({
      variant: "detail",
      items: [{ title: "التفاصيل", meta: "اليوم، 09:30", open: true, lines: [{ label: "من", value: window.halaSample.account.ar }, { label: "إلى", value: "SA03 •• 6080" }, { label: "المرجع", value: "INV-2026-0912" }] }],
    }));
    const groupedAr = el("div", "ac-device");
    groupedAr.append(createAccordion({ variant: "grouped", items: faqItems(faqAr, 0) }));

    mount("mobile").append(lines([
      [label("Grouped", "Help. One open at a time."), help2],
      [label("Grouped · Arabic"), rtl(groupedAr)],
      [label("Detail", "Transaction details. Several can be open."), sheet],
      [label("Detail · Arabic"), rtl(sheetAr)],
    ]));
    mount("mobile-specs").append(lines(mobileSpecs.map(([title, body]) => [title, el("span", "ac-text", body)])));
  }

  fillAnatomy();
  fillStates();
  fillVariants();
  fillMobile();
})();
