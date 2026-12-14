/* Text area, Usage tab: states as in the Figma board (labels once, Arabic as a row), then anatomy, live field, variants and phones. */
(function () {
  const page = document.querySelector('[data-page="textarea"]');
  if (!page || !window.createTextArea || !window.halaSpecimens) return;
  const { el, lines, rtl } = window.halaSpecimens;

  const mount = (name) => page.querySelector(`[data-textarea="${name}"]`);
  const field = (options) => window.createTextArea(options);

  function label(name, note) {
    const node = el("span", "spec-row", name);
    if (note) node.append(el("small", "", note));
    return node;
  }

  function cell(...nodes) {
    const wrap = el("div", "ta-cell");
    wrap.append(...nodes);
    return wrap;
  }

  const note = "Note to beneficiary";
  const value = "Invoice INV-2041, September supplies";
  const long = "Invoice INV-2041, September supplies for the Olaya branch, second of three payments under the signed contract";
  const help = "Shown on their statement";

  const specimen = (options) => field({ label: note, hint: help, visual: true, grip: false, ...options });

  function states() {
    const rows = [
      ["Empty", "The label sits inside as the placeholder.", { count: "0/140" }],
      ["Hover", "Web only. The border darkens.", { state: "hover", count: "0/140" }],
      ["Focus", "The label floats and the border turns dark.", { state: "focus", value, count: "36/140" }],
      ["Filled", "Resting state after input.", { state: "filled", value, count: "36/140" }],
      ["Near limit", "The counter turns amber.", { value: long, count: "128/140", tone: "warn" }],
      ["Error", "The message replaces the helper.", { state: "error", error: "Note is too long", value: long, count: "152/140", tone: "over" }],
      ["Disabled", "Explain why it is locked.", { state: "disabled", value, count: "36/140" }],
      ["Read only", "Selectable and copyable, not editable.", { state: "readonly", value, lock: true }],
    ].map(([name, text, options]) => [label(name, text), cell(specimen(options))]);

    const arabic = (options) => cell(field({ label: "ملاحظة للمستفيد", hint: "تظهر في كشف حسابه", visual: true, grip: false, ...options }));
    rows.push([label("Arabic", "Text aligns right; the counter moves to the left and stays left to right."), rtl(
      arabic({ state: "filled", value: "فاتورة INV-2041، توريدات سبتمبر", count: "36/140" }),
      arabic({ value: "فاتورة INV-2041، توريدات سبتمبر لفرع العليا، الدفعة الثانية من ثلاث دفعات حسب العقد الموقّع", count: "128/140", tone: "warn" }),
    )]);
    mount("states").append(lines(rows));
  }

  function anatomy() {
    const root = mount("anatomy");
    root.classList.add("ta-anatomy-grid");
    const parts = el("ol", "ta-parts");
    [
      ["Container", "A quiet border that turns dark with a soft ring on focus. At least three lines tall."],
      ["Floating label", "Sits inside as the placeholder and moves up on focus or when filled."],
      ["Text", "Grows with what is typed, then scrolls."],
      ["Helper line", "Short guidance, replaced by the error message."],
      ["Counter", "Mono digits at the end of the helper line."],
    ].forEach(([name, copy]) => {
      const item = el("li");
      item.append(el("b", "", name), el("span", "", copy));
      parts.append(item);
    });
    root.append(cell(specimen({ state: "filled", value, count: "36/140" })), parts);
  }

  states();
  anatomy();

  const live = el("div");
  live.append(createTextAreaLive());
  mount("live").append(live);

  const variants = el("div", "ta-variants");
  variants.append(createRejectNote(), createCommentComposer(), createTermsArea());
  mount("variants").append(variants);

  const phones = el("div", "ta-phones");
  phones.append(createCardRequestPhone(), createSupportComposer());
  mount("mobile").append(phones);
})();
