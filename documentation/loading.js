(function () {
  const page = document.querySelector('[data-page="loading"]');
  if (!page || !window.createLoadingGuide) return;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function mount(name) {
    return page.querySelector(`[data-load="${name}"]`);
  }

  const { lines, rtl } = window.halaSpecimens;

  function arabic(node) {
    const wrap = rtl(node);
    wrap.style.fontFamily = "var(--font-arabic)";
    return wrap;
  }

  function group(name, rows) {
    const list = lines(rows);
    list.classList.add("ld-lines-list");
    mount(name).append(list);
  }

  function stack(...nodes) {
    const node = el("div", "ld-col");
    node.append(...nodes);
    return node;
  }

  mount("which").append(createLoadingGuide(), createLoadingTimeline());

  /* Figma shapes first, then what you can compose from them. */
  const shape = (name, direction) => createSkeleton({ shape: name, direction });
  group("parts", [
    ["Line", shape("line")],
    ["Circle", shape("circle")],
    ["Block", shape("block")],
    ["List row", shape("list-row")],
    ["Table row", shape("table-row")],
    ["Composed", stack(createSkeletonParts())],
    ["Arabic", arabic(stack(shape("list-row"), shape("table-row")))],
  ]);

  const screens = createSkeletonScreens();
  const part = (name) => screens.querySelector(`[data-part="${name}"]`);
  group("screens", [
    ["Reload", screens.querySelector(".ld-toolbar")],
    ["Dashboard", part("dashboard")],
    ["Card details", part("card")],
    ["Transactions table", part("table")],
    ["Arabic", arabic(stack(shape("table-row"), shape("table-row"), shape("table-row")))],
  ]);

  const [ring, inline, top] = createLoadingIndicators().children;
  const arabicInline = el("span", "ld-inline");
  arabicInline.append(createSpinner({ size: "s" }), document.createTextNode("جارٍ الحفظ"));
  group("spinners", [
    ["Small", createSpinner({ size: "s" })],
    ["Medium", createSpinner({ size: "m" })],
    ["Large", createSpinner({ size: "l" })],
    ["On dark", ring],
    ["Inline", inline],
    ["Top bar", top],
    ["Arabic", arabic(arabicInline)],
  ]);

  const arabicButton = el("button", "ld-btn");
  arabicButton.type = "button";
  arabicButton.dataset.variant = "secondary";
  arabicButton.append(createSpinner({ size: "s" }), el("span", "ld-btn-label", "جارٍ التصدير"));
  group("buttons", [
    ["Buttons", createLoadingButtons()],
    ["Fields", createLoadingFields()],
    ["Arabic", arabic(arabicButton)],
  ]);

  const [home, pull, more] = createLoadingPhones().children;
  group("mobile", [
    ["First load", home],
    ["Pull to refresh", pull],
    ["Loading more", more],
    ["Arabic", arabic(createListSkeleton({ rows: 3, label: "جارٍ التحميل" }))],
  ]);
})();