/**
 * HALA DNA card patterns: Card details (reveal) and Add a card.
 * Load inputs.js, button.js and payment-cards.js before this script.
 *
 * createCardDetails({ product, last4, lang, platform, authenticate, load, seconds, ...createPaymentCard options })
 *   The card with Show details. authenticate() asks for Face ID or a PIN and returns a promise of true or false.
 *   load() then returns a promise of { number, expiry, cvv, name } from your server. Nothing is fetched before that.
 *   The details hide after seconds (30), when Hide is pressed, or when the page goes to the background.
 *   platform "web", "ios" or "android" names the check: passkey, Face ID or fingerprint. node.hideDetails() hides them from outside.
 * createAddCard({ lang, networkOf, onAdd })
 *   Live card preview over the form. networkOf(digits) returns "mada", "visa", "mastercard" or "".
 *   onAdd({ number, name, expiry, cvv }) runs when every field is valid. Send it to your card processor and never store the CVV.
 *   node.fill({ number, name, expiry, cvv }) writes the fields.
 * cardNetworkOf(digits, madaBins)
 *   mada first, from the list of mada BINs your processor gives you, then Visa and Mastercard by range.
 */
(function () {
  const COPY = {
    en: {
      hidden: (way) => `Details are hidden. ${way} to show them.`,
      left: (seconds) => `Hides in ${seconds} s. Only you can see this.`,
      shown: (seconds) => `Details shown. They hide in ${seconds} seconds.`,
      gone: "Details hidden",
      check: "Confirm it's you",
      way: { web: "Passkey or PIN", ios: "Face ID or PIN", android: "Fingerprint or PIN" },
      failed: "Could not show the details. Try again.",
      number: "Card number",
      name: "Name on card",
      expiry: "Expiry (MM/YY)",
      cvv: "CVV",
      add: "Add card",
      preview: "Add a card",
      yours: "Your new card",
      short: (left) => `${left} digits to go`,
      wrong: "Check the number for a mistyped digit",
      unknown: "Use a mada, Visa or Mastercard card",
      month: "Use a month from 01 to 12",
      date: "Write it like 08/29",
      past: "This card has expired",
      three: "3 digits",
      missing: "Write the name as it is on the card",
    },
    ar: {
      hidden: (way) => `التفاصيل مخفية. استخدم ${way} لإظهارها.`,
      left: (seconds) => `تختفي خلال ${seconds} ث. لا يراها غيرك.`,
      shown: (seconds) => `ظهرت التفاصيل، وتختفي خلال ${seconds} ثانية.`,
      gone: "التفاصيل مخفية",
      check: "أكّد هويتك",
      way: { web: "مفتاح المرور أو الرقم السري", ios: "بصمة الوجه أو الرقم السري", android: "بصمة الإصبع أو الرقم السري" },
      failed: "تعذّر إظهار التفاصيل. حاول مرة أخرى.",
      number: "رقم البطاقة",
      name: "الاسم على البطاقة",
      expiry: "الانتهاء (شهر/سنة)",
      cvv: "رمز الأمان",
      add: "إضافة البطاقة",
      preview: "أضف بطاقة",
      yours: "بطاقتك الجديدة",
      short: (left) => `الأرقام المتبقية: ${left}`,
      wrong: "تأكد من الرقم، قد يكون فيه خطأ",
      unknown: "استخدم بطاقة مدى أو Visa أو Mastercard",
      month: "اكتب شهراً من 01 إلى 12",
      date: "اكتبه بهذا الشكل: 08/29",
      past: "انتهت صلاحية هذه البطاقة",
      three: "3 أرقام",
      missing: "اكتب الاسم كما هو على البطاقة",
    },
  };
  /* The preview art of a card from another bank: mada on the colour art, the others on the dark art. */
  const PREVIEW = { mada: { product: "cash" }, visa: { product: "purchase" }, mastercard: { product: "purchase", scheme: "Mastercard" } };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function icon(name) {
    const set = window.halaIcons;
    const kebab = (set && set.catalog && set.catalog[name]) || name;
    const pascal = kebab.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
    if (!set || !set.icons[pascal]) return null;
    const svg = set.createElement(set.icons[pascal]);
    svg.classList.add("hala-icon");
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function luhn(digits) {
    let sum = 0;
    [...digits].reverse().forEach((char, index) => {
      let digit = Number(char);
      if (index % 2) digit = digit > 4 ? digit * 2 - 9 : digit * 2;
      sum += digit;
    });
    return sum % 10 === 0;
  }

  function cardNetworkOf(digits, madaBins = []) {
    if (madaBins.some((bin) => digits.startsWith(bin))) return "mada";
    if (digits.startsWith("4")) return "visa";
    const four = Number(digits.slice(0, 4));
    if (/^5[1-5]/.test(digits) || (digits.length >= 4 && four >= 2221 && four <= 2720)) return "mastercard";
    return "";
  }

  function flip(node) {
    node.dataset.motion = "flip";
    node.addEventListener("animationend", () => delete node.dataset.motion, { once: true });
  }

  function createCardDetails(options = {}) {
    const { lang = "en", platform = "web", seconds = 30, authenticate = () => Promise.resolve(true), load = () => Promise.resolve({}), ...card } = options;
    const copy = COPY[lang === "ar" ? "ar" : "en"];
    const way = copy.way[platform] || copy.way.web;
    const hidden = copy.hidden(way);
    const root = el("div", "pay-secure");
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    const stage = el("div", "pay-secure-stage");
    const note = el("p", "pay-secure-note", hidden);
    const said = el("span", "pay-said");
    said.setAttribute("role", "status");
    root.append(stage, note, said);
    let clock;
    let run = 0;

    const put = (node) => stage.replaceChildren(node);
    const front = () => window.createPaymentCard({ ...card, lang, onShowDetails: show });

    function hide(focus, text = hidden) {
      run += 1;
      clearInterval(clock);
      const open = root.dataset.open === "true";
      delete root.dataset.open;
      put(front());
      note.textContent = text;
      if (!open) return;
      flip(stage);
      said.textContent = copy.gone;
      if (focus) stage.querySelector(".pay-show")?.focus({ preventScroll: true });
    }

    async function show() {
      const mine = (run += 1);
      said.textContent = "";
      const veil = el("div", "pay-check");
      const face = icon({ ios: "face-id", android: "fingerprint" }[platform] || "lock");
      if (face) veil.append(face);
      veil.append(el("strong", "", copy.check), el("span", "", way));
      veil.setAttribute("role", "status");
      stage.append(veil);
      let details = null;
      let text = hidden;
      try {
        if (await authenticate()) details = await load();
      } catch (error) {
        text = copy.failed;
      }
      if (mine !== run) return;
      if (!details) {
        hide(false, text);
        stage.querySelector(".pay-show")?.focus({ preventScroll: true });
        return;
      }
      const held = stage.contains(document.activeElement) || document.activeElement === document.body;
      put(window.createPaymentCard({ ...card, lang, side: "details", details, onHide: () => hide(true) }));
      flip(stage);
      root.dataset.open = "true";
      if (held) stage.querySelector(".pay-hide")?.focus({ preventScroll: true });
      said.textContent = copy.shown(seconds);
      const end = Date.now() + seconds * 1000;
      const tick = () => {
        const left = Math.ceil((end - Date.now()) / 1000);
        if (left <= 0 || !root.isConnected) hide(stage.contains(document.activeElement));
        else note.textContent = copy.left(left);
      };
      tick();
      clock = setInterval(tick, 250);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && root.dataset.open === "true") hide(false);
    });
    root.hideDetails = () => hide(false);
    put(front());
    return root;
  }

  function createAddCard(options = {}) {
    const { lang = "en", networkOf = (digits) => cardNetworkOf(digits), onAdd } = options;
    const copy = COPY[lang === "ar" ? "ar" : "en"];
    const root = el("form", "pay-add");
    root.noValidate = true;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    const stage = el("div", "pay-add-stage");
    const entry = { number: "", name: "", expiry: "", cvv: "" };
    let face = "";

    const digits = () => entry.number.replace(/\D/g, "");
    const checks = {
      number(value, touched) {
        const raw = value.replace(/\D/g, "");
        const network = networkOf(raw);
        if (raw.length === 16 && network && luhn(raw)) return { ok: true };
        if (raw.length === 16) return { error: network ? copy.wrong : copy.unknown };
        return touched && raw ? { error: copy.short(16 - raw.length) } : {};
      },
      name(value, touched) {
        if (value.trim().length > 1) return { ok: true };
        return touched && value ? { error: copy.missing } : {};
      },
      expiry(value, touched) {
        const [month, year] = value.split("/").map(Number);
        if (value.length >= 2 && (month < 1 || month > 12)) return { error: copy.month };
        if (value.length < 5) return touched && value ? { error: copy.date } : {};
        const now = new Date();
        const last = new Date(2000 + year, month, 1);
        return last > now ? { ok: true } : { error: copy.past };
      },
      cvv(value, touched) {
        if (value.length === 3) return { ok: true };
        return touched && value ? { error: copy.three } : {};
      },
    };
    const shape = {
      number: (value) => value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 "),
      name: (value) => value,
      expiry(value, before) {
        const raw = value.replace(/\D/g, "").slice(0, 4);
        /* The slash comes by itself after the month, and goes with the digit before it. */
        if (raw.length === 2 && before.length === 3 && value.length === 2) return raw.slice(0, 1);
        return raw.length >= 2 ? `${raw.slice(0, 2)}/${raw.slice(2)}` : raw;
      },
      cvv: (value) => value.replace(/\D/g, "").slice(0, 3),
    };

    const fields = {};
    const field = (key, label, autocomplete, numeric) => {
      const node = window.createInput({
        label,
        inputMode: numeric ? "numeric" : undefined,
        validate: (value, { touched }) => {
          const { error } = checks[key](value, touched);
          return error ? { error } : {};
        },
        onChange(value) {
          const input = node.querySelector("input");
          const next = shape[key](value, entry[key]);
          if (input.value !== next) input.value = next;
          entry[key] = next;
          paint();
        },
      });
      const input = node.querySelector("input");
      input.autocomplete = autocomplete;
      input.name = autocomplete;
      if (numeric) input.dir = "ltr";
      fields[key] = node;
      return node;
    };

    const row = el("div", "pay-add-row");
    row.append(field("expiry", copy.expiry, "cc-exp", true), field("cvv", copy.cvv, "cc-csc", true));
    const add = window.createButton({ label: copy.add, variant: "primary", size: "lg", block: true });
    add.type = "submit";
    root.append(stage, field("number", copy.number, "cc-number", true), field("name", copy.name, "cc-name", false), row, add);

    /* mada asks for its logo inside the number field once the number is known. */
    const mark = el("span", "pay-add-mark");
    mark.hidden = true;
    fields.number.querySelector(".input-box").append(mark);

    function preview(back) {
      const network = networkOf(digits());
      const side = back && network ? "details" : "front";
      const last4 = digits().length === 16 ? digits().slice(-4) : "";
      if (network !== mark.dataset.network) {
        mark.dataset.network = network;
        mark.hidden = !network;
        mark.replaceChildren(...(network ? [window.createNetworkMark({ network, surface: "auto" })] : []));
      }
      const key = `${network}${side}`;
      const changed = face !== key;
      const turned = changed && face && network && face.startsWith(network);
      if (!changed && !network) return;
      face = key;
      const card = network
        ? window.createPaymentCard({
          ...PREVIEW[network],
          name: copy.yours,
          size: "medium",
          label: "",
          last4,
          lang,
          side,
          readOnlyDetails: true,
          details: { number: entry.number, expiry: entry.expiry, cvv: entry.cvv, name: entry.name.toUpperCase() },
        })
        : window.createPaymentCard({ state: "placeholder", size: "medium", addLabel: copy.preview, lang, onAdd: () => fields.number.querySelector("input").focus() });
      stage.replaceChildren(card);
      if (turned) flip(stage);
    }

    const valid = () => Object.keys(checks).every((key) => checks[key](entry[key], false).ok);
    function paint() {
      preview(fields.cvv.contains(document.activeElement));
      add.disabled = !valid();
    }
    fields.cvv.addEventListener("focusin", () => preview(true));
    fields.cvv.addEventListener("focusout", () => preview(false));
    root.addEventListener("submit", (event) => {
      event.preventDefault();
      if (valid() && onAdd) onAdd({ ...entry, number: digits() });
    });
    root.fill = (values) => {
      Object.entries(values).forEach(([key, value]) => {
        const input = fields[key].querySelector("input");
        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("blur"));
      });
    };
    paint();
    return root;
  }

  window.cardNetworkOf = cardNetworkOf;
  window.createCardDetails = createCardDetails;
  window.createAddCard = createAddCard;
})();
