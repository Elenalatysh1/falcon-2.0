(function () {
  const page = document.querySelector('[data-page="card"]');
  if (!page || !window.createButton || !window.createBadge || !window.createInput || !window.createButtonGroup || !window.createPaymentCard) return;

  const designs = [
    ["Corporate · Green", "Visa Business", { product: "corporate", tier: "Business", label: "Digital", last4: "4821" }],
    ["Corporate · Lime", "mada debit card", { product: "corporate-mada", label: "Digital", last4: "2086" }],
    ["Corporate · Navy", "Visa Platinum Business", { product: "corporate-platinum", label: "Physical", last4: "7731" }],
  ];
  const artFiles = [
    ["Green", "media/cards/backgrounds/green.svg", "#1A4623 · Visa Business"],
    ["Lime", "media/cards/backgrounds/lime.svg", "#66B147 · mada"],
    ["Navy", "media/cards/backgrounds/navy.svg", "#121B24 · Visa Platinum Business"],
  ];
  const madaBins = ["588845", "440647", "446404", "457865", "968208", "636120", "417633", "468540", "529415", "543357"];
  const store = { rev: false, auth: false, revAt: 0, copied: "", lang: "en", pan: "" };
  let copyTimer;
  let authTimer;
  let panInput;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function mount(name) {
    return page.querySelector(`[data-bc="${name}"]`);
  }

  function icon(name) {
    const iconSet = window.halaIcons;
    const map = {
      confirm: "check",
      error: "x",
      close: "x",
      freeze: "snowflake",
      lock: "lock",
      key: "key-round",
      pending: "clock",
      delivery: "truck",
      refresh: "refresh-cw",
      copy: "copy",
      "face-id": "scan-face",
    };
    const kebab = map[name] || name;
    const pascal = kebab.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
    if (!iconSet || !iconSet.icons[pascal]) return null;
    const svg = iconSet.createElement(iconSet.icons[pascal]);
    svg.classList.add("hala-icon");
    svg.dataset.size = "inline";
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function button(options, onClick) {
    const node = createButton(options);
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }

  function card(options) {
    return createPaymentCard({ label: "Digital", ...options });
  }

  function mark(network, surface) {
    return createNetworkMark({ network, surface: surface || "auto" });
  }

  function spec(key, value) {
    const row = el("div", "bcard-spec");
    row.append(el("strong", "", key), el("span", "bcard-quiet", value));
    return row;
  }

  function luhn(value) {
    let sum = 0;
    let alt = false;
    for (let i = value.length - 1; i >= 0; i -= 1) {
      let digit = Number(value[i]);
      if (alt) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      alt = !alt;
    }
    return sum % 10 === 0;
  }

  function complete(base) {
    for (let digit = 0; digit < 10; digit += 1) {
      const next = base + digit;
      if (luhn(next)) return next;
    }
    return `${base}0`;
  }

  function revealed() {
    return store.rev && Date.now() - store.revAt < 60000;
  }

  function left() {
    return Math.max(0, 60 - Math.floor((Date.now() - store.revAt) / 1000));
  }

  function paintAnatomy() {
    const root = mount("anatomy");
    const parts = [
      ["1", "Network mark", "Top-left, official file, 23 high. Visa asks for an upper corner so the mark shows in a stacked wallet.", 118, 30],
      ["2", "Product identifier", "Visa only: “Business” or “Platinum Business” under the mark, in the mark's color.", 92, 54],
      ["3", "Hala logo", "Top-right, in the artwork. Neon on green, silver on navy, black on lime.", 200, 36],
      ["4", "Product line", "“Corporate card” under the logo, in the logo color.", 200, 79],
      ["5", "Last 4 digits", "Bottom-left, mono, after four dots. The only digits on the card.", 136, 183],
      ["6", "Card type", "“Digital” or “Physical”, bottom-right on the number's baseline.", 258, 183],
    ];
    const stage = el("div", "bcard-stage");
    const holder = el("div", "bcard-anatomy");
    holder.append(card({ product: "corporate", tier: "Business", label: "Digital", last4: "3399" }));
    const pins = parts.map(([n, , , x, y]) => {
      const pin = el("span", "bcard-pin", n);
      pin.dataset.float = "true";
      pin.style.setProperty("--x", x);
      pin.style.setProperty("--y", y);
      pin.setAttribute("aria-hidden", "true");
      holder.append(pin);
      return pin;
    });
    stage.append(holder);
    const list = el("div", "bcard-parts");
    parts.forEach(([n, key, value], index) => {
      const row = el("div", "bcard-line");
      row.append(el("span", "bcard-pin", n), el("strong", "", key), el("span", "bcard-quiet", value));
      row.addEventListener("pointerenter", () => { pins[index].dataset.active = "true"; });
      row.addEventListener("pointerleave", () => { delete pins[index].dataset.active; });
      list.append(row);
    });
    const grid = el("div", "bcard-split");
    grid.append(stage, list);
    const allowed = el("div", "card bcard-stack");
    allowed.append(el("span", "bcard-kicker", "Allowed on the card"));
    ["Hala logo and card design", "Network mark: mada, Visa or Mastercard", "Visa product identifier: Business, Platinum Business", "Last 4 digits", "Contactless icon, optional"].forEach((item) => {
      const row = el("span", "bcard-check", item);
      const glyph = icon("confirm");
      if (glyph) row.prepend(glyph);
      allowed.append(row);
    });
    const banned = el("div", "card bcard-stack");
    const kicker = el("span", "bcard-kicker", "Never on the card");
    kicker.dataset.tone = "error";
    banned.append(kicker);
    const chips = el("div", "bcard-never");
    ["Cardholder name", "Full card number", "BIN", "Expiry date", "CVV / CVC", "Chip", "Magnetic stripe", "Hologram", "Signature panel", "Fake embossing"].forEach((label) => {
      chips.append(createBadge({ label, tone: "error", size: "sm" }));
    });
    banned.append(chips, el("span", "bcard-quiet", "Visa bans the name, full number and expiry, real or placeholder, plus the chip and hologram. Mastercard also removes the CVC, signature panel and stripe. A drawn chip is a chip: the Hala artwork has none."));
    const pair = el("div", "bcard-pair");
    pair.append(allowed, banned);
    root.append(grid, pair);
  }

  function paintSize() {
    const figure = el("div", "bcard-iso-figure");
    const width = el("div", "bcard-dim");
    width.dataset.axis = "x";
    width.append(el("span", "bcard-dim-label bcard-mono", "85.60 mm · 336"), el("span", "bcard-dim-line"));
    const body = el("div", "bcard-iso-card");
    body.append(card({ product: "corporate-platinum", last4: "3399" }));
    const corner = el("span", "bcard-corner");
    corner.setAttribute("aria-hidden", "true");
    body.append(corner);
    const height = el("div", "bcard-dim");
    height.dataset.axis = "y";
    height.append(el("span", "bcard-dim-line"), el("span", "bcard-dim-label bcard-mono", "53.98 mm · 212"));
    figure.append(width, el("span"), body, height);
    const note = el("div", "bcard-iso-note");
    note.append(el("span", "bcard-corner-key"), el("span", "bcard-quiet", "Corner 3.18 mm, 12.5 on the Full card"));
    mount("iso").append(figure, note, el("code", "bcard-code", "aspect-ratio: var(--card-aspect);  border-radius: var(--radius-card);"));

    const specs = mount("iso-spec");
    specs.append(el("span", "bcard-kicker", "ISO/IEC 7810 ID-1"));
    [
      ["Physical", "85.60 × 53.98 mm. Every bank card in the world, and every card wallet."],
      ["Ratio", "1.586 to 1. Tokens: --card-aspect is 336 / 212."],
      ["Corner", "3.18 mm, which is 3.7% of the width and 5.9% of the height. --radius-card is a percentage, so the corner scales with the card."],
      ["Full card", "336 × 212. Same numbers in px on Web, pt on iOS and dp on Android."],
      ["Wallet file", "1536 × 969 px, square corners. Apple Pay, Google Pay and the networks round them."],
      ["Never", "A fixed radius token, a fixed height, cropping, or stretching the art to fill a box."],
    ].forEach(([key, value]) => specs.append(spec(key, value)));

    const table = mount("size-table");
    const head = el("div", "bcard-size-row table-head");
    ["Size", "W × H", "Corner", "Use"].forEach((label) => head.append(el("span", "", label)));
    table.append(head);
    [
      ["Full", "336 × 212", "12.5", "Card details and the mobile carousel. Fills a phone column up to 336."],
      ["Medium", "264 × 167", "9.8", "Cards grid on Web and tablet."],
      ["Mini L", "120 × 76", "4.5", "Art only. Design picker, card offer summary."],
      ["Mini M", "88 × 56", "3.3", "Art only. Card rows and payment pickers."],
      ["Mini S", "48 × 30", "1.8", "Art only. Transaction rows. Fine for a generic card image (Mastercard: 36 min), too small for an exact replica (54)."],
      ["Wallet file", "1536 × 969", "0", "PNG for Apple Pay, Google Pay and network review."],
    ].forEach(([name, size, radius, use]) => {
      const row = el("div", "bcard-size-row");
      row.append(el("strong", "", name), el("span", "bcard-mono", size), el("span", "bcard-mono bcard-quiet", radius), el("span", "bcard-quiet", use));
      table.append(row);
    });

    const lineup = mount("lineup");
    lineup.append(el("span", "kicker quiet", "Actual size on Web"));
    const strip = el("div", "bcard-lineup-row");
    [
      ["full", "Full", "336 × 212", card({ product: "corporate", tier: "Business", last4: "4821" })],
      ["medium", "Medium", "264 × 167", card({ product: "corporate-mada", last4: "2086", size: "medium" })],
      ["mini", "Mini L", "120 × 76", createCardMini({ product: "corporate-platinum", size: "l" })],
      ["mini", "Mini M", "88 × 56", createCardMini({ product: "corporate", size: "m" })],
      ["mini", "Mini S", "48 × 30", createCardMini({ product: "corporate-mada", size: "s" })],
    ].forEach(([kind, name, size, node]) => {
      const item = el("div", "bcard-lineup-item");
      item.dataset.kind = kind;
      const caption = el("div", "bcard-lineup-caption");
      caption.append(el("strong", "", name), el("span", "bcard-mono bcard-quiet", size));
      item.append(node, caption);
      strip.append(item);
    });
    lineup.append(strip);

    const stacked = mount("stacked");
    stacked.append(el("span", "kicker quiet", "Stacked"));
    const pile = el("div", "bcard-pile");
    [["corporate", "4821"], ["corporate-mada", "2086"], ["corporate-platinum", "7731"]].forEach(([product, last4], index) => {
      const layer = el("div", "bcard-pile-card");
      layer.style.setProperty("--i", index);
      layer.style.zIndex = String(index + 1);
      layer.append(card({ product, last4 }));
      pile.append(layer);
    });
    stacked.append(pile, el("span", "bcard-quiet", "Like a wallet: each card behind shows its top strip, at least 56 high, so the network mark and the Hala logo stay visible. This is why Visa wants the mark in an upper corner. Stack only after every card was seen in full."));

    const rules = mount("size-rules");
    rules.append(el("span", "kicker quiet", "Sizing rules"));
    [
      ["Width only", "Set the width. aspect-ratio gives the height. Never set both."],
      ["Corner", "Always var(--radius-card). Never --radius-l or a pixel value."],
      ["Fluid", "Full fills its column up to 336, never wider. Below 264, use Full scaled down, not Medium."],
      ["Below 120", "Card mini: art only. The number and the mark need Medium or Full."],
      ["Network minimum", "On Full, Visa and mada are 23 high and the Mastercard Symbol is 34. At Medium they scale with the card."],
      ["Shadow", "--shadow-card on the card, on a neutral background. Never on the art itself."],
    ].forEach(([key, value]) => rules.append(spec(key, value)));
  }

  function paintKinds() {
    const root = mount("kinds");
    [
      ["Submitted card art", "Strict · reviewed", "warning", true, [
        ["For", "Apple Pay, Google Pay, Visa and Mastercard review."],
        ["File", "1536 × 969 px PNG, landscape, the ID-1 ratio."],
        ["Corners", "Square. The wallet rounds them. The dashed box is the file edge."],
        ["Style", "Flat. No shading, 3D, emboss or photos."],
      ]],
      ["In-app card", "Same rules · more freedom", "settled", false, [
        ["For", "Cards tab, card details, payment pickers."],
        ["Match", "Must look like the wallet card people see at checkout."],
        ["Corners", "The ISO corner, var(--radius-card): 12.5 on Full, 9.8 on Medium."],
        ["Extras", "Name, nickname, limits and actions go outside the card."],
      ]],
    ].forEach(([title, tag, tone, flat, points]) => {
      const box = el("div", "card bcard-kind");
      const head = el("div", "bcard-head");
      head.append(el("strong", "", title), createBadge({ label: tag, tone, size: "sm" }));
      const preview = el("div", "bcard-preview");
      preview.dataset.flat = flat ? "true" : "false";
      if (flat) {
        const file = el("img", "bcard-wallet-file");
        file.src = "../media/cards/wallet/corporate.svg?v=iso-2";
        file.alt = "Wallet file: Hala corporate card, Visa Business";
        preview.append(file);
      } else {
        preview.append(card({ product: "corporate", last4: "2086" }));
      }
      box.append(head, preview);
      points.forEach(([key, value]) => box.append(spec(key, value)));
      root.append(box);
    });
  }

  function paintDesigns() {
    const root = mount("designs");
    designs.forEach(([name, use, options]) => {
      const item = el("div", "bcard-design");
      item.append(card(options));
      const row = el("div", "bcard-head");
      row.append(el("strong", "", name), el("span", "bcard-quiet", use));
      item.append(row);
      root.append(item);
    });
    const files = mount("art-files");
    files.append(el("span", "kicker quiet", "Artwork files"));
    const shelf = el("div", "bcard-art-row");
    artFiles.forEach(([name, path, use]) => {
      const item = el("figure", "bcard-art-item");
      const image = el("img", "bcard-art-image");
      image.src = `../${path}?v=iso-2`;
      image.alt = `${name} card background`;
      const caption = el("figcaption", "bcard-stack");
      caption.append(el("strong", "", name), el("span", "bcard-mono bcard-quiet", path), el("span", "bcard-quiet", use));
      item.append(image, caption);
      shelf.append(item);
    });
    files.append(shelf, el("span", "bcard-quiet", "Backgrounds have the pattern and no logo. media/cards holds the in-app art with the logo and product line; the component draws the mark, card type and last 4 live. media/cards/wallet holds the 1536 × 969 wallet files with the mark built in. All are generated by media/cards/source/build.py."));
    const rules = mount("marks");
    [
      ["Position", "Top-left on every Hala card, 21 from the edges, Visa product identifier under it. Visa: “upper left or upper right, to facilitate the display of the mark when stacked in a digital wallet.”"],
      ["Color", "Visa: white or Visa Blue only, never silver or gold, so the Platinum card uses white. mada: color on white, white on dark, and single-color black on light color, like lime, where the green bar would vanish. Mastercard is always full color."],
      ["Clear space", "mada: one third of the logo width. Visa: 0.25 × the mark's height. Mastercard: one quarter of one circle's width."],
      ["Minimum", "mada 60 px wide. Visa 23 px high. Mastercard card image 36 px generic, 54 px for a replica."],
      ["Co-badge", "mada plus a network: confirm the layout with Saudi Payments or the processor."],
      ["Contrast", "Neutral background behind cards. The mint-gray canvas works."],
    ].forEach(([key, value]) => {
      const item = el("div", "bcard-stack");
      item.append(el("span", "bcard-kicker", key), el("span", "", value));
      rules.append(item);
    });
  }

  function paintStates() {
    const root = mount("states");
    const rows = [
      ["Pending activation", "Arrived or created. Needs an OTP and a PIN.", "key", "warning", "Activate card", "pending", "corporate"],
      ["Active", "Ready to use. No badge needed in lists.", "confirm", "success", "Freeze", "", "corporate-mada"],
      ["Frozen", "Temporarily blocked by the holder or an admin.", "freeze", "info", "Unfreeze", "frozen", "corporate-platinum"],
      ["Locked", "Three wrong PINs. Unlock in the app.", "lock", "error", "Reset PIN", "locked", "corporate"],
      ["Shipped", "Physical card on the way. Track delivery.", "delivery", "info", "Track", "shipped", "corporate-platinum"],
      ["Expired", "Past expiry. A replacement is ordered automatically.", "pending", "neutral", "See new card", "expired", "corporate-mada"],
      ["Cancelled", "Permanently closed. Kept 90 days in history.", "close", "neutral", "Remove from list", "cancelled", "corporate"],
      ["Replaced", "Lost or damaged. The new card has new digits.", "refresh", "neutral", "Go to new card", "replaced", "corporate-platinum"],
    ];
    rows.forEach(([name, copy, glyph, tone, cta, veil, product]) => {
      const item = el("div", "bcard-state");
      const frame = el("div", "bcard-frame");
      frame.append(card({ product, last4: "3399" }));
      if (veil) {
        const cover = el("div", "bcard-veil");
        cover.dataset.tone = veil;
        frame.append(cover);
      }
      const pill = el("span", "bcard-status", name);
      pill.dataset.tone = tone;
      const symbol = icon(glyph);
      if (symbol) pill.prepend(symbol);
      frame.append(pill);
      const text = el("div", "bcard-stack");
      text.append(el("strong", "", name), el("span", "bcard-quiet", copy), el("span", "bcard-cta", cta));
      item.append(frame, text);
      root.append(item);
    });
  }

  function secret(id, label, full, mask) {
    const on = revealed();
    const copied = store.copied === id;
    const row = el("div", "bcard-field");
    row.append(el("span", "bcard-key", label), el("span", "bcard-value", on ? full : mask));
    if (on) {
      row.append(button({
        label: copied ? "Copied" : "Copy",
        icon: "copy",
        variant: "secondary",
        size: "sm",
        ariaLabel: `Copy ${label}`,
      }, () => copyField(id, full.replace(/\s|\//g, ""))));
    }
    return row;
  }

  function copyField(id, value) {
    if (navigator.clipboard) navigator.clipboard.writeText(value).catch(() => {});
    store.copied = id;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      store.copied = "";
      paintReveal();
    }, 1400);
    paintReveal();
  }

  function showDetails() {
    if (revealed()) {
      store.rev = false;
      store.auth = false;
      paintReveal();
      return;
    }
    store.auth = true;
    paintReveal();
    clearTimeout(authTimer);
    authTimer = setTimeout(() => {
      store.auth = false;
      store.rev = true;
      store.revAt = Date.now();
      paintReveal();
    }, 1100);
  }

  function paintReveal() {
    if (store.rev && !revealed()) store.rev = false;
    const on = revealed();
    const fields = [
      ["pan", "Card number", "4716 2210 8093 7731", "•••• •••• •••• 7731"],
      ["exp", "Expiry", "09 / 29", "•• / ••"],
      ["cvv", "CVV", "418", "•••"],
    ];
    const web = mount("reveal-fields");
    const mobile = mount("reveal-mobile");
    web.replaceChildren();
    mobile.replaceChildren();
    fields.forEach((row) => {
      web.append(secret(...row));
      mobile.append(secret(...row));
    });
    const auth = page.querySelectorAll(".bcard-auth");
    auth.forEach((node) => { node.hidden = !store.auth; });
    const msg = mount("reveal-msg");
    msg.textContent = on ? `Hides in ${left()} s. Only you can see this.` : "Details are hidden. Face ID or PIN to reveal.";
    msg.dataset.tone = on ? "success" : "";
    const timer = mount("reveal-timer");
    timer.hidden = !on;
    if (on) timer.style.setProperty("--pct", `${(left() / 60) * 100}%`);
    const label = mount("reveal-toggle").querySelector(".button-label");
    if (label) label.textContent = on ? "Hide details" : "Show details";
    const mobileLabel = mount("reveal-mobile-toggle").querySelector(".button-label");
    if (mobileLabel) mobileLabel.textContent = on ? `Hide · ${left()} s` : "Show details with Face ID";
    mount("reveal-mobile-toggle").dataset.variant = on ? "secondary" : "primary";
  }

  function paintRow() {
    const arabic = store.lang === "ar";
    const box = mount("accept");
    box.dir = arabic ? "rtl" : "ltr";
    box.replaceChildren();
    box.append(el("strong", "", arabic ? "نقبل" : "We accept"));
    const marks = el("div", "bcard-marks");
    ["mada", "visa", "mastercard"].forEach((network, index) => {
      const tile = el("span", "bcard-mark");
      if (index === 0) tile.dataset.first = "true";
      tile.append(mark(network));
      marks.append(tile);
    });
    box.append(marks, el("span", "bcard-quiet", arabic ? "مدى أولاً على اليمين، وكل الشعارات بنفس الارتفاع." : "mada first on the left, every mark the same height."));
  }

  function networkOf(digits) {
    if (digits.length >= 6 && madaBins.includes(digits.slice(0, 6))) return "mada";
    if (/^4/.test(digits)) return "Visa";
    if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
    return "";
  }

  function writePan(value, commit) {
    const digits = String(value).replace(/\D/g, "").slice(0, 16);
    const pretty = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    const input = panInput.querySelector("input");
    if (input.value !== pretty) {
      input.value = pretty;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (commit) input.dispatchEvent(new Event("blur"));
  }

  function cardRow(name, who, last, product, ratio, spent, frozen) {
    const row = el("div", "bcard-row");
    const mini = el("div", "bcard-mini");
    mini.append(createCardMini({ product, size: "m" }));
    if (frozen) {
      const dot = el("span", "bcard-freeze-dot");
      const glyph = icon("freeze");
      if (glyph) dot.append(glyph);
      mini.append(dot);
    }
    const copy = el("div", "bcard-stack");
    const title = el("div", "bcard-head");
    title.append(el("strong", "", name));
    if (frozen) title.append(createBadge({ label: "Frozen", tone: "info", size: "sm" }));
    const meter = el("div", "bcard-meter");
    const track = el("span", "bcard-meter-track");
    const fill = el("span", "bcard-meter-fill");
    fill.style.width = `${Math.round(ratio * 100)}%`;
    if (ratio > 0.85) fill.dataset.tone = "warning";
    track.append(fill);
    const spentNode = el("span", "bcard-mono bcard-quiet");
    spentNode.append(window.createMoneyText ? window.createMoneyText(spent) : spent);
    meter.append(track, spentNode);
    const network = window.PAYMENT_CARD_PRODUCTS[product].scheme;
    const ending = el("span", "bcard-quiet");
    ending.append(`${who} · `, el("bdi", "bcard-mono", `${network} •• ${last}`));
    copy.append(title, ending, meter);
    row.append(mini, copy);
    return row;
  }

  function paintLists() {
    const english = [
      ["Main card", "Abdulaziz Ali", "4821", "corporate", 0.42, "SAR 4,200 / 10,000", false],
      ["Marketing – Ads", "Omar Bakr", "7731", "corporate-mada", 0.88, "SAR 4,400 / 5,000", false],
      ["Operations", "Sara Al-Qahtani", "2086", "corporate-platinum", 0.2, "SAR 600 / 3,000", true],
    ];
    const arabic = [
      ["البطاقة الرئيسية", "عبدالعزيز علي", "4821", "corporate", 0.42, "SAR 4,200 / 10,000", false],
      ["التسويق – إعلانات", "عمر بكر", "7731", "corporate-mada", 0.88, "SAR 4,400 / 5,000", false],
      ["العمليات", "سارة القحطاني", "2086", "corporate-platinum", 0.2, "SAR 600 / 3,000", true],
    ];
    mount("list").replaceChildren(...english.map((row) => cardRow(...row)));
    mount("list-ar").replaceChildren(...arabic.map((row) => cardRow(...row)));
  }

  function paintRules() {
    [
      [true, "Use only the official network files from media/networks: white on dark, color on white, mada black on light color."],
      [true, "Keep the network mark top-left, the logo top-right, and the last 4 and card type on one bottom baseline."],
      [true, "Size the card by width only. The ratio is 1.586 and the corner is var(--radius-card)."],
      [true, "Show only the last 4 digits by default."],
      [true, "Put the name, nickname and limits outside the card."],
      [true, "Show states with an overlay badge, not by greying the mark."],
      [true, "List mada first, at the same size as the other networks."],
      [false, "Don't put a name, full number, expiry, CVV, chip or stripe on the card art."],
      [false, "Don't mirror the card art or the mada logo in Arabic."],
      [false, "Don't show full card details without Face ID or PIN, or for more than 60 seconds."],
      [false, "Don't write “Mada”, “MADA”, “mada credit card”, “VISA”, “MasterCard” or “Master card”."],
    ].forEach(([ok, text]) => {
      const card = el("div", "rule bcard-do");
      const mark = el("span", "bcard-do-mark");
      mark.dataset.ok = ok ? "true" : "false";
      const glyph = icon(ok ? "confirm" : "error");
      if (glyph) mark.append(glyph);
      card.append(mark, el("span", "", text));
      mount("rules").append(card);
    });
    [
      "Wallet files in media/cards/wallet are SVG at 1536 × 969. Export PNG from them and send them for Visa and mada review.",
      "Mastercard card art and its Identity Check (3-D Secure) mark, from Mastercard Connect.",
      "Exact layout and sizes for co-badged mada plus Visa or Mastercard card art.",
      "mada artwork: media/networks uses the logo from the e-commerce guideline PDF. Ask Saudi Payments for the current master file and the mada secure mark.",
      "mada card art rules for Apple Pay and Google Pay.",
      "Each wallet's own card-art rules on top of the network rules.",
      "The production BIN table from the card processor.",
    ].forEach((text) => {
      const item = el("span", "bcard-check", text);
      mount("confirm").append(item);
    });
  }

  paintAnatomy();
  paintKinds();
  paintDesigns();
  paintStates();
  paintSize();
  paintLists();
  paintRules();

  mount("reveal-toggle-slot").append(button({ label: "Show details", icon: "show", variant: "ink", size: "md" }, showDetails));
  mount("reveal-toggle-slot").querySelector(".button").dataset.bc = "reveal-toggle";
  mount("reveal-mobile-slot").append(button({ label: "Show details with Face ID", icon: "show", variant: "primary", block: true }, showDetails));
  mount("reveal-mobile-slot").querySelector(".button").dataset.bc = "reveal-mobile-toggle";
  page.querySelectorAll(".bcard-auth").forEach((node) => {
    const face = icon("face-id");
    if (face) node.prepend(face);
  });

  mount("lang").append(createButtonGroup({
    kind: "segment",
    size: "sm",
    label: "Language",
    value: "en",
    options: [
      { label: "English", value: "en" },
      { label: "العربية", value: "ar" },
    ],
    onChange(value) {
      store.lang = value;
      paintRow();
    },
  }));
  paintRow();

  [
    ["Order", "mada first in the reading direction: leftmost in English, rightmost in Arabic. Never between two other options."],
    ["Size", "Every mark the same height, --size-network-mark. mada is never smaller, and Mastercard and Visa must be at parity with each other."],
    ["Treatment", "Same color treatment and frequency for every mark. If one is in color, all are."],
    ["Steering", "Don't push the user toward one network. Visa asks for equal prominence and no steering."],
    ["Text only", "If marks are written as text, each network name gets the same weight: mada, Visa, Mastercard."],
  ].forEach(([key, value]) => {
    const row = el("div", "bcard-spec");
    row.append(el("strong", "", key), el("span", "bcard-quiet", value));
    mount("parity").append(row);
  });

  const brands = {
    mada: {
      label: "mada",
      source: ["mada Branding Guidelines, e-commerce V03", "https://ai.paytabs.com/wp-content/uploads/2017/05/mada-Branding-Guidelines-English-V03.pdf"],
      colors: "Reference colors from the guideline artwork, not part of the HALA DNA palette: blue #00A0DD, green #81BD41, black #221F20.",
      files: [["Color, black wordmark", "light"], ["Color, white wordmark", "dark"]],
      clear: [1, "⅓ of the logo width on every side"],
      minimum: ["calc(var(--size-mada-min) / 3)", "60 px wide"],
      groups: [
        ["The mark", [
          ["Artwork", "One logo for every format and language. English, Arabic and vertical layouts use the same approved master artwork."],
          ["Proportion", "3 to 1, width to height. Bilingual, so it never mirrors in Arabic."],
          ["Color", "Color logo with black wordmark on light. Color logo with white wordmark on dark."],
          ["Clear space", "One third of the logo width on every side. If the merchant's spacing is tighter, shrink the logo to keep its clear space."],
          ["Minimum", "60 px wide, under any circumstances."],
        ]],
        ["At checkout", [
          ["Landing", "If payment options appear on a landing or login page, the mada logo appears there too."],
          ["Order", "First in the list: leftmost in English, rightmost in Arabic. As its own method, mada is the top row."],
          ["Size", "Never smaller than the other scheme marks."],
          ["Card field", "Once a mada number is typed, show the mada logo inside the card number field."],
          ["Artwork", "Latest approved e-commerce logos for mada and every partner scheme."],
        ]],
        ["3-D Secure", [
          ["Layout", "mada secure mark top-right of the 3DS page. Bank logo, here Hala, top-left."],
          ["Content", "Merchant, date and time, amount, last 4 digits, then the one-time code with a resend timer and Cancel."],
          ["Mark", "mada secure, English only. Color with black wordmark on light, white wordmark on dark. Single color: all white on dark or all black on light."],
          ["Minimum", "60 px, same as the main logo."],
        ]],
        ["In copy", [
          ["Name", "Always lowercase “mada”, even at the start of a sentence."],
          ["Product", "“mada card” or “mada debit card”. Never “mada account” or “mada credit”."],
        ]],
        ["Don't", [
          ["Box", "No white box behind the logo, even on a colored background."],
          ["Shape", "Don't change the scale or spacing of its parts, its proportions, or rotate it other than 90°."],
          ["Style", "No effects, no recolor, no redraw."],
        ]],
      ],
    },
    visa: {
      label: "Visa",
      source: ["Visa Brand Center", "https://brand.visa.com/d/jRrXyxW9FN93/visa-brand-center#/-/home"],
      colors: "Reference colors, not part of the HALA DNA palette: Visa Blue #1434CB, Visa Yellow #FCC015 (never on the mark).",
      files: [["Visa Blue", "light"], ["White", "dark"]],
      clear: [0.5, "0.5X recommended, 0.25X minimum. X is the mark's height"],
      minimum: ["var(--size-visa-min)", "23 px high"],
      groups: [
        ["The mark", [
          ["Artwork", "The Visa Brand Mark is Visa's only mark. Use Visa-provided artwork only."],
          ["Color", "Visa Blue, or White on dark. Black only when color isn't possible and White lacks contrast. Online merchants show it in solid Visa Blue."],
          ["Clear space", "X is the height of the mark. Minimum 0.25X on every side, 0.5X recommended."],
          ["Minimum", "X = 23 px on screen, 6 mm in print. Payment screens may go smaller only if the mark stays legible and undistorted."],
        ]],
        ["On the card", [
          ["File", "Proportional to an ISO ID-1 card, 1536 × 969 px, in full color."],
          ["Must show", "The Visa Brand Mark and the product identifier, for example Business or Platinum."],
          ["Position", "Visa Brand Mark top-left or top-right, so it stays visible when cards stack."],
          ["Never", "No cardholder name, card number or expiry, real or placeholder. No chip, embossing, hologram, shading or 3D."],
          ["Allowed", "Issuer logo, last 4 digits and the Contactless Indicator."],
          ["Orientation", "Landscape preferred, mostly when choosing a card. Portrait only where the device supports it, still submitted in landscape."],
          ["Partial", "A cropped card with the whole Visa mark, only after the full card was shown."],
        ]],
        ["In the app", [
          ["Stored card", "Each Visa card shows one of: card art with the mark, mark + last 4, mark + “Visa” + last 4, or “Visa” + last 4."],
          ["Text only", "“Visa” + last 4 without the mark only on screens after the mark was shown."],
          ["Pay screen", "Card art, a short card description and the last 4. If the art can't show clearly, show the mark instead."],
          ["Others", "Equal prominence with other networks. Don't steer the user to one card."],
        ]],
        ["3-D Secure", [
          ["Badge", "Visa Secure badge, optional. Required if another network's authentication mark is shown."],
          ["Use", "Once per page, same size as the other marks, in color if they are."],
          ["Clear space", "Half the height of the rectangle inside the badge."],
          ["Copy", "Optional “Learn more” link. Don't translate “Visa Secure”. No ™ symbol. Never use it as an acceptance mark."],
        ]],
        ["In copy", [
          ["Name", "“Visa” with a capital V. Never “VISA” in text."],
          ["Mark", "Never put the Brand Mark inside a sentence."],
        ]],
        ["Don't", [
          ["Shape", "Don't stretch, distort, rotate, mask, or change the spacing or drawing."],
          ["Style", "No recolor, Visa Yellow, effects, transparency or outline."],
        ]],
      ],
    },
    mastercard: {
      label: "Mastercard",
      source: ["Mastercard Branding Requirements", "https://www.mastercard.com/brandcenter/us/en/brand-requirements/mastercard.html"],
      colors: "Reference colors, not part of the HALA DNA palette: red #EB001B, orange #FF5F00, yellow #F79E1B.",
      files: [["Full color on light", "light"], ["Full color on dark", "dark"]],
      clear: [0.25, "¼ of one circle's width"],
      minimum: ["", "card image 36 px wide, 54 px for a replica. Shown: Mini S, 48 wide"],
      groups: [
        ["The mark", [
          ["Artwork", "The Mastercard Symbol: the circles without the word. Card artwork comes from the Card Design Standards on Mastercard Connect."],
          ["Color", "Full color only. Positive artwork on light, reverse on dark. Grayscale or solid Brand Mark only when color is impossible, and never on a card."],
          ["Clear space", "A quarter of the width of one circle."],
          ["Minimum", "Card image: 54 px wide for an exact replica, 36 px for a generic card."],
          ["Trademark", "™ and ® are optional. If used, keep them at the artwork size."],
        ]],
        ["On the card", [
          ["Must show", "The Mastercard Symbol on the visible side, sized and placed to match or exceed the physical card."],
          ["Never", "No chip, stripe, hologram, cardholder name, expiry, CVC 2, signature panel or card source info."],
          ["Number", "Last 4 digits next to the Symbol or the card. Hide every other digit."],
          ["Debit", "Debit and prepaid cards show the debit identifier where the region requires it."],
          ["Virtual card", "A card with no plastic needs the full number, CVC 2 and expiry on or beside it, and no chip. Hala shows them through Reveal."],
          ["Frozen", "Grey back the whole card, mark included, and only if every card on screen gets the same treatment."],
        ]],
        ["In the app", [
          ["Stored card", "The Symbol or card image, plus the last 4, on every payment screen."],
          ["Tokenized", "The card image, not just the Symbol, on a neutral background."],
          ["When", "When adding, choosing and reviewing a card. The confirmation names the card used."],
          ["Others", "Parity in size, frequency, color and location. Mastercard prefers first place, but in Saudi Arabia mada goes first."],
        ]],
        ["In copy", [
          ["Name", "“Mastercard”: capital M, lowercase c, one word, in the surrounding font."],
          ["Arabic", "English only, except Mastercard's authorized Arabic transliteration."],
          ["Program", "Include “Mastercard” in the program name, without “card”: “World Elite Mastercard”."],
          ["Samples", "Marketing images use the name Lee M. Cardholder and a number starting 541275 or 222100."],
        ]],
        ["Don't", [
          ["Style", "Don't recolor or outline it, or show it too small or at low resolution."],
          ["Word", "Don't put “mastercard” inside the circles, or use the grayscale Symbol without the word."],
          ["Text", "Don't use the Symbol in place of the word in a sentence."],
        ]],
      ],
    },
  };

  const glance = [
    ["Mark", "mada logo, one artwork for every language", "Visa Brand Mark", "Mastercard Symbol, the circles"],
    ["Color", "Black wordmark on light, white on dark", "Visa Blue, or White on dark", "Full color only"],
    ["Clear space", "⅓ of the logo width", "0.25 × the mark's height", "¼ of one circle's width"],
    ["Minimum", "60 px wide", "23 px high", "Card image 36 px wide, 54 px for a replica"],
    ["On the card", "Confirm with Saudi Payments", "Top-left or top-right", "Visible side, physical-card size"],
    ["Order", "First", "Equal, no steering", "Parity"],
    ["In copy", "mada", "Visa", "Mastercard"],
    ["3-D Secure", "mada secure, top-right", "Visa Secure badge, once per page", "Not covered, confirm with Mastercard"],
  ];
  const table = mount("glance");
  const head = el("div", "bcard-glance table-head");
  head.append(el("span"));
  ["mada", "visa", "mastercard"].forEach((network) => {
    const cell = el("span", "bcard-glance-mark");
    cell.append(mark(network));
    head.append(cell);
  });
  table.append(head);
  glance.forEach(([topic, ...cells]) => {
    const row = el("div", "bcard-glance");
    row.append(el("strong", "", topic), ...cells.map((cell) => el("span", "bcard-quiet", cell)));
    table.append(row);
  });

  function tile(caption, surface, content) {
    const item = el("figure", "bcard-file");
    const stage = el("div", "bcard-file-stage");
    stage.dataset.surface = surface;
    stage.append(content);
    item.append(stage, el("figcaption", "bcard-quiet", caption));
    return item;
  }

  function brandFiles(key, brand) {
    const files = el("div", "bcard-files");
    brand.files.forEach(([caption, surface]) => {
      files.append(tile(caption, surface, createNetworkMark({ network: key, surface })));
    });
    const space = el("span", "bcard-clear");
    space.style.setProperty("--clear", brand.clear[0]);
    space.append(createNetworkMark({ network: key, surface: "light" }));
    files.append(tile(`Clear space: ${brand.clear[1]}`, "light", space));
    if (brand.minimum[0]) {
      const small = createNetworkMark({ network: key, surface: "light" });
      small.style.setProperty("--mark-height", brand.minimum[0]);
      files.append(tile(`Minimum: ${brand.minimum[1]}`, "light", small));
    } else {
      const mini = el("span", "bcard-file-mini");
      mini.append(createCardMini({ product: "corporate", size: "s" }));
      files.append(tile(`Minimum: ${brand.minimum[1]}`, "light", mini));
    }
    return files;
  }

  function paintBrand(key, animate) {
    const brand = brands[key];
    const panel = mount("brand-panel");
    const source = mount("brand-source");
    source.textContent = `${brand.source[0]} ↗`;
    source.href = brand.source[1];
    const grid = el("div", "bcard-brand-grid");
    brand.groups.forEach(([title, rows]) => {
      const group = el("div", "bcard-stack");
      const kicker = el("span", "bcard-kicker", title);
      if (title === "Don't") kicker.dataset.tone = "error";
      group.append(kicker);
      rows.forEach(([name, value]) => {
        const row = el("div", "bcard-spec");
        row.append(el("strong", "", name), el("span", "bcard-quiet", value));
        group.append(row);
      });
      grid.append(group);
    });
    panel.replaceChildren(brandFiles(key, brand), grid, el("p", "bcard-quiet bcard-mono", brand.colors));
    panel.setAttribute("aria-label", `${brand.label} guidelines`);
    if (!animate) return;
    panel.dataset.motion = "enter";
    panel.addEventListener("animationend", () => delete panel.dataset.motion, { once: true });
  }

  mount("brand-switch").append(createButtonGroup({
    kind: "segment",
    size: "sm",
    label: "Network",
    value: "mada",
    options: Object.entries(brands).map(([value, brand]) => ({ label: brand.label, value })),
    onChange(value) {
      paintBrand(value, true);
    },
  }));
  paintBrand("mada", false);

  [
    ["mada in the middle", ["visa", "mada", "mastercard"], false],
    ["mada smaller", ["mada", "visa", "mastercard"], true],
  ].forEach(([title, networks, small]) => {
    const box = el("div", "bcard-bad-card");
    const kicker = el("span", "bcard-kicker", title);
    kicker.dataset.tone = "error";
    box.append(kicker);
    const row = el("div", "bcard-marks");
    networks.forEach((network) => {
      const item = el("span", "bcard-mark");
      if (small && network === "mada") item.dataset.small = "true";
      item.append(mark(network));
      row.append(item);
    });
    box.append(row);
    mount("bad-rows").append(box);
  });

  panInput = createInput({
    label: "Card number",
    placeholder: "0000 0000 0000 0000",
    inputMode: "numeric",
    mono: true,
    maxLength: 19,
    validate(value, meta) {
      const digits = String(value || "").replace(/\D/g, "").slice(0, 16);
      store.pan = digits;
      const network = networkOf(digits);
      const full = digits.length === 16;
      const valid = full && luhn(digits);
      const mada = network === "mada";
      const net = mount("pan-net");
      if (net && net.dataset.network !== network) {
        net.dataset.network = network;
        net.hidden = !network;
        net.replaceChildren(...(network ? [mark(network)] : []));
        if (network) {
          net.dataset.motion = "enter";
          net.addEventListener("animationend", () => delete net.dataset.motion, { once: true });
        }
      }
      if (meta.touched && digits.length && !valid) {
        return { error: !full ? `Card numbers have 16 digits. ${16 - digits.length} to go.` : "This number doesn't look right. Check for a mistyped digit." };
      }
      if (valid) return { success: `${mada ? "mada debit card" : network === "Visa" ? "Visa card" : "Mastercard"} recognised.` };
      if (mada) return { hint: "mada card detected. mada is used even when the card is also Visa or Mastercard." };
      return { hint: "The network is detected from the first 6 digits." };
    },
    onChange(value) {
      writePan(value, false);
    },
  });
  panInput.querySelector("input").autocomplete = "cc-number";
  const net = el("span", "bcard-net");
  net.dataset.bc = "pan-net";
  net.dataset.network = "";
  net.hidden = true;
  panInput.querySelector(".input-box").append(net);
  mount("pan-field").append(panInput);

  [
    ["mada (co-badged)", complete(`440647${"123456789"}`)],
    ["Visa", complete(`4111${"11111111111"}`)],
    ["Mastercard", complete(`5425${"23310001000"}`)],
    ["Mistyped", "4406471234567899"],
  ].forEach(([label, value]) => {
    mount("samples").append(button({ label, variant: "secondary", size: "sm" }, () => writePan(value, true)));
  });

  paintReveal();
  setInterval(() => {
    if (store.rev) paintReveal();
  }, 1000);
})();
