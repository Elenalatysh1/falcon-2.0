/**
 * HALA DNA Charts, built from the Figma Charts page.
 * Load vendor/hala-icons.js, lists.js (createAmount), badges.js (trend), progress.js, empty-states.js,
 * filters.css (the web header) first.
 *
 * createBar({ series, state, values, amount })         one _Bar. series "single" | "pair", state "default" | "current" | "selected" | "muted".
 * createBarChart({ count, series, values, labels, states, selected, average, lang, onSelect })
 *   count 6, 7, 12 or 24. values are heights from 0 to 1: { height } for single, { in, out } for pair.
 * createChartCard({ platform, state, lang, title, total, trend, values, labels, selected, onSelect, onPeriod })
 * createShareBar({ segments, legend, lang })           legend "inline" | "list". Up to 5 segments, the last one is Other.
 * createRankedRow({ style, label, labelAr, amount, share, values, trend, lang })   style "bar" | "sparkline" | "stacked".
 * createSparkline({ shape, tone, width })              shape "rising" | "falling" | "flat", tone "positive" | "negative" | "neutral".
 * createLegendItem({ label, labelAr, value, tone }, { lang, percent })
 * createLineChart({ values, labels, threshold, thresholdLabel, crosshair, lang, onHover })
 *
 * Amounts and percents stay left to right in Arabic.
 */
