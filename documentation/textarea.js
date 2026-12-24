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
  /* Near is just under 140 and over is just over it. */
  const long = "Invoice INV-2041, September supplies for the Olaya branch, second of three payments under the signed supply contract, order 118";
  const over = `${long}, due by the end of October`;
  const arabicLong = "فاتورة INV-2041، توريدات سبتمبر لفرع العليا في الرياض، الدفعة الثانية من ثلاث دفعات حسب عقد التوريد الموقّع، أمر الشراء رقم 118";
  const help = "Shown on their statement";

  /* The counter counts the real text. */
  const counted = (value, options) => ({ value, count: `${value.length}/140`, ...options });
  const specimen = (options) => field({ label: note, hint: help, visual: true, grip: false, ...options });

  function states() {
    const rows = [
      ["Empty", "The label sits inside as the placeholder.", { count: "0/140" }],
      ["Hover", "Web only. The border darkens.", { state: "hover", count: "0/140" }],
      ["Focus", "The label floats and the border turns dark.", counted(value, { state: "focus" })],
      ["Filled", "Resting state after input.", counted(value, { state: "filled" })],
      ["Near limit", "The counter turns amber.", counted(long, { tone: "warn" })],
      ["Error", "The message replaces the helper.", counted(over, { state: "error", error: "Note is too long", tone: "over" })],
      ["Disabled", "Explain why it is locked.", counted(value, { state: "disabled" })],
      ["Read only", "Selectable and copyable, not editable.", { state: "readonly", value, lock: true }],
    ].map(([name, text, options]) => [label(name, text), cell(specimen(options))]);

    const arabic = (options) => cell(field({ label: "ملاحظة للمستفيد", hint: "تظهر في كشف حسابه", visual: true, grip: false, ...options }));
    rows.push([label("Arabic", "Text aligns right; the counter moves to the left and stays left to right."), rtl(
      arabic(counted("فاتورة INV-2041، توريدات سبتمبر", { state: "filled" })),
      arabic(counted(arabicLong, { tone: "warn" })),
      arabic(counted(`${arabicLong}، تستحق قبل نهاية شهر أكتوبر القادم`, { state: "error", error: "الملاحظة طويلة جداً", tone: "over" })),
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
    root.append(cell(specimen(counted(value, { state: "filled" }))), parts);
  }

  states();
  anatomy();

  const live = el("div");
  live.append(createTextAreaLive());
  mount("live").append(live);

  const variants = el("div", "ta-variants");
  variants.append(createRejectNote(), createCommentComposer(), createTermsArea());
  mount("variants").append(variants);

  /* The two app samples stand in the phones of the other pages. The sample keeps its own body, and the phone gives the bars. */
  function phone(sample, platform, theme) {
    const node = sample.querySelector(".ta-phone");
    const place = document.createComment("");
    node.replaceWith(place);
    const title = node.querySelector(".ta-phone-title")?.textContent || "";
    node.querySelector(".ta-phone-bar")?.remove();
    const frame = window.halaStudio.device({ lang: "en", platform, theme }, null, () => ({ title, node }));
    frame.querySelector(".studio-body").classList.add("ta-phone-host");
    const chat = node.querySelector(".ta-chat-bar");
    if (chat) frame.querySelector(".studio-appbar strong").replaceWith(chat);
    place.replaceWith(frame);
    return sample;
  }

  function ready() {
    const phones = el("div", "ta-phones");
    const theme = document.querySelector(".docs-scroll")?.dataset.theme || "light";
    phones.append(phone(createCardRequestPhone(), "ios", theme), phone(createSupportComposer(), "android", theme));
    mount("mobile").append(phones);
    /* Only the theme changes, so an open keyboard stays open. */
    document.addEventListener("docs:modes", (event) => {
      phones.querySelectorAll(".studio-screen").forEach((screen) => { screen.dataset.theme = event.detail.theme; });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
