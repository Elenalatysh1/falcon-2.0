/**
 * Date pickers. Load vendor/hala-icons.js and components/button/button.js, then this script.
 *
 * createDatePicker({ value, open, inline, lang, onChange }) — single date, type or pick.
 * createDateRange({ start, end, open, lang, onChange }) — trigger, presets and two months.
 * createDateSheet({ value, lang, onChange }) — mobile sheet calendar.
 * createDateWheel({ value, lang, onChange }) — date-of-birth wheel.
 * createDateCell(state, day, size) — one day cell, for specimens.
 *
 * Dates are [year, monthIndex, day]. today sets the current day of the picker, the range and the sheet. In the examples it is 15 Oct 2026.
 * Weeks start on Sunday. Transfer dates skip the past and Friday–Saturday.
 */
(function () {
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const WEEK = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const TODAY = [2026, 9, 15];

  const COPY = {
    en: {
      months: MONTHS, shortMonths: MONTHS.map((name) => name.slice(0, 3)), week: WEEK, weekShort: WEEK.map((name) => name[0]), locale: "en-GB",
      prev: "Previous month", next: "Next month", field: "Transfer date", openCalendar: "Open calendar", nextDay: "Next business day", done: "Done",
      presets: ["Today", "Yesterday", "Last 7 days", "This month", "Last month", "Last 90 days", "Custom"],
      pick: "Pick dates", start: "Start", end: "End", pickEnd: "Pick end date", clear: "Clear", apply: "Apply",
      sendOn: "Send on", quick: ["Next business day", "In a week", "End of month"], confirm: "Confirm date",
      birth: "Date of birth", columns: ["Day", "Month", "Year"],
      days: (count) => `${count} day${count > 1 ? "s" : ""}`,
      age: (years) => `Age ${years}. Must be 18 or older to own a business account.`,
      arrives: (text) => `${text} · arrives the same day`,
      closed: (day) => `${day}: banks are closed. Pick Sun–Thu.`,
      pickDate: "Pick a date",
    },
    ar: {
      months: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
      week: ["ح", "ن", "ث", "ر", "خ", "ج", "س"], locale: "ar-EG-u-nu-latn",
      prev: "الشهر السابق", next: "الشهر التالي", field: "تاريخ التحويل", openCalendar: "فتح التقويم", nextDay: "يوم العمل التالي", done: "تم",
      presets: ["اليوم", "أمس", "آخر 7 أيام", "هذا الشهر", "الشهر الماضي", "آخر 90 يوماً", "مخصص"],
      pick: "اختر التواريخ", start: "البداية", end: "النهاية", pickEnd: "اختر تاريخ النهاية", clear: "مسح", apply: "تطبيق",
      sendOn: "الإرسال في", quick: ["يوم العمل التالي", "بعد أسبوع", "نهاية الشهر"], confirm: "تأكيد التاريخ",
      birth: "تاريخ الميلاد", columns: ["اليوم", "الشهر", "السنة"],
      days: (count) => (count === 1 ? "يوم واحد" : count === 2 ? "يومان" : count <= 10 ? `${count} أيام` : `${count} يوماً`),
      age: (years) => `العمر ${years}. يجب أن يكون عمرك 18 عاماً أو أكثر لتملّك حساب تجاري.`,
      arrives: (text) => `${text} · يصل في اليوم نفسه`,
      closed: (day) => `${day}: البنوك مغلقة. اختر من الأحد إلى الخميس.`,
      pickDate: "اختر تاريخاً",
    },
  };
  COPY.ar.shortMonths = COPY.ar.months;
  COPY.ar.weekShort = COPY.ar.week;

  const copyFor = (lang) => COPY[lang === "ar" ? "ar" : "en"];

  function setLang(node, lang) {
    if (lang !== "ar") return node;
    node.dir = "rtl";
    node.lang = "ar";
    return node;
  }

  function pascal(kebab) {
    return kebab.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
  }

  function drawIcon(name) {
    const iconSet = window.halaIcons;
    if (!iconSet || !name) return null;
    const node = iconSet.icons[pascal(name)];
    if (!node) return null;
    const svg = iconSet.createElement(node);
    svg.classList.add("hala-icon");
    svg.dataset.icon = name;
    svg.style.strokeWidth = "var(--stroke-1-7)";
    if (name === "chevron-left" || name === "chevron-right") svg.dataset.mirror = "true";
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function key(date) {
    return date[0] * 10000 + date[1] * 100 + date[2];
  }

  function same(a, b) {
    return !!a && !!b && key(a) === key(b);
  }

  function fmt(date) {
    if (!date) return "";
    return `${String(date[2]).padStart(2, "0")}/${String(date[1] + 1).padStart(2, "0")}/${date[0]}`;
  }

  function parse(value) {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
    if (!match) return null;
    const day = Number(match[1]);
    const month = Number(match[2]) - 1;
    const year = Number(match[3]);
    const probe = new Date(year, month, day);
    if (probe.getFullYear() !== year || probe.getMonth() !== month || probe.getDate() !== day) return null;
    return [year, month, day];
  }

  function mask(value) {
    const digits = value.replace(/\D/g, "").slice(0, 8);
    if (digits.length > 4) return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    if (digits.length > 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  }

  function cells(year, month) {
    const first = new Date(year, month, 1).getDay();
    const days = new Date(year, month + 1, 0).getDate();
    const out = [];
    for (let i = 0; i < first; i += 1) out.push(null);
    for (let day = 1; day <= days; day += 1) out.push(day);
    while (out.length % 7) out.push(null);
    return out;
  }

  function shift(year, month, delta) {
    let nextMonth = month + delta;
    let nextYear = year;
    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    }
    if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }
    return [nextYear, nextMonth];
  }

  function weekday(date, t) {
    const day = new Date(date[0], date[1], date[2]);
    if (t === COPY.ar) return `${day.toLocaleDateString(t.locale, { weekday: "long" })} ${date[2]} ${t.months[date[1]]}`;
    return day.toLocaleDateString(t.locale, { weekday: "long", day: "numeric", month: "long" });
  }

  function blocked(date, today) {
    const stamp = key(date);
    const dow = new Date(date[0], date[1], date[2]).getDay();
    return stamp < key(today) || dow === 5 || dow === 6;
  }

  /* The day that is so many days after a date. */
  function plus(date, count) {
    const day = new Date(date[0], date[1], date[2] + count);
    return [day.getFullYear(), day.getMonth(), day.getDate()];
  }

  /* Tomorrow, or the Sunday after a weekend. */
  function nextBusinessDay(today) {
    let day = plus(today, 1);
    while (blocked(day, today)) day = plus(day, 1);
    return day;
  }

  /* The last day of the month that banks are open. */
  function monthEnd(today) {
    let day = [today[0], today[1], new Date(today[0], today[1] + 1, 0).getDate()];
    while (blocked(day, today) && key(day) > key(today)) day = plus(day, -1);
    return day;
  }

  function button(label, variant, size, icon, aria, trailing) {
    if (window.createButton) {
      return window.createButton({
        label,
        variant,
        size,
        icon,
        trailingIcon: trailing,
        iconOnly: !!icon && !label,
        ariaLabel: aria || label,
      });
    }
    const node = el("button", "", label || aria);
    node.type = "button";
    if (aria) node.setAttribute("aria-label", aria);
    return node;
  }

  function weekRow(labels) {
    const row = el("div", "date-week");
    labels.forEach((name) => row.append(el("span", "", name)));
    return row;
  }

  function navButton(direction, onClick, t) {
    const node = button("", "secondary", "sm", direction === "prev" ? "chevron-left" : "chevron-right", direction === "prev" ? t.prev : t.next);
    node.classList.add("date-nav");
    node.addEventListener("click", onClick);
    return node;
  }

  function dayButton(date, flags, onPick, t) {
    const node = el("button", "date-cell", String(date[2]));
    node.type = "button";
    node.setAttribute("aria-label", `${date[2]} ${t.months[date[1]]}`);
    node.setAttribute("aria-pressed", flags.selected ? "true" : "false");
    if (flags.selected) node.dataset.selected = "true";
    if (flags.today) {
      node.dataset.today = "true";
      node.setAttribute("aria-current", "date");
    }
    if (flags.past) node.dataset.past = "true";
    if (flags.inRange) node.dataset.in = "true";
    if (flags.disabled) node.disabled = true;
    node.addEventListener("click", () => {
      if (!flags.disabled && onPick) onPick(date);
    });
    return node;
  }

  function bindGrid(grid, onMove) {
    grid.addEventListener("keydown", (event) => {
      const buttons = [...grid.querySelectorAll(".date-cell")];
      const current = buttons.indexOf(document.activeElement);
      if (current < 0) return;
      let step = 0;
      const forward = getComputedStyle(grid).direction === "rtl" ? -1 : 1;
      if (event.key === "ArrowRight") step = forward;
      else if (event.key === "ArrowLeft") step = -forward;
      else if (event.key === "ArrowDown") step = 7;
      else if (event.key === "ArrowUp") step = -7;
      else return;
      event.preventDefault();
      let next = current + step;
      while (next >= 0 && next < buttons.length && buttons[next].disabled) next += Math.sign(step);
      if (buttons[next] && !buttons[next].disabled) buttons[next].focus();
      else if (onMove) {
        onMove(Math.sign(step));
        if (grid.contains(document.activeElement)) return;
        const days = [...grid.querySelectorAll(".date-cell:not(:disabled)")];
        (step > 0 ? days[0] : days[days.length - 1])?.focus();
      }
    });
  }

  /* The days are rebuilt on every change, so keep the keyboard on the same day. */
  function redraw(grid, draw) {
    const held = grid.contains(document.activeElement) ? document.activeElement.getAttribute("aria-label") : null;
    grid.replaceChildren();
    draw();
    if (held) [...grid.querySelectorAll(".date-cell")].find((node) => node.getAttribute("aria-label") === held)?.focus({ preventScroll: true });
  }

  function createDatePicker(options = {}) {
    const today = options.today || TODAY;
    let value = options.value || nextBusinessDay(today);
    let month = value[1];
    let year = value[0];
    let open = options.open !== false;
    const t = copyFor(options.lang);

    const root = setLang(el("div", "date-picker"), options.lang);
    if (options.inline) root.dataset.inline = "true";
    const field = window.createInput ? window.createInput({
      label: t.field,
      value: fmt(value),
      hint: t.arrives(weekday(value, t)),
      trailingIcon: "calendar",
      mono: true,
      inputMode: "numeric",
      onChange: (next) => {
        const parsed = parse(next);
        if (!parsed) return;
        value = parsed;
        month = parsed[1];
        year = parsed[0];
        syncHint(next);
        renderGrid();
        if (options.onChange) options.onChange(value);
      },
    }) : el("div");
    const control = field.querySelector("input");
    const trail = field.querySelector(".input-trail");
    if (trail) {
      const opener = el("button", "input-trail");
      opener.type = "button";
      opener.setAttribute("aria-label", t.openCalendar);
      opener.setAttribute("aria-expanded", open ? "true" : "false");
      while (trail.firstChild) opener.append(trail.firstChild);
      trail.replaceWith(opener);
      opener.addEventListener("click", (event) => {
        event.stopPropagation();
        open = !open;
        syncOpen();
      });
    }
    if (control) {
      control.autocomplete = "off";
      control.addEventListener("input", () => {
        const next = mask(control.value);
        if (next !== control.value) control.value = next;
      }, true);
    }

    const pop = el("div", "date-popover");
    const head = el("div", "date-head");
    const title = el("span", "date-month");
    const grid = el("div", "date-grid");
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", t.field);
    const foot = el("div", "date-popover-foot");
    const nextDay = button(t.nextDay, "ghost", "sm");
    const done = button(t.done, "ink", "sm");
    head.append(
      navButton("prev", () => {
        [year, month] = shift(year, month, -1);
        renderGrid();
      }, t),
      title,
      navButton("next", () => {
        [year, month] = shift(year, month, 1);
        renderGrid();
      }, t),
    );
    foot.append(nextDay, done);
    pop.append(head, weekRow(t.week), grid, foot);
    root.append(field, pop);

    function syncHint(text) {
      const hint = field.querySelector(".input-hint");
      const parsed = parse(text || (control ? control.value : ""));
      if (!hint) return;
      if (parsed && blocked(parsed, today)) {
        const name = new Date(parsed[0], parsed[1], parsed[2]).toLocaleDateString(t.locale, { weekday: "long" });
        hint.textContent = t.closed(name);
        field.dataset.error = "true";
      } else if (parsed) {
        hint.textContent = t.arrives(weekday(parsed, t));
        field.dataset.error = "false";
      } else {
        hint.textContent = t.pickDate;
        field.dataset.error = "false";
      }
      if (control) control.setAttribute("aria-invalid", field.dataset.error);
    }

    function syncOpen() {
      pop.hidden = !open;
      field.dataset.open = open ? "true" : "false";
      const opener = field.querySelector("button.input-trail");
      if (opener) opener.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function renderGrid() {
      title.textContent = `${t.months[month]} ${year}`;
      redraw(grid, () => cells(year, month).forEach((day) => {
        if (!day) {
          grid.append(el("span", ""));
          return;
        }
        const date = [year, month, day];
        const past = key(date) < key(today);
        grid.append(dayButton(date, {
          selected: same(date, value),
          today: same(date, today),
          past,
          disabled: blocked(date, today),
        }, (picked) => {
          value = picked;
          if (control) control.value = fmt(picked);
          syncHint(fmt(picked));
          renderGrid();
          if (options.onChange) options.onChange(value);
        }, t));
      }));
    }

    nextDay.addEventListener("click", () => {
      value = nextBusinessDay(today);
      [year, month] = value;
      if (control) control.value = fmt(value);
      syncHint(fmt(value));
      renderGrid();
      if (options.onChange) options.onChange(value);
    });
    function close() {
      open = false;
      syncOpen();
      field.querySelector("button.input-trail")?.focus();
    }

    done.addEventListener("click", close);
    root.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && open) {
        event.preventDefault();
        close();
      }
    });
    bindGrid(grid, (dir) => {
      if (dir < 0 && key([year, month, 1]) <= key(today)) return;
      [year, month] = shift(year, month, dir);
      renderGrid();
    });

    renderGrid();
    syncOpen();
    return root;
  }

  function createDateRange(options = {}) {
    const today = options.today || TODAY;
    let start = options.start || [2026, 9, 1];
    let end = options.end || [2026, 9, 14];
    let hover = null;
    let cursor = 8;
    let preset = null;
    let open = options.open !== false;
    const t = copyFor(options.lang);
    const CUSTOM = 6;

    const presets = [
      [today, today],
      [plus(today, -1), plus(today, -1)],
      [plus(today, -6), today],
      [[today[0], today[1], 1], today],
      [[2026, 8, 1], [2026, 8, 30]],
      [plus(today, -89), today],
      [null, null],
    ];

    const root = setLang(el("div", "date-range"), options.lang);
    const trigger = button(t.pick, "secondary", "md", "calendar", t.pick, "chevron-up");
    trigger.classList.add("date-range-trigger");
    trigger.removeAttribute("aria-label");
    const chevron = drawIcon("chevron-down");
    const panel = el("div", "date-range-panel");
    const side = el("div", "date-presets");
    const main = el("div", "date-months");
    const months = el("div", "date-month-pair");
    const foot = el("div", "date-range-foot");
    const startBox = el("span", "date-readout");
    const endBox = el("span", "date-readout");
    const days = el("span", "date-days");
    const actions = el("div", "date-range-actions");
    const clear = button(t.clear, "secondary", "md");
    const apply = button(t.apply, "primary", "md");
    actions.append(clear, apply);
    foot.append(startBox, el("span", "", "–"), endBox, days, actions);
    main.append(months, foot);
    panel.append(side, main);
    root.append(trigger, panel);

    function label() {
      if (preset !== null && preset !== CUSTOM) return t.presets[preset];
      if (start && end) {
        const short = (date) => `${date[2]} ${t.shortMonths[date[1]]}`;
        return `${short(start)} – ${short(end)}`;
      }
      return t.pick;
    }

    function span() {
      const endKey = end ? key(end) : hover && start ? key(hover) : null;
      const startKey = start ? key(start) : null;
      if (!startKey) return [null, null];
      if (!endKey) return [startKey, startKey];
      return [Math.min(startKey, endKey), Math.max(startKey, endKey)];
    }

    function renderMonth(year, month, index) {
      const block = el("div", "");
      block.dataset.month = `${year}-${month}`;
      const head = el("div", "date-month-head");
      const title = el("span", "date-month", `${t.months[month]} ${year}`);
      const prev = navButton("prev", () => {
        cursor -= 1;
        render();
      }, t);
      const next = navButton("next", () => {
        cursor = Math.min(cursor + 1, 9);
        render();
      }, t);
      prev.dataset.slot = index === 0 ? "on" : "off";
      next.dataset.slot = index === 1 ? "on" : "off";
      head.append(prev, title, next);
      const grid = el("div", "date-grid");
      const [lo, hi] = span();
      cells(year, month).forEach((day, cellIndex) => {
        const band = el("div", "date-band");
        if (!day) {
          grid.append(band);
          return;
        }
        const date = [year, month, day];
        const stamp = key(date);
        const future = stamp > key(today);
        const edge = stamp === lo || stamp === hi;
        const inside = lo && hi && stamp > lo && stamp < hi;
        if (edge && lo !== hi && stamp === lo) band.dataset.edge = "start";
        if (edge && lo !== hi && stamp === hi) band.dataset.edge = "end";
        if (inside) band.dataset.in = "true";
        const cell = dayButton(date, {
          selected: edge,
          today: same(date, today),
          inRange: inside,
          disabled: future,
        }, (picked) => {
          const pickedKey = key(picked);
          if (!start || end) {
            start = picked;
            end = null;
          } else if (key(start) <= pickedKey) {
            end = picked;
          } else {
            end = start;
            start = picked;
          }
          hover = null;
          preset = null;
          render();
          if (options.onChange) options.onChange({ start, end });
        }, t);
        cell.addEventListener("mouseenter", () => {
          if (start && !end && !same(hover, date)) {
            hover = date;
            render();
          }
        });
        band.append(cell);
        grid.append(band);
      });
      block.append(head, weekRow(t.week), grid);
      return block;
    }

    function render() {
      const triggerLabel = trigger.querySelector(".button-label");
      if (triggerLabel) triggerLabel.textContent = label();
      else trigger.textContent = label();
      side.replaceChildren();
      presets.forEach(([a, b], index) => {
        const on = preset !== null ? preset === index : !!(start && end && a && same(a, start) && same(b, end));
        const item = el("button", "date-preset", t.presets[index]);
        item.type = "button";
        item.setAttribute("aria-pressed", on ? "true" : "false");
        item.addEventListener("click", () => {
          if (a) {
            start = a;
            end = b;
            preset = index;
            cursor = a[1] === 9 ? 8 : a[1] + (a[0] - 2026) * 12;
          } else {
            preset = CUSTOM;
            start = null;
            end = null;
          }
          hover = null;
          render();
          if (options.onChange) options.onChange({ start, end, preset });
        });
        side.append(item);
      });
      /* The months are rebuilt, so keep the keyboard on the same day or arrow. */
      const active = months.contains(document.activeElement) ? document.activeElement : null;
      const held = active && `${active.closest("[data-month]")?.dataset.month}|${active.getAttribute("aria-label")}`;
      const first = ((cursor % 12) + 12) % 12;
      const firstYear = 2026 + Math.floor(cursor / 12);
      const second = (first + 1) % 12;
      const secondYear = first === 11 ? firstYear + 1 : firstYear;
      months.replaceChildren(renderMonth(firstYear, first, 0), renderMonth(secondYear, second, 1));
      if (held) [...months.querySelectorAll("button")].find((node) => `${node.closest("[data-month]")?.dataset.month}|${node.getAttribute("aria-label")}` === held)?.focus({ preventScroll: true });
      startBox.textContent = start ? fmt(start) : t.start;
      endBox.textContent = end ? fmt(end) : start ? t.pickEnd : t.end;
      startBox.dataset.empty = start ? "false" : "true";
      endBox.dataset.empty = end ? "false" : "true";
      startBox.dataset.active = start ? "false" : "true";
      endBox.dataset.active = start && !end ? "true" : "false";
      const count = start && end ? Math.round((new Date(end[0], end[1], end[2]) - new Date(start[0], start[1], start[2])) / 86400000) + 1 : 0;
      days.textContent = count ? t.days(count) : "";
      apply.disabled = !(start && end);
    }

    clear.addEventListener("click", () => {
      start = null;
      end = null;
      preset = CUSTOM;
      hover = null;
      render();
    });
    const chevronUp = trigger.querySelector('[data-icon="chevron-up"]');
    function syncOpen() {
      panel.hidden = !open;
      trigger.dataset.open = open ? "true" : "false";
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      if (!chevronUp || !chevron) return;
      const shown = trigger.contains(chevronUp) ? chevronUp : chevron;
      const next = open ? chevronUp : chevron;
      if (shown !== next) shown.replaceWith(next);
    }
    trigger.addEventListener("click", () => {
      open = !open;
      syncOpen();
    });
    root.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !open) return;
      event.preventDefault();
      open = false;
      syncOpen();
      trigger.focus();
    });
    bindGrid(months, (dir) => {
      cursor = Math.min(cursor + dir, 9);
      render();
    });
    render();
    root.dataset.panel = open ? "true" : "false";
    syncOpen();
    return root;
  }

  function createDateSheet(options = {}) {
    const today = options.today || TODAY;
    let value = options.value || nextBusinessDay(today);
    let month = value[1];
    const t = copyFor(options.lang);
    const quick = [nextBusinessDay(today), plus(today, 7), monthEnd(today)];
    const root = setLang(el("div", "date-sheet"), options.lang);
    root.append(el("span", "date-handle"));
    const title = el("div", "date-sheet-title");
    const heading = el("strong", "", t.sendOn);
    const current = el("span", "");
    title.append(heading, current);
    const chips = el("div", "date-quick");
    const head = el("div", "date-head");
    const monthTitle = el("span", "date-month");
    const grid = el("div", "date-grid");
    const confirm = button(t.confirm, "primary", "lg");
    confirm.classList.add("date-confirm");
    head.append(
      navButton("prev", () => {
        month = Math.max(9, month - 1);
        render();
      }, t),
      monthTitle,
      navButton("next", () => {
        month = Math.min(11, month + 1);
        render();
      }, t),
    );
    root.append(title, chips, head, weekRow(t.weekShort), grid, confirm);

    function render() {
      current.textContent = fmt(value);
      monthTitle.textContent = `${t.months[month]} 2026`;
      chips.replaceChildren();
      quick.forEach((date, index) => {
        const chip = window.createButton({ label: t.quick[index], variant: "secondary", size: "sm", role: "chip", selected: same(date, value) });
        chip.setAttribute("aria-pressed", same(date, value) ? "true" : "false");
        chip.addEventListener("click", () => {
          value = date;
          month = date[1];
          render();
          if (options.onChange) options.onChange(value);
        });
        chips.append(chip);
      });
      redraw(grid, () => cells(2026, month).forEach((day) => {
        if (!day) {
          grid.append(el("span", ""));
          return;
        }
        const date = [2026, month, day];
        grid.append(dayButton(date, {
          selected: same(date, value),
          today: same(date, today),
          past: key(date) < key(today),
          disabled: blocked(date, today),
        }, (picked) => {
          value = picked;
          render();
          if (options.onChange) options.onChange(value);
        }, t));
      }));
    }

    bindGrid(grid, (dir) => {
      month = Math.max(9, Math.min(11, month + dir));
      render();
    });
    render();
    return root;
  }

  function createDateWheel(options = {}) {
    let value = options.value || [1991, 11, 12];
    const t = copyFor(options.lang);
    const days = Array.from({ length: 31 }, (_, index) => String(index + 1).padStart(2, "0"));
    const months = t.shortMonths;
    const years = Array.from({ length: 80 }, (_, index) => String(2008 - index));
    const root = setLang(el("div", "date-wheel"), options.lang);
    root.append(el("span", "date-handle"));
    const title = el("div", "date-wheel-title");
    const current = el("span", "");
    title.append(el("strong", "", t.birth), current);
    const wheels = el("div", "date-wheels");
    wheels.append(el("span", "date-wheels-mark"));
    const note = el("p", "date-wheel-note");
    const done = button(t.done, "primary", "lg");
    done.classList.add("date-confirm");
    let locking = false;
    const columns = [days, months, years].map((list, index) => {
      const column = el("div", "date-column");
      column.dataset.part = ["day", "month", "year"][index];
      column.tabIndex = 0;
      column.setAttribute("role", "spinbutton");
      column.setAttribute("aria-label", t.columns[index]);
      column.setAttribute("aria-valuemin", index === 2 ? "1929" : "1");
      column.setAttribute("aria-valuemax", String(index === 2 ? 2008 : list.length));
      column.append(el("div", "date-column-pad"));
      list.forEach((label) => column.append(el("div", "date-wheel-item", label)));
      column.append(el("div", "date-column-pad"));
      column.addEventListener("scroll", () => {
        if (locking) return;
        const item = column.querySelector(".date-wheel-item");
        const height = item ? item.offsetHeight : 0;
        if (!height) return;
        const next = Math.max(0, Math.min(list.length - 1, Math.round(column.scrollTop / height)));
        const copy = value.slice();
        if (index === 0) copy[2] = next + 1;
        if (index === 1) copy[1] = next;
        if (index === 2) copy[0] = 2008 - next;
        if (copy[0] === value[0] && copy[1] === value[1] && copy[2] === value[2]) return;
        value = copy;
        paint();
        if (options.onChange) options.onChange(value);
      });
      column.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        event.preventDefault();
        const item = column.querySelector(".date-wheel-item");
        const height = item ? item.offsetHeight : 0;
        column.scrollTop += event.key === "ArrowDown" ? height : -height;
      });
      wheels.append(column);
      return column;
    });
    root.append(title, wheels, note, done);

    function age() {
      return 2026 - value[0] - (value[1] > 9 || (value[1] === 9 && value[2] > 15) ? 1 : 0);
    }

    function paint() {
      current.textContent = fmt(value);
      note.textContent = t.age(age());
      const indexes = [value[2] - 1, value[1], 2008 - value[0]];
      columns.forEach((column, index) => {
        column.setAttribute("aria-valuenow", String([value[2], value[1] + 1, value[0]][index]));
        column.setAttribute("aria-valuetext", [String(value[2]), t.months[value[1]], String(value[0])][index]);
        [...column.querySelectorAll(".date-wheel-item")].forEach((item, itemIndex) => {
          item.dataset.on = itemIndex === indexes[index] ? "true" : "false";
          /* Rows fade towards the edges: the neighbours are tertiary, the rest lighter. */
          item.dataset.near = Math.abs(itemIndex - indexes[index]) === 1 ? "true" : "false";
        });
      });
    }

    function align() {
      locking = true;
      const indexes = [value[2] - 1, value[1], 2008 - value[0]];
      columns.forEach((column, index) => {
        const item = column.querySelector(".date-wheel-item");
        const height = item ? item.offsetHeight : 0;
        if (height) column.scrollTop = indexes[index] * height;
      });
      locking = false;
    }

    paint();
    const seen = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        align();
        seen.disconnect();
      }
    });
    seen.observe(root);
    return root;
  }

  window.createDatePicker = createDatePicker;
  window.createDateRange = createDateRange;
  window.createDateSheet = createDateSheet;
  window.createDateWheel = createDateWheel;
  window.createDateCell = function createDateCell(state, label, size) {
    const band = el("span", "date-sample");
    const node = el("span", "date-cell date-cell-sample", label);
    node.dataset.state = state;
    if (size === "mobile") band.dataset.size = "mobile";
    if (["range", "range-start", "range-end"].includes(state)) band.dataset.band = "true";
    band.append(node);
    return band;
  };
})();
