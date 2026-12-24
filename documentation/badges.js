(function () {
  const page = document.querySelector('[data-page="badges"]');
  if (!page || !window.createBadge || !window.halaSpecimens) return;

  const statuses = [
    ["settled", "Settled", "Money is in the account"],
    ["pending", "Pending", "Waiting for the bank or approval"],
    ["processing", "Processing", "Being sent right now"],
    ["scheduled", "Scheduled", "Will run on a set date"],
    ["declined", "Declined", "Rejected, no money moved"],
    ["refunded", "Refunded", "Returned to the customer"],
    ["frozen", "Frozen", "Card temporarily blocked"],
    ["draft", "Draft", "Saved, not submitted"],
    ["expired", "Expired", "Link or document no longer valid"],
    ["active", "Active", "Working and in use"],
    ["cancelled", "Cancelled", "Stopped, it will not run"],
  ];
  /* The approved Arabic labels of the Figma set. */
  const arabic = {
    settled: "مُسدَّد",
    pending: "معلّق",
    processing: "قيد المعالجة",
    scheduled: "مجدول",
    declined: "مرفوض",
    refunded: "مُسترد",
    frozen: "مُجمّد",
    draft: "مسودة",
    expired: "منتهي",
    active: "نشط",
    cancelled: "ملغى",
  };
  const sizes = [
    ["lg", "Large", "Page headers, card details, mobile detail screens."],
    ["md", "Medium", "Default. Lists, cards, plan options."],
    ["sm", "Small", "Sidebar counts, mobile list rows, dense tables."],
  ];
  const filters = [
    ["Status", "Settled"],
    ["Method", "mada"],
    ["Branch", "Olaya"],
    ["Amount", "Over ", "500"],
  ];
  const teams = [
    ["Marketing", "scheduled"],
    ["Operations", "brand"],
    ["Finance", "info"],
    ["Sales", "warning"],
    ["Admin", "neutral"],
  ];
  const rows = [
    ["Al Baik · Olaya", "Today, 12:41", "mada •• 3301", "+ 86.25", true],
    ["Jarir Bookstore", "Today, 11:08", "Visa •• 4417", "− 1,249.00", false],
    ["Nour Trading", "Today, 09:30", "Transfer", "− 25,000.00", false],
    ["Careem", "Yesterday", "Visa •• 4417", "− 38.50", false],
    ["Online store #2041", "Yesterday", "Apple Pay", "+ 420.00", true],
  ];
  const mobileRows = [
    ["Al Baik · Olaya", "Today, 12:41", "+ 86.25", 0, true],
    ["Nour Trading", "Today, 09:30", "− 25,000.00", 1, false],
    ["Monthly rent", "Sun 1 Nov", "− 12,000.00", 3, false],
    ["Careem", "Yesterday", "− 38.50", 4, false],
    ["Online store #2041", "Yesterday", "+ 420.00", 0, true],
    ["Jarir Bookstore", "Sun 18 Oct", "+ 1,249.00", 5, true],
  ];
  const chips = [
    ["All", null],
    ["Settled", 0],
    ["Pending", 1],
    ["Scheduled", 3],
    ["Declined", 4],
  ];
  const detailTones = ["settled", "pending", "declined", "refunded"];
  const tabbar = [
    ["home", "Home", 0, true],
    ["cards", "Cards", 0, false],
    ["transfers", "Payments", 3, false],
    ["notifications", "Inbox", 4, false],
  ];

  const s = {
    n: 4,
    tags: [0, 1, 2, 3],
    rowSt: [0, 1, 3, 4, 2],
    detail: 0,
    chip: 0,
  };

  const { el, lines, matrix, rtl } = window.halaSpecimens;

  function mount(name) {
    return page.querySelector(`[data-badges="${name}"]`);
  }

  function icon(name) {
    return drawBadgeIcon(name);
  }

  const initials = window.companyInitials;

  function badge(options) {
    return createBadge(options);
  }

  function sar() {
    const node = el("span", "list-sar");
    node.setAttribute("role", "img");
    node.setAttribute("aria-label", "riyals");
    return node;
  }

  /* "+ 86.25" or "184,320": Riyal sign, then the sign, then Hala Mono digits, always left to right. */
  function money(value) {
    const sign = /^[+−]/.test(value) ? value[0] : "";
    const digits = (sign ? value.slice(1) : value).trim().replace(/,/g, "");
    const number = Number(digits);
    const node = window.createAmount(sign === "−" ? -number : number, {
      size: "s", signed: Boolean(sign), whole: !digits.includes("."), kind: sign === "+" ? "credit" : "plain",
    });
    node.classList.add("bd-money");
    return node;
  }

  function sheet(name, rows) {
    mount(name).replaceChildren(lines(rows));
  }

  function row(...items) {
    const node = el("div", "spec-items");
    items.forEach((item) => node.append(item));
    return node;
  }

  function note(label, text) {
    const head = el("span", "spec-row", label);
    head.append(el("small", "", text));
    return head;
  }

  function ar(...nodes) {
    const wrap = rtl(...nodes);
    wrap.classList.add("bd-arabic");
    return wrap;
  }

  function fillSizes() {
    sheet("sizes", sizes.map(([size, name, use]) => [
      note(name, use),
      badge({ tone: "settled", size, icon: true, label: "Settled" }),
      badge({ tone: "pending", size, icon: true, label: "Pending" }),
      badge({ variant: "feature", tone: "brand", size, label: "NEW" }),
      badge({ variant: "count", tone: "count", size, value: 4 }),
      ar(badge({ tone: "settled", size, icon: true, label: arabic.settled }), badge({ tone: "pending", size, icon: true, label: arabic.pending })),
    ]));
  }

  function fillStatuses() {
    const styles = ["Subtle", "Outline", "Solid", "Dot"];
    const grid = matrix(styles, statuses.map(([tone, name]) => [name, [tone, name]]), (style, [tone, name]) => {
      const variant = style.toLowerCase();
      const cell = el("span", "bd-cell");
      cell.append(badge({ tone, variant, icon: variant !== "dot", label: name }));
      return cell;
    });
    grid.querySelectorAll(".spec-row").forEach((head, index) => {
      const when = statuses[index][2];
      if (when) head.append(el("small", "", when));
    });
    const inArabic = (variant) => statuses.filter(([tone]) => arabic[tone]).map(([tone]) => badge({ tone, variant, icon: variant !== "dot", label: arabic[tone] }));
    mount("statuses").replaceChildren(grid, lines([
      ["Arabic", ar(...inArabic("subtle"))],
      ["Arabic, dot", ar(...inArabic("dot"))],
    ]));
  }

  function fillCounters() {
    const bell = el("span", "bd-anchor");
    const bellIcon = icon("notifications");
    if (bellIcon) bell.append(bellIcon);
    if (s.n > 0) bell.append(badge({ variant: "count", tone: "count", size: "sm", value: s.n, ring: true }));
    const chat = el("span", "bd-anchor");
    const chatIcon = icon("chat");
    if (chatIcon) chat.append(chatIcon);
    chat.append(badge({ variant: "count", tone: "dot", ring: true }));
    const online = window.createAvatar({ initials: "AA", tone: 4, badge: "online" });
    const offline = window.createAvatar({ initials: "OB", tone: 1, badge: "offline" });
    const fewer = createButton({ icon: "minus", iconOnly: true, variant: "secondary", size: "xs", ariaLabel: "Fewer" });
    const more = createButton({ icon: "add", iconOnly: true, variant: "secondary", size: "xs", ariaLabel: "More" });
    const big = createButton({ label: "120", variant: "secondary", size: "xs" });
    const redraw = () => { fillCounters(); fillTabs(); };
    fewer.addEventListener("click", () => { s.n = Math.max(0, s.n - 1); redraw(); });
    more.addEventListener("click", () => { s.n += 1; redraw(); });
    big.addEventListener("click", () => { s.n = 120; redraw(); });
    const inverse = el("span", "bd-inverse");
    inverse.append(badge({ variant: "count", tone: "inverse", value: 4 }));
    const nav = el("div", "bd-nav");
    nav.dataset.badges = "nav";
    const tabs = el("div", "bd-tabs");
    tabs.dataset.badges = "tabs";
    const verified = window.createAvatar({ initials: "AA", tone: 4 });
    verified.append(badge({ variant: "presence", tone: "verified" }));
    const navArabic = el("div", "bd-nav");
    const inArabic = ar(navArabic);
    sheet("counters", [
      [note("Count", "Red. Over 99 shows 99+."), badge({ variant: "count", tone: "count", value: 4 }), badge({ variant: "count", tone: "count", value: 120 })],
      ["Warning", badge({ variant: "count", tone: "warning", value: 12 })],
      ["Neutral", badge({ variant: "count", tone: "neutral", value: 4 })],
      ["Inverse", inverse],
      [note("Sizes", "Large 28, Medium 24, Small 20."), ...["lg", "md", "sm"].map((size) => badge({ variant: "count", tone: "count", size, value: 4 }))],
      [note("Dot", "Something new, without a number."), badge({ variant: "count", tone: "dot" })],
      [note("On icons and avatars", "Count, new dot, online, offline, verified."), bell, chat, online, offline, verified],
      ["Try the count", fewer, el("span", "bd-count", String(s.n)), more, big],
      ["Sidebar", nav, inArabic],
      ["Tab bar", tabs],
    ]);
    fillNav(nav, ["Transfers", "eCommerce", "Cards", "NEW"]);
    fillNav(navArabic, ["التحويلات", "المتجر الإلكتروني", "البطاقات", "جديد"]);
    fillTabs();
  }

  function fillNav(root, [transfers, store, cards, fresh]) {
    [
      ["transfers", transfers, badge({ variant: "count", tone: "warning", size: "sm", value: 3 })],
      ["ecommerce", store, badge({ variant: "feature", tone: "brand", label: fresh })],
      ["cards", cards, badge({ variant: "count", tone: "dot" })],
    ].forEach(([name, label, mark], index) => {
      const row = el("div", "bd-nav-row");
      if (index === 1) row.dataset.on = "true";
      const glyph = icon(name);
      if (glyph) row.append(glyph);
      row.append(el("span", "", label), mark);
      root.append(row);
    });
  }

  function fillTabs() {
    const root = mount("tabs");
    root.replaceChildren();
    tabbar.forEach(([name, label, count, on]) => {
      const tab = el("span", "bd-tab");
      if (on) tab.dataset.on = "true";
      const wrap = el("span");
      const glyph = icon(name);
      if (glyph) wrap.append(glyph);
      const shown = name === "notifications" ? s.n : count;
      if (shown > 0) wrap.append(badge({ variant: "count", tone: "count", size: "sm", value: shown, ring: true }));
      tab.append(wrap, label);
      root.append(tab);
    });
  }

  function fillExtras() {
    const feature = (tone, label) => badge({ variant: "feature", tone, label });
    const verified = badge({ tone: "brand", icon: "confirm", label: "Verified" });
    const company = el("div", "bd-company");
    const who = el("div");
    who.append(el("strong", "", "Khamis Arabia Trading Co"), el("span", "", "2346041544"));
    company.append(who, badge({ variant: "frosted", tone: "neutral", label: "Approved" }));
    const trend = (tone, arrow, label) => badge({ variant: "trend", tone, icon: arrow, label });
    const kpi = el("div", "bd-amount");
    kpi.append(money("184,320"), trend("up", "arrow-up-right", "12.4%"));
    sheet("feature", [
      ["Feature label", feature("brand", "NEW"), feature("info", "BETA"), feature("ink", "PRO"), ar(feature("brand", "جديد"))],
      [note("Label badge", "Plan, card and status hints."),
        badge({ tone: "brand", label: "Recommended" }),
        badge({ tone: "up", label: "Save 20%" }),
        badge({ tone: "ink", label: "Most popular" }),
        badge({ tone: "gradient", label: "Included" }),
        badge({ tone: "neutral", label: "Coming soon" }),
        ar(badge({ tone: "brand", label: "موصى به" }))],
      [note("Trend", "Against the previous period."), trend("up", "arrow-up-right", "12.4%"), trend("down", "arrow-down-right", "3.1%"), trend("flat", "minus", "0.0%"),
        ar(trend("up", "arrow-up-right", "12.4%"), trend("down", "arrow-down-right", "3.1%"))],
      [note("Trend tone", "Good or bad for the business."), trend("down", "arrow-up-right", "5.4%"), trend("up", "arrow-down-right", "6.0%"), trend("flat", "arrow-up-right", "3")],
      ["POS sales, last 30 days", kpi],
      [note("Verification", "Next to the name, never alone."),
        verified,
        badge({ tone: "warning", icon: "pending", label: "Verification pending" }),
        badge({ tone: "error", icon: "expired", label: "Documents needed" }),
        badge({ tone: "info", icon: "info", label: "New beneficiary" }),
        ar(badge({ tone: "brand", icon: "confirm", label: "موثّق" }), badge({ tone: "warning", icon: "pending", label: "التوثيق معلّق" }), badge({ tone: "error", icon: "expired", label: "مستندات مطلوبة" }), badge({ tone: "info", icon: "info", label: "مستفيد جديد" }))],
      ["On a company card", company],
    ]);
  }

  function filterTag(key, label, value, onDismiss) {
    const tag = badge({ variant: "tag", key, label: label + (value || ""), dismissible: true, onDismiss });
    if (value) {
      tag.querySelector(".badge-value").replaceChildren(label, sar(), value);
    }
    return tag;
  }

  function art(kind, mark, number) {
    const node = el("div", "bd-art");
    node.dataset.art = kind;
    node.append(mark, el("b", "", number));
    return node;
  }

  function fillTags() {
    const tags = row();
    s.tags.forEach((index) => {
      const [key, label, value] = filters[index];
      tags.append(filterTag(key, label, value, () => {
        s.tags = s.tags.filter((item) => item !== index);
        fillTags();
      }));
    });
    if (s.tags.length > 1) {
      const clear = el("button", "bd-clear", "Clear all");
      clear.type = "button";
      clear.addEventListener("click", () => { s.tags = []; fillTags(); });
      tags.append(clear);
    }
    if (!s.tags.length) {
      tags.append(el("span", "bd-muted", "No filters applied."));
    }
    if (s.tags.length < filters.length) {
      const restore = el("button", "bd-clear", "Restore");
      restore.type = "button";
      restore.addEventListener("click", () => { s.tags = [0, 1, 2, 3]; fillTags(); });
      tags.append(restore);
    }
    const arabicTag = badge({ variant: "tag", key: "الحالة", label: arabic.settled, dismissible: true });
    const cards = el("div", "bd-cards");
    const arabicArt = art("brand", badge({ variant: "frosted", tone: "settled", icon: "dot", label: "نشطة" }), "•••• 4417");
    arabicArt.dir = "rtl";
    arabicArt.lang = "ar";
    cards.append(
      art("brand", badge({ variant: "frosted", tone: "settled", icon: "dot", label: "Active" }), "•••• 4417"),
      art("metal", badge({ variant: "frosted", tone: "frozen", icon: "dot", label: "Frozen", surface: "light" }), "•••• 2086"),
      arabicArt,
    );
    arabicArt.querySelector("b").dir = "ltr";
    sheet("tags", [
      ["Applied filters", tags, ar(arabicTag)],
      ["Team labels", ...teams.map(([label, tone]) => badge({ tone, label }))],
      ["On card art", cards],
    ]);
  }

  function fillTable() {
    const root = mount("table");
    root.replaceChildren();
    rows.forEach(([merchant, time, method, amount, incoming], index) => {
      const tone = statuses[s.rowSt[index]][0];
      const name = statuses[s.rowSt[index]][1];
      const line = el("div", "bd-table-row");
      const who = el("div", "bd-merchant");
      who.append(el("strong", "", merchant), el("span", "", time));
      const amt = el("span", "bd-amt");
      amt.append(money(amount));
      if (incoming) amt.dataset.in = "true";
      const state = el("span", "bd-state");
      state.append(badge({ variant: "dot", tone, label: name }));
      line.append(who, el("span", "bd-method", method), amt, state);
      root.append(line);
    });
  }

  function fillActivity() {
    const root = mount("activity");
    root.replaceChildren();
    rows.forEach(([merchant, time, , amount, incoming], index) => {
      const tone = statuses[s.rowSt[index]][0];
      const name = statuses[s.rowSt[index]][1];
      const line = el("div", "bd-person");
      line.append(el("span", "bd-anchor", initials(merchant)));
      const copy = el("div", "bd-copy");
      copy.append(el("strong", "", merchant), el("span", "", time));
      const side = el("div", "bd-side");
      if (incoming) side.dataset.in = "true";
      side.append(money(amount), badge({ tone, size: "sm", label: name }));
      line.append(copy, side);
      root.append(line);
    });
  }

  function fillContext() {
    const table = el("div", "bd-box bd-wide");
    const head = el("div", "bd-table-head");
    ["Merchant", "Method", "Amount", "Status"].forEach((name) => head.append(el("span", "", name)));
    const body = el("div");
    body.dataset.badges = "table";
    const activity = el("div", "bd-box");
    activity.dataset.badges = "activity";
    /* A badge is never a button, so a real button moves every row to its next status. */
    const next = window.createButton({ label: "Show other statuses", variant: "secondary", size: "sm" });
    next.addEventListener("click", () => {
      s.rowSt = s.rowSt.map((at) => (at + 1) % statuses.length);
      fillTable();
      fillActivity();
    });
    const foot = el("div", "bd-table-foot");
    foot.append(next);
    table.append(head, body, foot);
    sheet("context", [
      [note("Web transactions table", "The badge only shows the status. The button changes the samples."), table],
      ["Mobile activity list", activity],
    ]);
    fillTable();
    fillActivity();
  }

  function meta(key, value, mark) {
    const line = el("div", "bd-meta-row");
    const end = el("span", "", value ? `${value} ` : "");
    end.append(mark);
    line.append(el("span", "", key), end);
    return line;
  }

  function cardRow(art, title, text, status, mark) {
    const line = el("div", "bd-card-row");
    const mini = el("span", "bd-mini");
    mini.dataset.art = art;
    const copy = el("div", "bd-card-copy");
    const name = el("div");
    name.append(el("strong", "", title));
    if (mark) name.append(" ", mark);
    copy.append(name, el("span", "", text));
    line.append(mini, copy, status);
    return line;
  }

  function fillDetail() {
    const tone = detailTones[s.detail];
    const name = statuses.find((item) => item[0] === tone)[1];
    mount("detail").replaceChildren(badge({ tone, size: "lg", icon: true, label: name }));
    const picks = mount("detail-picks");
    picks.replaceChildren();
    ["Settled", "Pending", "Declined", "Refunded"].forEach((label, index) => {
      const button = createButton({ label, variant: "secondary", size: "xs", role: "chip", selected: s.detail === index });
      button.addEventListener("click", () => { s.detail = index; fillDetail(); });
      picks.append(button);
    });
  }

  function fillMobile() {
    const detail = el("div", "bd-box");
    const hero = el("div", "bd-hero");
    const amount = el("span", "bd-amount");
    amount.append(money("− 1,249.00"));
    const mark = el("span");
    mark.dataset.badges = "detail";
    hero.append(el("span", "bd-anchor", "JB"), el("span", "", "Jarir Bookstore"), amount, mark);
    const list = el("div", "bd-meta");
    list.append(
      meta("Card", "Visa •• 4417", badge({ tone: "info", size: "sm", label: "Virtual" })),
      meta("Spent by", "Omar Bakr", badge({ tone: "scheduled", size: "sm", label: "Marketing" })),
      meta("Receipt", "", badge({ tone: "warning", size: "sm", label: "Missing" })),
    );
    const picks = el("div", "spec-items");
    picks.dataset.badges = "detail-picks";
    detail.append(hero, list, picks);

    const filtered = el("div", "bd-box");
    const chipRow = el("div", "bd-chips");
    chipRow.dataset.badges = "chips";
    const shown = el("div");
    shown.dataset.badges = "filtered";
    filtered.append(chipRow, shown);

    const cards = el("div", "bd-box");
    const dot = (tone, label) => badge({ variant: "dot", tone, size: "sm", label });
    const profile = el("div", "bd-profile");
    const face = window.createAvatar({ initials: "AA", tone: 4 });
    face.append(badge({ variant: "presence", tone: "verified" }));
    const copy = el("div", "bd-copy");
    const title = el("div", "spec-items");
    title.append(el("strong", "", "Abdulaziz Ali"), badge({ variant: "feature", tone: "ink", size: "sm", label: "PRO" }));
    copy.append(title, el("span", "", "Verified account"));
    profile.append(face, copy);
    cards.append(
      cardRow("brand", "Marketing team", "•• 4417 · Virtual", dot("settled", "Active")),
      cardRow("metal", "Travel", "•• 2086 · Physical", dot("frozen", "Frozen")),
      cardRow("ink", "Subscriptions", "•• 9120 · Virtual", dot("pending", "Expires soon"), badge({ variant: "feature", tone: "brand", size: "sm", label: "NEW" })),
      profile,
    );

    sheet("mobile", [
      ["Transaction detail, large", detail],
      ["Filter chips with counts", filtered],
      ["Cards list", cards],
    ]);
    fillDetail();
    fillChips();
    fillFiltered();
  }

  function syncChipFade(root) {
    const max = root.scrollWidth - root.clientWidth;
    if (max <= 1) {
      root.dataset.fade = "none";
      return;
    }
    const offset = Math.abs(root.scrollLeft);
    const lead = offset > 1;
    const trail = offset < max - 1;
    root.dataset.fade = lead && trail ? "both" : lead ? "lead" : trail ? "trail" : "none";
  }

  let chipFadeBound = false;

  function bindChipFade(root) {
    if (chipFadeBound) return;
    chipFadeBound = true;
    root.addEventListener("scroll", () => syncChipFade(root), { passive: true });
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(() => syncChipFade(root)).observe(root);
    }
  }

  function fillChips() {
    const root = mount("chips");
    root.replaceChildren();
    chips.forEach(([label, status], index) => {
      const count = status == null ? mobileRows.length : mobileRows.filter((row) => row[3] === status).length;
      const button = createButton({
        label,
        variant: "secondary",
        role: "chip",
        selected: s.chip === index,
      });
      button.append(badge({
        variant: "count",
        tone: s.chip === index ? "inverse" : "neutral",
        value: count,
        mono: true,
      }));
      button.addEventListener("click", () => { s.chip = index; fillChips(); fillFiltered(); });
      root.append(button);
    });
    bindChipFade(root);
    syncChipFade(root);
  }

  function fillFiltered() {
    const root = mount("filtered");
    root.replaceChildren();
    const status = chips[s.chip][1];
    const shown = mobileRows.filter((row) => status == null || row[3] === status);
    if (!shown.length) {
      root.append(el("div", "bd-empty", "No transactions with this status."));
      return;
    }
    shown.forEach(([merchant, time, amount, toneIndex, incoming]) => {
      const tone = statuses[toneIndex][0];
      const name = statuses[toneIndex][1];
      const row = el("div", "bd-person");
      row.append(el("span", "bd-anchor", initials(merchant)));
      const copy = el("div", "bd-copy");
      copy.append(el("strong", "", merchant), el("span", "", time));
      const side = el("div", "bd-side");
      if (incoming) side.dataset.in = "true";
      side.append(money(amount), badge({ tone, size: "sm", label: name }));
      row.append(copy, side);
      root.append(row);
    });
  }

  fillSizes();
  fillStatuses();
  fillCounters();
  fillExtras();
  fillTags();
  fillContext();
  fillMobile();
})();
