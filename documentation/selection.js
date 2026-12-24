(function () {
  const page = document.querySelector('[data-page="selection"]');
  if (!page || !window.createChoice) return;

  const s = {
    kids: { a: true, b: true, c: false, d: false },
    terms: false,
    termsTried: false,
    apply: true,
    radio: "daily",
    inl: "Virtual",
    tg: { online: true, nfc: true, intl: false, atm: false, freeze: false },
    tgLoad: null,
    confirm: false,
    biz: 1,
    plan: 1,
    tiles: { pos: true, ecom: true },
    mTg: { online: true, nfc: true, intl: false, freeze: false, push: true, email: false },
    mLoad: null,
    mToast: "",
    mPrev: null,
    mSheet: true,
    mSch: "daily",
    mCard: 0,
    mType: 0,
    mSt: { Settled: true },
    mBr: { Olaya: true, "Al Malqa": true },
  };
  let toastTimer;

  const terminals = [
    ["a", "Olaya · counter 1", "TID 40021187"],
    ["b", "Olaya · counter 2", "TID 40021188"],
    ["c", "Al Malqa · drive-thru", "TID 40021301"],
    ["d", "Jeddah Corniche", "TID 40021455"],
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function mount(name) {
    return page.querySelector(`[data-selection="${name}"]`);
  }

  /* Riyal sign (the shared SVG mark) before a number; never a currency code. */
  function money(value, tag = "span", className = "sel-money") {
    const node = el(tag, className);
    const mark = el("span", "sel-riyal");
    mark.setAttribute("role", "img");
    mark.setAttribute("aria-label", "riyals");
    node.append(mark, value);
    return node;
  }

  /* A choice whose second line ends in an amount. */
  function withMoney(choice, text, value) {
    const sub = choice.querySelector(".choice-sub");
    if (sub) sub.replaceChildren(text, money(value));
    return choice;
  }

  function group(options) {
    return window.createButtonGroup(options);
  }

  function fillMatrix() {
    const root = mount("matrix");
    const groups = [
      ["checkbox", [["Checkbox, off", false], ["Checkbox, on", true], ["Checkbox, mixed", "mixed"]]],
      ["radio", [["Radio, off", false], ["Radio, on", true]]],
      ["switch", [["Toggle, off", false], ["Toggle, on", true]]],
    ];
    const states = [
      ["", {}],
      ["hover", { state: "hover" }],
      ["pressed", { state: "pressed" }],
      ["focus", { state: "focus" }],
      ["disabled", { disabled: true }],
      ["error", { error: true }],
    ];
    groups.forEach(([kind, rows]) => {
      const sheet = el("div", "sel-sheet");
      rows.forEach(([name, value], index) => {
        const row = el("div", "sel-matrix");
        if (!index) row.style.borderTopColor = "transparent";
        const title = el("div", "sel-name", name);
        row.append(title);
        states.forEach(([state, options]) => {
          const cell = el("div", "sel-cell");
          cell.append(createChoice({
            kind,
            bare: true,
            label: `${name}, ${state || "default"}`,
            checked: value === true,
            mixed: value === "mixed",
            ...options,
          }));
          /* A narrow screen has no header row, so the name of the state stands here. */
          const caption = el("span", "sel-cell-name", state ? state[0].toUpperCase() + state.slice(1) : "Default");
          caption.setAttribute("aria-hidden", "true");
          cell.append(caption);
          row.append(cell);
        });
        sheet.append(row);
      });
      root.append(sheet);
    });
  }

  function fillSpecs() {
    const root = mount("specs");
    [
      ["Hover", "Web only. The border darkens and the on colour deepens."],
      ["Pressed", "Soft green halo. Also the tap feedback on mobile."],
      ["Focus", "Keyboard only. A green ring with a gap."],
      ["Disabled", "Everything is greyed out, label and icon in text/disabled. Explain why nearby."],
      ["Error", "Red border, plus a message under the group saying what to do."],
      ["Mixed", "Only for a parent checkbox. Tapping it turns all children on."],
      ["Loading", "Toggle only. The knob waits for the server and can't be tapped again."],
      ["Danger", "Toggle only. Red when on, for a setting that stops something. Confirm it first."],
    ].forEach(([title, copy]) => {
      const card = el("div", "sel-spec");
      card.append(el("strong", "", title), el("span", "sel-help", copy));
      root.append(card);
    });
  }

  function fillTree() {
    const root = mount("tree");
    root.replaceChildren();
    const onCount = terminals.filter(([id]) => s.kids[id]).length;
    const all = onCount === terminals.length;
    const some = onCount > 0 && !all;
    root.append(createChoice({
      kind: "checkbox",
      label: "All terminals",
      sub: `${onCount} of ${terminals.length}`,
      checked: all,
      mixed: some,
      onChange: () => {
        const next = !all;
        terminals.forEach(([id]) => { s.kids[id] = next; });
        fillTree();
      },
    }));
    const kids = el("div", "sel-kids");
    terminals.forEach(([id, label, tid]) => {
      kids.append(createChoice({
        kind: "checkbox",
        label,
        sub: tid,
        checked: !!s.kids[id],
        onChange: () => {
          s.kids[id] = !s.kids[id];
          fillTree();
        },
      }));
    });
    root.append(kids);
  }

  function fillTerms() {
    const root = mount("terms");
    root.replaceChildren();
    const choice = createChoice({
      kind: "checkbox",
      checked: s.terms,
      error: s.termsTried && !s.terms,
      onChange: () => {
        s.terms = !s.terms;
        fillTerms();
      },
    });
    const copy = el("span", "choice-copy");
    const label = el("span", "choice-label");
    label.append("I agree to the ");
    label.append(el("span", "sel-link", "POS rental terms"));
    label.append(" and confirm the business details are correct.");
    copy.append(label);
    choice.append(copy);
    root.append(choice);
    if (s.termsTried && !s.terms) root.append(el("p", "sel-error", "Accept the terms to place the order."));
    const button = createButton({
      label: s.termsTried && s.terms ? "Order placed" : "Place order",
      variant: "primary",
      size: "md",
    });
    button.addEventListener("click", () => {
      s.termsTried = true;
      fillTerms();
    });
    root.append(button);
  }

  function fillApply() {
    const root = mount("apply");
    root.replaceChildren(createChoice({
      kind: "checkbox",
      label: "Apply this information to all CRs",
      checked: s.apply,
      onChange: () => {
        s.apply = !s.apply;
        fillApply();
      },
    }));
  }

  function fillRadios() {
    const root = mount("radios");
    root.replaceChildren();
    [
      ["instant", "Instant", "Sales land in your account in seconds", "0.2%"],
      ["daily", "Daily", "Next business day at 9 am", "Free"],
      ["weekly", "Weekly", "Every Sunday, one transfer", "Free"],
      ["manual", "On request", "Available on the Enterprise plan", "", true],
    ].forEach(([id, label, sub, fee, disabled]) => {
      root.append(createChoice({
        kind: "radio",
        label,
        sub,
        extra: fee,
        checked: s.radio === id,
        disabled: !!disabled,
        onChange: () => {
          s.radio = id;
          fillRadios();
        },
      }));
    });
  }

  function fillPay() {
    const root = mount("pay");
    ["Me", "Beneficiary"].forEach((label) => {
      root.append(createChoice({ kind: "radio", label, error: true }));
    });
  }

  function fillInline() {
    const root = mount("inline");
    root.replaceChildren();
    ["Virtual", "Physical"].forEach((label) => {
      root.append(createChoice({
        kind: "radio",
        label,
        checked: s.inl === label,
        onChange: () => {
          s.inl = label;
          fillInline();
        },
      }));
    });
  }

  function fillToggles() {
    const root = mount("toggles");
    root.replaceChildren();
    [
      ["online", "Online payments", "Websites and apps", "language"],
      ["nfc", "Contactless", "Tap to pay up to ", "contactless"],
      ["intl", "International", "Waits for the server", "language"],
      ["atm", "ATM withdrawals", "Locked by the account admin", "cards", true],
      ["freeze", "Freeze all cards", "Asks to confirm first", "freeze"],
    ].forEach(([id, label, sub, icon, locked]) => {
      const loading = s.tgLoad === id;
      const choice = createChoice({
        kind: "switch",
        label,
        sub: loading ? "Updating…" : sub,
        icon,
        checked: !!s.tg[id],
        disabled: !!locked || loading,
        loading,
        danger: id === "freeze",
        onChange: () => {
          if (id === "freeze" && !s.tg.freeze) {
            s.confirm = true;
            fillConfirm();
            return;
          }
          if (id === "intl") {
            s.tgLoad = id;
            fillToggles();
            setTimeout(() => {
              s.tgLoad = null;
              s.tg.intl = !s.tg.intl;
              fillToggles();
            }, 900);
            return;
          }
          s.tg[id] = !s.tg[id];
          fillToggles();
        },
      });
      if (id === "nfc") withMoney(choice, "Tap to pay up to ", "300");
      root.append(choice);
    });
  }

  function fillConfirm() {
    const root = mount("confirm");
    root.replaceChildren();
    if (!s.confirm) {
      root.append(el("p", "sel-help", "“International” waits for the server. “Freeze all cards” asks to confirm before switching. “ATM withdrawals” is locked by the account admin."));
      return;
    }
    root.append(el("strong", "", "Freeze all cards?"));
    root.append(el("p", "sel-help", "All 8 team cards stop working right away, including subscriptions. You can unfreeze at any time."));
    const actions = el("div", "sel-row");
    const cancel = createButton({ label: "Cancel", variant: "secondary", size: "md" });
    const ok = createButton({ label: "Freeze cards", variant: "destructive", size: "md" });
    cancel.addEventListener("click", () => {
      s.confirm = false;
      fillConfirm();
    });
    ok.addEventListener("click", () => {
      s.tg.freeze = true;
      s.confirm = false;
      fillToggles();
      fillConfirm();
    });
    actions.append(cancel, ok);
    root.append(actions);
  }

  function fillSwitchSizes() {
    ["lg", "md", "sm"].forEach((size) => {
      mount(`switch-${size}`).append(createChoice({ kind: "switch", bare: true, checked: true, label: `Toggle, ${{ lg: "large", md: "medium", sm: "small" }[size]}`, size: size === "md" ? "" : size }));
    });
  }

  function fillToggleStates() {
    mount("toggle-states").append(
      createChoice({ kind: "switch", label: "International", sub: "Updating…", icon: "language", checked: true, disabled: true, loading: true }),
      createChoice({ kind: "switch", label: "Freeze all cards", sub: "All 8 team cards are stopped", icon: "freeze", checked: true, danger: true }),
    );
  }

  function fillPlanOff() {
    const card = el("div", "sel-plan");
    card.dataset.disabled = "true";
    const copy = el("span", "choice-copy");
    copy.append(el("strong", "", "Buy outright"), el("span", "", "Not available on your plan"));
    const cost = el("span", "sel-price");
    cost.append(money("1,450", "strong"), el("span", "", "one-time"));
    card.append(createChoice({ kind: "radio", visual: true, disabled: true }), copy, cost);
    mount("plan-off").append(card);
  }

  function fillCardStates() {
    const root = mount("card-states");
    [
      ["Default", ""],
      ["Hover", "hover"],
      ["Selected", "selected"],
      ["Focus", "focus"],
      ["Disabled", "disabled"],
      ["Error", "error"],
    ].forEach(([name, state]) => {
      const item = el("div", "sel-state");
      const card = el("div", "sel-mini");
      if (state === "selected" || state === "focus") card.dataset.on = "true";
      if (state) card.dataset.state = state;
      const well = el("span", "sel-well");
      const icon = drawChoiceIcon("cards");
      if (icon) well.append(icon);
      const radio = createChoice({ kind: "radio", visual: true, checked: state === "selected" || state === "focus", error: state === "error", disabled: state === "disabled" });
      card.append(well, radio);
      item.append(card, el("span", "sel-kicker", name));
      root.append(item);
    });
  }

  function fillBiz() {
    const root = mount("biz");
    root.replaceChildren();
    [
      ["Shop", "Retail stores and boutiques", ""],
      ["Restaurant", "Restaurants, cafés, cloud kitchens", "soft"],
      ["Supplier", "Wholesale and B2B services", "ink"],
      ["Corporate", "Spend, payroll and teams", "approved"],
    ].forEach(([name, desc, art], index) => {
      const card = el("button", "sel-photo");
      card.type = "button";
      card.setAttribute("role", "radio");
      card.setAttribute("aria-checked", s.biz === index ? "true" : "false");
      const picture = el("span", "sel-art");
      if (art) picture.dataset.art = art;
      const copy = el("span", "sel-photo-copy");
      copy.append(el("strong", "", name), el("span", "", desc));
      card.append(picture, copy);
      card.addEventListener("click", () => {
        s.biz = index;
        fillBiz();
      });
      root.append(card);
    });
  }

  function fillPlans() {
    const root = mount("plans");
    root.replaceChildren();
    [
      ["Monthly rental", "Cancel anytime", "99", "per month", ""],
      ["Annual rental", "Billed yearly, 20% less", "79", "per month", "Save 20%"],
      ["Buy outright", "12-month warranty", "1,450", "one-time", ""],
    ].forEach(([name, desc, price, unit, tag], index) => {
      const card = el("button", "sel-plan");
      card.type = "button";
      card.setAttribute("role", "radio");
      card.setAttribute("aria-checked", s.plan === index ? "true" : "false");
      card.append(createChoice({ kind: "radio", visual: true, checked: s.plan === index }));
      const copy = el("span", "choice-copy");
      const title = el("strong", "", name);
      if (tag) title.append(el("span", "sel-tag", tag));
      copy.append(title, el("span", "", desc));
      const cost = el("span", "sel-price");
      cost.append(money(price, "strong"), el("span", "", unit));
      card.append(copy, cost);
      card.addEventListener("click", () => {
        s.plan = index;
        fillPlans();
      });
      root.append(card);
    });
  }

  function fillTiles() {
    const root = mount("tiles");
    root.replaceChildren();
    [
      ["pos", "POS terminals", "In-store payments", "pos"],
      ["ecom", "eCommerce", "Website checkout", "ecommerce"],
      ["inv", "Invoicing", "Payment links", "invoicing"],
      ["cards", "Corporate cards", "Team spend", "cards"],
      ["pay", "Payroll", "WPS salaries", "payroll"],
      ["food", "Food delivery", "Coming in 2027", "food-delivery", true],
    ].forEach(([id, label, sub, icon, locked]) => {
      const on = !!s.tiles[id];
      const card = el("button", "sel-tile");
      card.type = "button";
      card.setAttribute("role", "checkbox");
      card.setAttribute("aria-checked", on ? "true" : "false");
      if (locked) card.disabled = true;
      const top = el("span", "sel-tile-top");
      const well = el("span", "sel-well");
      const glyph = drawChoiceIcon(icon);
      if (glyph) well.append(glyph);
      top.append(well, createChoice({ kind: "checkbox", visual: true, checked: on, disabled: !!locked }));
      card.append(top, el("strong", "", label), el("span", "", sub));
      card.addEventListener("click", () => {
        if (locked) return;
        s.tiles[id] = !s.tiles[id];
        fillTiles();
      });
      root.append(card);
    });
    const count = Object.values(s.tiles).filter(Boolean).length;
    mount("tiles-count").textContent = `${count} selected · you can change this later`;
  }

  function fillSegments() {
    const items = (list) => list.map((label) => ({ value: label, label }));
    mount("seg-l").append(group({ kind: "segment", size: "lg", label: "Transfer type", options: items(["Local", "International"]), value: "Local" }));
    mount("seg-s").append(group({ kind: "segment", size: "sm", label: "Period", options: items(["Day", "Week", "Month"]), value: "Day" }));
    mount("choice").append(group({ kind: "choice", size: "sm", label: "Amount", options: items(["5k", "10k", "25k", "50k", "Custom"]), value: "10k" }));
    mount("filters").append(group({ kind: "filter", label: "Payment methods", options: items(["mada", "Visa", "Mastercard", "Apple Pay", "STC Pay", "Tap on Phone"]), value: ["mada", "Visa"] }));
  }

  function setMobile(id, value, label) {
    clearTimeout(toastTimer);
    s.mPrev = { id, value: !value };
    s.mTg[id] = value;
    s.mToast = `${label} ${value ? "on" : "off"}`;
    toastTimer = setTimeout(() => {
      s.mToast = "";
      fillMobileToggles();
    }, 2600);
    fillMobileToggles();
  }

  function fillMobileToggles() {
    const root = mount("mobile-toggles");
    root.replaceChildren();
    [
      ["Card controls", [
        ["freeze", "Freeze card", "Stops all payments right away"],
        ["online", "Online payments", "Websites and apps"],
        ["nfc", "Contactless", "Tap to pay up to "],
        ["intl", "International", "Saves to the server first"],
      ]],
      ["Alerts", [
        ["push", "Push notifications", "Every payment, instantly"],
        ["email", "Email summary", "Daily at 8 pm"],
      ]],
    ].forEach(([group, items]) => {
      const block = el("div", "sel-list");
      block.append(el("span", "sel-kicker", group));
      items.forEach(([id, label, sub]) => {
        const loading = s.mLoad === id;
        const choice = createChoice({
          kind: "switch",
          size: "lg",
          label,
          sub: loading ? "Updating…" : sub,
          checked: !!s.mTg[id],
          loading,
          danger: id === "freeze",
          disabled: loading,
          onChange: () => {
            if (id === "intl") {
              s.mLoad = id;
              fillMobileToggles();
              setTimeout(() => {
                s.mLoad = null;
                setMobile(id, !s.mTg.intl, label);
              }, 900);
              return;
            }
            setMobile(id, !s.mTg[id], label);
          },
        });
        if (id === "nfc" && !loading) withMoney(choice, "Tap to pay up to ", "300");
        block.append(choice);
      });
      root.append(block);
    });
    if (s.mToast) {
      const toast = el("div", "sel-toast");
      toast.append(el("span", "", s.mToast));
      const undo = el("button", "", "Undo");
      undo.type = "button";
      undo.addEventListener("click", () => {
        if (s.mPrev) s.mTg[s.mPrev.id] = s.mPrev.value;
        s.mToast = "";
        fillMobileToggles();
      });
      toast.append(undo);
      root.append(toast);
    }
  }

  function fillSheet() {
    const root = mount("sheet");
    root.replaceChildren();
    if (!s.mSheet) {
      const open = createButton({ label: "Open sheet", variant: "secondary", size: "md" });
      open.addEventListener("click", () => {
        s.mSheet = true;
        fillSheet();
      });
      root.append(open);
      return;
    }
    root.append(el("span", "sel-kicker", "Settlement schedule"));
    [
      ["instant", "Instant", "In seconds · 0.2% per sale"],
      ["daily", "Daily", "Next business day · free"],
      ["weekly", "Weekly", "Every Sunday · free"],
    ].forEach(([id, label, sub]) => {
      root.append(createChoice({
        kind: "radio",
        label,
        sub,
        checked: s.mSch === id,
        onChange: () => {
          s.mSch = id;
          fillSheet();
        },
      }));
    });
    const save = createButton({ label: "Save schedule", variant: "primary", size: "md", block: true });
    save.addEventListener("click", () => {
      s.mSheet = false;
      fillSheet();
    });
    root.append(save);
  }

  function fillMobileCards() {
    const root = mount("mobile-cards");
    root.replaceChildren();
    root.append(el("span", "sel-kicker", "Card type"));
    [
      ["Virtual", "Ready in seconds", ""],
      ["Physical", "Delivered in 3 business days", "25"],
    ].forEach(([name, sub, price], index) => {
      const card = el("button", "sel-plan");
      card.type = "button";
      card.setAttribute("role", "radio");
      card.setAttribute("aria-checked", s.mCard === index ? "true" : "false");
      const copy = el("span", "choice-copy");
      copy.append(el("strong", "", name), el("span", "", sub));
      const cost = el("span", "sel-price");
      if (price) cost.append(money(price, "strong"), el("span", "", "one-time"));
      else cost.append(el("span", "", "Free"));
      card.append(createChoice({ kind: "radio", visual: true, checked: s.mCard === index }), copy, cost);
      card.addEventListener("click", () => {
        s.mCard = index;
        fillMobileCards();
      });
      root.append(card);
    });
  }

  /* Card types: the single-choice cards with a card swatch. */
  function fillCardTypes() {
    const root = mount("card-types");
    root.replaceChildren(el("span", "sel-kicker", "Card types"));
    [
      ["Virtual", "Ready in seconds · online only", ""],
      ["Virtual · single use", "New number after each payment", "soft"],
      ["Subscriptions", "Locked to one merchant", "approved"],
      ["Physical · Mint", "Delivered in 3 business days", "soft"],
      ["Physical · Ink", "Metal finish", "ink"],
      ["Physical · Emerald", "Delivered in 3 business days", ""],
    ].forEach(([name, sub, art], index) => {
      const card = el("button", "sel-plan");
      card.type = "button";
      card.setAttribute("role", "radio");
      card.setAttribute("aria-checked", s.mType === index ? "true" : "false");
      const picture = el("span", "sel-art sel-swatch");
      if (art) picture.dataset.art = art;
      const copy = el("span", "choice-copy");
      copy.append(el("strong", "", name), el("span", "", sub));
      card.append(picture, copy, createChoice({ kind: "radio", visual: true, checked: s.mType === index }));
      card.addEventListener("click", () => {
        s.mType = index;
        fillCardTypes();
      });
      root.append(card);
    });
  }

  function fillStatus() {
    const root = mount("status");
    root.replaceChildren();
    ["Settled", "Pending", "Refunded", "Declined"].forEach((label) => {
      const on = !!s.mSt[label];
      const button = createButton({
        label,
        variant: "secondary",
        size: "sm",
        role: "filter",
        selected: on,
        icon: on ? "confirm" : "",
      });
      button.addEventListener("click", () => {
        s.mSt[label] = !s.mSt[label];
        fillStatus();
        fillResults();
      });
      root.append(button);
    });
  }

  function fillBranches() {
    const root = mount("branches");
    root.replaceChildren();
    const branches = [["Olaya", 48], ["Al Malqa", 31], ["Jeddah Corniche", 27], ["Khobar Mall", 22]];
    const allOn = branches.every(([name]) => s.mBr[name]);
    const some = branches.some(([name]) => s.mBr[name]);
    const rows = [["All branches", branches.reduce((sum, item) => sum + item[1], 0), true], ...branches.map(([name, count]) => [name, count, false])];
    rows.forEach(([label, count, isAll]) => {
      const on = isAll ? allOn : !!s.mBr[label];
      root.append(createChoice({
        kind: "checkbox",
        label,
        extra: String(count),
        checked: on,
        mixed: isAll && some && !allOn,
        onChange: () => {
          if (isAll) branches.forEach(([name]) => { s.mBr[name] = !allOn; });
          else s.mBr[label] = !s.mBr[label];
          fillBranches();
          fillResults();
        },
      }));
    });
  }

  function fillResults() {
    const branches = [["Olaya", 48], ["Al Malqa", 31], ["Jeddah Corniche", 27], ["Khobar Mall", 22]];
    const selected = branches.filter(([name]) => s.mBr[name]);
    const statusCount = Object.values(s.mSt).filter(Boolean).length;
    const base = selected.length ? selected.reduce((sum, item) => sum + item[1], 0) : 128;
    const results = Math.round(base * (statusCount ? statusCount / 4 + 0.25 : 1));
    const host = mount("results");
    if (!host) return;
    let button = host.querySelector(".button");
    const text = `Show ${results} transactions`;
    if (!button) {
      button = createButton({ label: text, variant: "primary", size: "md", block: true });
      host.append(button);
    } else {
      button.querySelector(".button-label").textContent = text;
    }
  }

  function fillNotes() {
    const root = mount("notes");
    [
      ["Tap area", "The whole row is the target, so the visible control can be smaller."],
      ["Large toggle", "Changes apply instantly, with an Undo toast."],
      ["Bottom sheets", "For any choice with more than 3 options or a long description."],
      ["Selected card", "A green border, a soft green fill, and a filled radio."],
      ["Haptics", "Light tap when a toggle, radio, or checkbox changes."],
      ["iOS and Android", "One shared design. Only the system gesture that closes a sheet differs."],
    ].forEach(([title, copy]) => {
      const card = el("div", "sel-note");
      card.append(el("strong", "", title), el("span", "", copy));
      root.append(card);
    });
  }

  function fillNav() {
    const root = mount("nav");
    if (!root || !window.createNavTile) return;
    [
      ["pos", "POS", "12 terminals"],
      ["cards", "Cards", "3 active"],
      ["invoicing", "Suppliers", "8 saved"],
      ["payroll", "Payroll", "Not on your plan", true],
    ].forEach(([icon, title, count, disabled]) => {
      root.append(createNavTile({ icon, title, count, disabled }));
    });
  }

  /* Selection card with text, and Choice row with amounts (Figma Board). */
  function selCard({ title, sub, checked, disabled, kind = "radio" }) {
    const card = el("div", "sel-mini");
    if (checked) card.dataset.on = "true";
    if (disabled) card.dataset.state = "disabled";
    const well = el("span", "sel-well");
    const icon = drawChoiceIcon("cards");
    if (icon) well.append(icon);
    const copy = el("span", "choice-copy");
    copy.append(el("strong", "", title));
    if (sub) copy.append(el("span", "choice-sub", sub));
    if (sub) card.append(well);
    card.append(copy, createChoice({ kind, visual: true, checked, disabled }));
    return card;
  }

  function fillCardText(root, ar) {
    const title = ar ? "أعمال" : "Business";
    const sub = ar ? "للشركات المسجلة" : "For registered companies";
    root.append(
      selCard({ title, sub }),
      selCard({ title, sub, checked: true }),
      selCard({ title, sub, disabled: true }),
      selCard({ title, checked: true, kind: "checkbox" }),
    );
  }

  function fillSizeRows(root, labels) {
    const prices = ["12.00", "15.00", "18.00"];
    labels.forEach((label, index) => {
      const row = createChoice({ kind: "radio", label });
      row.append(money(prices[index], "span", "choice-extra sel-money"));
      root.append(row);
    });
  }

  function fillArabic() {
    const panel = (name, className = "") => {
      const host = mount(name);
      const node = el("div", `spec-items sel-arabic ${className}`.trim());
      node.dir = "rtl";
      node.lang = "ar";
      host.append(node);
      return node;
    };

    panel("ar-checkbox").append(createChoice({ kind: "checkbox", label: "جميع الأجهزة", sub: "2 من 4", mixed: true, checked: true }));
    panel("ar-radio").append(createChoice({ kind: "radio", label: "يومي", sub: "يوم العمل التالي", checked: true }));
    panel("ar-toggle", "sel-list sel-w").append(
      createChoice({ kind: "switch", label: "المدفوعات الإلكترونية", sub: "المواقع والتطبيقات", checked: true }),
      createChoice({ kind: "switch", label: "المدفوعات الدولية", sub: "جارٍ التحديث…", checked: true, disabled: true, loading: true }),
      createChoice({ kind: "switch", label: "تجميد جميع البطاقات", sub: "يطلب التأكيد أولاً", danger: true }),
    );
    fillCardText(panel("ar-cards", "sel-states"), true);
    fillSizeRows(panel("ar-sizes", "sel-list"), ["صغير", "وسط", "كبير"]);

    const tiles = panel("ar-nav", "sel-tiles sel-nav-grid");
    [
      ["pos", "نقاط البيع", "12 جهازاً"],
      ["cards", "البطاقات", "3 نشطة"],
      ["invoicing", "الموردون", "8 محفوظون"],
      ["payroll", "الرواتب", "غير متاح في باقتك", true],
    ].forEach(([icon, title, count, disabled]) => {
      if (window.createNavTile) tiles.append(createNavTile({ icon, title, count, disabled }));
    });

    const segments = el("div", "sel-stack sel-chips");
    const items = (list) => list.map((label) => ({ value: label, label }));
    segments.append(
      group({ kind: "segment", size: "lg", label: "نوع التحويل", options: items(["محلي", "دولي"]), value: "محلي" }),
      group({ kind: "segment", size: "sm", label: "المدة", options: items(["يوم", "أسبوع", "شهر"]), value: "يوم" }),
      group({ kind: "choice", size: "sm", label: "المبلغ", options: items(["5 آلاف", "10 آلاف", "25 ألفاً", "50 ألفاً", "مبلغ آخر"]), value: "10 آلاف" }),
      group({ kind: "filter", label: "طرق الدفع", options: items(["مدى", "فيزا", "ماستركارد", "Apple Pay"]), value: ["مدى", "فيزا"] }),
    );
    panel("ar-segmented").append(segments);

    const screen = (className, ...nodes) => {
      const device = el("div", "sel-device");
      const phone = el("div", `sel-phone ${className}`.trim());
      phone.append(...nodes);
      device.append(phone);
      return device;
    };
    const controls = (title, rows) => {
      const block = el("div", "sel-list");
      block.append(el("span", "sel-kicker", title), ...rows.map(([label, sub, checked, danger]) => createChoice({ kind: "switch", size: "lg", label, sub, checked, danger })));
      return block;
    };
    panel("ar-mobile").append(
      screen("", controls("إعدادات البطاقة", [["تجميد البطاقة", "يوقف جميع المدفوعات فوراً", false, true], ["المدفوعات الإلكترونية", "المواقع والتطبيقات", true], ["الدفع اللاتلامسي", "الدفع بتقريب البطاقة", true]]),
        controls("التنبيهات", [["إشعارات الجوال", "كل دفعة فور حدوثها", true], ["ملخص بالبريد", "يومياً الساعة 8 مساءً", false]])),
      screen("sel-list", el("span", "sel-kicker", "موعد التسوية"),
        ...[["فوري", "خلال ثوانٍ · 0.2% لكل عملية بيع"], ["يومي", "يوم العمل التالي · مجاناً"], ["أسبوعي", "كل يوم أحد · مجاناً"]].map(([label, sub], index) => createChoice({ kind: "radio", label, sub, checked: index === 1 })),
        createButton({ label: "حفظ الموعد", variant: "primary", size: "md", block: true })),
    );

    fillCardText(mount("card-text"), false);
    fillSizeRows(mount("sizes-price"), ["Small", "Medium", "Large"]);
  }

  fillMatrix();
  fillSpecs();
  fillTree();
  fillTerms();
  fillApply();
  fillRadios();
  fillInline();
  fillPay();
  fillToggles();
  fillConfirm();
  fillSwitchSizes();
  fillToggleStates();
  fillPlanOff();
  fillCardStates();
  fillBiz();
  fillPlans();
  fillTiles();
  fillSegments();
  fillMobileToggles();
  fillSheet();
  fillMobileCards();
  fillCardTypes();
  fillStatus();
  fillBranches();
  fillResults();
  fillNotes();
  fillNav();
  fillArabic();

  const reset = mount("reset");
  if (reset) {
    reset.addEventListener("click", () => {
      s.mSt = {};
      s.mBr = {};
      fillStatus();
      fillBranches();
      fillResults();
    });
  }
})();
