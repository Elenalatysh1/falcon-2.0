/**
 * HALA DNA Charts, built from the Figma Charts page.
 * Load vendor/hala-icons.js, lists.js (createAmount), badges.js (trend), progress.js, empty-states.js,
 * filters.css (the web header) first.
 *
 * createBar({ series, state, values, amount })         one _Bar. series "single" | "pair", state "default" | "current" | "selected" | "muted".
 * createBarChart({ count, series, values, labels, states, selected, average, lang, onSelect })
 *   Not in Figma, off by default: muteOthers (grey the other bars when one is selected), axisAmounts (values on the grid lines, in their own column),
 *   scale (the amount at the top grid line), labelEvery (write every third label, say, counted back from the last one). 12 bars write every third label and 24 every sixth by themselves; 0 writes them all.
 *   A pair bar shows In, Out and Net on hover or tap; flow: false turns it off.
 *   count 6, 7, 12 or 24. values are heights from 0 to 1: { height } for single, { in, out } for pair.
 * createChartCard({ platform, state, lang, title, total, trend, values, labels, scale, stats, period, selected, onSelect, onPeriod })
 *   stats: { transactions, average, refunds }. scale: the amount of a bar with height 1. With values, the card waits for you to change the period.
 *   Web: series { pos, online, delivery } and compare set the buttons of the header. onFilter({ series, compare }, share) after a press;
 *   share is the part of the total that the channels make: 1 for POS and Online.
 * createShareBar({ segments, legend, lang })           legend "inline" | "list". Up to 5 segments, the last one is Other.
 * createRankedRow({ style, label, labelAr, amount, share, values, trend, lang })   style "bar" | "sparkline" | "stacked".
 * createSparkline({ shape, tone, width })              shape "rising" | "falling" | "flat", tone "positive" | "negative" | "neutral".
 * Not in Figma, kept from the earlier page: createCashFlowChart, createBalanceLine, createSparkRows, createCategoryMeter.
 * createLegendItem({ label, labelAr, value, tone }, { lang, percent })
 * createLineChart({ values, labels, low, high, threshold, thresholdLabel, crosshair, label, describe, lang, onHover })
 *   values are amounts. low and high are the amounts at the bottom and the top of the plot, threshold is an amount or false.
 *   thresholdLabel is the words only, the amount follows by itself.
 *   label and describe(index, value) make it a slider for the keyboard and screen readers. onHover(index, value), then onHover(null) on leave.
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
      channels: "Channels",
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
      channels: "القنوات",
    },
  };

  const DAYS = ["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"];
  const DAYS_AR = ["جمعة", "سبت", "أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس"];
  const MONTHS = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr"];
  const MONTHS_AR = ["مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر", "يناير", "فبراير", "مارس", "أبريل"];
  /* The week adds up to the sales total of the web and app cards, 288,410: 5,494 transactions at 52.50 on average, POS and Online together.
     The bars get the heights of the Figma Bar chart: 92, 115, 108, 77, 81, 90 and 148 of 160. */
  const WEEK_SALES = [37319, 46648, 43809, 31234, 32857, 36508, 60035];
  const SALES_SCALE = (60035 * 160) / 148;
  const WEEK = WEEK_SALES.map((sales) => sales / SALES_SCALE);
  /* The part of each channel in a bar. Delivery comes on top of POS and Online. */
  const CHANNELS = { pos: 0.68, online: 0.32, delivery: 0.08 };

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

  /* A figure below zero keeps its minus. The net always shows its sign. */
  function amount(value, size, kind, whole, signed = value < 0) {
    return window.createAmount ? createAmount(value, { size: size || "s", signed, kind, whole }) : el("span", "ch-mono", Number(value).toLocaleString("en-US"));
  }

  /* tone says good (up) or bad (down); direction is the arrow, when it differs: less spend is good news. */
  function trend(label, tone, direction) {
    const way = direction || tone;
    const icon = way === "down" ? "arrow-down-right" : way === "flat" ? "minus" : "arrow-up-right";
    return window.createBadge
      ? createBadge({ variant: "trend", tone: tone || "up", icon, label })
      : el("span", "ch-mono", label);
  }

  /* "Payroll due ⃁ 340,000": the label of a threshold, then its amount with the Riyal sign. */
  function dueLabel(className, lang, value, text) {
    const node = el("span", className);
    node.append(el("span", "", text || (lang === "ar" ? "الرواتب المستحقة" : "Payroll due")), window.createAmount ? createAmount(value, { size: "xs", whole: true }) : String(value));
    return node;
  }

  function labelsFor(count, lang) {
    const ar = lang === "ar";
    if (count === 24) return Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
    if (count === 12 || count === 6) {
      const year = ar ? MONTHS_AR : MONTHS;
      return count === 6 ? year.slice(0, 6) : [...year.slice(6), ...year.slice(0, 6)];
    }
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

  /* _Bar. Single stacks Online on top of POS (parts: the channels to stack); Pair puts money in next to money out. */
  function createBar(options = {}) {
    const scale = options.scale || SALES_SCALE;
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
      (options.parts || ["online", "pos"]).forEach((key) => {
        const part = el("span", "ch-part");
        part.dataset.series = key;
        fill.append(part);
      });
    }
    bar.append(fill);
    const tip = el("span", "ch-tip");
    tip.dir = "ltr";
    if (series === "pair" && options.flow !== false) {
      /* Not in Figma: a pair bar names money in, money out and the net. */
      const ar = options.lang === "ar";
      if (ar) tip.dir = "rtl";
      const money = { in: Math.round(values.in * scale), out: Math.round(values.out * scale) };
      [[ar ? "الوارد" : "In", money.in, "in"], [ar ? "الصادر" : "Out", money.out, "out"], [ar ? "الصافي" : "Net", money.in - money.out, "net"]].forEach(([name, value, tone]) => {
        const row = el("span", "ch-tip-row");
        row.dataset.tone = tone;
        row.append(el("span", "", name), amount(value, "xs", undefined, undefined, tone === "net" || value < 0));
        tip.append(row);
      });
      tip.dataset.flow = "true";
    } else {
      tip.append(amount(options.amount != null ? options.amount : Math.round((series === "pair" ? values.in : values.height) * scale), "xs"));
    }
    bar.append(tip);
    bar.setAttribute("aria-label", tip.textContent.trim());
    return bar;
  }

  function createBarChart(options = {}) {
    const series = options.series === "pair" ? "pair" : "single";
    const count = options.count || (options.values ? options.values.length : 7);
    const lang = options.lang === "ar" ? "ar" : "en";
    const values = options.values || sampleValues(count, series);
    const labels = options.labels || labelsFor(values.length, lang);
    const mean = values.reduce((sum, v) => sum + (series === "pair" ? v.in : v.height), 0) / values.length;
    const scale = options.scale || SALES_SCALE;
    let selected = options.selected;
    const root = el("div", "ch-bars");
    if (options.axisAmounts) root.dataset.axis = "true";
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
      const bar = createBar({ series, state: stateOf(index), values: value, amount: options.amounts && options.amounts[index], flow: options.flow, parts: options.parts, scale, lang });
      const riyals = (share) => Math.round(share * scale).toLocaleString("en-US");
      bar.setAttribute("aria-label", series === "pair"
        ? (lang === "ar"
          ? `${labels[index]}: الوارد ${riyals(value.in)}، الصادر ${riyals(value.out)}، الصافي ${riyals(value.in - value.out)} ريال`
          : `${labels[index]}: in ${riyals(value.in)}, out ${riyals(value.out)}, net ${riyals(value.in - value.out)} riyals`)
        : `${labels[index]}: ${riyals(value.height)} ${lang === "ar" ? "ريال" : "riyals"}`);
      bar.addEventListener("click", () => {
        selected = selected === index ? undefined : index;
        bars.forEach((child, childIndex) => {
          const state = options.states && options.states[childIndex] === "muted" ? "muted" : selected === childIndex ? "selected" : options.muteOthers && selected != null ? "muted" : childIndex === values.length - 1 ? "current" : "default";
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
    if (options.axisAmounts) {
      /* Not in Figma: the value of the top and middle grid lines. */
      [[0, 1], [50, 0.5]].forEach(([top, share]) => {
        const label = el("span", "ch-ylabel");
        label.style.insetBlockStart = `${top}%`;
        label.append(window.createAmount ? createAmount(Math.round(share * scale), { size: "xs", whole: true }) : amount(share * scale, "xs"));
        plot.append(label);
      });
    }
    if (options.average !== false && series === "single") {
      const line = el("span", "ch-avg");
      const level = typeof options.average === "number" ? options.average : mean;
      line.style.setProperty("--ch-avg", `${Math.round(level * 100)}%`);
      plot.append(line);
      /* The value of a bar is wider than the bar, so it stands above the bars beside it and above the average line. */
      const reach = Math.ceil(values.length / 7);
      bars.forEach((bar, index) => {
        const near = values.slice(Math.max(0, index - reach), index + reach + 1).map((value) => value.height);
        bar.style.setProperty("--ch-h", `${Math.round(Math.max(level, ...near) * 100)}%`);
      });
    }
    const axis = el("div", "ch-axis");
    /* Twelve months name every third one, back from the last. A day names 00, 06, 12 and 18. */
    const hours = options.labelEvery == null && labels.length === 24;
    const every = options.labelEvery ?? (hours ? 6 : labels.length === 12 ? 3 : 0);
    if (!every && labels.length > 8) axis.dataset.dense = labels.length > 12 ? "hours" : "months";
    labels.forEach((label, index) => {
      const span = el("span", "", every && (hours ? index : labels.length - 1 - index) % every ? "" : label);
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
  function webHeader(options, copy, lang, view, onView) {
    const head = el("div", "flt-chart-head ch-web-head");
    const totals = el("div", "flt-total-wrap");
    const kicker = el("span", "flt-kicker", options.title || copy.appTitle);
    const total = el("span", "ch-total");
    total.setAttribute("aria-live", "polite");
    const empty = options.state === "empty";
    const delta = el("span", "ch-delta");
    delta.append(trend(`${options.trend == null ? "6.2" : options.trend}%`, "up"), el("span", "", copy.vs));
    totals.append(kicker, total);
    /* No sales, so nothing to compare. */
    if (!empty) totals.append(delta);
    const show = (value) => {
      total.replaceChildren(amount(empty ? 0 : value, "l", empty ? "muted" : undefined, true));
      delta.style.visibility = view.compare ? "" : "hidden";
    };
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
      button.addEventListener("click", () => {
        period = index;
        check();
        if (options.onPeriod) options.onPeriod(index, [7, 12, 12, 12][index]);
      });
      segment.append(button);
    });
    const check = () => [...segment.children].forEach((child, index) => {
      child.setAttribute("aria-checked", index === period ? "true" : "false");
      child.tabIndex = index === period ? 0 : -1;
    });
    check();
    /* One Tab stop, then the arrow keys. In Arabic the next one is on the left. */
    segment.addEventListener("keydown", (event) => {
      const next = lang === "ar" ? "ArrowLeft" : "ArrowRight";
      const back = lang === "ar" ? "ArrowRight" : "ArrowLeft";
      const step = [next, "ArrowDown"].includes(event.key) ? 1 : [back, "ArrowUp"].includes(event.key) ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      const button = segment.children[(period + step + periods.length) % periods.length];
      button.focus();
      button.click();
    });
    const compare = el("button", "flt-compare");
    compare.type = "button";
    compare.setAttribute("aria-pressed", String(view.compare));
    compare.append(el("span", "flt-dash"), document.createTextNode(copy.compare));
    compare.addEventListener("click", () => {
      view.compare = !view.compare;
      compare.setAttribute("aria-pressed", String(view.compare));
      onView();
    });
    tools.append(segment, compare);
    head.append(totals, tools);
    const seriesRow = el("div", "flt-series-row");
    seriesRow.setAttribute("role", "group");
    seriesRow.setAttribute("aria-label", copy.channels);
    [[copy.pos, "pos"], [copy.online, "online"], [copy.delivery, "delivery"]].forEach(([label, swatch]) => {
      const button = el("button", "flt-series", label);
      button.type = "button";
      button.setAttribute("aria-pressed", String(view.series[swatch]));
      const mark = el("span", "flt-swatch");
      mark.dataset.series = swatch;
      button.prepend(mark);
      button.addEventListener("click", () => {
        /* The last channel stays on, so the chart is never blank. */
        if (view.series[swatch] && Object.values(view.series).filter(Boolean).length === 1) return;
        view.series[swatch] = !view.series[swatch];
        button.setAttribute("aria-pressed", String(view.series[swatch]));
        onView();
      });
      seriesRow.append(button);
    });
    return { head, seriesRow, show };
  }

  function emptyPlot(copy, lang) {
    if (window.createEmptyState) {
      const empty = window.createEmptyState({ icon: "receipt", title: copy.empty, body: copy.emptyHint, showAction: false, lang: lang });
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
    let picked = options.selected;
    const plot = (extra) => createBarChart({
      count,
      values: options.values,
      labels: options.labels,
      scale: options.scale,
      selected: picked,
      lang,
      onSelect: (index, bar) => {
        picked = index;
        if (options.onSelect) options.onSelect(index, bar);
      },
      ...extra,
    });
    if (platform === "web") {
      const view = { series: { pos: true, online: true, delivery: false, ...options.series }, compare: options.compare !== false };
      const facts = { transactions: 5494, average: 52.5, refunds: 1240, ...options.stats };
      let bars = count;
      let chart = null;
      let stats = null;
      const channels = () => Object.keys(CHANNELS).filter((key) => view.series[key]).reverse();
      const shareOf = (parts) => parts.reduce((sum, key) => sum + CHANNELS[key], 0);
      /* The channels that are on make the bars, the total and the numbers under the chart. */
      const paint = () => {
        const parts = channels();
        const share = shareOf(parts);
        const whole = view.series.pos && view.series.online && !view.series.delivery;
        const values = (options.values || sampleValues(bars, "single")).map(({ height }) => ({ height: whole ? height : height * share }));
        const total = options.total == null ? 288410 : options.total;
        const adds = options.values || bars === 7;
        const sum = values.reduce((all, { height }) => all + Math.round(height * (options.scale || SALES_SCALE)), 0);
        header.show(whole ? total : adds ? sum : Math.round(total * share));
        if (empty) return;
        const fresh = plot({ count: bars, values, parts });
        const row = statsRow(copy, whole ? facts : { ...facts, transactions: Math.round(facts.transactions * share), refunds: Math.round(facts.refunds * share) });
        if (chart) {
          chart.replaceWith(fresh);
          stats.replaceWith(row);
        }
        chart = fresh;
        stats = row;
      };
      const header = webHeader({
        ...options,
        onPeriod: (index, next) => {
          if (!options.values) {
            bars = next;
            picked = undefined;
            paint();
          }
          if (options.onPeriod) options.onPeriod(index, next);
        },
      }, copy, lang, view, () => {
        paint();
        if (options.onFilter) options.onFilter({ series: { ...view.series }, compare: view.compare }, shareOf(channels()));
      });
      paint();
      root.append(header.head, header.seriesRow);
      if (empty) {
        root.append(emptyPlot(copy, lang));
        return root;
      }
      root.append(chart, el("hr", "ch-rule"), stats);
      return root;
    }
    const total = el("div", "ch-app-total");
    total.append(el("span", "ch-caption", options.title || copy.appTitle));
    total.append(amount(empty ? 0 : (options.total == null ? 288410 : options.total), "l", empty ? "muted" : undefined, true));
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
    root.append(plot(), el("hr", "ch-rule"), statsRow(copy, { transactions: 5494, average: 52.5, ...options.stats, refunds: undefined }));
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

  function sparkPath(values, width, height, pad, low = Math.min(...values), high = Math.max(...values)) {
    const span = high - low;
    /* The same value every time is a line through the middle. */
    const points = values.map((value, index) => [
      (index / (values.length - 1)) * width,
      pad + (1 - (span ? (value - low) / span : 0.5)) * (height - pad * 2),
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
    const badge = () => trend(options.trend || "12.4%", options.trendTone || "up", options.trendDirection);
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

  /* The daily closing balance of the Figma sample, 22 Sep to 21 Oct: from 1,164,000 to 1,284,530.20. */
  const BALANCE = [1164, 1172, 1175, 1160, 1166, 1175, 1176, 1175, 1184, 1190, 1172, 1175, 1186, 1190, 1186, 1192, 1200, 1186, 1182, 1192, 1198, 1194, 1196, 1210, 1170, 1166, 1220, 1236, 1237, 1230]
    .map((point) => 1164000 + ((point - 1164) / (1230 - 1164)) * 120530.2);

  /* Line chart: a balance over time, with the area at 18%, an optional threshold and crosshair. */
  function createLineChart(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const values = options.values || BALANCE;
    const room = (Math.max(...values) - Math.min(...values)) * 0.1;
    const low = options.low ?? (options.values ? Math.min(...values) - room : 300000);
    const high = options.high ?? (options.values ? Math.max(...values) + room : 1400000);
    const threshold = options.threshold ?? (options.values ? false : 340000);
    const labels = options.labels || (lang === "ar" ? ["22 سبتمبر", "29 سبتمبر", "6 أكتوبر", "13 أكتوبر", "21 أكتوبر"] : ["22 Sep", "29 Sep", "6 Oct", "13 Oct", "21 Oct"]);
    const root = el("div", "ch-line");
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    const plot = el("div", "ch-line-plot");
    const path = sparkPath(values, 100, 100, 0, low, high);
    const svg = svgEl("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" });
    svg.classList.add("ch-line-svg");
    const area = svgEl("path", { d: path.area });
    area.classList.add("ch-line-area");
    const line = svgEl("path", { d: path.line, "vector-effect": "non-scaling-stroke" });
    line.classList.add("ch-line-stroke");
    svg.append(area, line);
    plot.append(svg);
    if (threshold !== false) {
      const rule = el("div", "ch-threshold");
      rule.style.insetBlockEnd = `${((threshold - low) / (high - low || 1)) * 100}%`;
      rule.append(dueLabel("ch-threshold-label", lang, threshold, options.thresholdLabel));
      plot.append(rule);
    }
    const cross = el("div", "ch-cross");
    cross.hidden = !options.crosshair;
    const dot = el("span", "ch-cross-dot");
    cross.append(dot);
    plot.append(cross);
    let current = values.length - 1;
    function show(index) {
      const [x, y] = path.points[index];
      current = index;
      if (options.describe) {
        plot.setAttribute("aria-valuenow", String(index + 1));
        plot.setAttribute("aria-valuetext", options.describe(index, values[index]));
      }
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
    function hide() {
      if (!options.crosshair) cross.hidden = true;
      if (options.onHover) options.onHover(null);
    }
    plot.addEventListener("pointerleave", hide);
    if (options.describe) {
      plot.tabIndex = 0;
      plot.setAttribute("role", "slider");
      plot.setAttribute("aria-label", options.label || "");
      plot.setAttribute("aria-valuemin", "1");
      plot.setAttribute("aria-valuemax", String(values.length));
      /* The point the crosshair stands on, or the last one. */
      plot.setAttribute("aria-valuenow", String(current + 1));
      plot.setAttribute("aria-valuetext", options.describe(current, values[current]));
      const ahead = lang === "ar" ? "ArrowLeft" : "ArrowRight";
      const back = lang === "ar" ? "ArrowRight" : "ArrowLeft";
      plot.addEventListener("focus", () => { if (plot.matches(":focus-visible")) show(current); });
      plot.addEventListener("blur", hide);
      plot.addEventListener("keydown", (event) => {
        const next = { [ahead]: current + 1, ArrowUp: current + 1, [back]: current - 1, ArrowDown: current - 1, Home: 0, End: values.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        show(Math.max(0, Math.min(values.length - 1, next)));
      });
    }
    const axis = el("div", "ch-line-axis");
    labels.forEach((label) => axis.append(el("span", "", label)));
    root.append(plot, axis);
    return root;
  }

  /* Not in Figma: kept from the earlier page until the Design System Lead decides. They draw the dashboard set
     (cash flow with a hover tip, balance line, spark rows, category meter) and are not part of the Figma Charts page. */
  function icon(name) {
    const set = window.halaIcons;
    if (!set || !name) return null;
    const kebab = (set.catalog && set.catalog[name]) || name;
    const node = set.icons[pascal(kebab)];
    if (!node) return null;
    const svg = set.createElement(node);
    svg.classList.add("hala-icon");
    svg.dataset.icon = kebab;
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  const FLOW_MONTHS = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];
  const FLOW_MONTHS_AR = ["نوفمبر", "ديسمبر", "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر"];
  const FLOW_IN = [412, 388, 455, 430, 498, 520, 476, 540, 565, 512, 590, 612];
  const FLOW_OUT = [365, 402, 398, 421, 450, 470, 488, 455, 510, 530, 520, 548.2];

  function money(value) {
    return Number(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function lSparkPath(values, width, height, pad) {
    const low = Math.min(...values);
    const high = Math.max(...values);
    const span = high - low || 1;
    const points = values.map((value, index) => [
      (index / (values.length - 1)) * width,
      pad + (1 - (value - low) / span) * (height - pad * 2),
    ]);
    const line = points.map((point, index) => `${index ? "L" : "M"}${point[0].toFixed(1)} ${point[1].toFixed(1)}`).join(" ");
    return { line, area: `${line} L${width} ${height} L0 ${height} Z` };
  }

  function createLegacySpark(options = {}) {
    const values = options.values && options.values.length ? options.values : [12, 18, 15, 22, 25, 21, 25];
    const path = lSparkPath(values, 200, 44, 4);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 200 44");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.classList.add("ch-lspark");
    svg.dataset.tone = options.tone || "up";
    svg.setAttribute("aria-hidden", "true");
    const area = document.createElementNS("http://www.w3.org/2000/svg", "path");
    area.setAttribute("d", path.area);
    area.classList.add("ch-lspark-area");
    const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute("d", path.line);
    svg.append(area, line);
    return svg;
  }

  function createCashFlowChart(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    let range = options.range === 6 ? 6 : 12;
    let hover = null;
    const root = el("article", "ch-dash ch-flow");
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    const head = el("div", "ch-dash-head");
    const sums = el("div", "ch-flow-sums");
    const tools = el("div", "ch-dash-tools");
    if (window.createButtonGroup) {
      tools.append(createButtonGroup({
        kind: "segment",
        size: "md",
        label: lang === "ar" ? "المدى" : "Range",
        value: String(range),
        options: [
          { label: lang === "ar" ? "6 أشهر" : "6 months", value: "6" },
          { label: lang === "ar" ? "12 شهراً" : "12 months", value: "12" },
        ],
        onChange(value) {
          range = Number(value);
          hover = null;
          paint();
        },
      }));
    }
    head.append(sums, tools);
    const plot = el("div", "ch-flow-plot");
    const axis = el("div", "ch-flow-axis");
    [750000, 500000, 250000, 0].forEach((value) => {
      const label = el("span");
      label.append(createAmount(value, { size: "xs", whole: true }));
      axis.append(label);
    });
    const body = el("div", "ch-flow-body");
    const grid = el("div", "ch-flow-grid");
    grid.setAttribute("aria-hidden", "true");
    [1, 2, 3, 4].forEach(() => grid.append(el("span")));
    const cols = el("div", "ch-flow-cols");
    const tip = el("div", "ch-flow-tip");
    tip.hidden = true;
    body.append(grid, cols, tip);
    plot.append(axis, body);
    root.append(head, plot);

    function slice() {
      const offset = 12 - range;
      return {
        months: (lang === "ar" ? FLOW_MONTHS_AR : FLOW_MONTHS).slice(offset),
        income: FLOW_IN.slice(offset),
        spend: FLOW_OUT.slice(offset),
        offset,
      };
    }

    function paint() {
      const data = slice();
      const totalIn = data.income.reduce((sum, value) => sum + value, 0) * 1000;
      const totalOut = data.spend.reduce((sum, value) => sum + value, 0) * 1000;
      const net = totalIn - totalOut;
      sums.replaceChildren();
      [
        [lang === "ar" ? "الوارد" : "Money in", totalIn, "in", ""],
        [lang === "ar" ? "الصادر" : "Money out", totalOut, "out", ""],
        [lang === "ar" ? "الصافي" : "Net", net, "net", net >= 0 ? "up" : "down"],
      ].forEach(([label, value, swatch, tone]) => {
        const item = el("div", "ch-flow-sum");
        if (tone) item.dataset.tone = tone;
        const name = el("span", "ch-kicker");
        const mark = el("span", "ch-swatch");
        mark.dataset.tone = swatch === "in" ? "1" : swatch === "out" ? "out" : "net";
        name.append(mark, document.createTextNode(label));
        const figure = amount(value, "s", undefined, undefined, swatch === "net");
        if (tone === "down") figure.dataset.kind = "muted";
        item.append(name, figure);
        sums.append(item);
      });
      cols.replaceChildren();
      cols.dataset.count = String(data.months.length);
      data.months.forEach((month, index) => {
        const col = el("button", "ch-flow-col");
        col.type = "button";
        col.setAttribute("aria-label", month);
        const pair = el("div", "ch-flow-pair");
        [["in", data.income[index]], ["out", data.spend[index]]].forEach(([name, value]) => {
          const bar = el("span", "ch-flow-bar");
          bar.dataset.series = name;
          bar.style.height = `${Math.min(100, (value / 750) * 100)}%`;
          pair.append(bar);
        });
        col.append(pair, el("span", "", month));
        col.addEventListener("mouseenter", () => { hover = index; paintHover(); });
        col.addEventListener("focus", () => { hover = index; paintHover(); });
        cols.append(col);
      });
      paintHover();
    }

    function paintHover() {
      const data = slice();
      [...cols.children].forEach((col, index) => {
        col.dataset.on = hover === index ? "true" : "false";
        col.dataset.dim = hover != null && hover !== index ? "true" : "false";
      });
      if (hover == null) {
        tip.hidden = true;
        return;
      }
      const netMonth = (data.income[hover] - data.spend[hover]) * 1000;
      tip.hidden = false;
      tip.dataset.side = hover > data.months.length / 2 ? "end" : "start";
      tip.style.insetInlineStart = `${((hover + 0.5) / data.months.length) * 100}%`;
      tip.replaceChildren(el("strong", "", `${data.months[hover]} ${hover + data.offset >= 2 ? "2026" : "2025"}`));
      [
        [lang === "ar" ? "الوارد" : "In", data.income[hover] * 1000, "in"],
        [lang === "ar" ? "الصادر" : "Out", data.spend[hover] * 1000, "out"],
      ].forEach(([label, value, tone]) => {
        const row = el("div", "ch-flow-tip-row");
        const name = el("span", "", label);
        name.dataset.tone = tone;
        row.append(name, amount(value, "xs"));
        tip.append(row);
      });
      const netRow = el("div", "ch-flow-tip-row");
      netRow.dataset.net = "true";
      netRow.append(el("span", "", lang === "ar" ? "الصافي" : "Net"), amount(netMonth, "xs", undefined, undefined, true));
      tip.append(netRow);
    }

    plot.addEventListener("mouseleave", () => {
      if (hover == null) return;
      hover = null;
      paintHover();
    });
    paint();
    return root;
  }

  function createBalanceLine(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const width = 600;
    const height = 200;
    const low = 300000;
    const high = 1400000;
    const rows = [];
    let value = 1150000;
    for (let index = 0; index < 30; index += 1) {
      value += Math.sin(index * 1.7) * 26000 + (index % 7 === 3 ? -62000 : 14000) + (index === 24 ? -120000 : 0) + (index === 26 ? 160000 : 0);
      rows.push(Math.round(value * 100) / 100);
    }
    rows[29] = 1284530.2;
    let point = null;
    const root = el("article", "ch-dash ch-line");
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    const head = el("div", "ch-dash-head");
    const totals = el("div", "ch-line-totals");
    const label = el("span", "ch-kicker", lang === "ar" ? "الحساب الرئيسي · اليوم" : "Main account · today");
    const figure = el("div", "ch-line-figure");
    const delta = el("span", "ch-ldelta");
    totals.append(label, figure, delta);
    head.append(totals);
    const plot = el("div", "ch-line-plot");
    const stage = el("div", "ch-line-stage");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.classList.add("ch-line-svg");
    svg.setAttribute("aria-hidden", "true");
    const payroll = dueLabel("ch-line-payroll", lang, 340000);
    const cross = el("span", "ch-line-cross");
    const dot = el("span", "ch-line-dot");
    cross.hidden = true;
    dot.hidden = true;
    const hits = el("div", "ch-line-hits");
    stage.append(svg, payroll, cross, dot, hits);
    const dates = el("div", "ch-line-dates");
    ["20 Sep", "27 Sep", "4 Oct", "11 Oct", "19 Oct"].forEach((text) => dates.append(el("span", "", text)));
    plot.append(stage, dates);
    root.append(head, plot);

    function dayLabel(index) {
      return new Date(2026, 8, 20 + index).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-GB", { day: "numeric", month: "short" });
    }

    function paint() {
      const points = rows.map((row, index) => [
        (index / 29) * width,
        height - ((row - low) / (high - low)) * height,
      ]);
      const line = points.map((pt, index) => `${index ? "L" : "M"}${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`).join(" ");
      svg.replaceChildren();
      const area = document.createElementNS("http://www.w3.org/2000/svg", "path");
      area.setAttribute("d", `${line} L${width} ${height} L0 ${height} Z`);
      area.classList.add("ch-line-area");
      const threshold = document.createElementNS("http://www.w3.org/2000/svg", "line");
      const thresholdY = height - ((340000 - low) / (high - low)) * height;
      threshold.setAttribute("x1", "0");
      threshold.setAttribute("x2", String(width));
      threshold.setAttribute("y1", thresholdY.toFixed(1));
      threshold.setAttribute("y2", thresholdY.toFixed(1));
      threshold.classList.add("ch-line-threshold");
      const stroke = document.createElementNS("http://www.w3.org/2000/svg", "path");
      stroke.setAttribute("d", line);
      stroke.classList.add("ch-line-stroke");
      svg.append(area, threshold, stroke);
      payroll.style.insetBlockStart = `${(thresholdY / height) * 100}%`;
      const index = point == null ? 29 : point;
      const change = rows[index] - rows[0];
      label.textContent = point == null
        ? (lang === "ar" ? "الحساب الرئيسي · اليوم" : "Main account · today")
        : `${dayLabel(index)} · ${lang === "ar" ? "الرصيد" : "closing balance"}`;
      figure.replaceChildren(amount(rows[index], "l"));
      delta.dataset.up = change >= 0 ? "true" : "false";
      delta.replaceChildren(
        el("span", "", change >= 0 ? (lang === "ar" ? "ارتفاع" : "Up") : (lang === "ar" ? "انخفاض" : "Down")),
        amount(Math.abs(change), "xs"),
        el("span", "", lang === "ar" ? "منذ 20 سبتمبر" : "since 20 Sep"),
      );
      const active = point != null;
      cross.hidden = !active;
      dot.hidden = !active;
      if (active) {
        cross.style.insetInlineStart = `${(points[index][0] / width) * 100}%`;
        dot.style.insetInlineStart = `${(points[index][0] / width) * 100}%`;
        dot.style.insetBlockStart = `${(points[index][1] / height) * 100}%`;
      }
    }

    hits.replaceChildren();
    rows.forEach((_, index) => {
      const hit = el("button", "ch-line-hit");
      hit.type = "button";
      hit.setAttribute("aria-label", dayLabel(index));
      hit.addEventListener("mouseenter", () => { point = index; paint(); });
      hit.addEventListener("focus", () => { point = index; paint(); });
      hits.append(hit);
    });
    plot.addEventListener("mouseleave", () => {
      if (point == null) return;
      point = null;
      paint();
    });
    paint();
    return root;
  }

  function createSparkRows(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const rows = options.rows || [
      { label: "Nour Trading Co", labelAr: "نور للتجارة", values: [12, 18, 15, 22, 25, 21, 25], amount: 25000, change: "+ 19%", tone: "down" },
      { label: "Google Ads", labelAr: "إعلانات جوجل", values: [4, 3.2, 3.8, 2.6, 2.4, 2.2, 2], amount: 2000, change: "− 9%", tone: "up" },
      { label: "Careem Business", labelAr: "كريم للأعمال", values: [0.8, 1.1, 1.4, 1.2, 1.7, 2.1, 2.4], amount: 2412.75, change: "+ 34%", tone: "down" },
      { label: "Elm Software", labelAr: "علم للبرمجيات", values: [12, 12, 12, 12, 12, 12, 12], amount: 12000, change: "0%", tone: "flat" },
    ];
    const root = el("div", "ch-lsparks");
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    rows.forEach((row) => {
      const line = el("div", "ch-lspark-row");
      const change = el("span", "ch-lspark-change", row.change);
      change.dataset.tone = row.tone || "flat";
      line.append(
        el("span", "ch-lspark-label", lang === "ar" ? (row.labelAr || row.label) : row.label),
        createLegacySpark({ values: row.values, tone: row.tone }),
        amount(row.amount, "s"),
        change,
      );
      root.append(line);
    });
    return root;
  }

  function createCategoryMeter(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const parts = (options.parts || [
      { label: "Suppliers", labelAr: "الموردون", value: 268400, tone: 1 },
      { label: "Payroll", labelAr: "الرواتب", value: 182000, tone: 2 },
      { label: "Advertising", labelAr: "الإعلانات", value: 52000, tone: 3 },
      { label: "Travel", labelAr: "السفر", value: 28300, tone: 4 },
      { label: "Other", labelAr: "أخرى", value: 17500, tone: 5 },
    ]).slice(0, 5);
    const total = parts.reduce((sum, part) => sum + part.value, 0);
    const root = el("div", "ch-meter");
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    root.append(el("span", "ch-kicker", lang === "ar" ? "الإنفاق حسب الفئة · أكتوبر" : "Spend by category · October"));
    const bar = el("div", "ch-meter-bar");
    const list = el("div", "ch-meter-list");
    parts.forEach((part) => {
      const share = part.value / total;
      const piece = el("span", "ch-meter-seg");
      piece.dataset.tone = String(part.tone);
      piece.style.flex = String(part.value);
      bar.append(piece);
      const row = el("div", "ch-meter-row");
      const swatch = el("span", "ch-swatch");
      swatch.dataset.tone = String(part.tone);
      const pct = el("span", "ch-pct", `${Math.round(share * 100)}%`);
      pct.dir = "ltr";
      row.append(swatch, el("span", "ch-legend-label", lang === "ar" ? (part.labelAr || part.label) : part.label), amount(part.value, "xs"), pct);
      list.append(row);
    });
    root.append(bar, list);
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
  window.createCashFlowChart = createCashFlowChart;
  window.createBalanceLine = createBalanceLine;
  window.createSparkRows = createSparkRows;
  window.createCategoryMeter = createCategoryMeter;
  window.CHART_DAYS = DAYS;
})();
