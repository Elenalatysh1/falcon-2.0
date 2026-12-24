/**
 * Filters. Load vendor/hala-icons.js, button.js, badges.js, button-groups.js,
 * tabs.js, lists.js and empty-states.js, then this script.
 *
 * createFilterPill({ label, state, count, lang })
 *   state: "default" | "hover" | "open" | "applied" | "count" | "disabled"
 * createBranchMenu({ lang }), createAmountMenu({ lang }), createQuickFilters({ lang })
 * createTransactionFilters({ lang, preset, more })  preset: "default" | "applied" | "empty"
 *   more: true opens the More filters drawer, with the method in it too.
 * createAppliedFilters({ lang }), createFilterDrawer({ lang })
 * createSalesFilters({ lang }), createCardFilters({ lang })
 * createActivityFilters({ lang })
 * createFilterRow({ lang, applied }), createFilterSheet({ lang, results })
 *
 * Web applies a filter as soon as it changes. The mobile sheet collects
 * choices and applies them with one button. iOS and Android share that sheet.
 */
(function () {
  const DATES = [
    ["today", "Today"],
    ["7d", "Last 7 days"],
    ["30d", "Last 30 days"],
    ["all", "All time"],
  ];
  const STATUSES = ["Settled", "Pending", "Refunded", "Declined"];
  const METHODS = ["mada", "Visa", "Apple Pay", "Transfer"];
  const BRANCHES = [
    ["Olaya", 412],
    ["Al Malqa", 228],
    ["Jeddah Corniche", 301],
    ["Khobar Mall", 96],
  ];
  const TX_BRANCHES = ["Olaya", "Al Malqa", "Jeddah", "Online"];
  const CARDS = ["Marketing •• 4417", "Operations •• 2086"];
  const AMOUNTS = [
    ["any", "Any", "0%", "0%", "Any", "Any"],
    ["lt", "< 500", "0%", "90%", "0", "500"],
    ["mid", "500 – 5,000", "10%", "55%", "500", "5,000"],
    ["gt", "> 5,000", "45%", "0%", "5,000", "Any"],
  ];
  const DAY = { Today: 0, Yesterday: 1, "12 Oct": 3, "11 Oct": 4 };
  const TRANSACTIONS = [
    ["Al Baik · Olaya", "Today 12:41", "Today", "Olaya", "mada", 86.25, "Settled", "Marketing •• 4417", "البيك · العليا"],
    ["Jarir Bookstore", "Today 11:08", "Today", "Al Malqa", "Visa", -1249, "Settled", "Operations •• 2086", "مكتبة جرير"],
    ["Nour Trading", "Today 09:30", "Today", "Olaya", "Transfer", -25000, "Pending", "", "نور للتجارة"],
    ["Careem", "Yesterday", "Yesterday", "Jeddah", "Visa", -38.5, "Settled", "Operations •• 2086", "كريم"],
    ["Online store #2041", "Yesterday", "Yesterday", "Online", "Apple Pay", 420, "Settled", "Marketing •• 4417", "المتجر #2041"],
    ["Hungerstation", "12 Oct", "12 Oct", "Al Malqa", "mada", 212, "Refunded", "Marketing •• 4417", "هنقرستيشن"],
    ["STC Pay top-up", "12 Oct", "12 Oct", "Online", "Transfer", -5000, "Declined", "", "شحن STC Pay"],
    ["Panda", "11 Oct", "11 Oct", "Jeddah", "mada", -640.75, "Settled", "Marketing •• 4417", "بنده"],
  ].map(([merchant, when, day, branch, method, amount, status, card, merchantAr]) => ({
    merchant, merchantAr, when, day, branch, method, amount, status, card,
  }));
  const CARD_ROWS = [
    ["Marketing", "Omar Bakr", "4417", "Active", "brand"],
    ["Operations", "Sara Al-Otaibi", "2086", "Frozen", "metal"],
    ["Travel", "Omar Bakr", "7731", "Active", "ink"],
    ["Fuel", "Fahad Al-Qahtani", "9902", "Active", "fuel"],
    ["Old supplier", "Sara Al-Otaibi", "1180", "Cancelled", "cancelled"],
  ].map(([name, holder, last, status, art]) => ({ name, holder, last, status, art }));
  const PERIODS = [
    ["7D", 7],
    ["1M", 12],
    ["3M", 12],
    ["1Y", 12],
  ];
  const SERIES = [
    ["POS", "pos"],
    ["Online", "online"],
    ["Delivery", "delivery"],
  ];
  const TONE = { Settled: "settled", Pending: "pending", Refunded: "refunded", Declined: "declined" };
  const BADGE = { Active: "settled", Frozen: "frozen", Cancelled: "neutral" };

  /* Arabic strings from the Figma RTL variants. */
  const AR = {
    Status: "الحالة", Date: "التاريخ", Method: "الطريقة", "More filters": "فلاتر أخرى",
    "Clear all": "مسح الكل", "Clear all filters": "مسح جميع الفلاتر", Clear: "مسح",
    "Search merchant or amount": "ابحث بالتاجر أو المبلغ", "Search branches": "ابحث في الفروع",
    "Last 30 days": "آخر 30 يوماً", Settled: "مُسدَّد", Declined: "مرفوض", mada: "مدى",
    "No transactions match these filters": "لا توجد عمليات تطابق هذه الفلاتر",
    "Try removing a filter or clearing them all.": "جرّب إزالة فلتر أو مسح جميع الفلاتر.",
    Olaya: "العليا", "Al Malqa": "الملقا", "Jeddah Corniche": "كورنيش جدة", "Khobar Mall": "الخبر مول", Jeddah: "جدة", Online: "أونلاين",
    All: "الكل", Min: "الحد الأدنى", Max: "الحد الأعلى",
    "Presets first; slider and fields stay in sync.": "الخيارات الجاهزة أولاً، والشريط والحقول متزامنة.",
    Type: "النوع", Branch: "الفرع", Card: "البطاقة", "Money in": "الوارد", "Money out": "الصادر",
    "Marketing •• 4417": "التسويق \u200e•• 4417", "Operations •• 2086": "العمليات \u200e•• 2086",
    "POS sales": "مبيعات نقاط البيع", "vs previous period": "مقارنة بالفترة السابقة", "Compare to previous": "مقارنة بالسابق",
    POS: "نقاط البيع", Delivery: "توصيل", "7D": "أسبوع", "1M": "شهر", "3M": "3 أشهر", "1Y": "سنة",
    Active: "نشطة", Frozen: "مجمّدة", Cancelled: "ملغاة", Everyone: "الجميع",
    "Omar Bakr": "عمر بكر", "Sara Al-Otaibi": "سارة العتيبي", "Fahad Al-Qahtani": "فهد القحطاني",
    Search: "بحث", Pending: "معلّق", Refunded: "مُسترد",
    Filters: "الفلاتر", Reset: "إعادة ضبط", "No results · change filters": "لا نتائج · غيّر الفلاتر",
    Visa: "فيزا", Transfer: "تحويل", Merchant: "التاجر", Amount: "المبلغ",
  };
  const tr = (lang, text) => (lang === "ar" && AR[text]) || text;
  const whenText = (lang, text) => (lang === "ar" ? text.replace("Today", "اليوم").replace("Yesterday", "أمس").replace("Oct", "أكتوبر") : text);
  const showResults = (lang, n) => (lang === "ar" ? `عرض ${n} ${n >= 3 && n <= 10 ? "نتائج" : "نتيجة"}` : `Show ${n} result${n === 1 ? "" : "s"}`);

  function localize(node, lang) {
    if (lang !== "ar") return node;
    node.lang = "ar";
    node.dir = "rtl";
    return node;
  }

  function amountNode(value, options) {
    if (window.createAmount) return window.createAmount(value, options);
    return el("span", "", String(value));
  }

  /* 36 high filter chip, the library Chip with Role=Filter. */
  function chip(label, on, key, onPick) {
    const button = window.createButton({ label, variant: "secondary", size: "sm", role: "filter", selected: on });
    button.classList.add("flt-chip");
    button.setAttribute("aria-pressed", on ? "true" : "false");
    if (key) button.dataset.key = key;
    if (onPick) button.addEventListener("click", (event) => { event.stopPropagation(); onPick(); });
    return button;
  }

  /* The chips of one group where any number can be on: a filter Button group. */
  function filterChips(lang, label, options, picked, key, onPick) {
    /* The group draws its chips again after a press, so they get their names again too: the focus goes back by name. */
    const name = () => group.querySelectorAll(".button").forEach((button) => {
      button.classList.add("flt-chip");
      button.dataset.key = `${key}:${button.dataset.value}`;
    });
    const group = window.createButtonGroup({ kind: "filter", label: tr(lang, label), options: options.map((value) => ({ value, label: tr(lang, value) })), value: picked, onChange: (values, item) => { name(); onPick(item.value); } });
    group.classList.add("flt-chips");
    name();
    group.addEventListener("click", (event) => event.stopPropagation());
    return group;
  }

  function counter(value, ring = false) {
    if (window.createBadge) return window.createBadge({ variant: "count", tone: "count", size: "sm", value, ring });
    return el("span", "", String(value));
  }

  function textButton(label, size, key) {
    const button = window.createButton({ label, variant: "ghost", size: size || "sm" });
    if (key) button.dataset.key = key;
    return button;
  }

  let seq = 0;

  function nextId(name) {
    seq += 1;
    return `flt-${name}-${seq}`;
  }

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

  function visible(node) {
    return node.isConnected && !node.closest("[hidden]");
  }

  function focusables(node) {
    return [...node.querySelectorAll("button, input, a[href], [tabindex]")].filter((item) => !item.disabled && item.tabIndex !== -1 && !item.closest("[hidden]"));
  }

  function toggle(list, value) {
    return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
  }

  function inRange(day, preset) {
    if (preset === "all") return true;
    const rank = DAY[day];
    if (rank == null) return false;
    if (preset === "today") return rank === 0;
    if (preset === "7d") return rank <= 7;
    return rank <= 30;
  }

  function matchesQuery(row, query) {
    if (!query) return true;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const amount = Math.abs(row.amount);
    const plain = String(amount);
    const fixed = amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return row.merchant.toLowerCase().includes(q) || row.merchantAr.toLowerCase().includes(q) || plain.includes(q) || fixed.toLowerCase().includes(q);
  }

  function bindMenuKeys(menu) {
    menu.addEventListener("keydown", (event) => {
      const options = [...menu.querySelectorAll(".flt-option")];
      const index = options.indexOf(document.activeElement);
      if (!options.length || index < 0) return;
      let next = -1;
      if (event.key === "ArrowDown") next = (index + 1) % options.length;
      else if (event.key === "ArrowUp") next = (index - 1 + options.length) % options.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = options.length - 1;
      else return;
      event.preventDefault();
      options[next].focus();
    });
  }

  function trap(event, dialog) {
    if (event.key !== "Tab") return;
    const items = focusables(dialog);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function optionButton({ label, count, on, multiple, onPick, key }) {
    const button = el("button", "flt-option");
    button.type = "button";
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", on ? "true" : "false");
    if (!multiple) button.dataset.single = "true";
    if (key) button.dataset.key = key;
    const mark = el("span", "flt-mark");
    mark.dataset.on = on ? "true" : "false";
    mark.dataset.shape = multiple ? "box" : "dot";
    if (on && multiple) {
      const glyph = icon("check", "inline");
      if (glyph) mark.append(glyph);
    }
    button.append(mark, el("span", "flt-option-label", label));
    if (count != null) button.append(el("span", "flt-meta", String(count)));
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      onPick();
    });
    return button;
  }

  function searchField(placeholder) {
    const wrap = el("label", "flt-search");
    const glyph = icon("search");
    const input = document.createElement("input");
    input.type = "search";
    input.placeholder = placeholder;
    input.setAttribute("aria-label", placeholder);
    input.autocomplete = "off";
    if (glyph) wrap.append(glyph);
    wrap.append(input);
    return { wrap, input };
  }

  function appliedTag(key, value, onRemove) {
    if (window.createBadge) {
      const tag = window.createBadge({ variant: "tag", key, label: value, dismissible: true, onDismiss: onRemove });
      if (/[\u0600-\u06FF]/.test(value)) tag.querySelector(".badge-remove").setAttribute("aria-label", `إزالة ${value}`);
      return tag;
    }
    return el("span", "", `${key}: ${value}`);
  }

  function statusBadge(status, tone) {
    if (window.createBadge) return window.createBadge({ label: status, tone: tone || BADGE[status] || "neutral", size: "sm" });
    return el("span", "", status);
  }

  function clearMark() {
    const mark = el("span", "flt-pill-x");
    const glyph = icon("x", "inline");
    if (glyph) mark.append(glyph);
    return mark;
  }

  function chevron() {
    const glyph = icon("chevron-down", "inline");
    if (glyph) glyph.classList.add("flt-chevron");
    return glyph || el("span");
  }

  /* The interactive Filter pill: a button, plus its own × once one value is set.
     Data table uses it too. */
  function toolbarPill(lang, options) {
    const { key, label, applied, many, open, onClick, onClear } = options;
    const wrap = el("span", "flt-pill");
    if (applied) wrap.dataset.applied = "true";
    wrap.dataset.open = open ? "true" : "false";
    const button = el("button", "flt-pill-main");
    button.type = "button";
    button.dataset.key = key;
    button.append(el("span", "", label));
    if (many) button.append(counter(many), chevron());
    else if (!applied) button.append(chevron());
    if (onClick) button.addEventListener("click", onClick);
    wrap.append(button);
    if (applied && !many) {
      wrap.dataset.clear = "true";
      const clear = el("button", "flt-pill-clear");
      clear.type = "button";
      clear.setAttribute("aria-label", lang === "ar" ? `إزالة ${label}` : `Remove ${label}`);
      clear.append(clearMark());
      clear.addEventListener("click", onClear);
      wrap.append(clear);
    }
    return wrap;
  }

  function createFilterPill(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const state = options.state || "default";
    const pill = el("span", "flt-pill");
    pill.dataset.state = state;
    pill.append(el("span", "", options.label || tr(lang, "Status")));
    if (state === "applied" || options.clear) pill.append(clearMark());
    else {
      if (options.count) pill.append(counter(options.count));
      pill.append(chevron());
    }
    return localize(pill, lang);
  }

  function createBranchMenu(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const selected = new Set(["Olaya", "Al Malqa"]);
    let query = "";
    const menu = el("div", "flt-menu flt-multi");
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", tr(lang, "Branch"));
    const find = searchField(tr(lang, "Search branches"));
    const list = el("div", "flt-options");
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-multiselectable", "true");
    list.setAttribute("aria-label", tr(lang, "Branch"));
    const foot = el("div", "flt-menu-foot");
    const clear = textButton(tr(lang, "Clear"));
    const sum = el("span", "flt-sum");
    foot.append(clear, sum);
    menu.append(find.wrap, list, foot);
    find.input.addEventListener("input", () => {
      query = find.input.value;
      paint();
    });
    clear.addEventListener("click", () => {
      selected.clear();
      paint();
    });
    function paint(focusName) {
      const q = query.trim().toLowerCase();
      const shown = BRANCHES.filter(([name]) => name.toLowerCase().includes(q) || tr(lang, name).includes(q));
      list.replaceChildren();
      if (!shown.length) list.append(el("p", "flt-muted", lang === "ar" ? "لا توجد فروع مطابقة" : "No branches match"));
      shown.forEach(([name, count]) => {
        list.append(optionButton({
          label: tr(lang, name),
          count,
          on: selected.has(name),
          multiple: true,
          key: name,
          onPick: () => {
            if (selected.has(name)) selected.delete(name);
            else selected.add(name);
            paint(name);
          },
        }));
      });
      const n = selected.size;
      if (lang === "ar") sum.textContent = n ? `تم اختيار ${n}` : "كل الفروع";
      else sum.textContent = n ? `${n} selected` : "All branches";
      if (focusName) {
        const node = list.querySelector(`[data-key="${CSS.escape(focusName)}"]`);
        if (node) node.focus();
      }
    }
    bindMenuKeys(menu);
    paint();
    return localize(menu, lang);
  }

  function createAmountMenu(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    let current = "lt";
    const menu = el("div", "flt-menu flt-range");
    const presets = el("div", "flt-presets");
    presets.setAttribute("role", "radiogroup");
    presets.setAttribute("aria-label", lang === "ar" ? "المبلغ" : "Amount");
    const slider = el("div", "flt-slider");
    slider.setAttribute("aria-hidden", "true");
    slider.append(el("span", "flt-track"), el("span", "flt-fill"), el("span", "flt-thumb flt-thumb-start"), el("span", "flt-thumb flt-thumb-end"));
    const fields = el("div", "flt-fields");
    const [min, max] = ["Min", "Max"].map((name) => {
      const field = el("div", "flt-field");
      field.append(el("span", "flt-field-label", tr(lang, name)), el("span", "flt-field-value"));
      fields.append(field);
      return field;
    });
    menu.append(presets, slider, fields, el("p", "flt-note-line", tr(lang, "Presets first; slider and fields stay in sync.")));
    const buttons = AMOUNTS.map(([value, label]) => {
      const button = chip(tr(lang, value === "any" && lang === "ar" ? "All" : label), false, "", () => {
        current = value;
        paint();
      });
      if (value !== "any") {
        /* The riyal mark, then the sign, then the number. The same order in Arabic. */
        const text = button.querySelector(".button-label");
        const mark = el("span", "list-sar");
        mark.setAttribute("aria-hidden", "true");
        text.dir = "ltr";
        text.classList.add("flt-money");
        text.prepend(mark);
      }
      button.setAttribute("role", "radio");
      presets.append(button);
      return button;
    });
    function show(field, text) {
      const value = field.querySelector(".flt-field-value");
      if (text === "Any") value.replaceChildren(document.createTextNode(tr(lang, lang === "ar" ? "All" : "Any")));
      else {
        const node = amountNode(Number(text.replace(/,/g, "")), { whole: true });
        const digits = node.querySelector(".list-digits");
        if (text === "0" && digits) digits.textContent = "0";
        value.replaceChildren(node);
      }
    }
    function paint() {
      const row = AMOUNTS.find((item) => item[0] === current) || AMOUNTS[0];
      buttons.forEach((button, index) => {
        const on = AMOUNTS[index][0] === current;
        button.dataset.selected = on ? "true" : "false";
        button.setAttribute("aria-checked", on ? "true" : "false");
        button.removeAttribute("aria-pressed");
        button.tabIndex = on ? 0 : -1;
      });
      const fill = slider.querySelector(".flt-fill");
      const start = slider.querySelector(".flt-thumb-start");
      const end = slider.querySelector(".flt-thumb-end");
      fill.style.insetInlineStart = row[2];
      fill.style.insetInlineEnd = row[3];
      start.style.insetInlineStart = row[2];
      end.style.insetInlineEnd = row[3];
      show(min, row[4]);
      show(max, row[5]);
    }
    presets.addEventListener("keydown", (event) => {
      const index = AMOUNTS.findIndex((item) => item[0] === current);
      const forward = lang === "ar" ? "ArrowLeft" : "ArrowRight";
      const back = lang === "ar" ? "ArrowRight" : "ArrowLeft";
      let next = index;
      if (event.key === forward || event.key === "ArrowDown") next = (index + 1) % AMOUNTS.length;
      else if (event.key === back || event.key === "ArrowUp") next = (index - 1 + AMOUNTS.length) % AMOUNTS.length;
      else return;
      event.preventDefault();
      current = AMOUNTS[next][0];
      paint();
      buttons[next].focus();
    });
    paint();
    return localize(menu, lang);
  }

  function createQuickFilters(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const root = el("div", "flt-stack");
    let direction = "all";
    const methods = new Set();
    const directions = [["all", "All"], ["in", "Money in"], ["out", "Money out"]];
    const segment = window.createButtonGroup({
      kind: "segment",
      size: "sm",
      label: tr(lang, "Type"),
      options: directions.map(([value, label]) => ({ value, label: tr(lang, label) })),
      value: direction,
      onChange: (value) => { direction = value; },
    });
    const chips = el("div", "flt-chips");
    function paint(focus) {
      chips.replaceChildren();
      METHODS.forEach((method) => {
        chips.append(chip(tr(lang, method), methods.has(method), method, () => {
          if (methods.has(method)) methods.delete(method);
          else methods.add(method);
          paint(method);
        }));
      });
      if (focus) chips.querySelector(`[data-key="${CSS.escape(focus)}"]`).focus();
    }
    paint();
    root.append(segment, chips);
    return localize(root, lang);
  }

  function filteredTransactions(state) {
    return TRANSACTIONS.filter((row) => {
      if (!matchesQuery(row, state.q)) return false;
      if (!inRange(row.day, state.date)) return false;
      if (state.status.length && !state.status.includes(row.status)) return false;
      if (state.method.length && !state.method.includes(row.method)) return false;
      if (state.dir === "Money in" && row.amount <= 0) return false;
      if (state.dir === "Money out" && row.amount >= 0) return false;
      if (state.branch.length && !state.branch.includes(row.branch)) return false;
      if (state.card.length && !state.card.includes(row.card)) return false;
      return true;
    });
  }

  function drawerNode(lang, state, total, on, method = false) {
    const titleId = nextId("drawer-title");
    const drawer = el("div", "flt-drawer");
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-labelledby", titleId);
    const headRow = el("div", "flt-drawer-head");
    const title = el("h3", "", tr(lang, "More filters"));
    title.id = titleId;
    const close = window.createButton({ variant: "secondary", size: "sm", iconOnly: true, icon: "close", ariaLabel: lang === "ar" ? "إغلاق" : "Close" });
    close.dataset.key = "drawer-close";
    close.addEventListener("click", on.close);
    headRow.append(title, close);
    const body = el("div", "flt-drawer-body");
    [
      ["Type", ["All", "Money in", "Money out"], "dir", false],
      ...(method ? [["Method", METHODS, "method", true]] : []),
      ["Branch", TX_BRANCHES, "branch", true],
      ["Card", CARDS, "card", true],
    ].forEach(([label, options, key, multiple]) => {
      const group = el("div", "flt-group");
      group.append(el("span", "flt-group-label", tr(lang, label)));
      const chips = multiple ? filterChips(lang, label, options, state[key], key, (option) => on.pick(key, option, true)) : el("div", "flt-chips");
      if (!multiple) options.forEach((option) => chips.append(chip(tr(lang, option), state[key] === option, `${key}:${option}`, () => on.pick(key, option, false))));
      group.append(chips);
      body.append(group);
    });
    const foot = el("div", "flt-footer");
    const reset = textButton(tr(lang, "Clear"), "md");
    reset.addEventListener("click", on.clear);
    const show = window.createButton({ label: showResults(lang, total), variant: "primary", size: "md" });
    show.classList.add("flt-apply");
    show.addEventListener("click", on.close);
    foot.append(reset, show);
    drawer.append(headRow, body, foot);
    return localize(drawer, lang);
  }

  /* The drawer on its own, as in the Figma component. */
  function createFilterDrawer(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const state = { dir: "Money in", branch: ["Olaya"], card: [] };
    const root = el("div", "flt-drawer-sample");
    function paint(key) {
      root.replaceChildren(drawerNode(lang, state, filteredTransactions({ date: "all", status: [], method: [], ...state }).length, {
        pick: (group, option, multiple) => {
          if (multiple) state[group] = toggle(state[group], option);
          else state[group] = option;
          paint(`${group}:${option}`);
        },
        clear: () => { state.dir = "All"; state.branch = []; state.card = []; paint(); },
        close: () => {},
      }));
      if (key) root.querySelector(`[data-key="${CSS.escape(key)}"]`).focus();
    }
    paint();
    return root;
  }

  function createAppliedFilters(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    let values = [["Date", "Last 30 days"], ["Status", "Settled"], ["Method", "mada"]];
    const root = el("div", "flt-tags");
    function paint() {
      root.replaceChildren();
      values.forEach(([key, value]) => {
        const tag = appliedTag(tr(lang, key), tr(lang, value), () => {
          values = values.filter((item) => item[0] !== key);
          paint();
        });
        tag.classList.add("flt-tag");
        root.append(tag);
      });
      const clear = textButton(tr(lang, "Clear all"));
      clear.addEventListener("click", () => {
        values = [];
        paint();
      });
      const picked = Object.fromEntries(values);
      const found = filteredTransactions({ date: picked.Date ? "30d" : "all", status: picked.Status ? [picked.Status] : [], method: picked.Method ? [picked.Method] : [], branch: [], card: [] }).length;
      const total = el("span", "flt-count-text", lang === "ar" ? `${found} من ${TRANSACTIONS.length} عمليات` : `${found} of ${TRANSACTIONS.length} transactions`);
      if (values.length) root.append(clear);
      root.append(total);
    }
    paint();
    return localize(root, lang);
  }

  function createTransactionFilters(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const preset = options.preset || "default";
    const state = {
      q: "",
      open: null,
      more: Boolean(options.more),
      date: preset === "default" ? "all" : "30d",
      status: preset === "applied" ? ["Settled"] : preset === "empty" ? ["Declined"] : [],
      method: preset === "default" ? [] : ["mada", "Visa"],
      dir: "All",
      branch: [],
      card: [],
    };
    let pendingReturn = "";
    const root = el("div", "flt-stage");
    const toolbar = el("div", "flt-toolbar");
    const search = searchField(tr(lang, "Search merchant or amount"));
    if (preset === "empty") {
      state.q = lang === "ar" ? "بنده" : "Panda";
      search.input.value = state.q;
    }
    const pills = el("div", "flt-pills");
    toolbar.append(search.wrap, pills);
    const tags = el("div", "flt-tags");
    const count = el("span", "flt-count-text");
    count.setAttribute("aria-live", "polite");
    const table = el("div", "flt-table");
    const layer = el("div", "flt-layer");
    layer.hidden = true;
    root.append(toolbar, tags, table, layer);
    localize(root, lang);
    search.input.addEventListener("input", () => {
      state.q = search.input.value;
      paint();
    });
    root.addEventListener("click", (event) => event.stopPropagation());
    root.addEventListener("keydown", (event) => {
      const dialog = root.querySelector(".flt-layer .flt-drawer");
      if (dialog) trap(event, dialog);
      const menu = event.target.closest(".flt-menu");
      if (!menu) return;
      const options = [...menu.querySelectorAll(".flt-option")];
      const index = options.indexOf(document.activeElement);
      if (index < 0) return;
      let next = -1;
      if (event.key === "ArrowDown") next = (index + 1) % options.length;
      else if (event.key === "ArrowUp") next = (index - 1 + options.length) % options.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = options.length - 1;
      else return;
      event.preventDefault();
      options[next].focus();
    });

    function rows() {
      return filteredTransactions(state);
    }

    function clearAll() {
      state.q = "";
      state.date = "all";
      state.status = [];
      state.method = [];
      state.dir = "All";
      state.branch = [];
      state.card = [];
      state.open = null;
      search.input.value = "";
      paint();
    }

    function pill(key, label, applied, many, clearKey) {
      const wrap = toolbarPill(lang, {
        key, label, applied, many, open: state.open === key,
        onClear: () => {
          if (clearKey === "date") state.date = "all";
          else state[clearKey] = [];
          state.open = null;
          pendingReturn = key;
          paint();
        },
      });
      const button = wrap.querySelector(".flt-pill-main");
      button.setAttribute("aria-haspopup", "listbox");
      button.setAttribute("aria-expanded", state.open === key ? "true" : "false");
      button.addEventListener("click", () => {
        state.open = state.open === key ? null : key;
        state.more = false;
        paint();
      });
      button.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowDown") return;
        event.preventDefault();
        state.open = key;
        state.more = false;
        pendingReturn = key === "date" ? "date:today" : `${key}:${key === "status" ? STATUSES[0] : METHODS[0]}`;
        paint();
      });
      return wrap;
    }

    function menuFor(key) {
      const menu = el("div", "flt-menu flt-pop");
      menu.id = nextId(key);
      menu.setAttribute("role", "listbox");
      menu.setAttribute("aria-label", tr(lang, key === "date" ? "Date" : key === "status" ? "Status" : "Method"));
      const multiple = key !== "date";
      if (multiple) menu.setAttribute("aria-multiselectable", "true");
      const options = key === "date" ? DATES : (key === "status" ? STATUSES : METHODS).map((item) => [item, item]);
      const list = el("div", "flt-options");
      options.forEach(([value, label]) => {
        const on = multiple ? state[key].includes(value) : state.date === value;
        list.append(optionButton({
          label: tr(lang, label),
          on,
          multiple,
          key: `${key}:${value}`,
          onPick: () => {
            if (multiple) state[key] = toggle(state[key], value);
            else {
              state.date = value;
              state.open = null;
              pendingReturn = key;
            }
            paint();
          },
        }));
      });
      menu.append(list);
      return menu;
    }

    function paintPills() {
      const dateLabel = state.date === "all" ? tr(lang, "Date") : tr(lang, (DATES.find((item) => item[0] === state.date) || ["", "Date"])[1]);
      const label = (name, values) => (values.length === 1 ? `${tr(lang, name)}: ${tr(lang, values[0])}` : tr(lang, name));
      const specs = [
        ["date", dateLabel, state.date !== "all", 0],
        ["status", label("Status", state.status), state.status.length > 0, state.status.length > 1 ? state.status.length : 0],
        ["method", label("Method", state.method), state.method.length > 0, state.method.length > 1 ? state.method.length : 0],
      ];
      pills.replaceChildren();
      specs.forEach(([key, text, applied, many]) => {
        const anchor = el("div", "flt-anchor");
        const node = pill(key, text, applied, many, key);
        anchor.append(node);
        if (state.open === key) {
          const menu = menuFor(key);
          node.querySelector(".flt-pill-main").setAttribute("aria-controls", menu.id);
          anchor.append(menu);
        }
        pills.append(anchor);
      });
      const moreCount = (state.dir === "All" ? 0 : 1) + state.branch.length + state.card.length;
      const more = el("button", "flt-pill flt-more");
      more.type = "button";
      more.dataset.key = "more";
      if (moreCount) more.dataset.applied = "true";
      more.setAttribute("aria-haspopup", "dialog");
      more.setAttribute("aria-expanded", state.more ? "true" : "false");
      const glyph = icon("sliders-horizontal");
      if (glyph) more.append(glyph);
      more.append(el("span", "", tr(lang, "More filters")));
      if (moreCount) more.append(counter(moreCount));
      more.addEventListener("click", () => {
        state.more = !state.more;
        state.open = null;
        if (state.more) pendingReturn = "drawer-close";
        paint();
      });
      pills.append(more);
      const active = state.date !== "all" || state.status.length || state.method.length || moreCount;
      if (active) {
        const clear = textButton(tr(lang, "Clear all"), "md", "clear-all");
        clear.addEventListener("click", clearAll);
        pills.append(clear);
      }
    }

    function paintTags(list) {
      /* The count stays in the page, so screen readers hear it change. */
      [...tags.children].forEach((node) => { if (node !== count) node.remove(); });
      count.textContent = lang === "ar" ? `${list.length} من ${TRANSACTIONS.length} عمليات` : `${list.length} of ${TRANSACTIONS.length} transactions`;
      const items = [];
      if (state.date !== "all") {
        const name = (DATES.find((item) => item[0] === state.date) || ["", state.date])[1];
        items.push(appliedTag(tr(lang, "Date"), tr(lang, name), () => { state.date = "all"; paint(); }));
      }
      state.status.forEach((value) => items.push(appliedTag(tr(lang, "Status"), tr(lang, value), () => { state.status = state.status.filter((item) => item !== value); paint(); })));
      state.method.forEach((value) => items.push(appliedTag(tr(lang, "Method"), tr(lang, value), () => { state.method = state.method.filter((item) => item !== value); paint(); })));
      if (state.dir !== "All") items.push(appliedTag(tr(lang, "Type"), tr(lang, state.dir), () => { state.dir = "All"; paint(); }));
      state.branch.forEach((value) => items.push(appliedTag(tr(lang, "Branch"), tr(lang, value), () => { state.branch = state.branch.filter((item) => item !== value); paint(); })));
      state.card.forEach((value) => items.push(appliedTag(tr(lang, "Card"), tr(lang, value), () => { state.card = state.card.filter((item) => item !== value); paint(); })));
      if (count.parentNode !== tags) tags.append(count);
      tags.dataset.empty = items.length ? "false" : "true";
      items.forEach((item) => {
        item.classList.add("flt-tag");
        count.before(item);
      });
    }

    function paintTable(list) {
      table.replaceChildren();
      table.hidden = false;
      if (!list.length) {
        const empty = window.createEmptyState({
          icon: "list-filter",
          title: tr(lang, "No transactions match these filters"),
          body: tr(lang, "Try removing a filter or clearing them all."),
          action: tr(lang, "Clear all filters"),
          onAction: clearAll,
        });
        empty.setAttribute("role", "status");
        table.append(empty);
        return;
      }
      const headRow = el("div", "flt-grid flt-thead");
      ["Merchant", "Branch", "Method", "Amount", "Status"].forEach((name, index) => {
        const cell = el("span", "", tr(lang, name));
        if (index === 3) cell.className = "flt-amount";
        headRow.append(cell);
      });
      table.append(headRow);
      list.forEach((row) => {
        const line = el("div", "flt-grid flt-row");
        const merchant = el("div", "flt-merchant");
        merchant.append(el("strong", "", lang === "ar" ? row.merchantAr : row.merchant), el("span", "", whenText(lang, row.when)));
        const amount = el("span", "flt-amount");
        /* A declined row never reads as money in: it is struck through. */
        amount.append(row.status === "Declined" ? amountNode(-Math.abs(row.amount), { signed: true, kind: "declined" }) : amountNode(row.amount, { signed: true }));
        const status = el("span", "flt-status");
        status.append(statusBadge(tr(lang, row.status), TONE[row.status]));
        line.append(merchant, el("span", "flt-quiet", tr(lang, row.branch)), el("span", "flt-quiet", tr(lang, row.method)), amount, status);
        table.append(line);
      });
    }

    function paintDrawer(list) {
      layer.hidden = !state.more;
      if (!state.more) {
        layer.replaceChildren();
        return;
      }
      const scrim = el("button", "flt-scrim");
      scrim.type = "button";
      scrim.setAttribute("aria-label", lang === "ar" ? "إغلاق الفلاتر الأخرى" : "Close more filters");
      const close = () => {
        state.more = false;
        pendingReturn = "more";
        paint();
      };
      scrim.addEventListener("click", close);
      const drawer = drawerNode(lang, state, list.length, {
        pick: (key, option, multiple) => {
          if (multiple) state[key] = toggle(state[key], option);
          else state[key] = option;
          paint();
        },
        clear: () => {
          state.dir = "All";
          if (options.more) state.method = [];
          state.branch = [];
          state.card = [];
          paint();
        },
        close,
      }, options.more);
      drawer.setAttribute("aria-modal", "true");
      drawer.addEventListener("keydown", (event) => trap(event, drawer));
      layer.replaceChildren(scrim, drawer);
    }

    function paint() {
      const activeKey = document.activeElement && root.contains(document.activeElement) ? document.activeElement.dataset.key : "";
      const scroller = layer.querySelector(".flt-drawer-body");
      const scrollTop = scroller ? scroller.scrollTop : 0;
      const list = rows();
      paintPills();
      paintTags(list);
      paintTable(list);
      paintDrawer(list);
      const nextScroller = layer.querySelector(".flt-drawer-body");
      if (nextScroller) nextScroller.scrollTop = scrollTop;
      const card = root.getBoundingClientRect();
      root.querySelectorAll(".flt-pop").forEach((menu) => {
        const bounds = menu.getBoundingClientRect();
        if (bounds.right > card.right) {
          menu.style.insetInlineStart = "auto";
          menu.style.insetInlineEnd = "0";
        } else if (bounds.left < card.left) {
          menu.style.insetInlineStart = "0";
          menu.style.insetInlineEnd = "auto";
        }
      });
      const target = pendingReturn || activeKey;
      pendingReturn = "";
      if (target) {
        const node = root.querySelector(`[data-key="${CSS.escape(target)}"]`);
        if (node) node.focus();
      }
    }

    document.addEventListener("click", () => {
      if (!visible(root) || (!state.open && !state.more)) return;
      /* A drawer that starts open closes from inside it: the click that drew it ends here too. */
      if (options.more && !state.open) return;
      state.open = null;
      if (state.more) pendingReturn = "more";
      state.more = false;
      paint();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !visible(root) || (!state.open && !state.more)) return;
      /* Only the bar that has focus answers. */
      if (event.target !== document.body && !root.contains(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      pendingReturn = state.more ? "more" : state.open;
      state.open = null;
      state.more = false;
      paint();
    });
    paint();
    return root;
  }

  function createSalesFilters(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const root = localize(el("div", "flt-stage flt-stage-hug"), lang);
    let period = 1;
    let compare = true;
    const series = { POS: true, Online: true, Delivery: false };
    const head = el("div", "flt-chart-head");
    const totals = el("div", "flt-total-wrap");
    totals.append(el("span", "flt-kicker", tr(lang, "POS sales")), el("span", "flt-total"), el("span", "flt-delta"));
    const tools = el("div", "flt-chart-tools");
    const bars = el("div", "flt-bars");
    const seriesRow = el("div", "flt-series-row");
    seriesRow.setAttribute("role", "group");
    seriesRow.setAttribute("aria-label", lang === "ar" ? "القنوات" : "Channels");
    const warn = el("p", "flt-warn", lang === "ar" ? "اختر قناة واحدة على الأقل لعرض البيانات." : "Select at least one channel to see data.");
    warn.setAttribute("role", "status");
    root.append(head, seriesRow, bars, warn);

    function paint() {
      const focused = document.activeElement;
      const activeKey = focused && root.contains(focused) ? focused.dataset.key : "";
      const segment = window.createButtonGroup({
        kind: "segment",
        size: "sm",
        label: lang === "ar" ? "الفترة" : "Period",
        options: PERIODS.map(([label], index) => ({ value: String(index), label: tr(lang, label) })),
        value: String(period),
        onChange: (value) => {
          period = Number(value);
          paint();
          root.querySelector('.flt-chart-tools [aria-selected="true"]').focus();
        },
      });
      const compareButton = chip(tr(lang, "Compare to previous"), false, "compare", () => {
        compare = !compare;
        paint();
      });
      compareButton.classList.add("flt-cmp");
      compareButton.setAttribute("aria-pressed", compare ? "true" : "false");
      compareButton.removeAttribute("data-selected");
      tools.replaceChildren(segment);
      head.replaceChildren(totals, tools);
      const active = SERIES.filter(([name]) => series[name]).map(([name]) => name);
      const base = { POS: 184320, Online: 42180, Delivery: 18640 };
      const mult = [0.24, 1, 2.9, 11.6][period];
      const total = Math.round(active.reduce((sum, name) => sum + base[name], 0) * mult);
      totals.querySelector(".flt-total").replaceChildren(amountNode(total, { size: "l", whole: true }));
      const delta = totals.querySelector(".flt-delta");
      delta.replaceChildren();
      if (!active.length) delta.textContent = "—";
      else if (compare) {
        const trend = window.createBadge({ variant: "trend", tone: "up", icon: true, label: "12.4%", size: "md" });
        trend.dir = "ltr";
        delta.append(trend, el("span", "", tr(lang, "vs previous period")));
      } else delta.textContent = `${tr(lang, PERIODS[period][0])} · ${active.map((name) => tr(lang, name)).join(" + ")}`;
      delta.dataset.up = compare && active.length ? "true" : "false";
      seriesRow.replaceChildren();
      SERIES.forEach(([name, swatch]) => {
        const on = !!series[name];
        const button = chip(tr(lang, name), on, `series:${name}`, () => {
          series[name] = !series[name];
          paint();
        });
        button.classList.add("flt-serie");
        button.dataset.seriesOn = on ? "true" : "false";
        const mark = el("span", "flt-swatch");
        mark.dataset.series = swatch;
        button.prepend(mark);
        seriesRow.append(button);
      });
      seriesRow.append(compareButton);
      const count = PERIODS[period][1];
      bars.dataset.density = count > 7 ? "compact" : "comfy";
      bars.replaceChildren();
      for (let i = 0; i < count; i += 1) {
        const pos = series.POS ? (0.35 + 0.5 * Math.abs(Math.sin(i * 1.7 + 2.3 + period))) * 52 : 0;
        const online = series.Online ? (0.35 + 0.5 * Math.abs(Math.sin(i * 1.7 + 4.6 + period))) * 26 : 0;
        const delivery = series.Delivery ? (0.35 + 0.5 * Math.abs(Math.sin(i * 1.7 + 6.9 + period))) * 18 : 0;
        const tot = pos + online + delivery;
        const col = el("div", "flt-col");
        const prev = el("span", "flt-prev");
        prev.style.bottom = `${tot * (0.82 + 0.1 * Math.cos(i))}%`;
        if (compare && tot) prev.dataset.show = "true";
        const top = delivery ? "delivery" : online ? "online" : pos ? "pos" : "";
        col.append(prev);
        [["delivery", delivery], ["online", online], ["pos", pos]].forEach(([name, value]) => {
          const part = el("span", `flt-part flt-part-${name}`);
          part.style.height = `${value}%`;
          if (name === top && value) part.dataset.top = "true";
          col.append(part);
        });
        bars.append(col);
      }
      warn.hidden = active.length > 0;
      if (activeKey) {
        const node = root.querySelector(`[data-key="${CSS.escape(activeKey)}"]`);
        if (node) node.focus();
      }
    }

    paint();
    return root;
  }

  function createCardFilters(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const root = localize(el("div", "flt-stage flt-stage-hug"), lang);
    const STATES = ["All", "Active", "Frozen", "Cancelled"];
    let tab = "All";
    let holder = "Everyone";
    const holders = ["Everyone", "Omar Bakr", "Sara Al-Otaibi", "Fahad Al-Qahtani"];
    const tabs = el("div", "flt-tabs");
    const chips = el("div", "flt-chips");
    const list = el("div", "flt-cards");
    root.append(tabs, chips, list);

    function paint(focusKey) {
      const byHolder = CARD_ROWS.filter((card) => holder === "Everyone" || card.holder === holder);
      const bar = window.createTabs({
        label: lang === "ar" ? "حالة البطاقة" : "Card status",
        fit: "hug",
        value: tab,
        options: STATES.map((name) => ({
          value: name,
          label: tr(lang, name),
          count: byHolder.filter((card) => name === "All" || card.status === name).length,
        })),
        onChange: (value) => {
          tab = value;
          paint();
          const current = tabs.querySelector('[aria-selected="true"]');
          if (current) current.focus();
        },
      });
      /* Four tabs can outgrow a phone width: use the Tabs scroll variant. */
      bar.dataset.scroll = "true";
      tabs.replaceChildren(bar);
      chips.replaceChildren();
      holders.forEach((name) => {
        chips.append(chip(tr(lang, name), holder === name, `holder:${name}`, () => {
          holder = name;
          paint(`holder:${name}`);
        }));
      });
      const shown = byHolder.filter((card) => tab === "All" || card.status === tab);
      list.replaceChildren();
      if (focusKey) chips.querySelector(`[data-key="${CSS.escape(focusKey)}"]`).focus();
      if (!shown.length) {
        const empty = el("p", "flt-muted", lang === "ar" ? `لا توجد بطاقات ${tr(lang, tab)} لدى ${tr(lang, holder)}.` : `No ${tab.toLowerCase()} cards for ${holder}.`);
        empty.setAttribute("role", "status");
        list.append(empty);
        return;
      }
      /* The Arabic sample shows the filter only; the list under it is not part of it. */
      if (lang === "ar") return;
      shown.forEach((card) => {
        const row = el("div", "flt-card");
        const art = el("span", "flt-art");
        art.dataset.art = card.art;
        const person = el("div", "flt-person");
        person.append(el("strong", "", card.name), el("span", "", `${card.holder} · •• ${card.last}`));
        row.append(art, person, statusBadge(card.status));
        list.append(row);
      });
    }

    paint();
    return root;
  }

  function filterRow(lang, applied, on) {
    const root = el("div", "flt-mrow");
    const top = el("div", "flt-mrow-top");
    const search = searchField(tr(lang, "Search"));
    search.input.dataset.key = "search";
    search.input.value = applied.q || "";
    if (on.search) search.input.addEventListener("input", () => on.search(search.input.value));
    const n = (applied.type === "All" ? 0 : 1) + applied.status.length + applied.method.length;
    const filter = window.createButton({
      variant: n ? "ink" : "secondary",
      size: "md",
      iconOnly: true,
      icon: "adjust",
      ariaLabel: lang === "ar" ? (n ? `الفلاتر، ${n} مطبقة` : "الفلاتر") : n ? `Filters, ${n} applied` : "Filters",
    });
    filter.classList.add("flt-filter-btn");
    filter.dataset.key = "filters";
    filter.setAttribute("aria-haspopup", "dialog");
    if (n) filter.append(counter(n, true));
    if (on.open) filter.addEventListener("click", on.open);
    top.append(search.wrap, filter);
    const chips = el("div", "flt-chip-row");
    ["All", "Money in", "Money out"].forEach((label) => {
      chips.append(chip(tr(lang, label), applied.type === label, `type:${label}`, () => on.type(label)));
    });
    ["Pending", "Refunded"].forEach((label) => {
      chips.append(chip(tr(lang, label), applied.status.includes(label), `status:${label}`, () => on.status(label)));
    });
    root.append(top, chips);
    return localize(root, lang);
  }

  function filterSheet(lang, draft, total, on) {
    const titleId = nextId("sheet-title");
    const dialog = el("div", "flt-sheet");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-labelledby", titleId);
    const handle = el("button", "flt-handle");
    handle.type = "button";
    handle.dataset.key = "sheet-close";
    handle.setAttribute("aria-label", lang === "ar" ? "إغلاق" : "Close");
    handle.addEventListener("click", on.close);
    const bar = el("div", "flt-sheet-head");
    const title = el("h3", "flt-sheet-title", tr(lang, "Filters"));
    title.id = titleId;
    const reset = textButton(tr(lang, "Reset"), "sm", "sheet-reset");
    reset.addEventListener("click", on.reset);
    bar.append(title, reset);
    const body = el("div", "flt-sheet-body");
    [
      ["Type", ["All", "Money in", "Money out"], "type", false],
      ["Status", STATUSES, "status", true],
      ["Method", METHODS, "method", true],
    ].forEach(([label, options, key, multiple]) => {
      const group = el("div", "flt-group");
      group.append(el("span", "flt-group-label", tr(lang, label)));
      const row = multiple ? filterChips(lang, label, options, draft[key], `draft:${key}`, (option) => on.pick(key, option, true)) : el("div", "flt-chips");
      if (!multiple) options.forEach((option) => row.append(chip(tr(lang, option), draft[key] === option, `draft:${key}:${option}`, () => on.pick(key, option, false))));
      group.append(row);
      body.append(group);
    });
    const foot = el("div", "flt-sheet-foot");
    const apply = window.createButton({
      label: total ? showResults(lang, total) : tr(lang, "No results · change filters"),
      variant: "primary",
      size: "lg",
      block: true,
      disabled: !total,
    });
    apply.addEventListener("click", on.apply);
    foot.append(apply);
    dialog.append(handle, bar, body, foot);
    return localize(dialog, lang);
  }

  function createFilterRow(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const applied = options.applied
      ? { type: "Money out", status: ["Pending"], method: [] }
      : { type: "All", status: [], method: [] };
    const root = el("div", "flt-row-sample");
    function paint(key) {
      root.replaceChildren(filterRow(lang, applied, {
        type: (value) => { applied.type = value; paint(`type:${value}`); },
        status: (value) => { applied.status = toggle(applied.status, value); paint(`status:${value}`); },
      }));
      if (key) root.querySelector(`[data-key="${CSS.escape(key)}"]`).focus();
    }
    paint();
    return root;
  }

  function createFilterSheet(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const none = options.results === false;
    const start = () => (none
      ? { type: "Money in", status: ["Declined"], method: ["Apple Pay"] }
      : { type: "Money out", status: ["Settled"], method: ["mada", "Visa"] });
    let draft = start();
    const root = el("div", "flt-sheet-sample");
    const count = () => TRANSACTIONS.filter((row) => (draft.type === "All" || (draft.type === "Money in" ? row.amount > 0 : row.amount < 0))
      && (!draft.status.length || draft.status.includes(row.status))
      && (!draft.method.length || draft.method.includes(row.method))).length;
    function paint(key) {
      root.replaceChildren(filterSheet(lang, draft, count(), {
        pick: (group, option, multiple) => {
          draft = { ...draft, [group]: multiple ? toggle(draft[group], option) : option };
          paint(`draft:${group}:${option}`);
        },
        reset: () => { draft = { type: "All", status: [], method: [] }; paint("sheet-reset"); },
        close: () => {},
        apply: () => {},
      }));
      if (key) root.querySelector(`[data-key="${CSS.escape(key)}"]`).focus();
    }
    paint();
    return root;
  }

  /* Live mobile screen body: the filter row, the list and the sheet. */
  function createActivityFilters(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const root = localize(el("div", "flt-activity-screen"), lang);
    const applied = { type: options.type || "All", status: [], method: [], q: "" };
    let draft = null;
    let sheet = !!options.sheet;
    if (sheet) draft = { type: options.type || "Money out", status: ["Settled"], method: ["mada", "Visa"], q: "" };
    let pendingReturn = "";
    root.addEventListener("click", (event) => event.stopPropagation());

    function match(source) {
      return TRANSACTIONS.filter((row) => {
        if (source.q && !matchesQuery(row, source.q)) return false;
        if (source.type === "Money in" && row.amount <= 0) return false;
        if (source.type === "Money out" && row.amount >= 0) return false;
        if (source.status.length && !source.status.includes(row.status)) return false;
        if (source.method.length && !source.method.includes(row.method)) return false;
        return true;
      });
    }

    function close() {
      sheet = false;
      pendingReturn = "filters";
      paint();
    }

    function paint() {
      const active = document.activeElement;
      const activeKey = active && root.contains(active) ? active.dataset.key : "";
      const caret = activeKey === "search" && active.selectionStart != null ? active.selectionStart : null;
      const list = match(applied);
      const row = filterRow(lang, applied, {
        search: (value) => { applied.q = value; paint(); },
        open: () => {
          draft = { type: applied.type, status: [...applied.status], method: [...applied.method], q: applied.q };
          sheet = true;
          pendingReturn = "sheet-close";
          paint();
        },
        type: (value) => { applied.type = value; paint(); },
        status: (value) => { applied.status = toggle(applied.status, value); paint(); },
      });
      const activity = el("div", "flt-activity");
      const noun = list.length === 1 ? "transaction" : "transactions";
      activity.append(el("span", "flt-activity-label", lang === "ar" ? `${list.length} عمليات` : `${list.length} ${noun}`));
      if (!list.length) {
        const empty = el("p", "flt-muted", lang === "ar" ? "لا توجد نتائج. " : "Nothing matches. ");
        const reset = textButton(lang === "ar" ? "إعادة ضبط الفلاتر" : "Reset filters");
        reset.addEventListener("click", () => {
          applied.type = "All";
          applied.status = [];
          applied.method = [];
          applied.q = "";
          paint();
        });
        empty.append(reset);
        activity.append(empty);
      } else {
        const card = el("div", "flt-list");
        card.append(window.createList({
          divided: true,
          items: list.map((tx) => window.createTransactionRow({
            merchant: lang === "ar" ? tx.merchantAr : tx.merchant,
            detail: `${whenText(lang, tx.when)} · ${tr(lang, tx.method)}`,
            amount: tx.amount,
            flow: tx.status === "Declined" ? "declined" : tx.amount > 0 ? "in" : "out",
          })),
        }));
        activity.append(card);
      }
      root.replaceChildren(row, activity);
      if (sheet && draft) {
        const scrim = el("button", "flt-scrim");
        scrim.type = "button";
        scrim.dataset.tone = "sheet";
        scrim.setAttribute("aria-label", lang === "ar" ? "إغلاق الفلاتر" : "Close filters");
        scrim.addEventListener("click", close);
        const dialog = filterSheet(lang, draft, match(draft).length, {
          pick: (key, option, multiple) => {
            draft = { ...draft, [key]: multiple ? toggle(draft[key], option) : option };
            paint();
          },
          reset: () => { draft = { type: "All", status: [], method: [], q: applied.q }; paint(); },
          close,
          apply: () => {
            applied.type = draft.type;
            applied.status = [...draft.status];
            applied.method = [...draft.method];
            close();
          },
        });
        dialog.setAttribute("aria-modal", "true");
        dialog.addEventListener("keydown", (event) => trap(event, dialog));
        root.append(scrim, dialog);
      }
      const target = pendingReturn || activeKey;
      pendingReturn = "";
      if (target) {
        const node = root.querySelector(`[data-key="${CSS.escape(target)}"]`);
        if (node) {
          node.focus({ preventScroll: true });
          if (target === "search" && caret != null && node.setSelectionRange) node.setSelectionRange(caret, caret);
        }
      }
    }

    document.addEventListener("click", () => {
      if (!visible(root) || !sheet || options.sheet) return;
      close();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !visible(root) || !sheet || !root.contains(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    });
    paint();
    return root;
  }

  window.createFilterPill = createFilterPill;
  /* Parts other components compose: Data table's Table filters. */
  window.createToolbarPill = toolbarPill;
  window.createMobileFilterRow = filterRow;
  window.createFilterSheetDialog = filterSheet;
  window.createAppliedFilters = createAppliedFilters;
  window.createFilterDrawer = createFilterDrawer;
  window.createFilterRow = createFilterRow;
  window.createFilterSheet = createFilterSheet;
  window.createBranchMenu = createBranchMenu;
  window.createAmountMenu = createAmountMenu;
  window.createQuickFilters = createQuickFilters;
  window.createTransactionFilters = createTransactionFilters;
  window.createSalesFilters = createSalesFilters;
  window.createCardFilters = createCardFilters;
  window.createActivityFilters = createActivityFilters;
})();
