/**
 * Lists. Load vendor/hala-icons.js and components/badges/badges.js first,
 * then components/lists/lists.css and this script.
 *
 * createList({ label, items, divided })              Container: role="list", one cell per row.
 * createListItem({ title, subtitle, meta, leading, value, trailing, selected, disabled, state, onClick, href, end })
 *   leading: { icon, tone } for an icon tile, or { initials, tone } for an avatar. tone 1–5 for avatars.
 *   trailing: "chevron" (default when the row opens something), "check", "none".
 *   lines follow the copy: title only, + subtitle, + meta.
 * createTransactionRow({ merchant, detail, amount, flow, status, density, initials, icon, tone, masked, currency, state, onClick, end })
 *   icon: a name from the icon set for an icon tile (Figma Leading = Icon tile); without it the row shows initials.
 *   A List item preset. flow: "in" | "out" | "declined". status: { label, tone } from createBadge.
 *   density: "default" (two lines, status visible) | "compact" (one line, 48 tall). Declined always shows its badge, in compact beside the amount.
 *   status: { label, tone } a status badge, amount: a number (masked hides it, maskedLabel is what screen readers say), action: a trailing button.
 *   Use one of value, status or amount on a row, never two.
 * createTransactionDetail({ merchant, initials, tone, amount, flow, status, details, actions })
 * companyTint(name)  the tint of a sample company. A row, a detail or a recipient without a tone takes it from here.
 * createProductRow({ kind: "select" | "cart", name, sub, price, oldPrice, unitPrice, unitLabel, selected, quantity, status })
 * createProductCard({ state: "default" | "cart" | "unavailable", name, sub, price, quantity })
 * createListHeader({ label, total, sticky })          Groups rows (by day, by type). total is a signed number: a minus shows when more money went out.
 * createDetailRow({ label, value, style })            Label and value, a text or a node. style: "text" | "mono" | "amount" | "total".
 * createListSkeleton({ rows })                        Loading state: Skeleton list rows (needs loading.js).
 * createAmount(value, { signed, kind, size, masked, maskedLabel, currency, showCurrency })  Riyal sign (currency: "usd" or "eur" set $ or €;
 *   currency: "code" sets the letters SAR), + / − sign, mono digits that never mirror. size: "xl" | "l" | "m" | "s" | "xs".
 *   kind: "plain" | "credit" | "muted" | "declined" (muted and struck through). masked keeps the sign, hides the digits.
 *   showCurrency: false drops the sign (Figma Show currency). unit: "" also drops the word, for a count.
 *
 * state: "default" | "hover" | "pressed" | "focus" | "disabled" | "selected" renders an inert specimen.
 */
