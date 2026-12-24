(function () {
  const page = document.querySelector('[data-page="button"]');
  if (!page || !window.createButton) return;

  const state = { chips: { Settled: true }, amount: 2 };

  const sizes = [
    ["Large", "H 52 · 15/600 (16 on mobile and in Arabic) · px 28", "lg", "Mobile main actions, full width at the bottom of the screen."],
    ["Medium", "H 44 · 15/600 (16 on mobile and in Arabic) · px 20", "md", "Web forms, dialogs and onboarding."],
    ["Small", "H 36 · 14/500 (15 in Arabic) · px 14", "sm", "Dashboard toolbars and card headers."],
    ["X-small", "H 28 · 13/600 · px 10", "xs", "Table rows and inline actions. Web only: 28 high is below the 44/48 touch target on phones."],
  ];

  const variants = [
    ["Primary", "primary", "Confirm", "The main action. One per screen."],
    ["Ink", "ink", "Continue", "Neutral main action when the gradient competes with a card or chart."],
    ["Secondary", "secondary", "Cancel", "Next to a primary, or for less important actions."],
    ["Quiet", "quiet", "Cancel", "Grey fill (background/sunken), no border."],
    ["Tonal", "tonal", "Top up", "Helpful actions inside cards: Top up, Add CR."],
    ["Ghost", "ghost", "Skip", "Low emphasis: View all, Skip, Edit."],
    ["Destructive", "destructive", "Freeze", "Freeze card, delete, cancel order. Ask to confirm first."],
    ["Glass", "glass", "Filter", "Floating controls over cards, charts and maps. Frosted, blurs what is behind."],
    ["Glass on media", "glass-media", "View", "Controls over photos, card art and video."],
  ];

  const states = ["Default", "Hover", "Pressed", "Focus", "Loading", "Disabled"];

  const stateSpecs = [
    ["Default", "Resting look. No shadow."],
    ["Hover", "Web only. Lighter fill (Action/Hover) and the brand shadow (Shadow/Brand); 200 ms (motion/fast)."],
    ["Pressed", "Darker fill (Action/Pressed), no shadow. In code it also scales to 97% as tap feedback."],
    ["Focus", "Keyboard only. 2 px green ring with a 4 px white gap (Focus/Ring). Quick action has an ink ring on its circle (Text/Primary)."],
    ["Loading", "Label swaps to a spinner and the brand shadow shows; width stays fixed so the layout does not jump. Not clickable."],
    ["Disabled", "Fades to 45% (opacity/45) with no shadow. On Glass and Glass on media the label and icon fade to 60%. Explain nearby why it is disabled."],
  ];

  const rules = [
    [true, "One primary button per screen. Pair it with Secondary or Ghost."],
    [true, 'Labels are verbs that name the result: "Send \u20C1 25,000", not "OK".'],
    [false, 'Don\'t use vague labels like "OK" or "Submit".'],
    [true, "On mobile, keep main actions at the bottom within thumb reach, full width."],
    [true, "The arrow button is only for moving between steps, and always has an aria-label."],
    [false, "Don't put two gradient buttons side by side."],
    [false, "Don't use X-small on mobile; tap areas must be at least 44 × 44 pt on iOS and 48 × 48 dp on Android."],
    [false, "Don't ship an icon-only button without a tooltip and aria-label."],
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function mount(name) {
    return page.querySelector(`[data-button="${name}"]`);
  }

  /* Two-column list: the label once on the left, the components on the right. */
  function lines(rows) {
    const list = el("div", "btn-lines");
    rows.forEach(([label, ...items]) => {
      const ready = items.length === 1 && items[0].classList && items[0].classList.contains("btn-row");
      const row = ready ? items[0] : el("div", "btn-row");
      if (!ready) items.forEach((item) => row.append(item));
      list.append(el("span", "btn-matrix-row", label), row);
    });
    return list;
  }

  function rtl(...nodes) {
    const wrap = el("div", "btn-row");
    wrap.dir = "rtl";
    wrap.lang = "ar";
    nodes.forEach((node) => wrap.append(node));
    return wrap;
  }

  function fillSizes() {
    const sizeCols = [["Large · 52", "lg"], ["Medium · 44", "md"], ["Small · 36", "sm"], ["X-small · 28", "xs"]];
    const root = mount("sizes");
    const grid = el("div", "btn-matrix");
    grid.style.setProperty("--cols", sizeCols.length);
    grid.append(el("span"));
    sizeCols.forEach(([name]) => grid.append(el("span", "btn-matrix-head", name)));
    [
      ["Label", (size) => createButton({ label: "Continue", variant: "primary", size })],
      ["Leading icon", (size) => createButton({ label: "Export", variant: "secondary", size, icon: "download" })],
      ["Trailing icon", (size) => createButton({ label: "Next", variant: "tonal", size, icon: "forward", iconPosition: "trailing" })],
      ["Icon only", (size) => createButton({ variant: "ink", size, icon: "forward", iconOnly: true, ariaLabel: "Next" })],
      ["Arabic", (size) => rtl(createButton({ label: "التالي", variant: "tonal", size, icon: "forward", iconPosition: "trailing" }))],
    ].forEach(([label, make]) => {
      grid.append(el("span", "btn-matrix-row", label));
      sizeCols.forEach(([, size]) => grid.append(make(size)));
    });
    root.append(grid);
  }

  function fillVariants() {
    const root = mount("variants");
    variants.forEach(([name, variant, label, use]) => {
      const row = el("div", "btn-variant");
      if (variant.startsWith("glass")) row.dataset.surface = variant === "glass" ? "glass" : "media";
      const copy = el("div", "btn-variant-copy");
      copy.append(el("strong", "", name), el("span", "btn-help", use));
      row.append(copy);
      states.forEach((nameState, index) => {
        const cell = el("div", "btn-cell");
        const key = nameState.toLowerCase();
        const button = createButton({
          label,
          variant,
          size: "lg",
          state: key === "hover" || key === "pressed" || key === "focus" ? key : "",
          loading: key === "loading",
          disabled: key === "disabled",
        });
        if (index) button.tabIndex = -1;
        cell.append(button);
        /* The name shows only on a narrow page, where the column heads are gone. */
        const sample = el("div", "btn-sample");
        sample.append(el("span", "btn-sample-name", nameState), cell);
        row.append(sample);
      });
      root.append(row);
    });
  }

  function fillSpecs() {
    const root = mount("specs");
    stateSpecs.forEach(([title, copy]) => {
      const card = el("div", "btn-spec-card");
      card.append(el("strong", "", title), el("span", "btn-help", copy));
      root.append(card);
    });
  }


  function fillArrows() {
    const root = mount("arrow");
    root.append(
      matrix(["Default", "Hover", "Pressed", "Focus", "Disabled"], [["Arrow button", ""]], (name) => {
        const key = name.toLowerCase();
        const button = createButton({
          variant: "primary", size: "lg", shape: "wide", icon: "forward", iconOnly: true, ariaLabel: "Next step",
          state: ["hover", "pressed", "focus"].includes(key) ? key : "", disabled: key === "disabled",
        });
        button.tabIndex = -1;
        return button;
      }),
      matrix(["Primary", "Ink", "Tonal", "Secondary", "Quiet"], [["Icon button · L", ""]], (name) =>
        createButton({ variant: name.toLowerCase(), size: "lg", icon: "forward", iconOnly: true, ariaLabel: "Next step" })),
      matrix(["L · 52", "M · 44", "S · 36"], [["Icon button sizes", ""]], (name) =>
        createButton({ variant: "primary", size: { "L · 52": "lg", "M · 44": "md", "S · 36": "sm" }[name], icon: "forward", iconOnly: true, ariaLabel: "Next step" })),
      lines([["Arabic", rtl(
        createButton({ variant: "secondary", size: "lg", shape: "wide", icon: "back", iconOnly: true, ariaLabel: "رجوع" }),
        createButton({ variant: "primary", size: "lg", shape: "wide", icon: "forward", iconOnly: true, ariaLabel: "الخطوة التالية" }))]])
    );
  }

  function chips() {
    const row = el("div", "btn-row");
    function paint() {
      row.replaceChildren();
      ["Settled", "Pending", "Refunds", "mada"].forEach((label) => {
        const button = createButton({ label, variant: "secondary", size: "xs", role: "chip", selected: !!state.chips[label] });
        button.addEventListener("click", () => { state.chips[label] = !state.chips[label]; paint(); });
        row.append(button);
      });
    }
    paint();
    return row;
  }

  function amounts() {
    const row = el("div", "btn-row");
    function paint() {
      row.replaceChildren();
      ["5,000", "10,000", "25,000"].forEach((label, index) => {
        const button = createButton({ label, variant: "ghost", size: "sm", role: "amount", selected: state.amount === index });
        button.addEventListener("click", () => { state.amount = index; paint(); });
        row.append(button);
      });
    }
    paint();
    return row;
  }

  function fillWeb() {
    const tile = (label, icon, extra = {}) => createButton({ variant: "ghost", size: "sm", shape: "tile", icon, iconOnly: true, ariaLabel: label, ...extra });
    mount("web").append(lines([
      ["Toolbar · S 36",
        createButton({ label: "Filter", variant: "secondary", size: "sm" }),
        createButton({ label: "1 – 14 Oct", variant: "secondary", size: "sm", icon: "calendar", trailingIcon: "expand" }),
        createButton({ label: "Export", variant: "secondary", size: "sm", icon: "download" }),
        createButton({ label: "New transfer", variant: "ink", size: "sm", icon: "add" })],
      ["Table row · XS 28",
        createButton({ label: "Approve", variant: "tonal", size: "xs" }),
        createButton({ label: "Review", variant: "secondary", size: "xs" }),
        createButton({ label: "Reject", variant: "destructive", size: "xs" }),
        createButton({ label: "View all", variant: "ghost", size: "xs", icon: "next", iconPosition: "trailing" })],
      ["Icon buttons · 32",
        tile("More", "more", { quiet: true }), tile("Refresh", "refresh"), tile("Download", "download", { variant: "secondary" }),
        tile("Expand", "expand"), tile("Close", "close")],
      ["Chips · 28", chips()],
      ["Chips · Arabic", rtl(...[["مُسدَّد", true], ["معلّق", false], ["مُسترد", false], ["مدى", false]]
        .map(([label, selected]) => createButton({ label, variant: "secondary", size: "xs", role: "chip", selected })))],
    ]));
  }

  function fillMobile() {
    const round = (label, icon) => createButton({ variant: "ghost", size: "md", shape: "round", icon, iconOnly: true, ariaLabel: label });
    mount("mobile").append(lines([
      ["Quick actions · 56", ...[["Transfer", "transfers", "primary"], ["Pay bills", "file", "tonal"], ["Top up", "add", "tonal"], ["More", "more", "tonal"]]
        .map(([label, icon, variant]) => quick(label, icon, variant))],
      ["Quick actions · Arabic", rtl(...[["تحويل", "transfers", "primary"], ["الفواتير", "file", "tonal"], ["شحن", "add", "tonal"], ["المزيد", "more", "tonal"]]
        .map(([label, icon, variant]) => quick(label, icon, variant)))],
      ["Top bar · 40", round("Back", "previous"), round("Close", "close"), round("Notifications", "notifications"),
        createButton({ label: "Done", variant: "ghost", size: "sm" })],
      ["Amount chips · 36", amounts()],
      ["Inline · S 36",
        createButton({ label: "Copy IBAN", variant: "tonal", size: "sm", icon: "copy" }),
        createButton({ label: "Share", variant: "secondary", size: "sm", icon: "share" }),
        createButton({ label: "See all", variant: "ghost", size: "sm" })],
    ]));
  }

  function fillLinks() {
    if (!window.createLink) return;
    const sentence = el("p", "btn-help");
    sentence.append("Your card was frozen on 12 Oct. ", window.createLink({ label: "View details" }));
    mount("link").append(lines([
      ["Link · S 14", window.createLink({ label: "View details" })],
      ["Arabic", rtl(window.createLink({ label: "عرض التفاصيل" }))],
      ["Inside a sentence", sentence],
      ["Standalone · Ghost", createButton({ label: "View details", variant: "ghost", size: "lg" })],
    ]));
  }

  function fillMenuChips() {
    const chip = (extra) => createButton({ label: "Business", variant: "secondary", size: "xs", role: "chip", trailingIcon: "expand", ...extra });
    mount("menu-chips").append(matrix(["Default", "Hover", "Selected", "Arabic"], [["Chip with chevron", ""]], (name) => {
      if (name === "Hover") return chip({ state: "hover" });
      if (name === "Selected") return chip({ label: "Last 30 days", selected: true });
      if (name === "Arabic") return rtl(chip({ label: "الأعمال" }));
      return chip({});
    }));
  }

  function quick(label, icon, variant, extra = {}) {
    return createButton({ label, icon, variant, size: "lg", stack: true, ...extra });
  }

  function fillQuick() {
    const panel = mount("quick-matrix");
    panel.append(
      matrix(["Tonal", "Ink", "Outline", "Primary"], [["Circle", "circle"], ["Square", "square"]],
        (variant, shape) => quick("Transfer", "transfers", variant.toLowerCase(), { shape, tabIndex: -1 })),
      matrix(["Default", "Hover", "Pressed", "Focus", "Toggled", "Disabled"], [["Outline", "outline"]],
        (name) => {
          const key = name.toLowerCase();
          const extra = key === "toggled" ? { selected: true } : key === "disabled" ? { disabled: true } : key === "default" ? {} : { state: key };
          const button = quick(key === "toggled" ? "Unfreeze" : "Freeze", "freeze", "outline", extra);
          button.tabIndex = -1;
          return button;
        })
    );
  }

  /* Specimen matrix: one header row, one label per row, a component in each cell. */
  function matrix(columns, rows, cell) {
    const grid = el("div", "btn-matrix");
    grid.style.setProperty("--cols", columns.length);
    grid.append(el("span"));
    columns.forEach((name) => grid.append(el("span", "btn-matrix-head", name)));
    rows.forEach(([label, value]) => {
      grid.append(el("span", "btn-matrix-row", label));
      columns.forEach((name) => grid.append(cell(name, value)));
    });
    return grid;
  }


  function fillRules() {
    const root = mount("rules");
    rules.forEach(([ok, text]) => {
      const card = el("div", "btn-rule");
      const mark = el("span", "btn-mark", ok ? "✓" : "×");
      mark.dataset.ok = ok ? "true" : "false";
      const copy = el("span");
      copy.append(window.halaSpecimens.money(text));
      card.append(mark, copy);
      root.append(card);
    });
  }

  fillSizes();
  fillVariants();
  fillSpecs();
  fillArrows();
  fillWeb();
  fillMobile();
  fillLinks();
  fillQuick();
  fillMenuChips();
  fillRules();
})();
