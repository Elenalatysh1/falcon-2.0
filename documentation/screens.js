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

  /* A new account has nothing to count, so the menu and the tab bar show no numbers and the bell has no dot. */
  function noCounts(screen) {
    screen.querySelectorAll(".nv-side .nv-pill, .nv-tabbar .nv-count").forEach((count) => {
      const item = count.closest("[aria-label]");
      if (item) item.setAttribute("aria-label", item.getAttribute("aria-label").replace(/, \d+$/, ""));
      count.remove();
    });
    screen.querySelectorAll(".button-dot, .nv-dot").forEach((dot) => dot.remove());
    return screen;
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
     width: "one" (500) or "two" (two columns of 500). sticky: the main button stays at the bottom of a long step.
     guest: before sign-in, so no quick actions and no notifications. */
  function flow({ lang = "en", theme = "light", crumbs = [], stepper, title, note, body, action, width = "one", sticky = false, guest = false }) {
    const t = FLOW[lang];
    const root = scope(el("div", `scr-flow${theme === "light" ? " studio-light" : ""}`), lang);
    root.dataset.theme = theme;
    root.dataset.width = width;
    const bar = el("div", "scr-flow-bar");
    const start = el("div", "scr-actions");
    start.append(control({ label: t.back, icon: "previous" }));
    if (crumbs.length) start.append(window.createBreadcrumbs({ items: crumbs.map((label) => ({ label })), locale: lang }));
    const end = el("div", "scr-actions");
    if (!guest) {
      end.append(
        control({ label: t.actions, variant: "primary", icon: "expand", iconPosition: "trailing" }),
        control({ label: t.bell, icon: "notifications", iconOnly: true }),
      );
    }
    end.append(control({ label: t.close, icon: "close", iconOnly: true }));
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

  /* The same step in the browser of a phone. The main button has its own bar, so it never covers the content. */
  function flowPhone({ lang = "en", platform = "ios", theme = "light", stepper, action, ...rest }) {
    const t = FLOW[lang];
    const top = scope(el("div", "scr-flow-top"), lang);
    const bar = el("div", "scr-flow-bar");
    const logo = sidebar("en", "dashboard").querySelector(".nv-word");
    bar.append(control({ label: t.back, icon: "previous", iconOnly: true }), logo, control({ label: t.close, icon: "close", iconOnly: true }));
    const steps = el("div", "scr-flow-steps");
    steps.append(stepper);
    top.append(el("span", "scr-url", "business.hala.com"), bar, steps);
    return phone({ lang, platform, theme, background: "haze", top, body: [flowBody(rest)], footer: action ? [actionBar({ actions: [action] })] : undefined });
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
  function reveal(target, smooth, also) {
    const scroller = target.closest(".scr-content, .scr-flow");
    /* The bars, the sidebar, a sheet and a message over the screen never move. */
    const over = target.offsetParent && getComputedStyle(target).position === "absolute" && !scroller?.contains(target.offsetParent);
    if (!scroller || over) return sideways(target);
    const view = scroller.getBoundingClientRect();
    const unit = view.height / scroller.clientHeight;
    const whole = target.closest(".scr-card, .ch-card");
    const box = (whole && whole.getBoundingClientRect().height + ROOM * unit <= view.height ? whole : target).getBoundingClientRect();
    const at = (y) => (y - view.top) / unit + scroller.scrollTop;
    /* A panel that hangs under the component counts too. */
    const bottom = at(Math.max(box.bottom, also && scroller.contains(also) ? also.getBoundingClientRect().bottom : 0)) + ROOM;
    let top = at(box.top) - ROOM;
    if (bottom <= scroller.clientHeight) top = 0;
    else if (bottom > top + scroller.clientHeight) top = Math.min(at(target.getBoundingClientRect().top) - ROOM, bottom - scroller.clientHeight);
    scroller.scrollTo({ top, behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
    sideways(target);
  }

  /* A narrow window moves sideways to the component. */
  function sideways(part) {
    /* A picture above its words moves with them. */
    const target = part.closest("[data-middle]") || part;
    const pane = target.closest(".scr-fit");
    if (!pane || pane.scrollWidth <= pane.clientWidth) return;
    const box = target.getBoundingClientRect();
    const edge = pane.getBoundingClientRect();
    /* A centred component that is wider than the window shows its middle, where its words are. */
    if (box.width > edge.width && getComputedStyle(target).textAlign === "center") pane.scrollLeft += (box.left + box.right - edge.left - edge.right) / 2;
    else pane.scrollLeft += target.closest('[dir="rtl"]') ? box.right - edge.right + ROOM : box.left - edge.left - ROOM;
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
     also: the panel that the component opens, which floats outside its box. mark: draw the line, after a choice of the reader. */
  function stage(host, { screen, find, also, key, address, mark }) {
    const same = host.dataset.screen === key;
    const before = looks.get(host);
    /* Two changes in a row: the first one had no time to put the screen back in its place. */
    const place = !same ? [] : before && !before.done ? before.place : [host.querySelector(".scr-content, .scr-flow")?.scrollTop, host.querySelector(".scr-fit")?.scrollLeft];
    const web = screen.matches(".scr-web, .scr-flow");
    /* In the other language the start of the screen is at the other side. */
    const turned = same && host.dataset.screenDir !== screen.dir;
    host.dataset.screen = key;
    host.dataset.screenDir = screen.dir;
    host.replaceChildren(web ? browser(address, screen) : screen);
    const top = host.closest(".studio-top");
    if (top) top.dataset.window = String(web);
    /* In a screen at work, the reader reaches these two with Tab. */
    host.querySelectorAll(".br-eye, .br-copy").forEach((button) => button.removeAttribute("tabindex"));
    const target = host.querySelector(find);
    const scroller = host.querySelector(".scr-content, .scr-flow");
    const pane = host.querySelector(".scr-fit");
    const panel = also ? host.querySelector(also) : undefined;
    if (mark) [target, panel].filter(Boolean).forEach(spot);
    /* The screen has no size while its page is hidden or before it is scaled, so the first look waits for one.
       A choice made inside the screen keeps its place. */
    before?.watch.disconnect();
    const look = { waiting: !same || mark || Boolean(before?.waiting), place, done: false };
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
        if (look.waiting) reveal(target, same && mark, panel);
        else if (moved || (first && turned)) sideways(target);
        look.waiting = false;
        look.done = true;
      });
    });
    look.watch.observe(host);
    looks.set(host, look);
    return target;
  }

  /* The stage of a Patterns page: the bar of the page, the whole screen in the same window or phone, and the facts under it.
     A new screen opens at its title. find: another place to open at, such as a dialog. */
  function pattern(api, { bar, facts, find = ".scr-head, .scr-flow-words, .scr-content", ...view }) {
    let host = api.stage.querySelector(":scope > .scr-stage");
    /* The stage stays where it is: a node that moves loses its scroll. */
    if (host) {
      host.previousElementSibling.replaceWith(bar);
      host.nextElementSibling?.remove();
    } else {
      host = el("div", "studio-stage scr-stage");
      api.stage.replaceChildren(bar, host);
    }
    if (facts) host.after(facts);
    stage(host, { ...view, find });
    return host;
  }

  /* Whole screens that show a component at work, each added by its Patterns page:
     examples.sales = ({ lang, theme, platform, ...options }) => node. */
  const examples = {};

  /* One still screen from each Patterns page, for the cards on the Introduction page.
     Each page adds its own: samples.dash = ({ lang, theme, platform }) => node. */
  const samples = {};

  window.halaScreens = { scope, sidebar, noCounts, pageHeader, actionBar, web, flow, flowPhone, phone, fit, stage, pattern, examples, samples };
})();
