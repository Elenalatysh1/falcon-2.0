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
  arabicInline.append(createSpinner({ size: "s", label: "جارٍ التحميل" }), document.createTextNode("جارٍ الحفظ"));
  group("spinners", [
    ["Small", createSpinner({ size: "s" })],
    ["Medium", createSpinner({ size: "m" })],
    ["Large", createSpinner({ size: "l" })],
    ["On dark", ring],
    ["Inline", inline],
    ["Top bar", top],
    ["Arabic", arabic(arabicInline)],
  ]);

  group("buttons", [
    ["Buttons", createLoadingButtons()],
    ["Fields", createLoadingFields()],
    ["Arabic", arabic(createLoadingButtons({ lang: "ar" }))],
  ]);

  /* ---------- Phones: whole screens, English on iOS and Arabic on Android ---------- */

  function refreshing(view) {
    const screen = halaScreens.examples.home(view);
    const row = el("div", "aw-refresh");
    row.append(createSpinner({ size: "l", label: view.lang === "ar" ? "جارٍ التحديث" : "Refreshing" }));
    screen.querySelector(".scr-content").prepend(row);
    return screen;
  }

  /* The list is longer than the phone, so the screen starts at its end. */
  function loadingMore(view) {
    const rows = el("section", "scr-card");
    rows.dataset.kind = "list";
    rows.append(halaDayList(view.lang === "ar"));
    const screen = halaScreens.examples.transactions({ ...view, body: [rows, createListEnd({ state: "loading", lang: view.lang })] });
    const content = screen.querySelector(".scr-content");
    const watch = new ResizeObserver(() => {
      if (!content.clientHeight) return;
      content.scrollTop = content.scrollHeight;
      watch.disconnect();
    });
    watch.observe(content);
    return screen;
  }

  /* The screens load after this file. Reload plays the iPhone; the Arabic phone keeps its skeleton. */
  document.addEventListener("DOMContentLoaded", () => {
    let theme = document.querySelector(".docs-scroll").dataset.theme;
    const first = el("div", "ld-first");
    const views = () => [{ lang: "en", platform: "ios", theme }, { lang: "ar", platform: "android", theme }];
    const home = (loaded) => first.replaceChildren(halaScreens.examples.home({ ...views()[0], state: loaded ? "default" : "loading" }));
    let ready = false;
    function paint() {
      const arabicFirst = halaScreens.examples.home({ ...views()[1], state: "loading" });
      const list = lines([
        ["First load", first, arabicFirst],
        ["Pull to refresh", ...views().map(refreshing)],
        ["Loading more", ...views().map(loadingMore)],
      ]);
      list.classList.add("ld-lines-list");
      mount("mobile").replaceChildren(list);
    }
    watchLoadingExamples((loaded) => { ready = loaded; home(loaded); });
    paint();
    document.addEventListener("docs:modes", (event) => {
      theme = event.detail.theme;
      home(ready);
      paint();
    });
  });
})();