(function () {
  const MIRROR = new Set(["chevron-right", "chevron-left", "arrow-swap-horizontal", "send"]);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null && text !== "") node.textContent = text;
    return node;
  }

  function pascal(kebab) {
    return kebab.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
  }

  function icon(name, size) {
    const set = window.halaIcons;
    if (!set || !name || !set.icons[pascal(name)]) return null;
    const svg = set.createElement(set.icons[pascal(name)]);
    svg.classList.add("hala-icon");
    svg.dataset.icon = name;
    if (size) svg.dataset.size = size;
    if (MIRROR.has(name)) svg.dataset.mirror = "true";
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function format(value, digits = 2) {
    return Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  function createAmount(value, options = {}) {
    /* whole: no halalas for a round, non-zero figure, such as a limit. */
    const digits = options.whole && value && Number.isInteger(value) ? 0 : 2;
    const node = el("span", "list-amount");
    node.setAttribute("role", "img");
    const kind = options.kind || (options.signed && value > 0 ? "credit" : "plain");
    node.dataset.kind = kind;
    node.dataset.size = options.size || "s";
    const SIGNS = { usd: "$", eur: "€" };
    const arabic = options.lang === "ar";
    const WORDS = arabic ? { usd: "دولار أمريكي", eur: "يورو" } : { usd: "US dollars", eur: "euros" };
    let mark;
    if (options.currency === "code") mark = el("span", "list-code", "SAR");
    else if (SIGNS[options.currency]) mark = el("span", "list-cur", SIGNS[options.currency]);
    else mark = el("span", "list-sar");
    mark.setAttribute("aria-hidden", "true");
    const unit = options.unit === "" ? "" : ` ${WORDS[options.currency] || (arabic ? "ريال سعودي" : "Saudi riyals")}`;
    const head = options.showCurrency === false ? [] : [mark];
    if (options.masked) {
      node.dataset.masked = "true";
      node.append(...head, el("span", "list-digits", "••••••"));
      node.setAttribute("aria-label", options.maskedLabel || (arabic ? "المبلغ مخفي" : "Amount hidden"));
      return node;
    }
    const sign = options.signed ? (value > 0 ? "+" : "−") : "";
    node.append(...head, el("span", "list-digits", `${sign}${format(value, digits)}`));
    node.setAttribute("aria-label", `${sign === "−" ? (arabic ? "ناقص " : "minus ") : sign === "+" ? (arabic ? "زائد " : "plus ") : ""}${format(value, digits)}${unit}`);
    return node;
  }

  /* One tint per company, the same on every page and in both languages. Any other name gets tint 1. */
  const TINTS = [
    [/Al Baik|البيك|Almarai|المراعي|Elm |علم /, 1],
    [/Jarir|جرير|STC|إس تي سي|Nahdi|النهدي|Google|جوجل|Kudu|كودو/, 2],
    [/Nour|نور|Khamis|خميس|POS |نقاط البيع|نقطة بيع|Saudi Electricity|السعودية للكهرباء|Panda|بنده/, 3],
    [/Amazon|أمازون|Danube|الدانوب|Gulf|الخليج|Hungerstation|هنقرستيشن|Saudia|DHL|دي إتش إل/, 4],
    [/Careem|كريم|Payroll|رواتب|Al Safi|الصافي|Online store|المتجر/, 5],
  ];
  const companyTint = (name) => (TINTS.find(([names]) => names.test(name || "")) || [0, 1])[1];

  function leadingNode(leading, title) {
    if (!leading) return null;
    if (leading.initials) {
      const avatar = el("span", "list-avatar", leading.initials);
      avatar.dataset.tone = String(leading.tone || companyTint(title));
      avatar.setAttribute("aria-hidden", "true");
      return avatar;
    }
    const tile = el("span", "list-tile");
    const glyph = icon(leading.icon || "cards");
    if (glyph) tile.append(glyph);
    tile.setAttribute("aria-hidden", "true");
    return tile;
  }

  /* The dots and the digits of a card or an account move to a new line together. */
  function subtitleNode(text) {
    const node = el("span", "list-subtitle");
    String(text).split(/((?:SA\d+ )?\u200e?••+ \d+)/).forEach((part) => node.append(part.includes("••") ? el("span", "list-number", part) : part));
    return node;
  }

  function createListItem(options = {}) {
    const specimen = Boolean(options.state);
    const interactive = Boolean(options.onClick || options.href) || specimen;
    const tag = options.href ? "a" : interactive ? "button" : "div";
    const row = el(tag, "list-item");
    if (tag === "button") row.type = "button";
    if (options.href) row.href = options.href;
    if (options.key) row.dataset.key = options.key;
    row.dataset.lines = String(1 + (options.subtitle ? 1 : 0) + (options.meta ? 1 : 0));
    if (options.density) row.dataset.density = options.density;
    const selected = Boolean(options.selected || options.state === "selected");
    if (selected) {
      row.dataset.selected = "true";
      if (tag === "button") row.setAttribute("aria-pressed", "true");
    }
    if (options.disabled || options.state === "disabled") {
      if (tag === "button") row.disabled = true;
      row.setAttribute("aria-disabled", "true");
    }
    if (specimen) {
      row.dataset.state = options.state;
      row.tabIndex = -1;
    }
    if (options.onClick && !specimen) row.addEventListener("click", options.onClick);

    const lead = options.leadingNode || leadingNode(options.leading, options.title);
    if (lead) row.append(lead);

    const copy = el("span", "list-copy");
    copy.append(el("span", "list-title", options.title));
    if (options.subtitle) copy.append(subtitleNode(options.subtitle));
    if (options.meta) copy.append(el("span", "list-meta", options.meta));
    row.append(copy);

    if (options.side) row.append(options.side);
    else if (options.value) row.append(el("span", "list-value", options.value));
    else if (options.status && window.createBadge) row.append(createBadge({ label: options.status.label, tone: options.status.tone, variant: "subtle", size: "sm" }));
    else if (options.amount !== undefined) row.append(createAmount(options.amount, { size: "s", masked: options.masked, maskedLabel: options.maskedLabel }));

    const trailing = options.trailing || (selected ? "check" : interactive && !options.end ? "chevron" : "none");
    if (trailing === "chevron") {
      const glyph = icon("chevron-right");
      if (glyph) {
        const end = el("span", "list-trailing");
        end.dataset.kind = trailing;
        end.append(glyph);
        row.append(end);
      }
    }
    if (trailing === "check") {
      /* The same checked box as Product row Selected=On; the row itself is the control. */
      const mark = el("span", "list-check");
      mark.setAttribute("aria-checked", "true");
      mark.setAttribute("aria-hidden", "true");
      mark.append(icon("check"));
      row.append(mark);
    }
    const end = options.end || options.action;
    if (!end) return row;
    const cell = el("div", "list-with-end");
    cell.append(row, end);
    return cell;
  }

  function createTransactionRow(options = {}) {
    const flow = options.flow || "out";
    const compact = options.density === "compact";
    const side = el("span", "list-side");
    const kind = flow === "declined" ? "muted" : flow === "in" ? "credit" : "plain";
    side.append(createAmount(flow === "in" ? Math.abs(options.amount) : -Math.abs(options.amount), {
      signed: true,
      kind,
      size: compact ? "xs" : "s",
      masked: options.masked,
      maskedLabel: options.maskedLabel,
      currency: options.currency,
    }));
    const showStatus = options.status && (!compact || flow === "declined");
    if (showStatus && window.createBadge) {
      side.append(createBadge({ label: options.status.label, tone: options.status.tone, variant: "subtle", size: "sm", icon: Boolean(options.status.icon) }));
    }
    const row = createListItem({
      ...options,
      title: options.merchant,
      subtitle: compact ? "" : options.detail,
      leading: options.icon ? { icon: options.icon, tone: options.tone } : { initials: options.initials || initials(options.merchant), tone: options.tone },
      side,
      trailing: "none",
      density: compact ? "compact" : "default",
    });
    (row.classList.contains("list-item") ? row : row.querySelector(".list-item")).dataset.flow = flow;
    return row;
  }

  /* The letters of a company, the same on every page. English shows two: the first of two words, or the start of one word. SHORT holds the names that show other letters.
     Arabic letters join up in pairs, so an Arabic name shows one letter, the first of the real name: without the article or the word for company. */
  const SHORT = { STC: "ST", Payroll: "PR", Almarai: "AS", Jarir: "JB", Nour: "NT" };
  function initials(name, lang) {
    const text = String(name || "");
    if (lang === "ar" && /STC|إس تي سي/.test(text)) return "س";
    if (/^[\u0600-\u06ff]/.test(text)) return /STC|إس تي سي/.test(text) ? "س" : text.replace(/^شركة\s+/, "").replace(/^ال/, "")[0];
    const words = text.split(/[\s·]+/).filter(Boolean);
    if (SHORT[words[0]] && (words.length === 1 || /^(STC|Payroll)$/.test(words[0]))) return SHORT[words[0]];
    return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] || "").slice(0, 2)).toUpperCase();
  }

  function createListHeader(options = {}) {
    const head = el("div", "list-header");
    head.setAttribute("role", "heading");
    head.setAttribute("aria-level", String(options.level || 3));
    if (options.sticky) head.dataset.sticky = "true";
    head.append(el("span", "list-header-label", options.label));
    if (typeof options.total === "number") head.append(createAmount(options.total, { kind: "muted", size: "xs", signed: options.total < 0 }));
    return head;
  }

  function createDetailRow(options = {}) {
    const style = options.style || "text";
    const row = el("div", "list-detail");
    row.dataset.style = style;
    const label = el("dt", "list-detail-label", options.label);
    const value = el("dd", "list-detail-value");
    if (style === "amount" || style === "total") value.append(createAmount(Number(options.value), { size: style === "total" ? "m" : "s", signed: options.signed, kind: options.kind }));
    else value.append(options.value ?? "");
    row.append(label, value);
    return row;
  }

  function createDetails(rows) {
    const list = el("dl", "list-details");
    rows.forEach((row) => list.append(row.nodeType ? row : createDetailRow(row)));
    return list;
  }

  function createList(options = {}) {
    const list = el("ul", "list");
    list.setAttribute("role", "list");
    if (options.label) list.setAttribute("aria-label", options.label);
    if (options.divided) list.dataset.divided = "true";
    (options.items || []).forEach((item, index) => {
      if (item.classList && item.classList.contains("list-header")) {
        const cell = el("li", "list-cell");
        cell.dataset.kind = "header";
        cell.append(item);
        list.append(cell);
        return;
      }
      const cell = el("li", "list-cell");
      cell.style.setProperty("--list-order", String(Math.min(index, 4)));
      cell.append(item);
      list.append(cell);
    });
    return list;
  }

  /* The Loading component's list-row skeleton (Figma Skeleton, Shape=List row), so there is one skeleton. */
  function createListSkeleton(options = {}) {
    const list = el("div", "list");
    list.setAttribute("role", "status");
    list.setAttribute("aria-label", options.label || "Loading");
    for (let index = 0; index < (options.rows || 4); index += 1) list.append(window.createSkeleton({ shape: "list-row" }));
    return list;
  }

  /* Person glyph drawn from the Figma "icon / Users / user" paths (two tone: head primary, body secondary).
     The vendored icon set only has the multi-person glyphs. */
  const PERSON = [
    ["avatar-user-head", "M11.9066 5.24963C11.9064 3.64472 10.6046 2.34375 8.99963 2.34375C7.39485 2.34395 6.09395 3.64485 6.09375 5.24963C6.09375 6.85459 7.39472 8.15642 8.99963 8.15662C10.6047 8.15662 11.9066 6.85471 11.9066 5.24963ZM13.5941 5.24963C13.5941 7.78669 11.5367 9.84412 8.99963 9.84412C6.46274 9.84392 4.40625 7.78657 4.40625 5.24963C4.40645 2.71287 6.46287 0.656448 8.99963 0.65625C11.5366 0.65625 13.5939 2.71274 13.5941 5.24963Z"],
    ["avatar-user-body", "M14.5986 16.5004C14.5986 14.2176 12.2593 12.0938 9 12.0938C5.74079 12.0938 3.40137 14.2176 3.40137 16.5004C3.40117 16.9662 3.02349 17.3441 2.55762 17.3441C2.09175 17.3441 1.71407 16.9662 1.71387 16.5004C1.71387 12.9782 5.14931 10.4063 9 10.4062C12.8507 10.4062 16.2861 12.9782 16.2861 16.5004C16.2859 16.9662 15.9083 17.3441 15.4424 17.3441C14.9766 17.344 14.5988 16.9661 14.5986 16.5004Z"],
  ];

  function personGlyph() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 18 18");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("hala-icon", "avatar-user");
    PERSON.forEach(([name, d]) => {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("class", name);
      path.setAttribute("d", d);
      svg.append(path);
    });
    return svg;
  }

  /* type: "initials" (default) | "icon" | "image" (photo placeholder) | "logo" (company mark).
     badge: "online" | "offline" | "selected" | a number. The badge stays bottom right in both languages. */
  function createAvatar(options = {}) {
    const type = options.type || "initials";
    const node = el("span", "list-avatar", type === "initials" ? options.initials || "" : "");
    node.dataset.tone = type === "logo" ? "none" : String(options.tone || (type === "image" ? 5 : 1));
    if (type !== "initials") {
      node.dataset.type = type;
      const glyph = type === "logo" ? icon("landmark") : personGlyph();
      if (glyph) node.append(glyph);
    }
    if (options.size) node.dataset.size = options.size;
    const badge = options.badge;
    if (badge === "selected") {
      const mark = el("span", "list-avatar-check");
      const glyph = icon("check");
      if (glyph) mark.append(glyph);
      node.append(mark);
    } else if (window.createBadge && typeof badge === "number") {
      node.append(window.createBadge({ variant: "count", tone: "count", size: "sm", value: badge, ring: true }));
    } else if (window.createBadge && (badge === "online" || badge === "offline")) {
      node.append(window.createBadge({ variant: "presence", tone: badge, size: "sm" }));
    }
    if (options.label) {
      node.setAttribute("role", "img");
      node.setAttribute("aria-label", options.label);
    } else {
      node.setAttribute("aria-hidden", "true");
    }
    return node;
  }

  function createIconTile(options = {}) {
    const tile = el("span", "list-tile");
    if (options.size) tile.dataset.size = options.size;
    if (options.tone) tile.dataset.tone = options.tone;
    const glyph = icon(options.icon || "cards", ["inline", "nav", "feature"].includes(options.size) ? options.size : "default");
    if (glyph) tile.append(glyph);
    tile.setAttribute("aria-hidden", "true");
    return tile;
  }

  function createTransactionDetail(options = {}) {
    const flow = options.flow || "out";
    const root = el("div", "list-tx-detail");
    const hero = el("div", "list-tx-hero");
    const avatar = el("span", "list-avatar", options.initials || initials(options.merchant));
    avatar.dataset.tone = String(options.tone || companyTint(options.merchant));
    avatar.dataset.size = "l";
    avatar.setAttribute("aria-hidden", "true");
    hero.append(avatar, el("strong", "list-tx-name", options.merchant));
    hero.append(createAmount(flow === "in" ? Math.abs(options.amount) : -Math.abs(options.amount), { signed: true, size: "l", kind: flow === "declined" ? "muted" : flow === "in" ? "credit" : "plain" }));
    if (options.status && window.createBadge) hero.append(createBadge({ label: options.status.label, tone: options.status.tone, variant: "subtle", icon: true }));
    root.append(hero, createDetails(options.details || []));
    if (options.actions && window.createButton) {
      const actions = el("div", "list-tx-actions");
      actions.append(
        createButton({ label: options.actions[0], variant: "secondary", size: "lg" }),
        createButton({ label: options.actions[1], variant: "ghost", size: "lg" }),
      );
      root.append(actions);
    }
    return root;
  }

  function productImage(size) {
    const image = el("span", "list-image");
    image.dataset.size = size;
    const placeholder = el("span", "list-image-mark");
    const glyph = icon("box");
    if (glyph) placeholder.append(glyph);
    image.append(placeholder);
    image.setAttribute("aria-hidden", "true");
    return image;
  }

  /* The quantity pill. Without a min, one shows the bin and calls onRemove. */
  function stepper(options) {
    const root = el("span", "list-stepper");
    root.dataset.surface = options.surface === "raised" ? "raised" : "sunken";
    root.setAttribute("role", "group");
    const min = options.min;
    const max = options.max ?? Infinity;
    const ar = options.lang === "ar";
    let count = options.quantity ?? min ?? 1;
    root.setAttribute("aria-label", options.label || (ar ? "الكمية" : "Quantity"));
    const make = (className, label) => {
      const button = el("button", className);
      button.type = "button";
      button.setAttribute("aria-label", label);
      return button;
    };
    const less = make("list-step", ar ? "أقل" : "Decrease");
    const value = el("span", "list-step-count");
    value.setAttribute("aria-live", "polite");
    const more = make("list-step list-step-more", ar ? "أكثر" : "Increase");
    more.append(icon("plus"));
    const paint = () => {
      value.textContent = String(count);
      const bin = min === undefined && count <= 1;
      less.replaceChildren(icon(bin ? "trash-2" : "minus"));
      less.setAttribute("aria-label", bin ? (ar ? "إزالة" : "Remove") : (ar ? "أقل" : "Decrease"));
      less.disabled = min !== undefined && count <= min;
      more.disabled = count >= max;
    };
    const change = (next) => {
      count = next;
      paint();
      options.onChange?.(count);
    };
    less.addEventListener("click", () => {
      if (min === undefined && count <= 1) options.onRemove?.();
      else change(count - 1);
    });
    more.addEventListener("click", () => change(count + 1));
    paint();
    root.append(less, value, more);
    return root;
  }

  function createProductRow(options = {}) {
    const kind = options.kind === "cart" ? "cart" : "select";
    const row = el("div", "list-product");
    row.dataset.kind = kind;
    if (kind === "select") {
      const box = el("button", "list-check");
      box.type = "button";
      box.setAttribute("role", "checkbox");
      box.setAttribute("aria-label", options.name);
      const paint = (on) => {
        box.setAttribute("aria-checked", String(on));
        row.dataset.selected = String(on);
        box.replaceChildren(...(on ? [icon("check")] : []));
      };
      box.addEventListener("click", () => paint(box.getAttribute("aria-checked") !== "true"));
      paint(Boolean(options.selected));
      row.append(box);
    }
    row.append(productImage("row"));
    const copy = el("span", "list-copy");
    copy.append(el("span", "list-title", options.name));
    if (options.sub) copy.append(el("span", "list-subtitle", options.sub));
    if (options.unitPrice !== undefined) {
      const unit = el("span", "list-unit");
      unit.append(createAmount(options.unitPrice, { size: "xs" }), el("span", "", options.unitLabel || (options.lang === "ar" ? "للحبة" : "each")));
      copy.append(unit);
    }
    row.append(copy);
    const side = el("span", "list-side");
    const price = el("span", "list-price");
    if (options.oldPrice !== undefined) {
      const old = createAmount(options.oldPrice, { size: "xs", kind: "muted" });
      old.classList.add("list-old");
      price.append(old);
    }
    price.append(createAmount(options.price, { size: "s" }));
    side.append(price);
    if (options.status && window.createBadge) side.append(createBadge({ label: options.status.label, tone: options.status.tone, variant: "subtle", size: "sm" }));
    if (kind === "cart") side.append(stepper({ surface: "sunken", quantity: options.quantity, lang: options.lang }));
    row.append(side);
    return row;
  }

  function createProductCard(options = {}) {
    const state = options.state || "default";
    const ar = options.lang === "ar";
    const card = el("div", "list-product-card");
    card.dataset.state = state;
    const media = el("div", "list-media");
    media.append(productImage("card"));
    if (state === "cart") media.append(stepper({ surface: "raised", quantity: options.quantity, lang: options.lang }));
    else if (state === "unavailable") {
      if (window.createBadge) media.append(createBadge({ label: ar ? "غير متاح" : "Unavailable", tone: "draft", variant: "subtle", size: "sm" }));
    } else {
      const add = el("button", "list-step list-step-more list-add");
      add.type = "button";
      add.setAttribute("aria-label", `${ar ? "إضافة" : "Add"} ${options.name}`);
      add.append(icon("plus"));
      media.append(add);
    }
    const info = el("div", "list-product-info");
    info.append(el("span", "list-product-name", options.name));
    if (options.sub) info.append(el("span", "list-subtitle", options.sub));
    info.append(createAmount(options.price, { size: "s", kind: state === "unavailable" ? "muted" : "plain" }));
    card.append(media, info);
    return card;
  }

  window.createTransactionDetail = createTransactionDetail;
  window.createProductRow = createProductRow;
  window.createProductCard = createProductCard;
  window.createQuantityStepper = (options = {}) => stepper(options);
  window.createList = createList;
  window.createListItem = createListItem;
  window.companyTint = companyTint;
  window.companyInitials = initials;
  window.createTransactionRow = createTransactionRow;
  window.createListHeader = createListHeader;
  window.createDetailRow = createDetailRow;
  window.createDetails = createDetails;
  window.createListSkeleton = createListSkeleton;
  /* Copy with "SAR 25,000.00" in it, drawn with the Riyal sign. Returns the text when there is no amount. */
  function createMoneyText(text, options = {}) {
    const parts = String(text).split(/SAR\s?([\d•][\d,•]*(?:\.[\d•]+)?)/);
    if (parts.length === 1) return text;
    const out = document.createDocumentFragment();
    parts.forEach((part, index) => {
      if (index % 2) {
        const node = createAmount(0, { size: options.size || "xs" });
        node.querySelector(".list-digits").textContent = part;
        node.setAttribute("aria-label", `${part} Saudi riyals`);
        out.append(node);
      } else if (part) out.append(part);
    });
    return out;
  }

  window.createAmount = createAmount;
  window.createMoneyText = createMoneyText;
  window.createAvatar = createAvatar;
  window.createIconTile = createIconTile;
})();
