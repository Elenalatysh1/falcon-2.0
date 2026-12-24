/**
 * Key stat: a label, a figure and a footer with a trend and a caption.
 * Load vendor/hala-icons.js, lists.js (createAmount), button.js, badges.js, charts.js (createSparkline) and loading.js first.
 *
 * createKeyStat({
 *   label, value, size, layout, state, lang,
 *   trend, trendTone, trendDirection, caption, sparkline,
 *   amount, emptyText, errorText, actionLabel, onAction
 * })
 *
 * Figma names: Size (S, M, L), Layout (Stack, Inline), State (Default, Loading, Empty, Error), Direction (LTR, RTL),
 * trendTone is good ("up") or bad ("down"). trendDirection is the arrow when it differs: more money out is up and bad.
 * Show trend (trend: "12.4%"), Show caption (caption), Show sparkline (sparkline: true, or { shape, tone, values }),
 * Label, Caption, Empty text, Error text, and the Arabic text properties (labelAr, captionAr, emptyTextAr, errorTextAr).
 * value is a number, shown with Amount text at the same size. amount passes options to Amount text, such as
 * { showCurrency: false, whole: true, unit: "" } for a count.
 * Loading, Empty and Error exist for Stack only, as in Figma.
 */
(function () {
  const COPY = {
    en: { empty: "No sales in this period.", error: "Couldn't load this figure", action: "Change period", retry: "Try again", up: "Up", down: "Down", flat: "No change" },
    ar: { empty: "لا توجد مبيعات في هذه الفترة.", error: "تعذّر تحميل هذا الرقم", action: "تغيير الفترة", retry: "أعد المحاولة", up: "ارتفاع", down: "انخفاض", flat: "بدون تغيير" },
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null && text !== "") node.textContent = text;
    return node;
  }

  function glyph(name) {
    const set = window.halaIcons;
    if (!set || !set.icons) return null;
    const key = name.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
    if (!set.icons[key]) return null;
    const svg = set.createElement(set.icons[key]);
    svg.classList.add("hala-icon");
    svg.dataset.icon = name;
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function skeleton(className, shape) {
    const node = window.createSkeleton({ shape });
    node.classList.add(className);
    return node;
  }

  function createKeyStat(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const copy = COPY[lang];
    const size = ["s", "m", "l"].includes(options.size) ? options.size : "m";
    const layout = options.layout === "inline" ? "inline" : "stack";
    const state = layout === "stack" && ["loading", "empty", "error"].includes(options.state) ? options.state : "default";
    const pick = (en, ar) => (lang === "ar" && ar != null ? ar : en);
    const label = pick(options.label, options.labelAr);
    const caption = pick(options.caption, options.captionAr);

    const root = el("div", "key-stat");
    root.dataset.size = size;
    root.dataset.layout = layout;
    root.dataset.state = state;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";

    if (state === "loading") {
      root.setAttribute("aria-busy", "true");
      const top = el("div", "key-stat-top");
      top.append(skeleton("key-stat-sk-label", "line"), skeleton("key-stat-sk-value", "line"));
      root.append(top, skeleton("key-stat-sk-chart", "block"), skeleton("key-stat-sk-footer", "line"));
      return root;
    }

    const name = el("span", "key-stat-label", label);

    if (state === "empty" || state === "error") {
      const middle = el("div", "key-stat-middle");
      if (state === "empty") {
        const dash = el("span", "key-stat-dash", "—");
        dash.setAttribute("aria-hidden", "true");
        middle.append(dash, el("span", "key-stat-note", pick(options.emptyText || COPY.en.empty, options.emptyTextAr || COPY.ar.empty)));
      } else {
        const message = el("span", "key-stat-error");
        message.setAttribute("role", "alert");
        const mark = glyph("circle-x");
        if (mark) message.append(mark);
        message.append(el("span", "", pick(options.errorText || COPY.en.error, options.errorTextAr || COPY.ar.error)));
        middle.append(message);
      }
      const action = window.createButton({
        label: options.actionLabel || (state === "empty" ? copy.action : copy.retry),
        variant: state === "empty" ? "ghost" : "secondary",
        size: "sm",
      });
      if (options.onAction) action.addEventListener("click", options.onAction);
      middle.append(action);
      root.append(name, middle);
      return root;
    }

    const value = el("div", "key-stat-value");
    value.append(typeof options.value === "number"
      ? window.createAmount(options.value, { size, lang, ...(options.amount || {}) })
      : el("span", "key-stat-text", options.value));

    const footer = el("div", "key-stat-footer");
    if (options.trend) {
      const way = options.trendDirection || options.trendTone;
      const badge = window.createBadge({ variant: "trend", tone: options.trendTone || "up", icon: way === "down" ? "arrow-down-right" : way === "flat" ? "minus" : "arrow-up-right", label: options.trend });
      badge.setAttribute("role", "img");
      badge.setAttribute("aria-label", `${copy[way] || copy.up} ${options.trend}`);
      footer.append(badge);
    }
    if (caption) footer.append(el("span", "key-stat-caption", caption));

    if (layout === "inline") {
      const lead = el("div", "key-stat-lead");
      lead.append(name);
      if (footer.childElementCount) lead.append(footer);
      root.append(lead, value);
      return root;
    }

    root.append(name, value);
    if (options.sparkline) {
      const chart = el("div", "key-stat-chart");
      const spec = options.sparkline === true ? {} : options.sparkline;
      chart.append(window.createSparkline({ shape: spec.shape || "rising", tone: spec.tone || "positive", values: spec.values }));
      root.append(chart);
    }
    if (footer.childElementCount) root.append(footer);
    return root;
  }

  window.createKeyStat = createKeyStat;
})();
