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
    ["Focus", "Keyboard only. 2 px green ring with a 4 px white gap (Focus/Ring)."],
    ["Loading", "Label swaps to a spinner and the brand shadow shows; width stays fixed so the layout does not jump. Not clickable."],
    ["Disabled", "Fades to 45% (opacity/45) with no shadow. Glass and Glass on media stay at 100%. Explain nearby why it is disabled."],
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

  function fillSizes() {
    const root = mount("sizes");
    sizes.forEach(([name, spec, size, use]) => {
      const row = el("div", "btn-size");
      const title = el("div", "btn-name");
      title.append(el("span", "", name), el("span", "btn-spec", spec));
      const samples = el("div", "btn-row");
      samples.append(createButton({ label: "Continue", variant: "primary", size }));
      samples.append(createButton({ label: "Export", variant: "secondary", size, icon: "download" }));
      samples.append(createButton({ label: "Next", variant: "tonal", size, icon: "forward", iconPosition: "trailing" }));
      samples.append(createButton({ variant: "ink", size, icon: "forward", iconOnly: true, ariaLabel: "Next" }));
      row.append(title, samples, el("span", "btn-use", use));
      root.append(row);
    });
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
        row.append(cell);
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
    /* Figma Arrow button section: the Arrow button (120 × 52) and Icon button sizes L, M, S. */
    const shapes = mount("arrow-shapes");
    [
      ["Wide 120 × 52\nweb onboarding", { shape: "wide", size: "lg" }],
      ["L 52", { size: "lg" }],
      ["M 44", { size: "md" }],
      ["S 36", { size: "sm" }],
    ].forEach(([label, options]) => {
      const item = el("div", "btn-arrow");
      item.append(createButton({ variant: "primary", icon: "forward", iconOnly: true, ariaLabel: "Next step", ...options }));
      item.append(el("span", "btn-caption", label));
      shapes.append(item);
    });

    const directions = mount("arrow-variants");
    [["Primary", "primary"], ["Ink", "ink"], ["Tonal", "tonal"], ["Secondary", "secondary"], ["Quiet", "quiet"]].forEach(([label, variant]) => {
      const item = el("div", "btn-arrow");
      item.append(createButton({ variant, size: "lg", icon: "forward", iconOnly: true, ariaLabel: "Next step" }));
      item.append(el("span", "btn-caption", label));
      directions.append(item);
    });

    /* Arrow button states in Figma: Default, Hover, Pressed, Focus, Disabled (no Loading). */
    const arrowStates = mount("arrow-states");
    ["Default", "Hover", "Pressed", "Focus", "Disabled"].forEach((name) => {
      const key = name.toLowerCase();
      const item = el("div", "btn-arrow");
      const button = createButton({
        variant: "primary",
        size: "lg",
        shape: "wide",
        icon: "forward",
        iconOnly: true,
        ariaLabel: "Next step",
        state: key === "hover" || key === "pressed" || key === "focus" ? key : "",
        disabled: key === "disabled",
      });
      button.tabIndex = -1;
      item.append(button, el("span", "kicker quiet", name));
      arrowStates.append(item);
    });
  }

  function fillToolbar() {
    const root = mount("toolbar");
    root.append(
      createButton({ label: "Filter", variant: "secondary", size: "sm" }),
      createButton({ label: "1 – 14 Oct", variant: "secondary", size: "sm", icon: "calendar", trailingIcon: "expand" }),
      createButton({ label: "Export", variant: "secondary", size: "sm", icon: "download" }),
      createButton({ label: "New transfer", variant: "ink", size: "sm", icon: "add" })
    );
  }

  function fillInline() {
    const root = mount("inline");
    root.append(
      createButton({ label: "Approve", variant: "tonal", size: "xs" }),
      createButton({ label: "Review", variant: "secondary", size: "xs" }),
      createButton({ label: "Reject", variant: "destructive", size: "xs" }),
      createButton({ label: "View all", variant: "ghost", size: "xs", icon: "next", iconPosition: "trailing" })
    );
  }

  function fillIconButtons() {
    const root = mount("icon-buttons");
    [
      ["More", "more", { quiet: true }],
      ["Refresh", "refresh", {}],
      ["Download", "download", { variant: "secondary" }],
      ["Expand", "expand", {}],
      ["Close", "close", {}],
    ].forEach(([label, icon, options]) => {
      root.append(createButton({
        variant: "ghost",
        size: "sm",
        shape: "tile",
        icon,
        iconOnly: true,
        ariaLabel: label,
        ...options,
      }));
    });
  }

  function fillChips() {
    const root = mount("chips");
    root.replaceChildren();
    ["Settled", "Pending", "Refunds", "mada"].forEach((label) => {
      const on = !!state.chips[label];
      const button = createButton({
        label,
        variant: "secondary",
        size: "xs",
        role: "chip",
        selected: on,
      });
      button.addEventListener("click", () => {
        state.chips[label] = !state.chips[label];
        fillChips();
      });
      root.append(button);
    });
  }

  function quick(label, icon, variant, extra = {}) {
    return createButton({ label, icon, variant, size: "lg", stack: true, ...extra });
  }

  function fillQuick() {
    const root = mount("quick");
    [["Transfer", "transfers", "primary"], ["Pay bills", "file", "tonal"], ["Top up", "add", "tonal"], ["More", "more", "tonal"]]
      .forEach(([label, icon, variant]) => root.append(quick(label, icon, variant)));

    const shapes = mount("quick-shapes");
    [["Circle · Tonal", "tonal", "circle"], ["Circle · Ink", "ink", "circle"], ["Circle · Outline", "outline", "circle"],
      ["Circle · Primary", "primary", "circle"], ["Square · Ink", "ink", "square"], ["Square · Tonal", "tonal", "square"]]
      .forEach(([caption, variant, shape]) => {
        const item = el("div", "btn-arrow");
        item.append(quick("Transfer", "transfers", variant, { shape }), el("span", "btn-caption", caption));
        shapes.append(item);
      });

    const states = mount("quick-states");
    [["Default", "Freeze", {}], ["Hover", "Freeze", { state: "hover" }], ["Pressed", "Freeze", { state: "pressed" }],
      ["Focus", "Freeze", { state: "focus" }], ["Toggled", "Unfreeze", { selected: true }], ["Disabled", "Freeze", { disabled: true }]]
      .forEach(([caption, label, extra]) => {
        const item = el("div", "btn-arrow");
        const button = quick(label, "freeze", "outline", { shape: "circle", ...extra });
        button.tabIndex = -1;
        item.append(button, el("span", "kicker quiet", caption));
        states.append(item);
      });

    const context = mount("quick-context");
    [["Freeze", "freeze"], ["Details", "show"], ["PIN", "lock"], ["Limits", "filter"]]
      .forEach(([label, icon]) => context.append(quick(label, icon, "outline", { shape: "circle" })));
  }

  function fillTopbar() {
    const root = mount("topbar");
    root.append(
      createButton({ variant: "ghost", size: "md", shape: "round", icon: "previous", iconOnly: true, ariaLabel: "Back" }),
      createButton({ variant: "ghost", size: "md", shape: "round", icon: "close", iconOnly: true, ariaLabel: "Close" }),
      createButton({ variant: "ghost", size: "md", shape: "round", icon: "notifications", iconOnly: true, ariaLabel: "Notifications" }),
      createButton({ label: "Done", variant: "ghost", size: "sm" })
    );
  }

  function fillAmounts() {
    const root = mount("amounts");
    root.replaceChildren();
    ["5,000", "10,000", "25,000"].forEach((label, index) => {
      const button = createButton({
        label,
        variant: "ghost",
        size: "sm",
        role: "amount",
        selected: state.amount === index,
      });
      button.addEventListener("click", () => {
        state.amount = index;
        fillAmounts();
      });
      root.append(button);
    });
  }

  function fillMobileInline() {
    const root = mount("mobile-inline");
    root.append(
      createButton({ label: "Copy IBAN", variant: "tonal", size: "sm", icon: "copy" }),
      createButton({ label: "Share", variant: "secondary", size: "sm", icon: "share" }),
      createButton({ label: "See all", variant: "ghost", size: "sm" })
    );
  }

  function fillLinks() {
    if (!window.createLink) return;
    mount("links").append(window.createLink({ label: "View details" }));
    mount("links-ar").append(window.createLink({ label: "عرض التفاصيل" }));
    const root = mount("link-or-ghost");
    const sentence = el("p", "btn-help");
    sentence.append("Your card was frozen on 12 Oct. ", window.createLink({ label: "View details" }));
    root.append(el("span", "btn-caption", "Link · inside a sentence"), sentence,
      el("span", "btn-caption", "Ghost button · standalone, 44 tap"), createButton({ label: "View details", variant: "ghost", size: "lg" }));
  }

  function fillMenuChips() {
    const root = mount("menu-chips");
    root.append(
      createButton({ label: "Business", variant: "secondary", size: "xs", role: "chip", trailingIcon: "expand" }),
      createButton({ label: "Business", variant: "secondary", size: "xs", role: "chip", trailingIcon: "expand", state: "hover" }),
      createButton({ label: "Last 30 days", variant: "secondary", size: "xs", role: "chip", trailingIcon: "expand", selected: true })
    );
    const rtl = el("span"); rtl.dir = "rtl"; rtl.lang = "ar";
    rtl.append(createButton({ label: "الأعمال", variant: "secondary", size: "xs", role: "chip", trailingIcon: "expand" }));
    root.append(rtl);
  }

  function fillArabic() {
    page.querySelectorAll('[data-button="arabic"]').forEach((root) => {
      const buttons = el("div", "btn-row");
      buttons.append(
        createButton({ label: "تأكيد", variant: "primary", size: "lg" }),
        createButton({ label: "تصدير", variant: "secondary", size: "lg", icon: "download" }),
        createButton({ label: "التالي", variant: "tonal", size: "lg", icon: "forward", iconPosition: "trailing" }),
        createButton({ label: "تخطي", variant: "ghost", size: "lg" }),
        createButton({ label: "تجميد", variant: "destructive", size: "lg" })
      );

      const arrows = el("div", "btn-row");
      arrows.append(
        createButton({ variant: "primary", size: "lg", shape: "wide", icon: "forward", iconOnly: true, ariaLabel: "الخطوة التالية" }),
        createButton({ variant: "secondary", size: "lg", shape: "wide", icon: "back", iconOnly: true, ariaLabel: "رجوع" })
      );

      const chips = el("div", "btn-row");
      [["مُسدَّد", true], ["معلّق", false], ["مسترد", false], ["مدى", false]].forEach(([label, selected]) => {
        chips.append(createButton({ label, variant: "secondary", size: "xs", role: "chip", selected }));
      });

      const quick = el("div", "btn-quick");
      [["تحويل", "transfers", "primary"], ["الفواتير", "file", "tonal"], ["شحن", "add", "tonal"]].forEach(([label, icon, variant]) => {
        quick.append(createButton({ label, icon, variant, size: "lg", stack: true }));
      });

      root.append(buttons, arrows, chips, quick);
    });
  }

  function fillRules() {
    const root = mount("rules");
    rules.forEach(([ok, text]) => {
      const card = el("div", "btn-rule");
      const mark = el("span", "btn-mark", ok ? "✓" : "×");
      mark.dataset.ok = ok ? "true" : "false";
      card.append(mark, el("span", "", text));
      root.append(card);
    });
  }

  fillSizes();
  fillVariants();
  fillSpecs();
  fillArrows();
  fillToolbar();
  fillInline();
  fillIconButtons();
  fillChips();
  fillQuick();
  fillTopbar();
  fillAmounts();
  fillMobileInline();
  fillLinks();
  fillMenuChips();
  fillArabic();
  fillRules();
})();