(function () {
  const COPY = {
    en: {
      sales: "POS sales",
      appTitle: "Total sales value",
      vs: "vs previous period",
      compare: "Compare to previous",
      transactions: "Transactions",
      average: "Average sale",
      refunds: "Refunds",
      empty: "No sales in this period",
      emptyHint: "Sales show here once card payments come in.",
      pos: "POS",
      online: "Online",
      delivery: "Delivery",
      period: "Period",
    },
    ar: {
      sales: "مبيعات نقاط البيع",
      appTitle: "إجمالي قيمة المبيعات",
      vs: "مقارنة بالفترة السابقة",
      compare: "مقارنة بالسابق",
      transactions: "العمليات",
      average: "متوسط البيع",
      refunds: "المستردات",
      empty: "لا توجد مبيعات في هذه الفترة",
      emptyHint: "تظهر المبيعات هنا عند وصول مدفوعات البطاقات.",
      pos: "نقاط البيع",
      online: "أونلاين",
      delivery: "توصيل",
      period: "الفترة",
    },
  };

  const DAYS = ["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"];
  const DAYS_AR = ["جمعة", "سبت", "أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس"];
  const MONTHS = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr"];
  const MONTHS_AR = ["مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر", "يناير", "فبراير", "مارس", "أبريل"];
  /* Bar heights as the Figma Bar chart sets them: 92, 115, 108, 77, 81, 90 and 148 of 160. */
  const WEEK = [92, 115, 108, 77, 81, 90, 148].map((n) => n / 160);
  const SALES_SCALE = 246000;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null && text !== "") node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs || {}).forEach((key) => node.setAttribute(key, attrs[key]));
    return node;
  }

  function pascal(kebab) {
    return kebab.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
  }

  function amount(value, size) {
    return window.createAmount ? createAmount(value, { size: size || "s" }) : el("span", "ch-mono", Number(value).toLocaleString("en-US"));
  }

  function trend(label, tone) {
    const icon = tone === "down" ? "arrow-down-right" : tone === "flat" ? "minus" : "arrow-up-right";
    return window.createBadge
      ? createBadge({ variant: "trend", tone: tone || "up", icon, label })
      : el("span", "ch-mono", label);
  }

  function labelsFor(count, lang) {
    const ar = lang === "ar";
    if (count === 24) return Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
    if (count === 12 || count === 6) return (ar ? MONTHS_AR : MONTHS).slice(0, count === 6 ? 6 : 12);
    return (ar ? DAYS_AR : DAYS).slice();
  }

  function sampleValues(count, series) {
    let heights;
    if (count === 7) heights = WEEK;
    else if (count === 6) heights = [0.52, 0.64, 0.58, 0.72, 0.66, 0.9];
    else if (count === 12) heights = [0.42, 0.5, 0.48, 0.55, 0.62, 0.7, 0.58, 0.64, 0.72, 0.68, 0.8, 0.92];
    else heights = Array.from({ length: 24 }, (_, i) => Math.min(0.95, 0.28 + 0.55 * Math.abs(Math.sin((i + 3) / 3.4)) + (i === 18 ? 0.2 : 0)));
    if (series === "pair") return heights.map((height, i) => ({ in: height, out: Math.max(0.2, height * (0.82 + 0.14 * Math.sin(i * 1.7))) }));
    return heights.map((height) => ({ height }));
  }

  /* _Bar. Single stacks Online on top of POS; Pair puts money in next to money out. */
  function createBar(options = {}) {
    const series = options.series === "pair" ? "pair" : "single";
    const state = options.state || "default";
    const values = options.values || (series === "pair" ? { in: 1, out: 0.87 } : { height: 1 });
    const bar = el("button", "ch-bar");
    bar.type = "button";
    bar.dataset.series = series;
    bar.dataset.state = state;
    if (options.solo) bar.classList.add("ch-bar-solo");
    bar.setAttribute("aria-pressed", state === "selected" ? "true" : "false");
    const fill = el("span", "ch-fill");
    if (series === "pair") {
      [["in", values.in], ["out", values.out]].forEach(([key, height]) => {
        const part = el("span", "ch-part");
        part.dataset.series = key;
        part.style.height = `${Math.round(height * 100)}%`;
        fill.append(part);
      });
      fill.style.height = "100%";
      bar.style.setProperty("--ch-h", "100%");
    } else {
      fill.style.height = `${Math.round(values.height * 100)}%`;
      bar.style.setProperty("--ch-h", `${Math.round(values.height * 100)}%`);
      ["online", "pos"].forEach((key) => {
        const part = el("span", "ch-part");
        part.dataset.series = key;
        fill.append(part);
      });
    }
    bar.append(fill);
    const tip = el("span", "ch-tip");
    tip.dir = "ltr";
    tip.append(amount(options.amount != null ? options.amount : Math.round((series === "pair" ? values.in : values.height) * SALES_SCALE), "xs"));
    bar.append(tip);
    return bar;
  }

  function createBarChart(options = {}) {
    const series = options.series === "pair" ? "pair" : "single";
    const count = options.count || (options.values ? options.values.length : 7);
    const lang = options.lang === "ar" ? "ar" : "en";
    const values = options.values || sampleValues(count, series);
    const labels = options.labels || labelsFor(values.length, lang);
    const mean = values.reduce((sum, v) => sum + (series === "pair" ? v.in : v.height), 0) / values.length;
    let selected = options.selected;
    const root = el("div", "ch-bars");
    root.dataset.count = String(values.length);
    root.dataset.series = series;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    const plot = el("div", "ch-plot");
    plot.append(el("span", "ch-grid"), el("span", "ch-grid"), el("span", "ch-base"));
    const cols = el("div", "ch-cols");
    const stateOf = (index) => {
      if (options.states && options.states[index]) return options.states[index];
      if (selected === index) return "selected";
      return index === values.length - 1 ? "current" : "default";
    };
    const bars = values.map((value, index) => {
      const bar = createBar({ series, state: stateOf(index), values: value, amount: options.amounts && options.amounts[index] });
      bar.setAttribute("aria-label", `${labels[index]} ${Math.round((series === "pair" ? value.in : value.height) * SALES_SCALE)}`);
      bar.addEventListener("click", () => {
        selected = selected === index ? undefined : index;
        bars.forEach((child, childIndex) => {
          const state = options.states && options.states[childIndex] === "muted" ? "muted" : selected === childIndex ? "selected" : childIndex === values.length - 1 ? "current" : "default";
          child.dataset.state = state;
          child.setAttribute("aria-pressed", state === "selected" ? "true" : "false");
          axis.children[childIndex].dataset.current = state === "selected" || (selected == null && childIndex === values.length - 1) ? "true" : "false";
        });
        if (options.onSelect) options.onSelect(selected, { value, label: labels[index] });
      });
      cols.append(bar);
      return bar;
    });
    plot.append(cols);
    if (options.average !== false && series === "single") {
      const line = el("span", "ch-avg");
      line.style.setProperty("--ch-avg", `${Math.round((typeof options.average === "number" ? options.average : mean) * 100)}%`);
      plot.append(line);
    }
    const axis = el("div", "ch-axis");
    labels.forEach((label, index) => {
      const span = el("span", "", label);
      span.dataset.current = stateOf(index) === "current" || stateOf(index) === "selected" ? "true" : "false";
      axis.append(span);
    });
    root.append(plot, axis);
    return root;
  }

  function statsRow(copy, extras) {
    const row = el("div", "ch-stats");
    [
      [copy.transactions, extras.transactions, "count"],
      [copy.average, extras.average, "amount"],
      [copy.refunds, extras.refunds, "amount"],
    ].forEach(([label, value, kind]) => {
      if (value == null) return;
      const cell = el("div", "ch-stat");
      cell.append(el("span", "ch-stat-label", label));
      if (kind === "amount") cell.append(amount(value, "s"));
      else cell.append(el("span", "ch-stat-value", Number(value).toLocaleString("en-US")));
      row.append(cell);
    });
    return row;
  }

  /* The Chart filter header from Filters: total, range, compare and series. */
  function webHeader(options, copy, lang) {
    const head = el("div", "flt-chart-head ch-web-head");
    const totals = el("div", "flt-total-wrap");
    const kicker = el("span", "flt-kicker", options.title || copy.sales);
    const total = el("span", "ch-total");
    total.append(amount(options.total == null ? 226500 : options.total, "l"));
    const delta = el("span", "ch-delta");
    delta.append(trend(`${options.trend == null ? "12.4" : options.trend}%`, "up"), el("span", "", copy.vs));
    totals.append(kicker, total, delta);
    const tools = el("div", "flt-chart-tools");
    const periods = lang === "ar" ? ["أسبوع", "شهر", "3 أشهر", "سنة"] : ["7D", "1M", "3M", "1Y"];
    let period = options.period || 0;
    const segment = el("div", "flt-segment");
    segment.dataset.size = "xs";
    segment.setAttribute("role", "radiogroup");
    segment.setAttribute("aria-label", copy.period);
    periods.forEach((label, index) => {
      const button = el("button", "flt-seg", label);
      button.type = "button";
      button.setAttribute("role", "radio");
      button.setAttribute("aria-checked", index === period ? "true" : "false");
      button.addEventListener("click", () => {
        period = index;
        [...segment.children].forEach((child, childIndex) => child.setAttribute("aria-checked", childIndex === period ? "true" : "false"));
        if (options.onPeriod) options.onPeriod(index, [7, 12, 12, 12][index]);
      });
      segment.append(button);
    });
    const compare = el("button", "flt-compare");
    compare.type = "button";
    compare.setAttribute("aria-pressed", "true");
    compare.append(el("span", "flt-dash"), document.createTextNode(copy.compare));
    compare.addEventListener("click", () => {
      const on = compare.getAttribute("aria-pressed") !== "true";
      compare.setAttribute("aria-pressed", on ? "true" : "false");
    });
    tools.append(segment, compare);
    head.append(totals, tools);
    const seriesRow = el("div", "flt-series-row");
    seriesRow.setAttribute("role", "group");
    [[copy.pos, "pos", true], [copy.online, "online", true], [copy.delivery, "delivery", false]].forEach(([label, swatch, on]) => {
      const button = el("button", "flt-series", label);
      button.type = "button";
      button.setAttribute("aria-pressed", on ? "true" : "false");
      const mark = el("span", "flt-swatch");
      mark.dataset.series = swatch;
      button.prepend(mark);
      button.addEventListener("click", () => {
        const next = button.getAttribute("aria-pressed") !== "true";
        const pressed = [...seriesRow.querySelectorAll("[aria-pressed='true']")];
        if (!next && pressed.length === 1 && pressed[0] === button) return;
        button.setAttribute("aria-pressed", next ? "true" : "false");
      });
      seriesRow.append(button);
    });
    return { head, seriesRow };
  }

  function emptyPlot(copy, lang) {
    if (window.createEmptyState) {
      const empty = window.createEmptyState({ icon: "chart-line", title: copy.empty, body: copy.emptyHint, showAction: false, lang: lang });
      empty.classList.add("ch-empty");
      empty.setAttribute("role", "status");
      return empty;
    }
    const wrap = el("div", "ch-empty");
    wrap.append(el("strong", "", copy.empty), el("p", "", copy.emptyHint));
    return wrap;
  }

  /* Chart card. Web: filter header, Bar chart, stats. App: total and trend, Bar chart, two stats. */
  function createChartCard(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const copy = COPY[lang];
    const platform = options.platform === "app" ? "app" : "web";
    const empty = options.state === "empty";
    const root = el("article", "ch-card");
    root.dataset.platform = platform;
    root.dataset.state = empty ? "empty" : "default";
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    const count = options.values ? options.values.length : (options.count || 7);
    let chart = null;
    const plot = (nextCount) => createBarChart({
      count: nextCount || count,
      values: nextCount ? undefined : options.values,
      labels: nextCount ? undefined : options.labels,
      selected: options.selected,
      lang,
      onSelect: options.onSelect,
    });
    if (platform === "web") {
      const header = webHeader({
        ...options,
        onPeriod: (index, bars) => {
          const fresh = plot(bars);
          if (chart && chart.parentNode) chart.replaceWith(fresh);
          chart = fresh;
          if (options.onPeriod) options.onPeriod(index, bars);
        },
      }, copy, lang);
      root.append(header.head, header.seriesRow);
      if (empty) {
        root.append(emptyPlot(copy, lang));
        return root;
      }
      chart = plot();
      root.append(chart, el("hr", "ch-rule"), statsRow(copy, { transactions: 5494, average: 52.5, refunds: 1240 }));
      return root;
    }
    const total = el("div", "ch-app-total");
    total.append(el("span", "ch-caption", options.title || copy.appTitle));
    total.append(amount(empty ? 0 : (options.total == null ? 288410 : options.total), "l"));
    if (!empty) {
      const row = el("div", "ch-trend-row");
      row.append(trend(`${options.trend == null ? "6.2" : options.trend}%`, "up"), el("span", "ch-caption", copy.vs));
      total.append(row);
    }
    root.append(total);
    if (empty) {
      root.append(emptyPlot(copy, lang));
      return root;
    }
    chart = plot();
    root.append(chart, el("hr", "ch-rule"), statsRow(copy, { transactions: 5494, average: 52.5 }));
    return root;
  }

  /* Legend item: a swatch, the name and, in the inline legend, the percent. */
  function createLegendItem(item, options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const row = el("span", "ch-legend-item");
    row.lang = lang;
    row.dir = lang === "ar" ? "rtl" : "ltr";
    const swatch = el("span", "ch-swatch");
    swatch.dataset.tone = String(item.tone || "1");
    row.append(swatch, el("span", "ch-legend-label", lang === "ar" ? (item.labelAr || item.label) : item.label));
    if (options.percent !== false) {
      const pct = el("span", "ch-pct", `${item.value}%`);
      pct.dir = "ltr";
      row.append(pct);
    }
    return row;
  }

  /* Share bar. Inline legend: two parts a row. List legend: dot, name, amount and percent per row. */
  function createShareBar(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const list = options.legend === "list";
    const segments = (options.segments || [
      { label: "mada", labelAr: "مدى", value: 38.8, tone: "1" },
      { label: "Visa", labelAr: "فيزا", value: 27.4, tone: "inverse" },
      { label: "Mastercard", labelAr: "ماستركارد", value: 21.6, tone: "3" },
      { label: "Other", labelAr: "أخرى", value: 12.2, tone: "muted" },
    ]).slice(0, 5);
    const root = el("div", "ch-share");
    root.dataset.legend = list ? "list" : "inline";
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    const track = el("div", "ch-segments");
    const legend = el("div", "ch-legend");
    const total = segments.reduce((sum, item) => sum + item.value, 0);
    segments.forEach((item) => {
      const part = el("span", "ch-seg");
      part.dataset.tone = String(item.tone);
      part.style.flex = String(item.value);
      part.setAttribute("title", item.label);
      track.append(part);
    });
    const legendItem = (item) => createLegendItem(item, { lang, percent: !list });
    if (list) {
      segments.forEach((item) => {
        const row = el("div", "ch-legend-row");
        const pct = el("span", "ch-pct", `${item.percent != null ? item.percent : Math.round((item.value / total) * 100)}%`);
        pct.dir = "ltr";
        row.append(legendItem(item), amount(item.amount != null ? item.amount : item.value, "s"), pct);
        legend.append(row);
      });
    } else {
      for (let index = 0; index < segments.length; index += 2) {
        const row = el("div", "ch-legend-pair");
        row.append(legendItem(segments[index]));
        if (segments[index + 1]) row.append(legendItem(segments[index + 1]));
        legend.append(row);
      }
    }
    root.append(track, legend);
    return root;
  }

  const SHAPES = {
    rising: [3, 4, 3.4, 5, 6.2, 5.6, 7.4, 9],
    falling: [9, 7.6, 8.2, 6, 5, 5.4, 3.6, 3],
    flat: [5, 5.4, 4.8, 5.2, 5, 5.3, 4.9, 5],
  };

  function sparkPath(values, width, height, pad) {
    const low = Math.min(...values);
    const high = Math.max(...values);
    const span = high - low || 1;
    const points = values.map((value, index) => [
      (index / (values.length - 1)) * width,
      pad + (1 - (value - low) / span) * (height - pad * 2),
    ]);
    const line = points.map((point, index) => `${index ? "L" : "M"}${point[0].toFixed(1)} ${point[1].toFixed(1)}`).join(" ");
    return { line, area: `${line} L${width} ${height} L0 ${height} Z`, points };
  }

  /* Sparkline: the shape is what the data did, the tone is whether that is good for the business. */
  function createSparkline(options = {}) {
    const shape = SHAPES[options.shape] ? options.shape : "rising";
    const values = options.values && options.values.length ? options.values : SHAPES[shape];
    const path = sparkPath(values, 100, 28, 3);
    const svg = svgEl("svg", { viewBox: "0 0 100 28", preserveAspectRatio: "none", "aria-hidden": "true" });
    svg.classList.add("ch-spark");
    svg.dataset.tone = options.tone || "positive";
    svg.dataset.shape = shape;
    const area = svgEl("path", { d: path.area });
    area.classList.add("ch-spark-area");
    const line = svgEl("path", { d: path.line, "vector-effect": "non-scaling-stroke" });
    line.classList.add("ch-spark-line");
    svg.append(area, line);
    return svg;
  }

  /* Ranked row: Bar shows the share of the leader; Sparkline and Sparkline stacked show the trend. */
  function createRankedRow(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const style = options.style === "sparkline" || options.style === "stacked" ? options.style : "bar";
    const root = el("div", "ch-rank");
    root.dataset.style = style;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    const name = lang === "ar" ? (options.labelAr || options.label) : options.label;
    const label = el("span", "ch-rank-label", name || "Olaya, Riyadh");
    const money = amount(options.amount == null ? 412600 : options.amount, "s");
    const spark = () => createSparkline({ shape: options.shape || "rising", tone: options.tone || "positive", values: options.values });
    const badge = () => trend(options.trend || "12.4%", options.trendTone || "up");
    if (style === "sparkline") {
      root.append(label, spark(), money, badge());
      return root;
    }
    const top = el("div", "ch-rank-top");
    top.append(label, money);
    if (style === "stacked") {
      const bottom = el("div", "ch-rank-bottom");
      bottom.append(spark(), badge());
      root.append(top, bottom);
      return root;
    }
    const bar = window.createProgressBar
      ? createProgressBar({ value: options.share == null ? 100 : options.share, size: "s", label: name || "Olaya, Riyadh" })
      : el("span", "ch-rank-bar");
    root.append(top, bar);
    return root;
  }

  /* Line chart: a balance over time, with the area at 18%, an optional threshold and crosshair. */
  function createLineChart(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const values = options.values || [1164, 1172, 1175, 1160, 1166, 1175, 1176, 1175, 1184, 1190, 1172, 1175, 1186, 1190, 1186, 1192, 1200, 1186, 1182, 1192, 1198, 1194, 1196, 1210, 1170, 1166, 1220, 1236, 1237, 1230];
    const labels = options.labels || (lang === "ar" ? ["22 سبتمبر", "29 سبتمبر", "6 أكتوبر", "13 أكتوبر", "21 أكتوبر"] : ["22 Sep", "29 Sep", "6 Oct", "13 Oct", "21 Oct"]);
    const root = el("div", "ch-line");
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    const plot = el("div", "ch-line-plot");
    const path = sparkPath(values, 100, 100, 8);
    const svg = svgEl("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" });
    svg.classList.add("ch-line-svg");
    const area = svgEl("path", { d: path.area });
    area.classList.add("ch-line-area");
    const line = svgEl("path", { d: path.line, "vector-effect": "non-scaling-stroke" });
    line.classList.add("ch-line-stroke");
    svg.append(area, line);
    plot.append(svg);
    if (options.threshold !== false) {
      const rule = el("div", "ch-threshold");
      rule.append(el("span", "ch-threshold-label", options.thresholdLabel || (lang === "ar" ? "الرواتب · 340,000" : "Payroll due · 340,000")));
      plot.append(rule);
    }
    const cross = el("div", "ch-cross");
    cross.hidden = !options.crosshair;
    const dot = el("span", "ch-cross-dot");
    cross.append(dot);
    plot.append(cross);
    function show(index) {
      const [x, y] = path.points[index];
      cross.hidden = false;
      cross.style.insetInlineStart = `${x}%`;
      dot.style.insetBlockStart = `${y}%`;
      if (options.onHover) options.onHover(index, values[index]);
    }
    if (options.crosshair) show(Math.round(values.length * 0.82));
    plot.addEventListener("pointermove", (event) => {
      const box = plot.getBoundingClientRect();
      let ratio = (event.clientX - box.left) / box.width;
      if (lang === "ar") ratio = 1 - ratio;
      show(Math.max(0, Math.min(values.length - 1, Math.round(ratio * (values.length - 1)))));
    });
    plot.addEventListener("pointerleave", () => { if (!options.crosshair) cross.hidden = true; });
    const axis = el("div", "ch-line-axis");
    labels.forEach((label) => axis.append(el("span", "", label)));
    root.append(plot, axis);
    return root;
  }

  window.createBar = createBar;
  window.createBarChart = createBarChart;
  window.createChartCard = createChartCard;
  window.createShareBar = createShareBar;
  window.createRankedRow = createRankedRow;
  window.createLegendItem = createLegendItem;
  window.createSparkline = createSparkline;
  window.createLineChart = createLineChart;
  window.CHART_DAYS = DAYS;
})();
