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

  const FLOW = {
    en: { back: "Back", close: "Close", bell: "Notifications", actions: "Quick actions" },
    ar: { back: "رجوع", close: "إغلاق", bell: "الإشعارات", actions: "إجراءات سريعة" },
  };
  const control = (options) => {
    const node = window.createButton({ size: "sm", variant: "secondary", ...options });
    node.tabIndex = -1;
    return node;
  };

  /* One step of a workflow on the web: its own top bar, the stepper, the content and the haze behind it.
     action: the main button, or none when the body holds it.
     width: "one" (500) or "two" (two columns of 500). sticky: the main button stays at the bottom of a long step. */
  function flow({ lang = "en", theme = "light", crumbs = [], stepper, title, note, body, action, width = "one", sticky = false }) {
    const t = FLOW[lang];
    const root = scope(el("div", `scr-flow${theme === "light" ? " studio-light" : ""}`), lang);
    root.dataset.theme = theme;
    root.dataset.width = width;
    const bar = el("div", "scr-flow-bar");
    const start = el("div", "scr-actions");
    start.append(control({ label: t.back, icon: "previous" }));
    if (crumbs.length) start.append(window.createBreadcrumbs({ items: crumbs.map((label) => ({ label })), locale: lang }));
    const end = el("div", "scr-actions");
    end.append(
      control({ label: t.actions, variant: "primary", icon: "expand", iconPosition: "trailing" }),
      control({ label: t.bell, icon: "notifications", iconOnly: true }),
      control({ label: t.close, icon: "close", iconOnly: true }),
    );
    bar.append(start, end);
    const steps = el("div", "scr-flow-steps");
    steps.append(stepper);
    root.append(bar, steps, flowBody({ title, note, body, action, sticky }));
    return root;
  }

  function flowBody({ title, note, body, action, sticky }) {
    const content = el("div", "scr-flow-content");
    const words = el("div", "scr-flow-words");
    words.append(el("h4", "", title), el("p", "", note));
    content.append(words, ...body);
    if (!action) return content;
    const foot = el("div", "scr-flow-next");
    if (sticky) foot.dataset.sticky = "true";
    foot.append(action);
    content.append(foot);
    return content;
  }

  /* The same step in the browser of a phone. */
  function flowPhone({ lang = "en", theme = "light", stepper, ...rest }) {
    const t = FLOW[lang];
    const top = scope(el("div", "scr-flow-top"), lang);
    const bar = el("div", "scr-flow-bar");
    const logo = sidebar("en", "dashboard").querySelector(".nv-word");
    bar.append(control({ label: t.back, icon: "previous", iconOnly: true }), logo, control({ label: t.close, icon: "close", iconOnly: true }));
    const steps = el("div", "scr-flow-steps");
    steps.append(stepper);
    top.append(el("span", "scr-url", "business.hala.com"), bar, steps);
    return phone({ lang, theme, background: "haze", top, body: [flowBody({ ...rest, sticky: true })] });
  }

  /* bar: options for the Mobile top bar, or none. top: a node in its place. tabs: the active tab, or none. */
  function phone({ lang = "en", platform = "ios", theme = "light", background = "canvas", bar, top: custom, body, footer, tabs, layout = "docked" }) {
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
    if (custom) old.replaceWith(custom);
    else if (!bar) old.remove();
    else {
      const top = window.createNavPart("topbar", { locale: lang, platform, scrolled: false, ...bar });
      top.classList.add("scr-topbar");
      old.replaceWith(top);
      if (bar.type === "large") content.prepend(el("h4", "scr-large", bar.title));
    }
    return frame;
  }

  /* Draws a screen at its own width and scales it down whole to the width it gets.
     least: the smallest scale. Under it the screen keeps its size and scrolls sideways. */
  function fit(node, width, least = 0) {
    const host = el("div", "scr-fit");
    node.style.inlineSize = `${width}px`;
    host.append(node);
    const size = () => { if (host.clientWidth) node.style.zoom = String(Math.max(least, Math.min(1, host.clientWidth / width))); };
    new ResizeObserver(size).observe(host);
    return host;
  }

  /* The browser window of a component page: a whole 1440 by 900 screen, the same size on every page. */
  function browser(address, screen) {
    const frame = el("div", "studio-browser scr-window");
    const bar = el("div", "studio-browser-bar");
    bar.append(el("i"), el("i"), el("i"), el("span", "", address));
    frame.append(bar, fit(screen, 1440, 0.45));
    return frame;
  }

  const ROOM = 24;

  /* Scrolls the screen, never the page, until the component is in view, with the heading of its card when both fit. */
  function reveal(target, smooth) {
    const scroller = target.closest(".scr-content");
    const view = scroller.getBoundingClientRect();
    const unit = view.height / scroller.clientHeight;
    const whole = target.closest(".scr-card, .ch-card");
    const box = (whole && whole.getBoundingClientRect().height + ROOM * unit <= view.height ? whole : target).getBoundingClientRect();
    const top = (box.top - view.top) / unit + scroller.scrollTop;
    const seen = top + box.height / unit + ROOM <= scroller.clientHeight;
    scroller.scrollTo({ top: seen ? 0 : top - ROOM, behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
    sideways(target);
  }

  /* A narrow window moves sideways to the component. */
  function sideways(target) {
    const pane = target.closest(".scr-fit");
    if (!pane || pane.scrollWidth <= pane.clientWidth) return;
    const box = target.getBoundingClientRect();
    const edge = pane.getBoundingClientRect();
    pane.scrollLeft += target.closest('[dir="rtl"]') ? box.right - edge.right + ROOM : box.left - edge.left - ROOM;
  }

  /* A line round the component for 2 seconds, so the eye finds it in the screen. The time starts when the reader can see it. */
  function spot(target) {
    target.dataset.spot = "on";
    const watch = new IntersectionObserver((entries) => {
      if (target.isConnected && !entries.some((entry) => entry.isIntersecting)) return;
      watch.disconnect();
      setTimeout(() => { target.dataset.spot = "off"; }, 2000);
      setTimeout(() => { delete target.dataset.spot; }, 2400);
    }, { threshold: 0.2 });
    watch.observe(target);
  }

  /* One watch for each stage: { watch, waiting }. */
  const looks = new WeakMap();

  /* The stage of a component page: the component at work in a whole screen, in the fixed window or the fixed phone.
     screen: from halaScreens.examples. find: the selector of the component. key: a name for the screen, which keeps its place while the options change.
     mark: draw the line, after a choice of the reader. */
  function stage(host, { screen, find, key, address, mark }) {
    const same = host.dataset.screen === key;
    const place = same ? [host.querySelector(".scr-content")?.scrollTop, host.querySelector(".scr-fit")?.scrollLeft] : [];
    const web = screen.classList.contains("scr-web");
    host.dataset.screen = key;
    host.replaceChildren(web ? browser(address, screen) : screen);
    const top = host.closest(".studio-top");
    if (top) top.dataset.window = String(web);
    /* In a screen at work, the reader reaches these two with Tab. */
    host.querySelectorAll(".br-eye, .br-copy").forEach((button) => button.removeAttribute("tabindex"));
    const target = host.querySelector(find);
    const scroller = target.closest(".scr-content");
    const pane = host.querySelector(".scr-fit");
    if (mark) spot(target);
    /* The screen has no size while its page is hidden or before it is scaled, so the first look waits for one.
       A choice made inside the screen keeps its place. */
    const before = looks.get(host);
    before?.watch.disconnect();
    const look = { waiting: !same || mark || Boolean(before?.waiting) };
    let width = 0;
    look.watch = new ResizeObserver(() => {
      if (!scroller.clientHeight || !target.isConnected) return;
      const moved = width && width !== host.clientWidth;
      const first = !width;
      width = host.clientWidth;
      requestAnimationFrame(() => {
        if (first) {
          scroller.scrollTop = place[0] || 0;
          if (pane) pane.scrollLeft = place[1] || 0;
        }
        if (look.waiting) reveal(target, same && mark);
        else if (moved) sideways(target);
        look.waiting = false;
      });
    });
    look.watch.observe(host);
    looks.set(host, look);
    return target;
  }

  /* Whole screens that show a component at work, each added by its Patterns page:
     examples.sales = ({ lang, theme, platform, ...options }) => node. */
  const examples = {};

  /* One still screen from each Patterns page, for the cards on the Introduction page.
     Each page adds its own: samples.dash = ({ lang, theme, platform }) => node. */
  const samples = {};

  window.halaScreens = { scope, sidebar, pageHeader, actionBar, web, flow, flowPhone, phone, fit, stage, examples, samples };
})();
