/* Whole screens for the Patterns pages: the web App shell and a phone, both built from the real parts.
   Load after studio.js and the components. */
(function () {
  const studio = window.halaStudio;
  if (!studio || !window.createNavShell) return;
  const { el } = studio;

  const scope = (node, lang) => {
    node.lang = lang === "ar" ? "ar" : "en";
    node.dir = lang === "ar" ? "rtl" : "ltr";
    return node;
  };

  /* The App shell sidebar with one active item, copied still so the example keeps its page. */
  const sidebars = {};
  function sidebar(lang, active) {
    const key = `${lang}/${active}`;
    if (!sidebars[key]) {
      const host = el("div", "scr-probe");
      const shell = window.createNavShell({ locale: lang, page: active });
      host.append(shell);
      document.body.append(host);
      sidebars[key] = shell.querySelector(".nv-side").cloneNode(true);
      host.remove();
    }
    const side = sidebars[key].cloneNode(true);
    side.querySelectorAll("button, a, [tabindex]").forEach((control) => { control.tabIndex = -1; });
    return side;
  }

  /* Page header: breadcrumbs, title, one line and the actions. */
  function pageHeader({ lang, crumbs, title, note, actions = [] }) {
    const node = scope(el("header", "scr-head"), lang);
    if (crumbs) node.append(window.createBreadcrumbs({ items: crumbs.map((label) => ({ label })), locale: lang }));
    const row = el("div", "scr-head-row");
    const words = el("div", "scr-head-words");
    words.append(el("h4", "scr-title", title));
    if (note) words.append(el("p", "scr-note", note));
    row.append(words);
    if (actions.length) {
      const buttons = el("div", "scr-actions");
      buttons.append(...actions);
      row.append(buttons);
    }
    node.append(row);
    return node;
  }

  /* Action bar: a short note, then the buttons with the main one last. */
  function actionBar({ note, actions }) {
    const bar = el("div", "scr-action");
    if (note) bar.append(el("p", "scr-note", note));
    const buttons = el("div", "scr-actions");
    buttons.append(...actions);
    bar.append(buttons);
    return bar;
  }

  /* background: "canvas" or "primary". body: nodes for the Content slot. footer: the Footer slot. */
  function web({ lang = "en", theme = "light", active = "dashboard", background = "canvas", body, footer }) {
    const root = scope(el("div", `scr-web${theme === "light" ? " studio-light" : ""}`), lang);
    root.dataset.theme = theme;
    root.dataset.background = background;
    const main = el("div", "scr-main");
    const content = el("div", "scr-content");
    content.append(...body);
    main.append(window.createNavWebTopBar({ locale: lang }), content);
    if (footer) main.append(footer);
    root.append(sidebar(lang, active), main);
    return root;
  }

  /* bar: options for the Mobile top bar, or none. tabs: the active tab, or none. */
  function phone({ lang = "en", platform = "ios", theme = "light", background = "canvas", bar, body, footer, tabs, layout = "docked" }) {
    const foot = footer || tabs ? el("div", "scr-foot") : undefined;
    if (footer) foot.append(...footer);
    if (tabs) foot.append(window.createNavPart("tabbar", { locale: lang, layout, current: tabs }));
    const content = scope(el("div", "scr-content"), lang);
    content.append(...body);
    const frame = studio.device({ lang, platform, theme }, null, () => ({ title: "", node: content, foot }));
    const screen = frame.querySelector(".studio-screen");
    screen.classList.add("scr-phone");
    screen.dataset.background = background;
    screen.dataset.tabs = tabs ? layout : "none";
    const old = screen.querySelector(".studio-appbar");
    if (!bar) old.remove();
    else {
      const top = window.createNavPart("topbar", { locale: lang, platform, scrolled: false, ...bar });
      top.classList.add("scr-topbar");
      old.replaceWith(top);
      if (bar.type === "large") content.prepend(el("h4", "scr-large", bar.title));
    }
    return frame;
  }

  /* Draws a screen at its own width and scales it down whole to the width it gets. */
  function fit(node, width) {
    const host = el("div", "scr-fit");
    node.style.inlineSize = `${width}px`;
    host.append(node);
    const size = () => { if (host.clientWidth) node.style.zoom = String(Math.min(1, host.clientWidth / width)); };
    new ResizeObserver(size).observe(host);
    return host;
  }

  window.halaScreens = { scope, sidebar, pageHeader, actionBar, web, phone, fit };
})();
