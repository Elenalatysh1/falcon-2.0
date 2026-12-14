/* Button groups chapter, Usage tab. Sections follow the Figma "Button groups / Board" frame. */
(function () {
  const page = document.querySelector('[data-page="button-groups"]');
  if (!page || !window.createButtonGroup || !window.halaSpecimens) return;
  const { el, matrix, lines, rtl } = window.halaSpecimens;
  const group = window.createButtonGroup;

  const RIYAL = "⃁";

  /* Titles and sentences from the Figma Board. */
  const guide = [
    ["Segmented control", "Switches between views of the same content. One always selected.", "Day · Week · Month"],
    ["Single-choice chips", "Pick one value from a short set. Works like a radio group.", `${RIYAL} 5k · 10k · 25k`],
    ["Filter chips", "Turn several options on or off. Any number, including none.", "mada · Visa · Apple Pay"],
    ["Attached buttons", "Separate actions on one object, grouped to save space.", "Edit · Duplicate · Delete"],
    ["Action pair", "Primary and secondary action at the end of a form or dialog.", "Cancel · Save"],
  ];

  const sizes = [
    ["sm", "Small", "H 32 · 13 px · 72 w", ["Day", "Week", "Month"], "Day", "Chart range", "Chart headers, inside cards and tables."],
    ["md", "Medium", "H 40 · 14 px · 104 w", ["Overview", "Activity", "Statements"], "Activity", "Page section", "Default. Page sections and drawers."],
    ["lg", "Large", "H 48 · 15 px · 130 w", ["Local", "International"], "Local", "Transfer type", "Mobile and key choices, e.g. transfer type."],
  ];

  const amounts = [
    { label: "5k", value: "5,000" },
    { label: "10k", value: "10,000" },
    { label: "25k", value: "25,000" },
    { label: "50k", value: "50,000" },
    { label: "Custom", value: "custom" },
  ];

  const methods = ["mada", "Visa", "Mastercard", "Apple Pay", "STC Pay", "Tap on Phone"];

  const views = [
    { label: "Bar chart", value: "bar", icon: "bar-chart" },
    { label: "Line chart", value: "line", icon: "line-chart" },
    { label: "Table", value: "table", icon: "category" },
  ];

  const bars = [40, 62, 48, 80, 56, 90, 70, 84];

  const formats = [
    { label: "PDF", value: "PDF", description: "Statement layout, signed" },
    { label: "CSV", value: "CSV", description: "For Excel and accounting" },
    { label: "MT940", value: "MT940", description: "For ERP import" },
  ];

  const arabicFormats = [
    { label: "PDF", value: "PDF", description: "تنسيق الكشف، موقّع" },
    { label: "CSV", value: "CSV", description: "لبرنامج Excel والمحاسبة" },
    { label: "MT940", value: "MT940", description: "للاستيراد في نظام ERP" },
  ];

  const pairs = [
    ["Form or dialog", [
      { label: "Cancel", variant: "secondary" },
      { label: "Save changes", variant: "primary" },
    ]],
    ["Destructive confirmation", [
      { label: "Keep card", variant: "secondary" },
      { label: "Freeze card", variant: "destructive" },
    ]],
    ["Drawer with approval", [
      { label: "Reject", variant: "secondary" },
      { label: "Approve", variant: "ink" },
    ]],
    ["Multi-step flow", [
      { label: "Save draft", variant: "ghost" },
      { label: "Back", variant: "secondary" },
      { label: "Continue", variant: "primary" },
    ]],
  ];

  const mobilePair = (second) => [
    { label: "Confirm transfer", variant: "primary" },
    { label: "Cancel", variant: second },
  ];

  const transfers = [
    ["Local", "To any Saudi bank", "Arrives within minutes via sarie."],
    ["International", "SWIFT, 40+ currencies", "Arrives in 1–3 business days."],
    ["Own", "Between your accounts", "Instant and free."],
  ];

  /* Riyal sign + Hala Mono digits, the same markup the studio uses. */
  function money(value) {
    const node = el("span", "studio-amount");
    const mark = el("span", "list-sar");
    mark.setAttribute("aria-hidden", "true");
    node.append(mark, document.createTextNode(value));
    return node;
  }

  function mount(name) {
    return page.querySelector(`[data-button-groups="${name}"]`);
  }

  function rowLabel(title, ...notes) {
    const label = el("span", "spec-row", title);
    notes.forEach((note) => label.append(el("small", "", note)));
    return label;
  }

  function stack(...nodes) {
    const wrap = el("div", "grp-stack");
    nodes.forEach((node) => wrap.append(node));
    return wrap;
  }

  function fillGuide() {
    const root = mount("guide");
    guide.forEach(([title, copy, example]) => {
      const card = el("div", "grp-guide-card");
      card.append(el("strong", "", title), el("p", "", copy), el("span", "grp-example", example));
      root.append(card);
    });
  }

  function fillSegment() {
    const root = mount("segment");
    const rows = sizes.map(([size, name, spec, labels, value, label, use]) => [
      rowLabel(name, spec, use),
      group({ kind: "segment", size, label, options: labels, value }),
    ]);
    rows.push([
      rowLabel("Segmented · Arabic"),
      rtl(group({ kind: "segment", size: "md", label: "قسم الصفحة", options: ["نظرة عامة", "النشاط", "الكشوفات"], value: "نظرة عامة" })),
    ]);
    root.append(lines(rows));
  }

  function fillStates() {
    const names = ["Default", "Hover", "Focus", "Pressed", "Disabled"];
    const states = matrix(names, [["Segment states", ""]], (name) => {
      const key = name.toLowerCase();
      return group({ kind: "segment", size: "sm", label: `${name} segment`, options: ["Day", "Week"], value: "Day", state: key === "default" ? "" : key });
    });
    mount("states").append(states);
  }

  function fillChips() {
    const root = mount("chips");

    const readout = el("span", "grp-amount");
    const amount = (value) => {
      readout.replaceChildren(money(value === "custom" ? "—" : value));
    };
    amount("10,000");
    const amountChips = group({ kind: "choice", label: "Monthly card limit", options: amounts, value: "10,000", onChange: amount });

    const count = el("span", "grp-quiet");
    const paintCount = (values) => {
      count.textContent = values.length ? `Payment methods · ${values.length} selected` : "Payment methods · all";
    };
    const filters = group({ kind: "filter", label: "Payment methods", options: methods, value: ["mada", "Visa"], onChange: paintCount });
    paintCount(["mada", "Visa"]);

    const viewLabel = el("span", "grp-quiet");
    const chart = el("div", "grp-chart");
    bars.forEach((height) => {
      const bar = el("span", "grp-bar");
      bar.style.height = `${height}%`;
      bar.dataset.height = String(height);
      chart.append(bar);
    });
    const paintView = (value) => {
      const view = views.find((item) => item.value === value) || views[0];
      viewLabel.textContent = view.label;
      chart.dataset.view = value;
      chart.querySelectorAll(".grp-bar").forEach((bar) => {
        bar.style.height = value === "bar" ? `${bar.dataset.height}%` : "";
      });
    };
    const viewToggle = group({ kind: "icon", label: "Chart view", options: views, value: "bar", onChange: paintView });
    paintView("bar");

    root.append(lines([
      [rowLabel("Amount chips", "Single choice · monthly card limit"), stack(readout, amountChips)],
      [rowLabel("Filter chips", "Any number, including none"), stack(count, filters)],
      [rowLabel("Icon toggles", "Icon-only, always with a tooltip and aria-label"), stack(viewToggle, viewLabel, chart)],
      [rowLabel("Chips · Arabic"), rtl(group({
        kind: "choice",
        label: "حد البطاقة الشهري",
        options: [
          { label: "5 آلاف", value: "5,000" },
          { label: "10 آلاف", value: "10,000" },
          { label: "25 ألف", value: "25,000" },
          { label: "50 ألف", value: "50,000" },
          { label: "مخصص", value: "custom" },
        ],
        value: "10,000",
      }))],
    ]));
  }

  function toolbar() {
    return group({
      kind: "attached",
      label: "Transfer actions",
      options: [
        { label: "Edit", icon: "edit" },
        { label: "Duplicate", icon: "copy" },
        { label: "Delete", icon: "delete", tone: "danger" },
      ],
    });
  }

  function exportSplit(extra = {}) {
    return group({
      kind: "split",
      label: "Export statement",
      variant: "primary",
      action: "Export",
      value: "PDF",
      menuLabel: "More export formats",
      options: formats,
      ...extra,
    });
  }

  function fillAttached() {
    const root = mount("attached");
    const message = el("span", "grp-quiet", "The main part runs the default; the chevron opens the alternatives.");
    const pager = group({
      kind: "attached",
      shape: "tile",
      label: "Statement month",
      options: [
        { icon: "previous", iconOnly: true, ariaLabel: "Previous month" },
        { label: "Oct 2026", inert: true },
        { icon: "next", iconOnly: true, ariaLabel: "Next month" },
      ],
    });
    const splits = el("div", "spec-items");
    splits.append(
      exportSplit({ onAction: (value) => { message.textContent = `Exported as ${value}. The main button remembers the last format.`; } }),
      group({ kind: "split", label: "Save draft", variant: "secondary", action: "Save draft", menuLabel: "More actions" }),
    );
    root.append(lines([
      [rowLabel("Attached · toolbar", "Max 3 with labels, 5 icon-only. Destructive is last and red; for more, use a More menu."), toolbar()],
      [rowLabel("Attached · pager", "Tile shape"), pager],
      [rowLabel("Split · export"), stack(splits, message)],
      [rowLabel("Attached and split · Arabic"), rtl(
        group({ kind: "attached", label: "إجراءات التحويل", options: [{ label: "تعديل" }, { label: "تكرار" }, { label: "حذف", tone: "danger" }] }),
        exportSplit({ label: "تصدير الكشف", action: "تصدير", menuLabel: "صيغ تصدير أخرى", options: arabicFormats }),
        group({ kind: "split", label: "حفظ كمسودة", variant: "secondary", action: "حفظ كمسودة", menuLabel: "إجراءات أخرى" }),
      )],
    ]));
  }

  function fillPairs() {
    const rows = pairs.map(([context, options]) => [rowLabel(context), group({ kind: "pair", label: context, options })]);
    const phone = (second) => {
      const frame = el("div", "grp-phone");
      frame.append(group({ kind: "pair", layout: "stack", label: "Review transfer", options: mobilePair(second) }));
      return frame;
    };
    rows.push(
      [rowLabel("Mobile · bottom of screen", "Primary 52, text button 48, gap 10"), phone("ghost")],
      [rowLabel("Mobile · second button full width", "Both 52, gap 12"), phone("secondary")],
      [rowLabel("Action pair · Arabic"), rtl(group({
        kind: "pair",
        label: "تذييل النموذج",
        options: [{ label: "إلغاء", variant: "secondary" }, { label: "حفظ التغييرات", variant: "primary" }],
      }))],
    );
    mount("pairs").append(lines(rows));
  }

  function sheetSplit(labels, extra = {}) {
    return group({
      kind: "split",
      presentation: "sheet",
      block: true,
      size: "lg",
      label: "Download statement",
      action: "Download",
      value: "PDF",
      menuLabel: "More formats",
      options: labels,
      ...extra,
    });
  }

  function fillMobile() {
    const title = el("strong");
    const copy = el("span");
    const paint = (value) => {
      const row = transfers.find((item) => item[0] === value) || transfers[0];
      title.textContent = row[1];
      copy.textContent = row[2];
    };
    const segmentPhone = el("div", "grp-phone");
    const note = el("div", "grp-note");
    note.append(title, copy);
    segmentPhone.append(
      el("span", "grp-phone-title", "New transfer"),
      group({ kind: "segment", block: true, label: "Transfer type", options: transfers.map((item) => item[0]), value: "Local", onChange: paint }),
      note,
    );
    paint("Local");

    const sheetPhone = el("div", "grp-phone");
    sheetPhone.dataset.frame = "sheet";
    const slot = el("div");
    slot.dataset.slot = "sheet";
    slot.append(sheetSplit([
      { label: "Download PDF", value: "PDF" },
      { label: "Download CSV", value: "CSV" },
      { label: "Download MT940", value: "MT940" },
    ]));
    sheetPhone.append(el("span", "grp-phone-title", "Statement"), el("span", "grp-quiet", "September 2026 · Main account"), slot);

    const arabicPhone = el("div", "grp-phone");
    arabicPhone.append(group({ kind: "segment", block: true, label: "نوع التحويل", options: ["محلي", "دولي", "بين حساباتي"], value: "محلي" }));

    mount("mobile").append(lines([
      [rowLabel("Full-width segmented", "H 44, equal segments"), segmentPhone],
      [rowLabel("Split → action sheet", "Tap the chevron"), sheetPhone],
      [rowLabel("Segmented · Arabic"), rtl(arabicPhone)],
    ]));
  }

  /* "In context" board: where each group sits on a real screen. */
  function fillContext() {
    const root = mount("context");
    const card = (title, ...nodes) => {
      const panel = el("div", "grp-panel");
      panel.append(el("span", "grp-quiet", title), ...nodes);
      return panel;
    };

    const tools = el("div", "grp-context");
    const end = el("div", "spec-items");
    end.append(exportSplit(), toolbar());
    tools.append(group({ kind: "segment", size: "sm", label: "Range", options: ["Day", "Week"], value: "Day" }), end);

    const drawer = el("div", "grp-stack");
    drawer.append(el("strong", "", "Edit beneficiary"), el("span", "grp-quiet", "Changes apply to the next transfer."));
    const footer = el("div", "grp-footer");
    footer.append(group({ kind: "pair", label: "Drawer footer", options: pairs[0][1] }));

    const form = el("div", "grp-phone");
    const summary = el("div", "grp-summary");
    [["To", "Nour Trading"], ["Amount", money("25,000.00")]].forEach(([label, value]) => {
      const row = el("div", "grp-summary-row");
      const cell = el("span");
      cell.append(value);
      row.append(el("span", "", label), cell);
      summary.append(row);
    });
    form.append(el("span", "grp-phone-title", "Review transfer"), summary,
      group({ kind: "pair", layout: "stack", label: "Phone form", options: mobilePair("ghost") }));

    const toolbarCard = card("Table toolbar · web", tools);
    toolbarCard.dataset.span = "full";
    root.append(toolbarCard, card("Drawer or dialog footer · web", drawer, footer), card("Phone form · app", form));
  }

  fillGuide();
  fillSegment();
  fillStates();
  fillChips();
  fillAttached();
  fillPairs();
  fillMobile();
  fillContext();
})();
