/**
 * Loading. Load vendor/hala-icons.js, then this script.
 *
 * createSkeleton({ shape: "line" | "circle" | "block" | "list-row" | "table-row", direction: "rtl" })
 * createSpinner({ size: "s" | "m" | "l", tone: "inverse" })
 * createLoadingGuide()
 * createSkeletonParts()
 * createSkeletonScreens()
 * createLoadingIndicators()
 * createLoadingButtons()
 * createLoadingFields()
 * createLoadingPhones()
 * createLoadingTimeline()
 *
 * Skeletons share one timer. Reload shows the skeleton, then the content.
 * A loading button cannot be pressed again until it finishes.
 */
(function () {
  const SKELETON_MS = 1800;
  const HOLD_MS = 1600;
  const session = { loaded: false, started: false, timer: 0, listeners: new Set() };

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

  /* Amounts: the Riyal sign and Mono digits, from Lists. */
  function money(text, size) {
    const value = text.replace(/^SAR\s*/, "").replace(/\s+/g, "");
    if (!window.createAmount) return el("span", "", value);
    const node = window.createAmount(0, { size: size || "s" });
    node.querySelector(".list-digits").textContent = value;
    if (value.startsWith("+")) node.dataset.kind = "credit";
    node.setAttribute("aria-label", `${value} Saudi riyals`);
    return node;
  }

  function bone(width, height, radius) {
    const node = el("span", "ld-bone");
    node.setAttribute("aria-hidden", "true");
    if (width) node.style.width = width;
    if (height) node.style.height = height;
    if (radius) node.style.borderRadius = radius;
    return node;
  }

  function spinner(size, tone, labeled) {
    const node = el("span", "ld-spin");
    if (size) node.dataset.size = size;
    if (tone) node.dataset.tone = tone;
    if (labeled === false) node.setAttribute("aria-hidden", "true");
    else {
      node.setAttribute("role", "status");
      node.setAttribute("aria-label", "Loading");
    }
    return node;
  }

  function dots(small) {
    const node = el("span", "ld-dots");
    node.setAttribute("aria-hidden", "true");
    if (small) node.dataset.size = "sm";
    for (let i = 0; i < 3; i += 1) {
      const dot = el("span", "ld-dot");
      dot.style.setProperty("--ld-i", String(i));
      node.append(dot);
    }
    return node;
  }

  function bar(options) {
    const node = el("span", "ld-bar");
    if (options && options.thin) node.dataset.thin = "true";
    if (options && options.short) node.dataset.short = "true";
    node.setAttribute("role", "progressbar");
    node.setAttribute("aria-label", "Loading");
    node.append(el("span", "ld-bar-fill"));
    return node;
  }

  function fade(node, index) {
    const wrap = el("div", "ld-fade");
    if (index) wrap.style.setProperty("--ld-i", String(index));
    wrap.append(node);
    return wrap;
  }

  function emit() {
    session.listeners.forEach((fn) => fn(session.loaded));
  }

  function reloadSkeletons() {
    clearTimeout(session.timer);
    session.loaded = false;
    emit();
    session.timer = setTimeout(() => {
      session.loaded = true;
      emit();
    }, SKELETON_MS);
  }

  function watch(fn) {
    session.listeners.add(fn);
    if (!session.started) {
      session.started = true;
      reloadSkeletons();
    } else fn(session.loaded);
  }

  const WIDTH = (units) => `calc(var(--space-4) * ${units})`;

  function createSkeleton(options = {}) {
    const shape = options.shape || "line";
    let node;
    if (shape === "list-row" || shape === "table-row") {
      node = el("div", "ld-skeleton");
      node.setAttribute("aria-hidden", "true");
      if (shape === "list-row") {
        const copy = el("div", "ld-sk-copy");
        copy.append(bone(WIDTH(35), "var(--space-12)"), bone(WIDTH(22.5), WIDTH(2.5)));
        node.append(bone("var(--size-avatar-small)", "var(--size-avatar-small)", "var(--radius-pill)"), copy, bone(WIDTH(16), "var(--space-12)"));
      } else {
        node.append(
          bone("var(--space-16)", "var(--space-16)"),
          bone(WIDTH(22), "var(--space-12)"),
          bone(WIDTH(50), "var(--space-12)"),
          bone(WIDTH(30), "var(--space-12)"),
          bone(WIDTH(16), "var(--space-20)", "var(--radius-pill)"),
          el("span", "ld-sk-space"),
          bone(WIDTH(24), "var(--space-12)"),
        );
      }
    } else {
      node = bone();
      node.classList.add("ld-skeleton");
    }
    node.dataset.shape = shape;
    if (options.direction) node.dir = options.direction;
    return node;
  }

  function createSpinner(options = {}) {
    return spinner({ s: "sm", l: "lg" }[options.size], options.tone, options.label);
  }

  function lines(widths, height) {
    const col = el("div", "ld-lines");
    widths.forEach((width) => col.append(bone(width, height || "var(--type-overline-size)")));
    return col;
  }

  /* Which loader to use: one row per loader, with a small preview. */
  function createLoadingGuide() {
    const root = el("div", "ld-guide");
    root.setAttribute("role", "table");
    const row = (cells, head) => {
      const node = el("div", head ? "ld-guide-row ld-guide-head" : "ld-guide-row");
      node.setAttribute("role", "row");
      cells.forEach((cell) => {
        const box = typeof cell === "string" ? el("span", "", cell) : cell;
        box.setAttribute("role", head ? "columnheader" : "cell");
        node.append(box);
      });
      root.append(node);
    };
    row(["Loader", "Preview", "Use for", "When"], true);

    const dotsAndBar = el("div", "ld-lines");
    dotsAndBar.style.alignItems = "center";
    dotsAndBar.append(bar({ thin: true, short: true }), dots());

    const meter = el("div", "ld-meter");
    const track = el("span", "ld-meter-track");
    track.append(el("span", "ld-meter-fill"));
    meter.append(track, el("span", "ld-meter-label", "62% · 12 s left"));
    meter.setAttribute("role", "progressbar");
    meter.setAttribute("aria-valuenow", "62");
    meter.setAttribute("aria-valuemin", "0");
    meter.setAttribute("aria-valuemax", "100");
    meter.setAttribute("aria-label", "62 percent, 12 seconds left");

    [
      ["Nothing", el("span", "ld-dash", "—"), "Show the result directly. A flash of loader feels slower than none.", "Under 300 ms"],
      ["Skeleton", lines(["70%", "100%", "45%"]), "Pages, lists, cards, charts. Shows the shape of what is coming.", "0.3 – 1 s · known layout"],
      ["Spinner", spinner("lg"), "Inside a button, a field, a refresh, or a small widget.", "0.3 – 3 s · small area"],
      ["Inline dots or top bar", dotsAndBar, "Saving, syncing, switching account. Doesn't block the screen.", "Background action"],
      ["Progress bar", meter, "Uploads, payroll runs, exports. Show percent and time left.", "Over 3 s"],
    ].forEach(([name, demo, copy, when]) => {
      const preview = el("div", "ld-guide-preview");
      preview.append(demo);
      row([el("strong", "", name), preview, copy, when]);
    });
    return root;
  }

  function createSkeletonParts() {
    const root = el("div", "ld-parts");
    const samples = [
      ["Text line", "H 10–12 · r 6 · 40–90% width", lines(["85%", "60%"])],
      ["Heading", "H 22 · r 8 · 50% width", bone("55%", "var(--type-body-regular-line)", "var(--radius-8)")],
      ["Amount", "H 26 · r 8 · Mono width", bone("70%", "var(--type-title-medium-line)", "var(--radius-8)")],
      ["Avatar", "40 × 40 · circle", bone("var(--size-md)", "var(--size-md)", "var(--radius-pill)")],
      ["Icon tile", "40 × 40 · r 12", bone("var(--size-md)", "var(--size-md)", "var(--radius-12)")],
      ["Badge", "H 22 · pill · 64 w", bone("calc(var(--space-56) + var(--space-8))", "var(--size-badge-feature)", "var(--radius-pill)")],
      ["Button", "H 40 · pill · 120 w", bone("calc(var(--space-56) * 2 + var(--space-8))", "var(--size-md)", "var(--radius-pill)")],
      ["Card / media", "r 16–20 · real ratio", bone("100%", "var(--space-56)", "var(--radius-control)")],
    ];
    samples.forEach(([name, , sample]) => {
      const part = el("div", "ld-part");
      const preview = el("div", "ld-preview");
      preview.append(sample);
      part.append(preview, el("strong", "", name));
      root.append(part);
    });
    return root;
  }

  function chart() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 300 120");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.classList.add("ld-chart");
    svg.setAttribute("aria-hidden", "true");
    const area = document.createElementNS("http://www.w3.org/2000/svg", "path");
    area.setAttribute("d", "M0 100 C30 92 50 80 80 78 S130 56 160 50 210 30 240 34 280 16 300 12 L300 120 L0 120Z");
    area.classList.add("ld-chart-area");
    const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute("d", "M0 100 C30 92 50 80 80 78 S130 56 160 50 210 30 240 34 280 16 300 12");
    line.classList.add("ld-chart-line");
    svg.append(area, line);
    return svg;
  }

  function chartBars() {
    const wrap = el("div", "ld-bars");
    [38, 52, 44, 66, 58, 74, 62, 80, 70, 88, 76, 92].forEach((height, index) => {
      const column = bone(null, `${height}%`, "var(--radius-6)");
      column.style.setProperty("--ld-i", String(index));
      wrap.append(column);
    });
    return wrap;
  }

  function initials(name) {
    return name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase();
  }

  const ROWS = [
    ["Al Baik · Olaya", "Today, 12:41", "+ 86.25", "Settled", "settled"],
    ["Jarir Bookstore", "Today, 11:08", "− 1,249.00", "Settled", "settled"],
    ["Nour Trading", "Today, 09:30", "− 25,000.00", "Pending", "pending"],
    ["Careem", "Yesterday", "− 38.50", "Settled", "settled"],
    ["Online store #2041", "Yesterday", "+ 420.00", "Settled", "settled"],
  ];

  const MERCHANT = [
    "calc(var(--space-56) * 2 + var(--space-28))",
    "calc(var(--space-48) * 2 + var(--space-24))",
    "calc(var(--space-56) * 2 - var(--space-4))",
    "calc(var(--space-40) * 2)",
    "calc(var(--space-56) * 2 + var(--space-40))",
  ];
  const AMOUNTS = [
    "calc(var(--space-56) + var(--space-4))",
    "calc(var(--space-40) * 2)",
    "calc(var(--space-56) + var(--space-40) + var(--space-4))",
    "calc(var(--space-48) + var(--gap-day))",
    "calc(var(--space-56) + var(--space-8))",
  ];

  function tableRow(cells) {
    const row = el("div", "ld-trow");
    cells.forEach((cell) => row.append(cell));
    return row;
  }

  function createSkeletonScreens() {
    const root = el("div", "ld-stack");
    const toolbar = el("div", "ld-toolbar");
    const reload = el("button", "ld-reload", "Reload examples");
    reload.type = "button";
    const glyph = icon("refresh-cw", "inline");
    if (glyph) reload.prepend(glyph);
    reload.addEventListener("click", reloadSkeletons);
    toolbar.append(reload);

    const dash = el("div", "ld-stage");
    const kpis = el("div", "ld-kpis");
    const kpiSlots = ["Balance", "POS sales", "To approve"].map((label) => {
      const card = el("div", "ld-kpi");
      const slot = el("div", "");
      card.append(el("span", "", label), slot);
      kpis.append(card);
      return slot;
    });
    const panel = el("div", "ld-panel");
    const panelHead = el("div", "ld-panel-head");
    panelHead.append(el("strong", "", "POS sales"), el("span", "", "Last 30 days"));
    const chartSlot = el("div", "ld-chart-slot");
    panel.append(panelHead, chartSlot);
    dash.append(kpis, panel);

    const card = el("div", "ld-stage");
    const cardSlot = el("div", "ld-facts");
    card.append(cardSlot);

    const tableCard = el("div", "ld-stage");
    const table = el("div", "ld-table");
    const columns = el("div", "ld-thead");
    ["Merchant", "Date", "Amount", "Status"].forEach((name) => columns.append(el("span", "", name)));
    const body = el("div", "");
    table.append(columns, body);
    tableCard.append(table);

    const values = ["SAR 175,000.00", "SAR 184,320.00", "3"];
    const facts = [
      ["Holder", "Omar Bakr", false],
      ["Monthly limit", "SAR 5,000.00", true],
      ["Spent this month", "SAR 3,287.50", true],
    ];
    const factWidths = [
      "calc(var(--space-40) * 2)",
      "calc(var(--space-56) * 2 - var(--space-4))",
      "calc(var(--space-56) + var(--space-40) + var(--space-4))",
    ];

    function paint(loaded) {
      kpiSlots.forEach((slot, index) => {
        slot.replaceChildren(loaded
          ? fade(index < 2 ? money(values[index], "m") : el("span", "ld-amount", values[index]))
          : bone("75%", "var(--type-body-regular-line)", "var(--radius-8)"));
      });
      chartSlot.replaceChildren(loaded ? fade(chart()) : chartBars());
      if (loaded) {
        const face = el("div", "ld-face");
        face.append(el("strong", "", "Marketing card"), el("span", "", "•• 4417"));
        const block = el("div", "ld-facts");
        block.append(face);
        facts.forEach(([label, value, mono]) => {
          const row = el("div", "ld-fact");
          const amount = mono ? money(value) : el("b", "", value);
          row.append(el("span", "", label), amount);
          block.append(row);
        });
        cardSlot.replaceChildren(fade(block));
      } else {
        const block = el("div", "ld-facts");
        const shell = bone(null, null, "var(--radius-group)");
        shell.classList.add("ld-face-bone");
        block.append(shell);
        facts.forEach(([label], index) => {
          const row = el("div", "ld-fact");
          row.append(el("span", "", label), bone(factWidths[index], "var(--type-compact-size)"));
          block.append(row);
        });
        cardSlot.replaceChildren(block);
      }
      body.replaceChildren();
      ROWS.forEach((row, index) => {
        if (!loaded) {
          const who = el("div", "ld-who");
          who.append(bone("var(--size-icon-tile-default)", "var(--size-icon-tile-default)", "var(--radius-pill)"), bone(MERCHANT[index], "var(--space-12)"));
          const amount = el("div", "ld-end");
          amount.append(bone(AMOUNTS[index], "var(--space-12)"));
          body.append(tableRow([
            who,
            bone("calc(var(--space-40) * 2)", "var(--space-12)"),
            amount,
            bone("calc(var(--space-56) + var(--space-16))", "var(--space-12)"),
          ]));
          return;
        }
        const who = el("div", "ld-who");
        who.append(el("span", "ld-avatar", initials(row[0])), el("strong", "", row[0]));
        const amount = el("span", "ld-amt");
        amount.append(money(row[2]));
        const status = el("span", "ld-status", row[3]);
        const pip = el("span", "ld-pip");
        pip.dataset.tone = row[4];
        status.prepend(pip);
        body.append(fade(tableRow([who, el("span", "ld-when", row[1]), amount, status]), index));
      });
    }

    watch(paint);
    dash.dataset.part = "dashboard";
    card.dataset.part = "card";
    tableCard.dataset.part = "table";
    const grid = el("div", "ld-screens");
    grid.append(dash, card);
    root.append(toolbar, grid, tableCard);
    return root;
  }

  function createLoadingIndicators() {
    const root = el("div", "ld-trio");
    const ring = el("div", "ld-stage");
    const sizes = el("div", "ld-actions");
    const ink = el("span", "ld-ink");
    ink.append(spinner("lg", "inverse"));
    sizes.append(ink);
    ring.append(sizes, el("p", "ld-note", "Icon colour on light surfaces, white on ink or gradient. 1 s per turn, linear."));

    const inline = el("div", "ld-stage");
    const saving = el("span", "ld-inline");
    saving.append(dots(true), document.createTextNode("Saving changes"));
    const syncing = el("span", "ld-inline");
    syncing.append(spinner("sm", null, false), document.createTextNode("Syncing with Wathq…"));
    const saved = el("span", "ld-inline");
    saved.dataset.done = "true";
    const mark = icon("check", "inline");
    if (mark) saved.append(mark);
    saved.append(document.createTextNode("Saved · just now"));
    inline.append(saving, syncing, saved);

    const top = el("div", "ld-stage");
    const frame = el("div", "ld-top");
    const strip = el("div", "ld-top-bar");
    strip.append(bar({ thin: true }));
    const title = el("div", "ld-top-title");
    title.append(el("span", "ld-mark"), el("span", "", "Transactions"));
    frame.append(strip, title);
    top.append(frame, el("p", "ld-note", "3 px at the very top. Starts after 300 ms; the old page stays visible until the new one is ready."));
    root.append(ring, inline, top);
    return root;
  }

  function runJob(button, ms, onBusy, onDone, onReset) {
    if (button.dataset.busy === "true") return;
    button.dataset.busy = "true";
    button.setAttribute("aria-busy", "true");
    onBusy();
    setTimeout(() => {
      button.dataset.busy = "false";
      button.removeAttribute("aria-busy");
      onDone();
      setTimeout(onReset, HOLD_MS);
    }, ms);
  }

  function createLoadingButtons() {
    const root = el("div", "ld-stage");
    const row = el("div", "ld-actions");

    const send = el("button", "ld-btn");
    send.type = "button";
    send.dataset.variant = "primary";
    const sendLabel = el("span", "ld-btn-label");
    const sendText = () => [document.createTextNode("Send "), money("25,000")];
    sendLabel.append(...sendText());
    const sendSpin = spinner(null, "inverse", false);
    sendSpin.classList.add("ld-btn-spin");
    sendSpin.hidden = true;
    send.append(sendSpin, sendLabel);
    send.addEventListener("click", () => {
      runJob(send, SKELETON_MS, () => {
        sendSpin.hidden = false;
      }, () => {
        sendSpin.hidden = true;
        sendLabel.replaceChildren();
        const mark = icon("check", "inline");
        if (mark) sendLabel.append(mark);
        sendLabel.append(document.createTextNode("Sent"));
      }, () => {
        sendLabel.replaceChildren(...sendText());
      });
    });

    const exportBtn = el("button", "ld-btn");
    exportBtn.type = "button";
    exportBtn.dataset.variant = "secondary";
    const exportSpin = spinner("sm", null, false);
    exportSpin.hidden = true;
    const exportLabel = el("span", "ld-btn-label", "Export CSV");
    exportBtn.append(exportSpin, exportLabel);
    exportBtn.addEventListener("click", () => {
      runJob(exportBtn, HOLD_MS, () => {
        exportSpin.hidden = false;
        exportLabel.textContent = "Exporting";
      }, () => {
        exportSpin.hidden = true;
        exportLabel.textContent = "Downloaded";
      }, () => {
        exportLabel.textContent = "Export CSV";
      });
    });

    const refresh = el("button", "ld-btn");
    refresh.type = "button";
    refresh.dataset.variant = "icon";
    refresh.setAttribute("aria-label", "Refresh");
    const refreshIcon = icon("refresh-cw");
    if (refreshIcon) refresh.append(refreshIcon);
    refresh.addEventListener("click", () => {
      runJob(refresh, 1200, () => {}, () => {}, () => {});
    });

    row.append(send, exportBtn, refresh);
    root.append(row, el("p", "ld-note", "Primary: spinner replaces the label, width fixed. Secondary: spinner before a present-tense label (\"Exporting\"). Icon: the icon itself spins."));
    return root;
  }

  function createLoadingFields() {
    const root = el("div", "ld-stage");
    const iban = el("div", "ld-field");
    const ibanCopy = el("div", "");
    const ibanValue = el("b", "", "SA03 8000 0000 6080 1016 7519");
    ibanValue.dataset.mono = "true";
    ibanCopy.append(el("small", "", "IBAN"), ibanValue);
    iban.append(ibanCopy, spinner(null, null, false));
    const search = el("div", "ld-field");
    const searchCopy = el("div", "");
    searchCopy.append(el("small", "", "Search beneficiaries"), el("b", "", "Nour"));
    search.append(searchCopy, spinner(null, null, false));
    const menu = el("div", "ld-menu");
    menu.setAttribute("aria-hidden", "true");
    [["60%", "35%"], ["45%", "50%"], ["70%", "30%"]].forEach(([name, meta]) => {
      const option = el("div", "ld-option");
      option.append(
        bone("var(--size-sm)", "var(--size-sm)", "var(--radius-pill)"),
        lines([name, meta], "var(--space-12)"),
      );
      menu.append(option);
    });
    root.append(iban, el("p", "ld-note", "Looking up the account holder…"), search, menu);
    return root;
  }

  const ACTIVITY = [
    ["Careem", "Yesterday", "− 38.50"],
    ["Al Baik", "Yesterday", "+ 86.25"],
    ["Jarir", "12 Oct", "− 1,249.00"],
    ["STC Pay", "11 Oct", "− 200.00"],
  ];

  function withMoney(node, text, size) {
    node.append(money(text, size));
    return node;
  }

  function activityRow(index, real) {
    const row = el("div", "ld-mrow");
    if (!real) {
      const copy = el("div", "ld-lines");
      copy.append(
        bone(["65%", "50%", "72%", "58%"][index % 4], "var(--space-12)"),
        bone("35%", "var(--space-12)"),
      );
      row.append(bone("var(--size-md)", "var(--size-md)", "var(--radius-pill)"), copy, bone("calc(var(--space-56) + var(--space-8))", "var(--type-hint-size)"));
      return row;
    }
    const copy = el("div", "");
    copy.append(el("strong", "", real[0]), el("em", "", real[1]));
    row.append(el("span", "ld-mavatar", real[0].slice(0, 2).toUpperCase()), copy, withMoney(el("span", "ld-mamt"), real[2]));
    return row;
  }

  function createLoadingPhones() {
    const root = el("div", "ld-phones");
    const homeCard = el("div", "ld-stage ld-phone-card");
    const home = el("div", "ld-phone");
    home.dataset.pad = "true";
    const homeBody = el("div", "ld-home");
    home.append(homeBody);
    homeCard.append(home);

    function paint(loaded) {
      const name = loaded
        ? fade(el("p", "ld-company", "Khamis Arabia"))
        : bone("60%", "var(--space-24)", "var(--radius-8)");
      const balance = el("div", "ld-balance");
      const figure = loaded
        ? fade(withMoney(el("strong", ""), "175,000.00", "l"))
        : bone("75%", "var(--size-sm)", "var(--radius-8)");
      const chips = el("div", "ld-chips");
      ["Transfer", "Pay", "Cards"].forEach((label) => chips.append(el("span", "", label)));
      balance.append(el("span", "ld-hello", "Available balance"), figure, chips);
      const rows = el("div", "ld-rows");
      ACTIVITY.slice(0, 3).forEach((item, index) => {
        rows.append(loaded ? fade(activityRow(index, item), index) : activityRow(index));
      });
      homeBody.replaceChildren(el("p", "ld-hello", "Good morning"), name, balance, el("p", "ld-block-title", "Recent activity"), rows);
    }
    watch(paint);

    const pullCard = el("div", "ld-stage ld-phone-card");
    const pull = el("div", "ld-phone");
    pull.append(el("h3", "ld-phone-title", "Activity"));
    const pullSpin = el("div", "ld-pull");
    pullSpin.append(spinner("lg", "quiet"));
    const dim = el("div", "ld-rows");
    dim.dataset.dim = "true";
    ACTIVITY.forEach((item, index) => dim.append(activityRow(index, item)));
    pull.append(pullSpin, dim);
    pullCard.append(pull);

    const moreCard = el("div", "ld-stage ld-phone-card");
    const more = el("div", "ld-phone");
    more.dataset.end = "true";
    const older = el("div", "ld-rows");
    ACTIVITY.forEach((item, index) => older.append(activityRow(index, item)));
    const foot = el("div", "ld-more", "Loading older transactions");
    foot.prepend(spinner("sm", null, false));
    foot.setAttribute("role", "status");
    more.append(older, foot);
    moreCard.append(more);

    root.append(homeCard, pullCard, moreCard);
    return root;
  }

  function createLoadingTimeline() {
    const root = el("div", "ld-timeline");
    [
      ["0 – 300 ms", "Show nothing", "quiet"],
      ["300 ms", "Loader appears", "border"],
      ["1 s", "Skeleton holds", "soft"],
      ["3 s", "Show progress", "mid"],
      ["10 s+", "Offer background or Try again", "strong"],
    ].forEach(([label, copy, tone]) => {
      const tick = el("div", "ld-tick");
      tick.dataset.tone = tone;
      tick.append(el("i", ""), el("strong", "", label), el("span", "", copy));
      root.append(tick);
    });
    return root;
  }

  window.createSkeleton = createSkeleton;
  window.createSpinner = createSpinner;
  window.createLoadingGuide = createLoadingGuide;
  window.createSkeletonParts = createSkeletonParts;
  window.createSkeletonScreens = createSkeletonScreens;
  window.createLoadingIndicators = createLoadingIndicators;
  window.createLoadingButtons = createLoadingButtons;
  window.createLoadingFields = createLoadingFields;
  window.createLoadingPhones = createLoadingPhones;
  window.createLoadingTimeline = createLoadingTimeline;
  window.reloadLoadingExamples = reloadSkeletons;
})();
