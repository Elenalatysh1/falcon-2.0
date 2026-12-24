/* Bank card docs page: the live examples of the Usage tab and the figures of Overview and Specs.
   Load after components/cards and specimens.js, before studio.js. */
(function () {
  const page = document.querySelector('[data-page="card"]');
  if (!page || !window.createCardDetails || !window.createAddCard) return;
  const { el, lines } = window.halaSpecimens;

  const DEMO_BINS = ["588845", "440647", "446404", "457865", "968208", "636120", "417633", "468540", "529415", "543357"];
  const networkOf = (digits) => cardNetworkOf(digits, DEMO_BINS);
  const SECRET = {
    en: { number: "4847 2911 0283 3399", expiry: "08/29", cvv: "482", name: "SARA AL OTAIBI" },
    ar: { number: "4847 2911 0283 3399", expiry: "08/29", cvv: "482", name: "SARA AL OTAIBI" },
  };
  const T = {
    en: { details: "Card details", add: "Add card", accept: "We accept", limit: "Monthly limit", status: "Status", active: "Active", type: "Type", digital: "Digital", notifications: "Notifications", of: "of", frozen: "Frozen" },
    ar: { details: "تفاصيل البطاقة", add: "إضافة بطاقة", accept: "نقبل", limit: "الحد الشهري", status: "الحالة", active: "نشطة", type: "النوع", digital: "رقمية", notifications: "الإشعارات", of: "من", frozen: "مجمّدة" },
  };
  const scroll = document.querySelector(".docs-scroll");
  const modes = { theme: scroll?.dataset.theme || "light", platform: scroll?.dataset.platform || "ios" };
  const painters = [];

  const mount = (name) => page.querySelector(`[data-bc="${name}"]`);
  const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
  const mark = (network, surface) => createNetworkMark({ network, surface: surface || "auto" });

  const group = (title, ...content) => {
    const node = el("div", "bcard-group");
    node.append(el("h3", "bcard-group-title", title), ...content);
    return node;
  };

  const scope = (node, lang) => {
    node.lang = lang;
    node.dir = lang === "ar" ? "rtl" : "ltr";
    return node;
  };

  function luhnEnd(base) {
    for (let digit = 0; digit < 10; digit += 1) {
      const sum = [...`${base}${digit}`].reverse().reduce((total, char, index) => {
        const value = Number(char) * (index % 2 ? 2 : 1);
        return total + (value > 9 ? value - 9 : value);
      }, 0);
      if (sum % 10 === 0) return `${base}${digit}`;
    }
    return base;
  }

  const SAMPLES = {
    mada: { number: luhnEnd("440647123456789"), name: "Sara Al Otaibi", expiry: "08/29" },
    visa: { number: luhnEnd("411111111111111"), name: "Sara Al Otaibi", expiry: "08/29" },
    mastercard: { number: luhnEnd("542523310001000"), name: "Sara Al Otaibi", expiry: "08/29" },
    wrong: { number: "4406471234567899", name: "Sara Al Otaibi", expiry: "08/29" },
  };

  /* ---------- Screens, shared with the studio phone ---------- */

  function details(lang, platform, product = "purchase") {
    const t = T[lang];
    const body = scope(el("div", "bcard-screen"), lang);
    const card = createCardDetails({
      product,
      last4: "3399",
      lang,
      platform,
      authenticate: () => wait(1100).then(() => true),
      load: () => Promise.resolve(SECRET[lang]),
    });
    body.append(card, createDetails([
      { label: t.type, value: t.digital },
      { label: t.limit, value: 20000, style: "amount" },
      { label: t.status, value: t.active },
    ]));
    return body;
  }

  function add(lang, sample) {
    const body = scope(el("div", "bcard-screen"), lang);
    const form = createAddCard({ lang, networkOf });
    if (sample) form.fill(SAMPLES[sample]);
    body.append(form);
    return body;
  }

  function accepted(lang, networks = ["mada", "visa", "mastercard"], small) {
    const box = scope(el("div", "bcard-accept"), lang);
    const marks = el("div", "bcard-marks");
    networks.forEach((network) => {
      const item = el("span", "bcard-mark");
      if (network === small) item.dataset.small = "true";
      item.append(mark(network));
      marks.append(item);
    });
    box.append(el("strong", "", T[lang].accept), marks);
    return box;
  }

  const CARDS = {
    en: [
      { name: "Purchase card", holder: "Sara Al Otaibi", last4: "3399", product: "purchase", spent: 12000, limit: 20000 },
      { name: "Marketing ads", holder: "Omar Bakr", last4: "2086", product: "cash", spent: 4400, limit: 5000 },
      { name: "Operations", holder: "Sara Al Qahtani", last4: "7731", product: "corporate", spent: 600, limit: 3000, frozen: true },
    ],
    ar: [
      { name: "بطاقة المشتريات", holder: "سارة العتيبي", last4: "3399", product: "purchase", spent: 12000, limit: 20000 },
      { name: "إعلانات التسويق", holder: "عمر بكر", last4: "2086", product: "cash", spent: 4400, limit: 5000 },
      { name: "العمليات", holder: "سارة القحطاني", last4: "7731", product: "corporate", spent: 600, limit: 3000, frozen: true },
    ],
  };

  /* cards: other cards for the list, with the names of CARDS. */
  function cardList(lang, cards = CARDS[lang]) {
    const t = T[lang];
    const list = scope(el("ul", "bcard-list"), lang);
    list.setAttribute("role", "list");
    cards.forEach((card) => {
      const item = el("li", "bcard-list-item");
      const scheme = window.PAYMENT_CARD_PRODUCTS[card.product].scheme;
      const side = el("span", "bcard-list-side");
      if (card.frozen) side.append(createBadge({ label: t.frozen, tone: "info", variant: "subtle", size: "sm" }));
      else {
        const limit = el("span", "bcard-list-limit");
        limit.append(`${t.of} `, createAmount(card.limit, { size: "xs", kind: "muted", whole: true }));
        side.append(createAmount(card.spent, { size: "s", whole: true }), limit);
      }
      const ratio = (card.spent / card.limit) * 100;
      const bar = createProgressBar({ value: ratio, size: "s", tone: card.frozen ? "neutral" : ratio >= 80 ? "warning" : "brand", label: card.name });
      const row = createListItem({
        title: card.name,
        subtitle: card.holder,
        leadingNode: createCardMini({ product: card.product, size: "m" }),
        side,
      });
      const ending = el("bdi", "bcard-ending", `${scheme} `);
      ending.dir = "ltr";
      ending.append(el("span", "", `•• ${card.last4}`));
      row.querySelector(".list-subtitle").replaceChildren(el("span", "bcard-holder", card.holder), el("span", "", " · "), ending);
      item.append(row, bar);
      list.append(item);
    });
    return list;
  }

  /* Figma phone bar: back, title, bell. */
  function bell(frame, lang) {
    const bar = frame.querySelector(".studio-appbar");
    if (!bar) return frame;
    const ios = frame.dataset.platform === "ios";
    const button = createButton({ variant: ios ? "glass" : "ghost", size: "sm", icon: "notifications", iconOnly: true, ariaLabel: T[lang].notifications });
    button.tabIndex = -1;
    if (ios) bar.lastElementChild.replaceWith(button);
    else bar.append(button);
    frame.querySelector(".studio-body").classList.add("bcard-body");
    return frame;
  }

  function phone(lang, title, node) {
    const host = el("div", "bcard-phone");
    painters.push(() => {
      const platform = modes.platform === "android" ? "android" : "ios";
      host.replaceChildren(bell(window.halaStudio.device({ lang, platform, theme: modes.theme }, null, () => ({ title: T[lang][title], node: node(lang, platform) })), lang));
    });
    return host;
  }

  function phones(title, node) {
    const row = el("div", "bcard-phones");
    row.append(phone("en", title, node), phone("ar", title, node));
    return row;
  }

  /* ---------- Usage ---------- */

  function fillReveal() {
    const { table } = window.halaStudio;
    const web = el("div", "bcard-two");
    ["en", "ar"].forEach((lang) => web.append(createCardDetails({
      product: "expense",
      last4: "3399",
      lang,
      authenticate: () => wait(1100).then(() => true),
      load: () => Promise.resolve(SECRET[lang]),
    })));
    mount("reveal").append(
      group("In the app", phones("details", (lang, platform) => details(lang, platform))),
      group("On the web", web),
      group("Who sees what", table(["Who", "What they see"], [
        ["Everyone", "Last 4 digits only."],
        ["Cardholder", "Full number, expiry and CVV after Face ID, fingerprint or PIN, for 30 seconds or until the app goes to the background."],
        ["Staff", "The BIN (the first digits) and the last 4. Never the full number, expiry or CVV."],
      ])),
      group("How the number is written", table(["Part", "Rule"], [
        ["Groups", "Four digits, then a space: 4847 2911 0283 3399. Copying takes the digits without the spaces."],
        ["Direction", "Left to right, also on an Arabic screen."],
        ["Copy", "One button per field. Never one button for the whole card."],
      ])),
    );
  }

  function fillAdd() {
    const { table } = window.halaStudio;
    const host = mount("add");
    const samples = el("div", "bcard-samples");
    const screens = phones("add", (lang) => add(lang));
    [["mada, also Visa", "mada"], ["Visa", "visa"], ["Mastercard", "mastercard"], ["Mistyped", "wrong"]].forEach(([label, key]) => {
      const button = createButton({ label, variant: "secondary", size: "sm" });
      button.addEventListener("click", () => screens.querySelectorAll(".pay-add").forEach((form) => form.fill({ cvv: "", ...SAMPLES[key] })));
      samples.append(button);
    });
    host.append(
      group("Fill with a sample", samples, screens),
      group("How the number is read", table(["Step", "Rule"], [
        ["Network", "The first digits name the network. A mada BIN wins when the card is also Visa or Mastercard."],
        ["Ranges", "Visa starts with 4. Mastercard starts with 51 to 55 or 2221 to 2720. mada comes from a list of BINs."],
        ["Check", "The last digit is a Luhn check. It catches a mistyped digit before anything is sent."],
        ["Preview", "Starts as the Add a card placeholder, becomes the card once the network is known, and turns to the details side while the CVV is typed."],
        ["Button", "Disabled until the number, name, expiry and CVV are all valid."],
        ["Demo BINs", `${DEMO_BINS.join(" · ")}. For these examples only: production uses the BIN table from the card processor.`],
      ])),
      group("After Add card: 3-D Secure", table(["Part", "Rule"], [
        ["Top of the page", "Hala logo top-left and the mada secure mark top-right."],
        ["Content", "Merchant, date and time, amount and last 4 digits, then the one-time code with a resend timer and Cancel."],
      ])),
    );
  }

  function fillNetworks() {
    const { table } = window.halaStudio;
    const art = el("div", "bcard-three");
    [
      ["Visa on dark art", "White mark.", { product: "purchase" }],
      ["Visa on light art", "Visa Blue mark.", { product: "expense" }],
      ["mada on light colour art", "Black mark: its green bar would vanish.", { product: "cash" }],
    ].forEach(([title, text, card]) => art.append(figure(createPaymentCard(card), title, text)));
    mount("networks").append(
      group("Accepted networks", lines([
        ["English", accepted("en")],
        ["Arabic", accepted("ar")],
      ])),
      group("Never", lines([
        ["mada in the middle", accepted("en", ["visa", "mada", "mastercard"])],
        ["mada smaller", accepted("en", ["mada", "visa", "mastercard"], "mada")],
      ])),
      group("When marks share a row", table(["Topic", "Rule"], [
        ["Order", "mada first in the reading direction: leftmost in English, rightmost in Arabic. Never between two other options."],
        ["Size", "Every mark the same height, --size-network-mark. mada is never smaller, and Visa and Mastercard are equal to each other."],
        ["Treatment", "The same colour treatment for every mark. If one is in colour, all are."],
        ["Steering", "Don't push people toward one network. Visa asks for equal prominence and no steering."],
        ["Text only", "If marks are written as text, each name gets the same weight: mada, Visa, Mastercard."],
      ])),
      group("On the card art", art),
    );
  }

  function figure(node, title, text, extra) {
    const item = el("figure", "bcard-figure");
    const caption = el("figcaption");
    caption.append(el("strong", "", title), el("span", "", text));
    if (extra) caption.append(extra);
    item.append(node, caption);
    return item;
  }

  function fillStates() {
    const host = el("div", "bcard-states");
    [
      ["inactive", "Not activated", "Arrived or created. Needs a one-time code and a PIN.", "Activate card"],
      ["active", "Active", "Ready to use. No badge on the card or in lists.", "Freeze"],
      ["frozen", "Frozen", "Paused by the holder or an admin.", "Unfreeze"],
      ["locked", "Locked", "Three wrong PINs. Unlock in the app.", "Reset PIN"],
      ["shipped", "Shipped", "The physical card is on the way.", "Track"],
      ["expired", "Expired", "Past its expiry date. A new card is ordered by itself.", "See new card"],
      ["cancelled", "Cancelled", "Closed for good. Stays 90 days in the history.", "Remove from list"],
      ["replaced", "Replaced", "Lost or damaged. The new card has new digits.", "Go to new card"],
    ].forEach(([state, name, text, action]) => {
      const next = el("span", "bcard-next");
      next.append("Action: ", el("b", "", action));
      host.append(figure(createPaymentCard({ product: "purchase", state }), name, text, next));
    });
    const arabic = el("div", "bcard-states");
    ["inactive", "frozen", "locked", "shipped", "expired", "cancelled", "replaced"].forEach((state) => arabic.append(createPaymentCard({ product: "purchase", state, lang: "ar" })));
    mount("states").append(host, group("Arabic: only the badge changes", arabic));
  }

  function fillLists() {
    const pair = el("div", "bcard-two");
    ["en", "ar"].forEach((lang) => {
      const box = el("div", "bcard-panel");
      box.append(cardList(lang));
      pair.append(box);
    });
    mount("list").append(pair);
  }

  function fillKinds() {
    const { table } = window.halaStudio;
    const pair = el("div", "bcard-two");
    const file = el("div", "bcard-preview");
    file.dataset.flat = "true";
    file.append(createPaymentCard({ product: "purchase" }));
    const live = el("div", "bcard-preview");
    live.append(createPaymentCard({ product: "purchase" }));
    pair.append(
      figure(file, "Wallet file", "The dashed line is the edge of the file."),
      figure(live, "In-app card", "The card people see in Hala."),
    );
    mount("kinds").append(pair, table(["", "Wallet file", "In-app card"], [
      ["For", "Apple Pay, Google Pay, and Visa and Mastercard review", "Cards tab, card details, payment pickers"],
      ["Made as", "PNG, 1536 × 969 px, landscape, full colour", "createPaymentCard, with live text over the art"],
      ["Corners", "Square. The wallet rounds them", "var(--radius-card): 16 on Full, 12.6 on Medium"],
      ["Style", "Flat. No shading, 3D, emboss or photos", "The same art"],
      ["On the art", "Logo, product line, network mark, product identifier", "The same, plus last 4 and card type"],
      ["Outside the card", "Nothing", "Name, nickname, limits and actions"],
    ]));
  }

  const brands = {
    mada: {
      label: "mada",
      source: ["mada Branding Guidelines, e-commerce V03", "https://ai.paytabs.com/wp-content/uploads/2017/05/mada-Branding-Guidelines-English-V03.pdf"],
      colors: "Reference colours from the guideline artwork, not part of the HALA DNA palette: blue #00A0DD, green #81BD41, black #221F20.",
      files: [["Colour, black wordmark", "light"], ["Colour, white wordmark", "dark"]],
      clear: [1, "⅓ of the logo width on every side"],
      minimum: ["calc(var(--size-mada-min) / 3)", "60 px wide"],
      groups: [
        ["The mark", [
          ["Artwork", "One logo for every format and language. English, Arabic and vertical layouts use the same approved master artwork."],
          ["Proportion", "3 to 1, width to height. Bilingual, so it never mirrors in Arabic."],
          ["Colour", "Colour logo with black wordmark on light. Colour logo with white wordmark on dark."],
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
          ["Mark", "mada secure, English only. Colour with black wordmark on light, white wordmark on dark. Single colour: all white on dark or all black on light."],
          ["Minimum", "60 px, same as the main logo."],
        ]],
        ["In copy", [
          ["Name", "Always lowercase “mada”, even at the start of a sentence."],
          ["Product", "“mada card” or “mada debit card”. Never “mada account” or “mada credit”."],
        ]],
        ["Don't", [
          ["Box", "No white box behind the logo, even on a coloured background."],
          ["Shape", "Don't change the scale or spacing of its parts, its proportions, or rotate it other than 90°."],
          ["Style", "No effects, no recolour, no redraw."],
        ]],
      ],
    },
    visa: {
      label: "Visa",
      source: ["Visa Brand Center", "https://brand.visa.com/d/jRrXyxW9FN93/visa-brand-center#/-/home"],
      colors: "Reference colours, not part of the HALA DNA palette: Visa Blue #1434CB, Visa Yellow #FCC015 (never on the mark).",
      files: [["Visa Blue", "light"], ["White", "dark"]],
      clear: [0.5, "0.5X recommended, 0.25X minimum. X is the mark's height"],
      minimum: ["var(--size-visa-min)", "23 px high"],
      groups: [
        ["The mark", [
          ["Artwork", "The Visa Brand Mark is Visa's only mark. Use Visa-provided artwork only."],
          ["Colour", "Visa Blue, or White on dark. Black only when colour isn't possible and White lacks contrast. Online merchants show it in solid Visa Blue."],
          ["Clear space", "X is the height of the mark. Minimum 0.25X on every side, 0.5X recommended."],
          ["Minimum", "X = 23 px on screen, 6 mm in print. Payment screens may go smaller only if the mark stays legible and undistorted."],
        ]],
        ["On the card", [
          ["File", "Proportional to an ISO ID-1 card, 1536 × 969 px, in full colour."],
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
          ["Use", "Once per page, same size as the other marks, in colour if they are."],
          ["Clear space", "Half the height of the rectangle inside the badge."],
          ["Copy", "Optional “Learn more” link. Don't translate “Visa Secure”. No ™ symbol. Never use it as an acceptance mark."],
        ]],
        ["In copy", [
          ["Name", "“Visa” with a capital V. Never “VISA” in text."],
          ["Mark", "Never put the Brand Mark inside a sentence."],
        ]],
        ["Don't", [
          ["Shape", "Don't stretch, distort, rotate, mask, or change the spacing or drawing."],
          ["Style", "No recolour, Visa Yellow, effects, transparency or outline."],
        ]],
      ],
    },
    mastercard: {
      label: "Mastercard",
      source: ["Mastercard Branding Requirements", "https://www.mastercard.com/brandcenter/us/en/brand-requirements/mastercard.html"],
      colors: "Reference colours, not part of the HALA DNA palette: red #EB001B, orange #FF5F00, yellow #F79E1B.",
      files: [["Full colour on light", "light"], ["Full colour on dark", "dark"]],
      clear: [0.25, "¼ of one circle's width"],
      minimum: ["", "card image 36 px wide, 54 px for a replica. Shown: Card mini S, 48 wide"],
      groups: [
        ["The mark", [
          ["Artwork", "The Mastercard Symbol: the circles without the word. Card artwork comes from the Card Design Standards on Mastercard Connect."],
          ["Colour", "Full colour only. Positive artwork on light, reverse on dark. Greyscale or solid Brand Mark only when colour is impossible, and never on a card."],
          ["Clear space", "A quarter of the width of one circle."],
          ["Minimum", "Card image: 54 px wide for an exact replica, 36 px for a generic card."],
          ["Trademark", "™ and ® are optional. If used, keep them at the artwork size."],
        ]],
        ["On the card", [
          ["Must show", "The Mastercard Symbol on the visible side, sized and placed to match or exceed the physical card."],
          ["Never", "No chip, stripe, hologram, cardholder name, expiry, CVC 2, signature panel or card source info."],
          ["Number", "Last 4 digits next to the Symbol or the card. Hide every other digit."],
          ["Debit", "Debit and prepaid cards show the debit identifier where the region requires it."],
          ["Virtual card", "A card with no plastic needs the full number, CVC 2 and expiry on or beside it, and no chip. Hala shows them through Show details."],
          ["Frozen", "Grey back the whole card, mark included, and only if every card on screen gets the same treatment."],
        ]],
        ["In the app", [
          ["Stored card", "The Symbol or card image, plus the last 4, on every payment screen."],
          ["Tokenized", "The card image, not just the Symbol, on a neutral background."],
          ["When", "When adding, choosing and reviewing a card. The confirmation names the card used."],
          ["Others", "Parity in size, frequency, colour and location. Mastercard prefers first place, but in Saudi Arabia mada goes first."],
        ]],
        ["In copy", [
          ["Name", "“Mastercard”: capital M, lowercase c, one word, in the surrounding font."],
          ["Arabic", "English only, except Mastercard's authorized Arabic transliteration."],
          ["Program", "Include “Mastercard” in the program name, without “card”: “World Elite Mastercard”."],
          ["Samples", "Marketing images use the name Lee M. Cardholder and a number starting 541275 or 222100."],
        ]],
        ["Don't", [
          ["Style", "Don't recolour or outline it, or show it too small or at low resolution."],
          ["Word", "Don't put “mastercard” inside the circles, or use the grayscale Symbol without the word."],
          ["Text", "Don't use the Symbol in place of the word in a sentence."],
        ]],
      ],
    },
  };

  const glance = [
    ["Mark", "mada logo, one artwork for every language", "Visa Brand Mark", "Mastercard Symbol, the circles"],
    ["Colour", "Black wordmark on light, white on dark", "Visa Blue, or White on dark", "Full colour only"],
    ["Clear space", "⅓ of the logo width", "0.25 × the mark's height", "¼ of one circle's width"],
    ["Minimum", "60 px wide", "23 px high", "Card image 36 px wide, 54 px for a replica"],
    ["On the card", "Confirm with Saudi Payments", "Top-left or top-right", "Visible side, as large as on the plastic card"],
    ["Order", "First", "Equal, no steering", "Parity"],
    ["In copy", "mada", "Visa", "Mastercard"],
    ["3-D Secure", "mada secure, top-right", "Visa Secure badge, once per page", "Not covered, confirm with Mastercard"],
  ];

  function file(caption, surface, content) {
    const item = el("figure", "bcard-file");
    const stage = el("div", "bcard-file-stage");
    stage.dataset.surface = surface;
    stage.append(content);
    item.append(stage, el("figcaption", "", caption));
    return item;
  }

  function brandFiles(key, brand) {
    const files = el("div", "bcard-files");
    brand.files.forEach(([caption, surface]) => files.append(file(caption, surface, mark(key, surface))));
    const space = el("span", "bcard-clear");
    space.style.setProperty("--clear", brand.clear[0]);
    space.append(mark(key, "light"));
    files.append(file(`Clear space: ${brand.clear[1]}`, "light", space));
    if (brand.minimum[0]) {
      const small = mark(key, "light");
      small.style.setProperty("--mark-height", brand.minimum[0]);
      files.append(file(`Minimum: ${brand.minimum[1]}`, "light", small));
    } else files.append(file(`Minimum: ${brand.minimum[1]}`, "light", createCardMini({ product: "purchase", size: "s" })));
    return files;
  }

  function fillBrands() {
    const { table } = window.halaStudio;
    const panel = el("div", "bcard-brand");
    const source = el("a", "bcard-source");
    source.target = "_blank";
    source.rel = "noopener";
    const paint = (key) => {
      const brand = brands[key];
      source.textContent = `${brand.source[0]} ↗`;
      source.href = brand.source[1];
      const grid = el("div", "bcard-brand-grid");
      brand.groups.forEach(([title, rows]) => {
        const block = el("section", "bcard-brand-group");
        const list = el("dl");
        rows.forEach(([name, value]) => list.append(el("dt", "", name), el("dd", "", value)));
        block.append(el("h4", "", title), list);
        grid.append(block);
      });
      panel.replaceChildren(brandFiles(key, brand), grid, el("p", "bcard-quiet", brand.colors));
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-label", `${brand.label} guidelines`);
    };
    const bar = el("div", "bcard-brand-bar");
    bar.append(createButtonGroup({
      kind: "segment",
      label: "Network",
      value: "mada",
      options: Object.entries(brands).map(([value, brand]) => ({ label: brand.label, value })),
      onChange: paint,
    }), source);
    paint("mada");
    mount("brands").append(
      group("At a glance", table(["", "mada", "Visa", "Mastercard"], [["File", mark("mada"), mark("visa"), mark("mastercard")], ...glance])),
      group("In full", bar, panel),
    );
  }

  /* ---------- Figures for Overview and Specs ---------- */

  function anatomy() {
    const parts = [
      ["Network mark", "Top-left, the official file, 24 high, 21 from the edges. Visa asks for an upper corner, so the mark shows when cards stack in a wallet.", 116, 33],
      ["Product identifier", "Visa only, under the mark in its colour: “Business” or “Platinum Business”.", 148, 59],
      ["Hala logo", "Top-right, in the artwork. Hurr cards have the Hurr mark there and HALA at the bottom right.", 214, 32],
      ["Product line", "Under the logo, in the logo colour.", 236, 58],
      ["Contactless", "Optional, off by default. On the right, 24 in the card text colour.", 280, 106],
      ["Last 4 digits", "Bottom-left, mono, after four dots. The only digits on the card.", 128, 182],
      ["Card type", "“Digital” or “Physical”, bottom-right, on the same line as the digits.", 260, 182],
    ];
    const root = el("div", "bcard-anatomy-grid");
    const stage = el("div", "bcard-stage");
    const holder = el("div", "bcard-anatomy");
    holder.append(createPaymentCard({ product: "platinum", tier: "Platinum Business", contactless: true }));
    const list = el("ol", "bcard-parts");
    parts.forEach(([name, text, x, y], index) => {
      const pin = el("span", "bcard-pin", String(index + 1));
      pin.style.setProperty("--x", x);
      pin.style.setProperty("--y", y);
      pin.setAttribute("aria-hidden", "true");
      holder.append(pin);
      const row = el("li");
      row.append(el("strong", "", name), el("span", "", text));
      row.addEventListener("pointerenter", () => { pin.dataset.active = "true"; });
      row.addEventListener("pointerleave", () => { delete pin.dataset.active; });
      list.append(row);
    });
    stage.append(holder);
    root.append(stage, list);
    return root;
  }

  function iso() {
    const frame = el("div", "bcard-iso");
    const width = el("span", "bcard-dim", "336");
    width.dataset.axis = "x";
    const height = el("span", "bcard-dim", "212");
    height.dataset.axis = "y";
    const body = el("div", "bcard-iso-card");
    const corner = el("span", "bcard-corner");
    corner.setAttribute("aria-hidden", "true");
    body.append(createPaymentCard({ product: "purchase" }), corner);
    frame.append(width, body, height, el("p", "bcard-iso-note", "Corner 16"));
    return frame;
  }

  function lineup() {
    const row = el("div", "bcard-lineup");
    [
      ["Full", "336 × 212", createPaymentCard({ product: "purchase" }), "full"],
      ["Medium", "264 × 167", createPaymentCard({ product: "cash", size: "medium" }), "medium"],
      ["Mini L", "120 × 76", createCardMini({ product: "expense", size: "l" })],
      ["Mini M", "88 × 56", createCardMini({ product: "platinum", size: "m" })],
      ["Mini S", "48 × 30", createCardMini({ product: "hurr-sadu", size: "s" })],
    ].forEach(([name, size, node, kind]) => {
      const item = figure(node, name, size);
      if (kind) item.dataset.kind = kind;
      row.append(item);
    });
    return row;
  }

  function stacked() {
    const pile = el("div", "bcard-pile");
    [["purchase", "3399"], ["cash", "2086"], ["platinum", "7731"]].forEach(([product, last4], index) => {
      const layer = el("div", "bcard-pile-card");
      layer.style.setProperty("--i", index);
      layer.append(createPaymentCard({ product, last4 }));
      pile.append(layer);
    });
    return pile;
  }

  function artFiles() {
    const shelf = el("div", "bcard-shelf");
    ["purchase", "expense", "corporate", "cash", "platinum", "sdb", "hurr-sadu", "hurr-najdi", "hurr-nafud", "hurr-asiri"].forEach((product) => {
      shelf.append(figure(createCardMini({ product, size: "l" }), window.PAYMENT_CARD_PRODUCTS[product].name, `${product}.svg`));
    });
    return shelf;
  }

  function ready() {
    window.halaStudio?.lightReset();
    fillReveal();
    fillAdd();
    fillNetworks();
    fillStates();
    fillLists();
    fillKinds();
    fillBrands();
    const paint = () => painters.forEach((draw) => draw());
    paint();
    document.addEventListener("docs:modes", (event) => {
      Object.assign(modes, { theme: event.detail.theme, platform: event.detail.platform });
      paint();
    });
  }
  window.halaBankCard = { samples: SAMPLES, networkOf, accepted, cardList, bell, anatomy, iso, lineup, stacked, artFiles };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
