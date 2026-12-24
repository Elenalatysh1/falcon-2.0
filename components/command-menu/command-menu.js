/**
 * Command menu. Load vendor/hala-icons.js, components/lists/lists.js, then this script.
 * createButton is used for Cancel and the empty-state support action when it is loaded.
 *
 * createCommandMenu({
 *   variant: "web" | "mobile",
 *   lang: "en" | "ar",
 *   query, scope,
 *   loading,   // spinner in the field while server results load (createSpinner, from components/loading/loading.js)
 *   shortcut, label, onRun
 * })
 *
 * createCommandRow({ type: "recent"|"action"|"risky"|"goto"|"person"|"transaction"|"card"|"document"|"match",
 *   selected, lang })   One row on its own, for specimens.
 *
 * createSearchEntry({ type: "web" | "mobile", state: "default" | "focus", lang, placeholder, onClick })
 *
 * Web: type to filter, arrows move, Enter runs, Esc clears, Tab scopes.
 * Mobile: chips replace Tab. Cancel clears the query and scope.
 */
(function () {
  const mirror = new Set(["send"]);
  const scopes = ["Transactions", "People", "Cards", "Documents"];
  const order = ["RECENT", "ACTIONS", "GO TO", "TRANSACTIONS", "PEOPLE", "CARDS", "DOCUMENTS"];

  const words = {
    en: {
      menu: "Command menu",
      placeholder: "Search or type a command…",
      search: "Search",
      mobile: "Search Hala",
      entry: { web: "Search or jump to…", mobile: "Search or jump to…" },
      cancel: "Cancel",
      move: "Move",
      open: "Open",
      scope: "Scope",
      results: (n) => `${n} result${n > 1 ? "s" : ""}`,
      searching: "Searching…",
      noResults: (q) => `No results for "${q}"`,
      hint: "Try a name, IBAN, amount or the last 4 card digits.",
      support: (q) => `Ask support about "${q}"`,
      starting: (name) => `Starting: ${name}`,
      opening: (name) => `Opening: ${name}`,
      chat: "Opening chat with support",
      action: "Action",
      remove: (scope) => `Remove scope: ${scope}`,
      groups: { SUGGESTED: "Suggested" },
      scopes: {},
    },
    ar: {
      menu: "قائمة الأوامر",
      placeholder: "ابحث أو اكتب أمراً…",
      search: "بحث",
      mobile: "ابحث في هلا",
      entry: { web: "ابحث أو انتقل إلى…", mobile: "ابحث أو انتقل إلى…" },
      cancel: "إلغاء",
      move: "تنقّل",
      open: "فتح",
      scope: "النطاق",
      results: (n) => (n === 1 ? "نتيجة واحدة" : n === 2 ? "نتيجتان" : `${n} ${n > 10 ? "نتيجة" : "نتائج"}`),
      searching: "جارٍ البحث…",
      noResults: (q) => `لا نتائج لـ "${q}"`,
      hint: "جرّب اسماً أو آيباناً أو مبلغاً أو آخر 4 أرقام من البطاقة.",
      support: (q) => `اسأل الدعم عن "${q}"`,
      starting: (name) => `جارٍ البدء: ${name}`,
      opening: (name) => `جارٍ الفتح: ${name}`,
      chat: "جارٍ فتح المحادثة مع الدعم",
      action: "إجراء",
      remove: (scope) => `إزالة النطاق: ${scope}`,
      groups: {
        RECENT: "الأخيرة",
        ACTIONS: "الإجراءات",
        "GO TO": "انتقل إلى",
        SUGGESTED: "مقترحة",
        TRANSACTIONS: "العمليات",
        PEOPLE: "الأشخاص",
        CARDS: "البطاقات",
        DOCUMENTS: "المستندات",
      },
      scopes: { Transactions: "العمليات", People: "الأشخاص", Cards: "البطاقات", Documents: "المستندات", Actions: "الإجراءات" },
    },
  };

  /* start: shown before the person types. suggest: shown first on mobile. mobileSub: shorter words for the phone, [en, ar]. */
  const items = [
    { group: "RECENT", title: "Nour Trading", sub: "Beneficiary · SA03 •• 6080", icon: "clock", start: true, scope: "People", ar: ["نور للتجارة", "مستفيد · SA03 •• 6080"] },
    { group: "RECENT", title: "September statement", sub: "Main account · PDF", icon: "document-text", start: true, scope: "Documents", ar: ["كشف سبتمبر", "الحساب الرئيسي · PDF"] },
    { group: "ACTIONS", title: "New transfer", sub: "Local, international or own accounts", icon: "send", kbd: ["T"], tone: "brand", start: true, suggest: true, ar: ["تحويل جديد", "محلي أو دولي أو بين حساباتك"] },
    { group: "ACTIONS", title: "Create virtual card", icon: "credit-card", mobileIcon: "plus", mobileSub: ["For online payments", "للدفع عبر الإنترنت"], kbd: ["C"], tone: "brand", suggest: true, ar: ["إنشاء بطاقة افتراضية"] },
    { group: "ACTIONS", title: "Add beneficiary", icon: "user-plus", mobileIcon: "plus", mobileSub: ["Name and IBAN", "الاسم والآيبان"], tone: "brand", suggest: true, ar: ["إضافة مستفيد"] },
    { group: "ACTIONS", title: "Freeze a card", sub: "Pick which card next", icon: "snowflake", tone: "error", start: true, ar: ["تجميد بطاقة", "اختر البطاقة بعدها"] },
    { group: "ACTIONS", title: "Order POS terminals", icon: "smartphone", tone: "brand", ar: ["طلب أجهزة نقاط بيع"] },
    { group: "GO TO", title: "Dashboard", icon: "category", kbd: ["G", "D"], start: true, ar: ["لوحة التحكم"] },
    { group: "GO TO", title: "Transactions", icon: "arrow-left-right", kbd: ["G", "T"], ar: ["العمليات"] },
    { group: "GO TO", title: "Cards", icon: "credit-card", kbd: ["G", "C"], ar: ["البطاقات"] },
    { group: "GO TO", title: "Settings & Preferences", icon: "settings", ar: ["الإعدادات والتفضيلات"] },
    { group: "PEOPLE", title: "Nour Trading", sub: "Beneficiary · SA03 •• 6080", initials: "NT", scope: "People", ar: ["نور للتجارة", "مستفيد · SA03 •• 6080"] },
    { group: "PEOPLE", title: "Khalid Al-Harbi", sub: "Beneficiary · SA44 •• 5303", initials: "KH", scope: "People", ar: ["خالد الحربي", "مستفيد · SA44 •• 5303"] },
    { group: "PEOPLE", title: "Omar Bakr", sub: "Team · Accountant", initials: "OB", scope: "People", ar: ["عمر بكر", "الفريق · محاسب"] },
    { group: "TRANSACTIONS", title: "Nour Trading", sub: "Today 09:30 · Transfer · Pending", mobileSub: ["Today 09:30 · Pending", "اليوم 09:30 · معلّق"], initials: "NT", amount: -25000, suggest: true, scope: "Transactions", ar: ["نور للتجارة", "اليوم 09:30 · تحويل · معلّق"] },
    { group: "TRANSACTIONS", title: "Al Baik · Olaya", sub: "Today 12:41 · mada", initials: "AB", amount: 86.25, scope: "Transactions", ar: ["البيك · العليا", "اليوم 12:41 · مدى"] },
    { group: "TRANSACTIONS", title: "Careem", sub: "Today 08:15 · Visa •• 2086", initials: "CA", amount: 38.5, scope: "Transactions", ar: ["كريم", "اليوم 08:15 · فيزا \u200e•• 2086"] },
    { group: "CARDS", title: "Marketing card", sub: "Virtual · •• 4417 · Active", icon: "credit-card", scope: "Cards", ar: ["بطاقة التسويق", "افتراضية · \u200e•• 4417 · نشطة"] },
    { group: "CARDS", title: "Operations card", sub: "Physical · •• 2086 · Frozen", icon: "credit-card", scope: "Cards", ar: ["بطاقة العمليات", "فعلية · \u200e•• 2086 · مجمّدة"] },
    { group: "DOCUMENTS", title: "September statement", sub: "Main account · PDF", icon: "document-text", scope: "Documents", ar: ["كشف سبتمبر", "الحساب الرئيسي · PDF"] },
    { group: "DOCUMENTS", title: "CR certificate", sub: "Uploaded 3 Mar 2026", icon: "document-text", scope: "Documents", ar: ["السجل التجاري", "رُفع في 3 مارس 2026"] },
  ];

  function pascal(kebab) {
    return kebab.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
  }

  function drawIcon(name) {
    const set = window.halaIcons;
    if (!set || !name || !set.icons[pascal(name)]) return null;
    const svg = set.createElement(set.icons[pascal(name)]);
    svg.classList.add("hala-icon");
    svg.dataset.icon = name;
    if (mirror.has(name)) svg.dataset.mirror = "true";
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  const titleOf = (item, lang) => (lang === "ar" && item.ar ? item.ar[0] : item.title);
  const subOf = (item, lang, variant) => (variant === "mobile" && item.mobileSub && item.mobileSub[lang === "ar" ? 1 : 0]) || (lang === "ar" && item.ar ? item.ar[1] : item.sub);

  function haystack(item) {
    return [item.title, item.sub, item.amount && Math.abs(item.amount).toFixed(2), ...(item.ar || [])]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
  }

  /* Arabic avatars show one letter, without ال. */
  const initialsOf = (item, lang) => (lang === "ar" && item.ar ? item.ar[0].replace(/^ال/, "")[0] : item.initials);

  function leading(item, mobile, lang) {
    if (item.initials) {
      const initials = initialsOf(item, lang);
      return window.createAvatar
        ? window.createAvatar({ initials, tone: window.companyTint?.(item.title) || 1, size: "s" })
        : el("span", "command-menu-tile", initials);
    }
    const name = (mobile && item.mobileIcon) || item.icon;
    if (window.createIconTile) return window.createIconTile({ icon: name, tone: item.tone });
    const tile = el("span", "command-menu-tile");
    const glyph = drawIcon(name);
    if (glyph) tile.append(glyph);
    return tile;
  }

  function meta(item) {
    const node = el("span", "command-menu-meta");
    node.dir = "ltr";
    /* The riyal sign leads and the sign follows it: ⃁ −123 (SAMA rule 4). */
    if (window.createAmount) {
      node.append(window.createAmount(item.amount, { size: "s", signed: true, kind: item.amount > 0 ? "credit" : "plain" }));
    }
    if (item.amount > 0) node.dataset.positive = "true";
    return node;
  }

  function buildRow(item, { lang, q = "", variant = "web", selected = false }) {
    const t = words[lang];
    const node = el("button", "command-menu-row");
    node.type = "button";
    node.setAttribute("role", "option");
    node.setAttribute("aria-selected", selected ? "true" : "false");
    const copy = el("span", "command-menu-copy");
    const title = el("span", "command-menu-title");
    const text = titleOf(item, lang);
    const at = q ? text.toLowerCase().indexOf(q) : -1;
    if (at >= 0) {
      title.append(document.createTextNode(text.slice(0, at)));
      title.append(el("b", "command-menu-hit", text.slice(at, at + q.length)));
      title.append(document.createTextNode(text.slice(at + q.length)));
    } else {
      title.textContent = text;
    }
    copy.append(title);
    const sub = subOf(item, lang, variant) || (variant === "mobile" && item.group === "ACTIONS" ? t.action : "");
    if (sub) {
      const line = el("span", "command-menu-sub");
      line.dir = "auto";
      /* A masked number reads left to right and moves to a new line as one piece. */
      sub.split(/((?:SA\d+ )?•• \d+)/).forEach((part) => {
        const number = part.includes("••") ? el("bdi", "command-menu-number", part) : part;
        if (number.nodeType) number.dir = "ltr";
        line.append(number);
      });
      copy.append(line);
    }
    node.append(leading(item, variant === "mobile", lang), copy);
    if (item.amount) node.append(meta(item));
    if (item.kbd && variant === "web") {
      const keys = el("span", "command-menu-keys");
      keys.dir = "ltr";
      item.kbd.forEach((key) => keys.append(el("span", "command-menu-key", key)));
      node.append(keys);
    }
    if (selected) node.append(el("span", "command-menu-enter", "↵"));
    return node;
  }

  const examples = {
    recent: ["RECENT", "Nour Trading"],
    action: ["ACTIONS", "New transfer"],
    risky: ["ACTIONS", "Freeze a card"],
    goto: ["GO TO", "Dashboard"],
    person: ["PEOPLE", "Khalid Al-Harbi"],
    transaction: ["TRANSACTIONS", "Nour Trading"],
    card: ["CARDS", "Marketing card"],
    document: ["DOCUMENTS", "September statement"],
    match: ["PEOPLE", "Nour Trading"],
  };

  function createCommandRow(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const [group, name] = examples[options.type] || examples.recent;
    const item = items.find((entry) => entry.group === group && entry.title === name);
    const q = options.type === "match" ? (lang === "ar" ? "نور" : "nour") : "";
    const node = buildRow(item, { lang, q, selected: Boolean(options.selected) });
    node.lang = lang;
    node.dir = lang === "ar" ? "rtl" : "ltr";
    node.tabIndex = -1;
    return node;
  }

  function createCommandMenu(options = {}) {
    const variant = options.variant === "mobile" ? "mobile" : "web";
    const lang = options.lang === "ar" ? "ar" : "en";
    const t = words[lang];
    const listId = `command-list-${Math.random().toString(36).slice(2, 8)}`;
    let query = options.query || "";
    let scope = options.scope || null;
    let active = 0;
    let status = "";
    let shortcutBound = false;

    const root = el("div", "command-menu");
    root.dataset.variant = variant;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    if (variant === "web") {
      root.setAttribute("role", "dialog");
      root.setAttribute("aria-label", options.label || t.menu);
    }

    const field = el("div", "command-menu-field");
    const search = drawIcon("search-normal");
    if (search) field.append(search);
    const scopeHost = el("button", "command-menu-scope");
    scopeHost.type = "button";
    scopeHost.hidden = true;
    const input = el("input", "command-menu-input");
    input.type = "text";
    input.autocomplete = "off";
    if (variant === "mobile") input.enterKeyHint = "search";
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "true");
    input.setAttribute("aria-controls", listId);
    input.setAttribute("aria-label", variant === "mobile" ? t.mobile : t.search);
    const spin = window.createSpinner ? window.createSpinner({ size: "s" }) : drawIcon("refresh");
    if (spin) spin.classList.add("command-menu-spin");
    field.append(scopeHost, input);
    if (spin) field.append(spin);
    if (variant === "web") field.append(el("span", "command-menu-kbd", "ESC"));

    const results = el("div", "command-menu-results");
    results.id = listId;
    results.setAttribute("role", "listbox");
    results.setAttribute("aria-label", t.search);

    const foot = el("div", "command-menu-foot");
    const statusNode = el("span", "command-menu-status");
    statusNode.setAttribute("role", "status");
    [["↑↓", t.move], ["↵", t.open], ["TAB", t.scope]].forEach(([key, label]) => {
      const hint = el("span", "command-menu-hint");
      hint.append(el("span", "command-menu-kbd", key), el("span", "", label));
      foot.append(hint);
    });
    foot.append(statusNode);

    const chips = el("div", "command-menu-chips");
    const mobileScopes = ["Transactions", "People", "Cards", "Documents", "Actions"];
    let cancel = null;

    if (variant === "mobile") {
      cancel = window.createButton
        ? window.createButton({ label: t.cancel, variant: "ghost", size: "sm" })
        : el("button", "", t.cancel);
      cancel.classList.add("command-menu-cancel");
      const bar = el("div", "command-menu-bar");
      bar.append(field, cancel);
      root.append(bar, chips, results);
    } else {
      root.append(field, results, foot);
    }

    function resultsFor() {
      const q = query.trim().toLowerCase();
      if (!q && !scope) {
        if (variant === "mobile") {
          const actions = items.filter((item) => item.suggest && item.group === "ACTIONS");
          return actions.concat(items.filter((item) => item.suggest && item.group === "TRANSACTIONS"));
        }
        return items.filter((item) => item.start);
      }
      const list = items.filter((item) => {
        if (item.group === "RECENT") return false;
        if (variant === "mobile" && item.group === "GO TO") return false;
        const scopeOk = !scope || item.scope === scope || (scope === "Actions" && item.group === "ACTIONS");
        return scopeOk && (!q || haystack(item).includes(q));
      });
      list.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
      return list.slice(0, 12);
    }

    function run(item) {
      status = (item.group === "ACTIONS" ? t.starting : t.opening)(titleOf(item, lang));
      if (options.onRun) options.onRun(item, status);
      paint();
    }

    function setScope(next) {
      scope = next;
      active = 0;
      status = "";
      paint();
    }

    function paintChips() {
      chips.replaceChildren();
      mobileScopes.forEach((name) => {
        const chip = el("button", "command-menu-chip", t.scopes[name] || name);
        chip.type = "button";
        const on = scope === name;
        chip.setAttribute("aria-pressed", on ? "true" : "false");
        chip.addEventListener("click", () => setScope(on ? null : name));
        chips.append(chip);
      });
    }

    function row(item, index, q) {
      const node = buildRow(item, { lang, q, variant, selected: index === active && variant === "web" });
      node.id = `${listId}-${index}`;
      node.addEventListener("mousemove", () => {
        if (variant === "web" && active !== index) {
          active = index;
          paint();
        }
      });
      node.addEventListener("click", () => run(item));
      return node;
    }

    function paint() {
      const list = resultsFor();
      const q = query.trim().toLowerCase();
      const busy = Boolean(options.loading) || q.length === 1;
      if (active > list.length - 1) active = Math.max(0, list.length - 1);
      if (input.value !== query) input.value = query;
      input.placeholder = variant === "mobile" ? t.mobile : t.placeholder;
      if (spin) spin.dataset.on = busy ? "true" : "false";
      scopeHost.hidden = !scope || variant === "mobile";
      if (scope) {
        scopeHost.textContent = t.scopes[scope] || scope;
        scopeHost.setAttribute("aria-label", t.remove(t.scopes[scope] || scope));
      }
      if (variant === "mobile") paintChips();
      results.replaceChildren();
      results.setAttribute("role", list.length ? "listbox" : "group");

      if (!list.length && (q || scope)) {
        const empty = el("div", "command-menu-empty");
        if (window.createIconTile) empty.append(window.createIconTile({ icon: "search-normal", size: "nav" }));
        empty.append(
          el("span", "command-menu-empty-title", variant === "mobile" && lang === "en" ? "No results" : t.noResults(query)),
          el("span", "command-menu-empty-hint", variant === "mobile" && lang === "en" ? "Try a name, amount or card digits." : t.hint),
        );
        if (variant === "web" && window.createButton) {
          const support = window.createButton({ label: t.support(query), variant: "secondary", size: "sm" });
          support.classList.add("command-menu-support");
          support.addEventListener("click", () => {
            status = t.chat;
            paint();
          });
          empty.append(support);
        }
        results.append(empty);
      } else {
        const groups = [];
        list.forEach((item, index) => {
          const key = variant === "mobile" && item.group === "ACTIONS" && !q && !scope ? "SUGGESTED" : item.group;
          let group = groups.find((entry) => entry.key === key);
          if (!group) {
            group = { key, items: [] };
            groups.push(group);
          }
          group.items.push({ item, index });
        });
        groups.forEach((group) => {
          const block = el("div", "command-menu-group");
          block.setAttribute("role", "group");
          const label = el("span", "command-menu-label", t.groups[group.key] || group.key);
          block.setAttribute("aria-label", label.textContent);
          block.append(label);
          group.items.forEach(({ item, index }) => block.append(row(item, index, q)));
          results.append(block);
        });
      }

      const current = results.querySelector('[aria-selected="true"]');
      if (current) input.setAttribute("aria-activedescendant", current.id);
      else input.removeAttribute("aria-activedescendant");

      if (status) statusNode.textContent = status;
      else if (busy && t.searching) statusNode.textContent = t.searching;
      else if (list.length) statusNode.textContent = t.results(list.length);
      else statusNode.textContent = "";
    }

    function onKey(event) {
      const list = resultsFor();
      if (event.key === "ArrowDown") {
        event.preventDefault();
        active = (active + 1) % Math.max(1, list.length);
        paint();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        active = (active - 1 + list.length) % Math.max(1, list.length);
        paint();
      } else if (event.key === "Enter" && list[active]) {
        event.preventDefault();
        run(list[active]);
      } else if (event.key === "Escape") {
        event.preventDefault();
        if (query) {
          query = "";
          active = 0;
          status = "";
          paint();
        } else {
          setScope(null);
        }
      } else if (event.key === "Tab" && variant === "web" && !event.shiftKey) {
        event.preventDefault();
        setScope(scopes[(scopes.indexOf(scope) + 1) % scopes.length]);
      } else if (event.key === "Backspace" && !query && scope) {
        setScope(null);
      }
    }

    input.addEventListener("input", () => {
      query = input.value;
      active = 0;
      status = "";
      paint();
    });
    input.addEventListener("keydown", onKey);
    scopeHost.addEventListener("click", () => {
      setScope(null);
      input.focus();
    });
    if (cancel) {
      cancel.addEventListener("click", () => {
        query = "";
        setScope(null);
        input.focus();
      });
    }

    function onShortcut(event) {
      if (root.closest("[hidden]")) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.focus();
      }
    }

    if (options.shortcut && variant === "web") {
      window.addEventListener("keydown", onShortcut);
      shortcutBound = true;
    }

    root.setQuery = (value, nextScope) => {
      query = value || "";
      if (nextScope !== undefined) scope = nextScope;
      active = 0;
      status = "";
      paint();
      input.focus();
    };
    root.focusField = () => input.focus();
    root.destroy = () => {
      if (shortcutBound) window.removeEventListener("keydown", onShortcut);
    };

    paint();
    return root;
  }

  /* The thing people click to open the menu: a field in the web top bar, a pill on mobile Home. */
  function createSearchEntry(options = {}) {
    const type = options.type === "mobile" ? "mobile" : "web";
    const lang = options.lang === "ar" ? "ar" : "en";
    const node = el("button", "search-entry");
    node.type = "button";
    node.dataset.type = type;
    if (options.state) node.dataset.state = options.state;
    node.lang = lang;
    node.dir = lang === "ar" ? "rtl" : "ltr";
    const glyph = drawIcon("search-normal");
    if (glyph) node.append(glyph);
    node.append(el("span", "search-entry-text", options.placeholder || words[lang].entry[type]));
    if (type === "web") node.append(el("span", "command-menu-kbd", "⌘K"));
    if (options.onClick) node.addEventListener("click", options.onClick);
    return node;
  }

  window.createCommandMenu = createCommandMenu;
  window.createSearchEntry = createSearchEntry;
  window.createCommandRow = createCommandRow;
})();
