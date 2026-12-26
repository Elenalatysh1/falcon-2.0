/* Introduction, the home page of the docs. Every preview is the real component, drawn small.
   Load after the component pages and the Patterns pages: the screens come from halaScreens.samples. */
(function () {
  const studio = window.halaStudio;
  const screens = window.halaScreens;
  const shared = window.halaPatterns;
  const page = document.querySelector('[data-page="introduction"]');
  if (!studio || !screens || !shared || !page) return;
  const { section, lightReset } = studio;
  const { fit, samples } = screens;
  const { el, button, badge, money, group, withId, rows } = shared;
  const scroll = document.querySelector(".docs-scroll");

  const box = (className, ...nodes) => {
    const node = el("div", className);
    node.append(...nodes);
    return node;
  };
  const row = (...nodes) => box("gs-row", ...nodes);
  const stack = (...nodes) => box("gs-stack", ...nodes);
  const arabic = (node) => {
    node.lang = "ar";
    node.dir = "rtl";
    return node;
  };
  /* A preview is a picture of the component: the card is the link. */
  const still = (node) => {
    node.inert = true;
    node.setAttribute("aria-hidden", "true");
    return node;
  };
  const glyph = (name, tone) => {
    const node = window.createIconTile({ icon: name, tone });
    return node;
  };
  const href = (id) => `#${id}`;
  const nameOf = (id) => {
    const link = document.querySelector(`.docs-link[href="#${id}"]`);
    return link ? (link.querySelector("[data-label]") || link).textContent.trim() : id;
  };
  const countIn = (part) => document.querySelectorAll(`.docs-group[data-section="${part}"] .docs-link`).length;

  function linkButton(label, target, extra) {
    const link = el("a", "gs-button");
    link.href = target;
    const inside = button(label, extra);
    inside.tabIndex = -1;
    link.append(inside);
    return link;
  }

  /* ---------- Library ---------- */

  const GROUPS = [["actions", "Actions"], ["forms", "Forms"], ["money", "Money"], ["data", "Data"], ["feedback", "Feedback"], ["layout", "Layout"]];
  const segment = (kind, options, value, extra) => group({ kind, label: "Example", options: options.map((label) => ({ label, value: label })), value, ...extra });
  const transaction = (merchant, initials, tone, amount, flow, label, status, detail = "12:41 · mada •• 3301") => window.createTransactionRow({ merchant, detail, initials, tone, amount, flow, status: { label, tone: status, icon: true } });

  /* id, group, one line, drawing, width it is drawn at, and a scale for a wide part that shows only its start */
  const { balance: BALANCE, received, iban } = window.halaSample;
  const LIBRARY = [
    ["button", "actions", "The main way to act. One primary on each screen.", () => row(button("Pay", { amount: "44.00" }), button("Cancel", { variant: "secondary" }))],
    ["button-groups", "actions", "Pick one, pick many, or act on a set.", () => stack(segment("segment", ["Day", "Week", "Month"], "Week"), segment("filter", ["Paid", "Pending", "Failed"], ["Paid"])), 340],
    ["command-menu", "actions", "Search and run anything with ⌘K.", () => window.createCommandMenu({ label: "Example" }), 520],
    ["filters", "actions", "Narrow a list by status, date or amount.", () => row(window.createFilterPill({ label: "Status", state: "count", count: 2 }), window.createFilterPill({ label: "Date" }), window.createFilterPill({ label: "Amount" }))],
    ["inputs", "forms", "Text, IBAN, phone, password and one-time code.", () => window.createInput({ label: "Reference", value: "INV-2026-1043", hint: "Shown on the receipt", size: "lg" }), 300],
    ["textarea", "forms", "A note, a reason or a comment.", () => window.createTextArea({ label: "Reason", value: "The amount does not match the invoice.", maxLength: 140 }), 320],
    ["dropdown", "forms", "Choose from a list, with search when it is long.", () => window.createSelect({ kind: "select", label: "Purpose", value: "supplier", options: [{ value: "supplier", label: "Supplier payment" }, { value: "rent", label: "Rent" }] }), 300],
    ["selection", "forms", "Checkbox, radio and toggle.", () => stack(window.createChoice({ kind: "checkbox", label: "Save this card", checked: true }), window.createChoice({ kind: "radio", label: "Send now", checked: true }), window.createChoice({ kind: "switch", label: "Alerts", checked: true })), 210],
    ["date-pickers", "forms", "A day or a range. The week starts on Sunday.", () => window.createDatePicker({ inline: true, today: window.halaSample.today }), 340],
    ["time-picker", "forms", "Slots, columns, a wheel or a dial.", () => window.createTimeWheel({ lang: "en" }), 360],
    ["file-upload", "forms", "Drop a file and follow it until it is done.", () => stack(window.createFileRow({ name: "Commercial-registration.pdf", meta: "1.2 MB · Uploaded", state: "uploaded" }), window.createFileRow({ name: "payroll_oct.csv", type: "csv", state: "uploading", progress: 60 })), 400],
    ["amounts", "money", "The riyal mark, the sign, then the number.", () => stack(money(BALANCE, { size: "l" }), money(86.25, { size: "s", kind: "credit", signed: true }), money(-1249, { size: "s", kind: "debit", signed: true }))],
    ["money-entry", "money", "Type an amount and pick who gets it.", () => window.createAmountEntry({ value: 1250, balance: BALANCE }), 380],
    ["balance-receipts", "money", "The balance on Home and the receipt after a payment.", () => window.createBalanceHero({ style: "card", balance: BALANCE, received, label: "Available balance", iban }), 390],
    ["payment-cards", "money", "Every Hala card, in every state.", () => window.createPaymentCard({ product: "purchase", size: "medium", last4: "3399" })],
    ["qr-links", "money", "Get paid with a code or a link.", () => row(window.createQrCode({ data: "https://hala.link/albaik-64", size: "s", logo: true }), window.createLinkChip({ domain: "hala.link", slug: "albaik-64" })), 420],
    ["confirm-auth", "money", "Check it, prove it is you, then send.", () => window.createOtp({ title: "Enter the code", description: "We sent it to 05• ••• ••12", value: "482", active: 3, interactive: false }), 400],
    ["data-tables", "data", "Sort, filter and act on many rows.", () => window.halaSample.table({}), 980, 0.56],
    ["lists", "data", "Transactions, settings and people.", () => window.createList({ label: "Example", items: [transaction("Al Baik", "AB", 1, 86.25, "in", "Settled", "settled"), transaction("Nour Trading", "NT", 3, 25000, "out", "Pending", "pending", "09:30 · Al Rajhi")] }), 380],
    ["charts", "data", "Money over time, and where it goes.", () => window.createBarChart({ count: 7, series: "single", selected: 6 }), 440],
    ["badges", "data", "The status of a payment, always in words.", () => row(badge({ label: "Settled", tone: "settled", icon: true }), badge({ label: "Pending", tone: "pending", icon: true }), badge({ label: "Declined", tone: "declined", icon: true }))],
    ["avatars", "data", "A person or a company, by letters or logo.", () => row(...[["KA", 4], ["NT", 3], ["AB", 1], ["MO", 2]].map(([initials, tone]) => window.createAvatar({ initials, tone, size: "l" })))],
    ["icon-tiles", "data", "An icon on a soft square, for rows and cards.", () => row(glyph("transfers", "brand"), glyph("cards", "info"), glyph("documents", "warning"), glyph("help"))],
    ["pagination", "data", "Move through a long table or a set of cards.", () => window.createPagination({ page: 2, pages: 5, size: 10, total: 48 }), 340],
    ["feedback", "feedback", "Alerts, toasts and notifications.", () => stack(window.createFeedback({ kind: "alert", tone: "success", style: "subtle", title: "Transfer sent", description: "It arrives the next business day." }), window.createFeedback({ kind: "snackbar", tone: "success", title: "Card frozen", action: "Undo" })), 380],
    ["overlays", "feedback", "Modals, drawers, sheets and menus.", () => window.createOverlay({ inline: true, kind: "modal", type: "confirm" }), 400],
    ["loading", "feedback", "Show the shape of what is coming.", () => stack(window.createSkeleton({ shape: "list-row" }), window.createSkeleton({ shape: "list-row" }), window.createSpinner({ size: "l" })), 340],
    ["progress", "feedback", "Where the person is, and what is left.", () => stack(window.createStepper({ steps: ["Recipient", "Amount", "Review"], current: 2, label: "Example" }), window.createProgressBar({ value: 64, label: "Example" })), 300],
    ["empty-states", "feedback", "Nothing here yet, and what to do next.", () => window.createEmptyState({ size: "page", icon: "documents", title: "No invoices yet", body: "Create your first invoice and send it as a link.", action: "Create invoice" }), 400],
    ["navigation", "layout", "The side menu, the top bars and the tab bar.", () => window.createNavPart("tabbar", { current: "cards", layout: "docked" }), 390],
    ["tabs", "layout", "Switch between views of the same thing.", () => window.createTabs({ label: "Example", options: [{ label: "All", value: "all" }, { label: "Money in", value: "in" }, { label: "Money out", value: "out" }], value: "all" })],
    ["breadcrumbs", "layout", "Where this page sits, and the way back.", () => window.createBreadcrumbs({ items: [{ label: "Transfers" }, { label: "Beneficiaries" }, { label: "Nour Trading" }] })],
    ["accordions", "layout", "Hide details until they are needed.", () => window.createAccordion({ variant: "card", interactive: false, items: [{ title: "Transfer limits", subtitle: "Daily and monthly", icon: "transfers", body: "You can send up to 100,000 a day.", open: false }, { title: "Card limits", subtitle: "Online and in store", icon: "cards", body: "", open: false }] }), 380],
    ["dividers", "layout", "A thin line between groups.", () => stack(window.createDivider({ tone: "strong" }), window.createDivider({ tone: "strong", label: "or" }), window.createDivider({ tone: "dashed" })), 280],
  ];

  function tile(id, note, preview, className) {
    const card = el("article", `gs-tile${className ? ` ${className}` : ""}`);
    const words = el("div", "gs-tile-words");
    const title = el("h3");
    const link = el("a", "", nameOf(id));
    link.href = href(id);
    title.append(link);
    words.append(title, el("p", "", note));
    card.append(still(box("gs-shot", preview)), words);
    return card;
  }

  function library() {
    const block = withId("introduction-library", section("Components", "Open a card for its states, code and rules."));
    const grid = el("div", "gs-tiles");
    const count = el("p", "gs-count");
    count.setAttribute("role", "status");
    const cards = LIBRARY.map(([id, part, note, make, width, scale]) => {
      const node = make();
      if (scale) {
        node.style.inlineSize = `${width}px`;
        node.style.zoom = String(scale);
      }
      const card = tile(id, note, width && !scale ? fit(node, width) : node);
      if (scale) card.querySelector(".gs-shot").dataset.kind = "start";
      card.dataset.component = id;
      card.dataset.part = part;
      return card;
    });
    const show = (part) => {
      cards.forEach((card) => { card.hidden = part !== "all" && card.dataset.part !== part; });
      const seen = cards.filter((card) => !card.hidden).length;
      count.textContent = `${seen} components`;
    };
    const filter = group({
      kind: "choice", size: "sm", label: "Show", value: "all",
      options: [["all", "All"], ...GROUPS].map(([value, label]) => ({ value, label })),
      onChange: show,
    });
    grid.append(...cards);
    block.append(box("gs-filter", filter, count), grid);
    show("all");
    return block;
  }

  /* ---------- Foundations ---------- */

  function swatches() {
    return row(...["--action-primary", "--text-primary", "--action-soft", "--warning", "--error", "--info"].map((name) => {
      const node = el("i", "gs-swatch");
      node.style.background = `var(${name})`;
      return node;
    }));
  }
  function pages() {
    return row(...["canvas", "primary"].map((ground) => {
      const node = el("div", "gs-ground");
      node.dataset.ground = ground;
      node.append(el("i"), el("i"));
      return node;
    }));
  }
  function letters() {
    const ar = arabic(el("span", "", "هلا"));
    return box("gs-letters", el("span", "", "Aa"), ar, el("span", "gs-digits", "123"));
  }
  function steps() {
    return box("gs-steps", ...[4, 8, 12, 16, 24, 32, 40].map((size) => {
      const bar = el("i");
      bar.style.blockSize = `var(--space-${size})`;
      return bar;
    }));
  }
  function lifted() {
    return row(...["--shadow-card", "--shadow-modal"].map((name) => {
      const node = el("i", "gs-lift");
      node.style.boxShadow = `var(${name})`;
      return node;
    }));
  }
  function spring() {
    return box("gs-spring", el("i"));
  }
  function picture(name) {
    const image = el("img", "gs-picture");
    image.src = `../media/illustrations-library/${name}.png`;
    image.alt = "";
    image.width = 120;
    image.height = 120;
    image.loading = "lazy";
    return image;
  }

  const FOUNDATIONS = [
    ["colors", "Every colour variable, in Light and Dark.", swatches],
    ["color-roles", "Which colour goes where, and why.", pages],
    ["typography", "Hala DS Font for words, Hala Mono for numbers.", letters],
    ["space", "Gaps, corners, sizes and lines.", steps],
    ["shadows", "How high a surface sits.", lifted],
    ["icons", "One two-tone set, some of them animated.", () => row(...["transfers", "cards", "wallet", "notifications"].map((name) => glyph(name, "grey")))],
    ["logo", "The wordmark, the symbol and the app icon.", () => el("span", "gs-logo")],
    ["motion", "Springs, durations and Reduce Motion.", spring],
    ["illustrations", "Real objects for empty, result and first screens.", () => picture("payment-accepted")],
  ];

  function foundations() {
    const block = withId("introduction-foundations", section("Foundations", "The values that every component is built from."));
    const grid = el("div", "gs-tiles");
    grid.append(...FOUNDATIONS.map(([id, note, make]) => tile(id, note, make(), "gs-tile-low")));
    block.append(grid);
    return block;
  }

  /* ---------- Principles ---------- */

  const PRINCIPLES = [
    ["Money first", "Amounts are the most important thing on the screen. The riyal mark, the sign, then the number.", () => row(money(-25000, { size: "l", kind: "debit", signed: true }), badge({ label: "Pending", tone: "pending", icon: true }))],
    ["One main action", "Each screen has one primary button, so the next step is clear.", () => row(button("Cancel", { variant: "secondary" }), button("Send", { amount: "25000.00" }))],
    ["Calm by default", "White cards on a grey page, or grey cards on a white page. Colour only shows meaning.", pages],
    ["Say what happens", "Buttons are verbs, errors say how to fix them, and money always says what comes next.", () => window.createFeedback({ kind: "alert", tone: "info", style: "subtle", title: "Arrives the next business day" })],
    ["Made for Saudi business", "Arabic and English get the same care. The week starts on Sunday and VAT is always shown.", () => box("gs-two", window.createListItem({ title: "Send money", leading: { icon: "transfers" }, trailing: "chevron" }), arabic(window.createListItem({ title: "إرسال أموال", leading: { icon: "transfers" }, trailing: "chevron" })))],
    ["Same on every platform", "One set of parts for web, iOS and Android. Each follows the habits of its platform.", () => row(...["Web", "iOS", "Android"].map((name) => badge({ variant: "feature", label: name, tone: "brand" })))],
  ];

  function principles() {
    const block = withId("introduction-principles", section("Principles", "What every Hala screen should do."));
    const grid = el("div", "gs-tiles gs-principles");
    grid.append(...PRINCIPLES.map(([title, text, make]) => {
      const card = el("article", "gs-tile gs-tile-low");
      const words = box("gs-tile-words", el("h3", "", title), el("p", "", text));
      card.append(still(box("gs-shot", make())), words);
      return card;
    }));
    block.append(grid);
    return block;
  }

  /* ---------- Start, news ---------- */

  const START = [
    ["Designers", "users", ["Turn on the library in Figma.", "Start every screen from the App shell.", "Draw Arabic and phones with the first version."], "designers"],
    ["Developers", "settings", ["Add styles/foundations.css once.", "Call the same functions these pages use.", "Test in Arabic, in Dark and with the keyboard."], "developers"],
    ["AI assistants", "sparkles", ["Add the rules file to the project.", "Ask for one component at a time.", "Check the result with the list."], "assistants"],
    ["Product and content", "documents", ["Pick the pattern before the screen.", "Write buttons as verbs.", "Use one format for money, dates and IBANs."], "content"],
  ];

  function start() {
    const block = withId("introduction-start", section("Get started", "Three steps for each role."));
    const grid = el("div", "gs-roles");
    START.forEach(([name, icon, list, target]) => {
      const card = el("article", "gs-role");
      const steps = el("ol");
      steps.append(...list.map((text) => el("li", "", text)));
      const head = box("gs-role-head", glyph(icon, "brand"), el("h3", "", name));
      card.append(head, steps, linkButton("Read the guide", `#how-to-use/${target}`, { variant: "secondary", size: "sm" }));
      grid.append(card);
    });
    block.append(grid);
    return block;
  }

  const NEWS = [
    ["2026-12-23", "Patterns", "Seven pages rebuilt with whole screens you can click through.", "fintech"],
    ["2026-12-23", "Motion", "The springs are the exact Figma springs, with code for each platform.", "motion/motion-tab-changelog"],
    ["2026-12-23", "Icons", "Dark icons have the lighter second tone from Figma.", "icons/icons-tab-changelog"],
    ["2026-12-22", "Names", "CSS variables have the same names as in Figma. The old names are listed.", "space/space-tab-changelog"],
    ["2026-12-22", "QR & links", "The codes made on the web can be scanned again.", "qr-links/qr-links-tab-changelog"],
    ["2026-12-14", "Components", "Every page has a playground, code for three platforms and Arabic.", "button"],
  ];

  function news() {
    const block = withId("introduction-new", section("What's new", "Each page keeps its own Changelog."));
    const log = el("div", "studio-log gs-news");
    NEWS.forEach(([date, title, text, target]) => {
      const line = el("div");
      const time = el("time", "", date);
      time.dateTime = date;
      const link = el("a", "", title);
      link.href = href(target);
      line.append(time, link, el("span", "", text));
      log.append(line);
    });
    block.append(log);
    return block;
  }

  /* ---------- Page ---------- */

  /* The Bank card page keeps its parts in halaBankCard. */
  const bank = window.halaBankCard;
  const screen = {
    ...samples,
    card: ({ lang, theme, platform }) => bank.bell(studio.device({ lang, theme, platform }, null, () => ({ title: lang === "ar" ? "البطاقات" : "Cards", node: bank.cardList(lang) })), lang),
  };

  const SCREENS = [
    ["dash", "Home, cash flow and sales."],
    ["fintech", "Send money, from amount to receipt."],
    ["banking", "Cards, beneficiaries, payroll and approvals."],
    ["workflows", "One step on each screen."],
    ["summary-confirm", "The last check before money moves."],
    ["page-backgrounds", "Which grey goes behind which card."],
    ["card", "Card details, limits and adding a card."],
  ];

  page.classList.add("studio-page", "gs-page");
  page.dataset.studio = "true";
  let drawn = "";

  function paint({ platform, theme }) {
    const key = `${platform}/${theme}`;
    if (drawn === key) return;
    const first = !drawn;
    drawn = key;
    if (first) {
      lightReset();
      fill();
    }
    const phone = platform === "android" ? "android" : "ios";
    const view = { lang: "en", theme };
    page.querySelector(".gs-stage").replaceChildren(
      still(box("gs-stage-web", screen.dash({ ...view, platform: "web" }))),
      still(box("gs-stage-phone", screen.dash({ ...view, platform: phone }))),
    );
    page.querySelectorAll("[data-screen]").forEach((card) => {
      const shot = card.querySelector(".gs-shot");
      const app = platform !== "web" || card.dataset.screen === "card";
      shot.dataset.kind = app ? "phone" : "web";
      shot.replaceChildren(screen[card.dataset.screen]({ ...view, platform: app ? phone : "web" }));
    });
  }

  function fill() {
    const head = page.querySelector(":scope > .head");
    page.querySelector(":scope > main")?.remove();
    head.classList.add("studio-head");
    const title = head.querySelector("h1");
    title.classList.add("studio-name");
    const intro = el("div", "studio-intro");
    const facts = el("dl", "gs-facts");
    [[countIn("components"), "components"], [countIn("patterns"), "patterns"], [countIn("foundations"), "foundations"], ["3", "platforms"], ["2", "languages"]].forEach(([value, label]) => {
      const fact = el("div");
      fact.append(el("dt", "", label), el("dd", "", String(value)));
      facts.append(fact);
    });
    intro.append(title, head.querySelector(".lede"),
      box("gs-row gs-actions", linkButton("Browse components", "#introduction/introduction-library", { size: "lg" }), linkButton("How to use", "#how-to-use", { size: "lg", variant: "secondary" })),
      facts);
    const stage = el("div", "gs-stage");
    head.replaceChildren(box("studio-top gs-top", intro, stage));

    const real = withId("introduction-screens", section("Screens", "Whole screens, built from the same parts."));
    const wide = el("div", "gs-tiles gs-screens");
    wide.append(...SCREENS.map(([id, note]) => {
      const card = tile(id, note, el("span"));
      card.dataset.screen = id;
      return card;
    }));
    real.append(wide);

    const what = withId("introduction-what", rows("What is in it", "Four layers. Each one is built from the one before it.", [
      ["Foundations", "Colour, type, space, icons, motion and the logo. In Figma they are variables, in code they are CSS variables with the same names."],
      ["Components", "From a button to a data table. Each has its states, Light and Dark, Arabic, and code for web, iOS and Android."],
      ["Patterns", "How components work together: sending money, paying a team, reading a dashboard."],
      ["Resources", "Where Figma and the code still differ, and who fixes it."],
    ]));
    const body = el("div", "gs-body");
    body.append(what, library(), real, foundations(), principles(), start(), news(),
      box("wrap gs-ask", el("p", "", "Need a part that isn't here? Ask the design team before you build one.")));
    page.append(body);
    const [, target] = location.hash.replace(/^#/, "").split("/");
    if (target) requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ block: "start" }));
  }

  /* Drawn the first time the page opens, so the other pages do not wait for it. */
  document.addEventListener("docs:modes", ({ detail }) => {
    if (detail.page === "introduction") paint({ platform: detail.platform, theme: detail.theme === "dark" ? "dark" : "light" });
  });
})();
