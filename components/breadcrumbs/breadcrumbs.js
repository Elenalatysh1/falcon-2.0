/**
 * Breadcrumbs. Load vendor/hala-icons.js, then this script.
 *
 * createBreadcrumbs({ items, back, locale })
 * createBreadcrumbItem({ label, current, onClick, home, state })
 * createBreadcrumbHeader({ locale })
 * createMobileBreadcrumbs({ locale })   needs specimens.js, lists.js and navigation.js (the Mobile top bar)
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
    svg.style.strokeWidth = "var(--stroke-1-7)";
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
    more.setAttribute("aria-haspopup", "menu");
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
      if (!open) return;
      if (event.key === "Escape") {
        set(false);
        more.focus();
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      const rows = [...menu.children];
      const at = rows.indexOf(document.activeElement);
      const next = event.key === "ArrowDown" ? at + 1 : at < 0 ? rows.length - 1 : at - 1;
      rows[(next + rows.length) % rows.length].focus();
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

  function createBreadcrumbHeader({ locale } = {}) {
    const say = (en, ar) => (locale === "ar" ? ar : en);
    const pages = [
      {
        label: say("Dashboard", "لوحة التحكم"),
        title: say("Good morning, Mona", "صباح الخير، منى"),
        sub: say("Khamis Arabia Trading", "خميس العربية للتجارة"),
        action: say("New transfer", "تحويل جديد"),
        primary: true,
        items: [
          [say("Cards", "البطاقات"), say("5 cards · 1 frozen", "5 بطاقات · 1 مجمّدة"), 1],
          [say("Transactions", "العمليات"), say("248 this month", "248 هذا الشهر")],
          [say("POS", "نقاط البيع"), say("9 terminals", "9 أجهزة")],
        ],
      },
      {
        label: say("Cards", "البطاقات"),
        title: say("Cards", "البطاقات"),
        sub: say(["5 cards · ", 42000, " monthly limit"], ["5 بطاقات · الحد الشهري ", 42000]),
        action: say("Create card", "إنشاء بطاقة"),
        items: [
          [say("Marketing card", "بطاقة التسويق"), say("•• 4417 · Omar Bakr", "\u200e•• 4417 · عمر بكر"), 2],
          [say("Operations card", "بطاقة العمليات"), say("•• 2086 · Frozen", "\u200e•• 2086 · مجمّدة")],
          [say("Travel card", "بطاقة السفر"), say("•• 7731 · Omar Bakr", "\u200e•• 7731 · عمر بكر")],
        ],
      },
      {
        label: say("Marketing card", "بطاقة التسويق"),
        title: say("Marketing card", "بطاقة التسويق"),
        sub: say("•• 4417 · Omar Bakr · Active", "\u200e•• 4417 · عمر بكر · نشطة"),
        action: say("Freeze card", "تجميد البطاقة"),
        items: [
          [say("Transactions", "العمليات"), say("38 this month", "38 هذا الشهر"), 3],
          [say("Limits", "الحدود"), say([5000, " / month"], [5000, " / شهرياً"])],
          [say("Settings", "الإعدادات"), say("Online, ATM, abroad", "الإنترنت والصراف والخارج")],
        ],
      },
      {
        label: say("Transactions", "العمليات"),
        title: say("Transactions", "العمليات"),
        sub: say("Marketing card •• 4417 · October", "بطاقة التسويق \u200e•• 4417 · أكتوبر"),
        action: say("Export", "تصدير"),
        items: [
          [say("Careem", "كريم"), [-38.5, say(" · Yesterday", " · أمس")]],
          [say("Jarir Bookstore", "مكتبة جرير"), [-1249, say(" · Today", " · اليوم")]],
          [say("Google Ads", "إعلانات جوجل"), [-2000, say(" · 12 Oct", " · 12 أكتوبر")]],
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
      })), locale }));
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

  /* The app has no breadcrumbs: the back button of the Mobile top bar goes up one level. */
  function createMobileBreadcrumbs({ locale } = {}) {
    const say = (en, ar) => (locale === "ar" ? ar : en);
    const cards = say("Cards", "البطاقات");
    const card = say("Marketing card", "بطاقة التسويق");
    const list = say("Transactions", "العمليات");
    /* [title, second line, icon, screen that it opens] */
    const screens = [
      { title: cards, rows: [
        [card, say("•• 4417 · Active", "\u200e•• 4417 · نشطة"), "credit-card", 1],
        [say("Operations card", "بطاقة العمليات"), say("•• 2086 · Frozen", "\u200e•• 2086 · مجمّدة"), "credit-card"],
        [say("Travel card", "بطاقة السفر"), say("•• 7731 · Active", "\u200e•• 7731 · نشطة"), "credit-card"],
      ] },
      { title: card, rows: [
        [list, say("38 this month", "38 هذا الشهر"), "arrow-swap-horizontal", 2],
        [say("Limits", "الحدود"), say("Each month", "كل شهر"), "wallet", undefined, 5000],
        [say("Card settings", "إعدادات البطاقة"), say("Online, ATM, abroad", "الإنترنت والصراف والخارج"), "settings"],
      ] },
      { title: list, payments: [
        [say("Careem", "كريم"), say("Yesterday", "أمس"), -38.5],
        [say("Jarir Bookstore", "مكتبة جرير"), say("Today", "اليوم"), -1249],
        [say("Google Ads", "إعلانات جوجل"), say("12 Oct", "12 أكتوبر"), -2000],
      ] },
    ];
    let depth = 1;
    const root = el("div", "bc-phones");
    const open = (to) => {
      depth = to;
      paint();
    };

    function phone(platform) {
      const node = el("div", "bc-phone");
      node.dataset.platform = platform;
      node.paint = () => {
        const page = screens[depth];
        const large = depth === 0;
        const bar = createNavPart("topbar", { locale, platform, type: large ? "large" : "standard", showLarge: large, back: !large, scrolled: false, title: page.title });
        if (!large) {
          const back = bar.querySelector("button");
          back.setAttribute("aria-label", say(`Back to ${screens[depth - 1].title}`, `رجوع إلى ${screens[depth - 1].title}`));
          back.addEventListener("click", () => open(depth - 1));
        }
        const rows = page.payments
          ? page.payments.map(([merchant, detail, amount]) => createTransactionRow({ merchant, detail, amount }))
          : page.rows.map(([title, subtitle, icon, to, amount]) => createListItem({
            title, subtitle, leading: { icon },
            side: amount && createAmount(amount, { size: "s", whole: true, lang: locale }),
            onClick: to === undefined ? undefined : () => open(to),
          }));
        const screen = el("div", "bc-screen");
        const box = el("div", "bc-rows");
        box.append(createList({ label: page.title, items: rows }));
        screen.append(box);
        node.replaceChildren(bar, screen);
      };
      return node;
    }

    const phones = [phone("ios"), phone("android")];
    function paint() {
      phones.forEach((node) => node.paint());
    }
    const row = (name, note, node) => {
      const label = el("span", "spec-row", name);
      label.append(el("small", "", note));
      return [label, node];
    };
    root.append(window.halaSpecimens.lines([
      row(say("iOS · top bar", "iOS · الشريط العلوي"), say("A chevron, with the title in the centre. Swipe from the edge also goes back.", "سهم صغير والعنوان في الوسط. السحب من الحافة يرجع أيضاً."), phones[0]),
      row(say("Android · top bar", "Android · الشريط العلوي"), say("An arrow, with the title beside it. The system back gesture does the same.", "سهم والعنوان بجانبه. إيماءة الرجوع في النظام تفعل الشيء نفسه."), phones[1]),
    ]));
    paint();
    return root;
  }

  window.createBreadcrumbItem = createBreadcrumbItem;
  window.createBreadcrumbs = createBreadcrumbs;
  window.createBreadcrumbHeader = createBreadcrumbHeader;
  window.createMobileBreadcrumbs = createMobileBreadcrumbs;
})();
