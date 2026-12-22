/**
 * Breadcrumbs. Load vendor/hala-icons.js, then this script.
 *
 * createBreadcrumbs({ items, back, locale })
 * createBreadcrumbItem({ label, current, onClick, home, state })
 * createBreadcrumbHeader()
 * createMobileBreadcrumbs()   needs specimens.js
 *
 * Web trails link every level except the current page. More than four
 * levels collapse the middle. Mobile uses a back button instead.
 */
(function () {
  const MIRROR = new Set(["chevron-right", "chevron-left", "arrow-left", "line-arrow-left", "corner-down-right"]);

  function pascal(kebab) {
    return kebab.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
  }

  function icon(name, size) {
    const iconSet = window.halaIcons;
    if (!iconSet || !name) return null;
    const node = iconSet.icons[pascal(name)];
    if (!node) return null;
    const svg = iconSet.createElement(node);
    svg.classList.add("hala-icon");
    svg.dataset.icon = name;
    if (size) svg.dataset.size = size;
    if (MIRROR.has(name)) svg.dataset.mirror = "true";
    svg.style.strokeWidth = "var(--icon-stroke)";
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  const MAX_LEVELS = 4;

  function separator() {
    const node = el("span", "bc-sep");
    node.setAttribute("aria-hidden", "true");
    const glyph = icon("chevron-right");
    if (glyph) node.append(glyph);
    return node;
  }

  /* One step of a path (Figma Breadcrumb item). state renders an inert specimen: default | hover | focus | current. */
  function createBreadcrumbItem({ label, current, onClick, home, state } = {}) {
    const here = current || state === "current";
    const node = el(here || !onClick ? "span" : "button", here ? "bc-current" : "bc-link");
    if (node.tagName === "BUTTON") node.type = "button";
    if (here && !state) node.setAttribute("aria-current", "page");
    if (state && state !== "current") node.dataset.state = state;
    if (home) {
      const mark = icon("home", "inline");
      if (mark) node.append(mark);
    }
    const text = el("span", "bc-text");
    text.append(typeof label === "string" ? document.createTextNode(label) : label);
    if (!here && typeof label === "string") text.title = label;
    node.append(text);
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }

  /* The "…" step: a menu with the hidden levels. */
  function overflow(hidden, locale) {
    const slot = el("span", "bc-slot");
    const more = el("button", "bc-link bc-more", "…");
    more.type = "button";
    more.setAttribute("aria-label", locale === "ar" ? "إظهار المستويات المخفية" : "Show hidden levels");
    const menu = el("div", "bc-menu");
    menu.setAttribute("role", "menu");
    hidden.forEach((entry, depth) => {
      const item = el("button", "bc-item", entry.label);
      item.type = "button";
      item.setAttribute("role", "menuitem");
      item.dataset.level = String(Math.min(depth + 1, 2));
      const branch = icon("corner-down-right");
      if (branch) item.prepend(branch);
      item.addEventListener("click", () => {
        set(false);
        more.focus();
        if (entry.onClick) entry.onClick();
      });
      menu.append(item);
    });
    let open = false;
    const outside = (event) => {
      if (!slot.contains(event.target)) set(false);
    };
    function set(next) {
      open = next;
      more.setAttribute("aria-expanded", String(open));
      menu.hidden = !open;
      document[open ? "addEventListener" : "removeEventListener"]("click", outside);
    }
    more.addEventListener("click", () => set(!open));
    slot.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !open) return;
      set(false);
      more.focus();
    });
    slot.append(more, menu);
    set(false);
    return slot;
  }

  /**
   * createBreadcrumbs({ items: [{ label, onClick, home }], back, locale })
   * The last item is the current page. Past four levels the middle collapses into a menu.
   * back: true is the narrow web form, a chevron and the parent only.
   */
  function createBreadcrumbs({ items = [], back, locale } = {}) {
    const nav = el("nav", "bc-nav");
    nav.setAttribute("aria-label", locale === "ar" ? "مسار التنقل" : "Breadcrumb");
    if (back) {
      const parent = createBreadcrumbItem({ ...items[items.length - 2], current: false });
      const chevron = separator();
      chevron.classList.add("bc-back-chevron");
      nav.append(chevron, parent);
      return nav;
    }
    let path = items.map((item, index) => ({ ...item, current: index === items.length - 1 }));
    if (path.length > MAX_LEVELS) path = [path[0], { hidden: path.slice(1, -2) }, ...path.slice(-2)];
    path.forEach((item, index) => {
      if (index) nav.append(separator());
      nav.append(item.hidden ? overflow(item.hidden, locale) : createBreadcrumbItem(item));
    });
    return nav;
  }

  /* A line of text that may hold riyal amounts: numbers become amounts. */
  function rich(tag, parts) {
    const node = el(tag);
    [].concat(parts).forEach((part) => {
      if (typeof part === "number" && window.createAmount) node.append(window.createAmount(part, { size: "xs", signed: part < 0, whole: part > 0 }));
      else node.append(document.createTextNode(String(part)));
    });
    return node;
  }

  function createBreadcrumbHeader() {
    const pages = [
      {
        label: "Dashboard",
        title: "Good morning, Abdulaziz",
        sub: "Khamis Arabia Trading Co",
        action: "New transfer",
        primary: true,
        items: [
          ["Cards", "5 cards · 1 frozen", 1],
          ["Transactions", "248 this month"],
          ["POS", "9 terminals"],
        ],
      },
      {
        label: "Cards",
        title: "Cards",
        sub: ["5 cards · ", 42000, " monthly limit"],
        action: "Create card",
        items: [
          ["Marketing card", "•• 4417 · Omar Bakr", 2],
          ["Operations card", "•• 2086 · Frozen"],
          ["Travel card", "•• 7731 · Omar Bakr"],
        ],
      },
      {
        label: "Marketing card",
        title: "Marketing card",
        sub: "•• 4417 · Omar Bakr · Active",
        action: "Freeze card",
        items: [
          ["Transactions", "38 this month", 3],
          ["Limits", [5000, " / month"]],
          ["Settings", "Online, ATM, abroad"],
        ],
      },
      {
        label: "Transactions",
        title: "Transactions",
        sub: "Marketing card •• 4417 · October",
        action: "Export",
        items: [
          ["Careem", [-38.5, " · Yesterday"]],
          ["Jarir Bookstore", [-1249, " · Today"]],
          ["Google Ads", [-2000, " · 12 Oct"]],
        ],
      },
    ];
    let level = 3;
    const root = el("div", "bc-stage");
    const canvas = el("div", "bc-canvas");
    const trail = el("div");
    const body = el("div", "");

    function paint() {
      const page = pages[level];
      trail.replaceChildren(createBreadcrumbs({ items: pages.slice(0, level + 1).map((item, index) => ({
        label: item.label,
        onClick: index === level ? null : () => {
          level = index;
          paint();
        },
      })) }));
      body.replaceChildren();
      const heading = el("div", "bc-heading");
      const copy = el("div", "");
      copy.append(el("h3", "", page.title), rich("p", page.sub));
      const action = window.createButton({ label: page.action, variant: page.primary ? "primary" : "secondary", size: "md" });
      heading.append(copy, action);
      const tiles = el("div", "bc-tiles");
      page.items.forEach(([title, sub, to]) => {
        const tile = el(to == null ? "div" : "button", "bc-tile");
        if (to != null) {
          tile.type = "button";
          tile.addEventListener("click", () => {
            level = to;
            paint();
          });
        }
        tile.append(el("strong", "", title), rich("span", sub));
        tiles.append(tile);
      });
      body.append(heading, tiles);
    }

    canvas.append(trail, body);
    root.append(canvas);
    paint();
    return root;
  }

  function createMobileBreadcrumbs() {
    const screens = [
      {
        title: "Cards",
        rows: [
          ["Marketing card", "•• 4417 · Active", 1],
          ["Operations card", "•• 2086 · Frozen"],
          ["Travel card", "•• 7731 · Active"],
        ],
      },
      {
        title: "Marketing card",
        rows: [
          ["Transactions", "38 this month", 2],
          ["Limits", [5000, " / month"]],
          ["Card settings", "Online, ATM, abroad"],
        ],
      },
      {
        title: "Transactions",
        rows: [
          ["Careem", [-38.5, " · Yesterday"]],
          ["Jarir Bookstore", [-1249, " · Today"]],
          ["Google Ads", [-2000, " · 12 Oct"]],
        ],
      },
    ];
    let depth = 1;
    const root = el("div", "bc-phones");
    function phone(platform) {
      const card = el("div", "bc-phone-card");
      const device = el("div", "bc-phone");
      const bar = el("div", "bc-bar");
      const screen = el("div", "bc-screen");
      device.append(bar, screen);
      card.append(device);
      card.paint = () => {
        const page = screens[depth];
        const parent = depth > 0 ? screens[depth - 1].title : "";
        bar.replaceChildren();
        bar.dataset.align = platform === "ios" ? "center" : "start";
        if (depth > 0) {
          const back = el("button", "bc-back");
          back.type = "button";
          back.dataset.platform = platform;
          back.setAttribute("aria-label", `Back to ${parent}`);
          const glyph = icon(platform === "ios" ? "chevron-left" : "line-arrow-left");
          if (glyph) back.append(glyph);
          if (platform === "ios") back.append(document.createTextNode(parent.length > 12 ? "Back" : parent));
          back.addEventListener("click", () => {
            depth -= 1;
            paint();
          });
          bar.append(back);
        }
        const title = el("span", "bc-bar-title", platform === "ios" && depth === 0 ? "" : page.title);
        bar.append(title);
        if (platform === "ios" && depth > 0) bar.append(el("span", "bc-balance"));
        screen.replaceChildren();
        if (platform === "ios" && depth === 0) screen.append(el("h3", "bc-large", page.title));
        const rows = el("div", "bc-rows");
        page.rows.forEach(([name, sub, to]) => {
          const row = el(to == null ? "div" : "button", "bc-row");
          if (to != null) {
            row.type = "button";
            row.addEventListener("click", () => {
              depth = to;
              paint();
            });
          }
          const copy = el("div", "");
          copy.append(el("strong", "", name), rich("span", sub));
          row.append(copy);
          if (to != null) {
            const next = icon("chevron-right");
            if (next) row.append(next);
          }
          rows.append(row);
        });
        screen.append(rows);
      };
      return card;
    }

    const ios = phone("ios");
    const android = phone("android");
    function paint() {
      ios.paint();
      android.paint();
    }
    const row = (name, note, card) => {
      const label = el("span", "spec-row", name);
      label.append(el("small", "", note));
      return [label, card];
    };
    root.append(window.halaSpecimens.lines([
      row("iOS · back with parent name", "Parent name next to the chevron; switch to \"Back\" if it is longer than 12 characters. Swipe from the left edge also goes back.", ios),
      row("Android · top app bar", "Arrow icon, title beside it. The system back gesture and button do the same.", android),
    ]));
    paint();
    return root;
  }

  window.createBreadcrumbItem = createBreadcrumbItem;
  window.createBreadcrumbs = createBreadcrumbs;
  window.createBreadcrumbHeader = createBreadcrumbHeader;
  window.createMobileBreadcrumbs = createMobileBreadcrumbs;
})();
