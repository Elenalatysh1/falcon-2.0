/**
 * Time picker. Load vendor/hala-icons.js, button.js, button-groups.js, inputs.js and selection.js, then this script.
 *
 * createTimeSlots({ value, days, lang }) quick picks, Time field and the slot menu. days: the words for today and the next business day
 * createTimeColumns({ value, lang })    Time field and the hour, minute and AM/PM panel
 * createOpeningHours({ lang, today })   one week of branch hours. today: index of the day marked as today, 0 is Sunday; 4 as in Figma
 * createTimeWheel({ value, lang })      iOS sheet
 * createTimeDial({ value, lang })       Android dialog
 *
 * Times are 12-hour Mono by default. Slots step 30 minutes; columns and the dial step 5.
 */
(function () {
  const DAY = 24 * 60;
  const CUTOFF = 16 * 60;
  const STEP = 30;

  const COPY = {
    en: {
      am: "AM", pm: "PM", now: "Now", beforeCutoff: "Before cut-off", sendAt: "Send at", slots: "Time slots", openList: "Open time list",
      nextDay: "Next day", after: "Outside transfer hours", cutoffNote: "Transfers after 4:00 PM go out the next business day.",
      late: (day) => `After the cut-off · arrives ${day}`, soon: (day) => `Arrives within minutes · ${day}`, arrival: ["Thu 15 Oct", "Sun 18 Oct"], noSlot: "No slot matches. Use hh:mm, e.g. 09:30.",
      payroll: "Payroll run time", hour: "HOUR", minute: "MIN", period: "AM/PM", done: "Done", twelve: "12h", twentyFour: "24h", format: "Clock format",
      openPanel: "Open time columns",
      days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], today: "today",
      branch: "Olaya branch · opening hours", copyAll: "Copy Sunday to all days", from: "From", to: "To", closed: "Closed",
      split: "+ Split shift", remove: "Remove range", invalid: "Closing must be after opening", change: "Click to change",
      opening: "opening", closing: "closing", openOn: (day) => `Open on ${day}`,
      summary: (open) => `Open ${open} ${open === 1 ? "day" : "days"} · closed ${7 - open}`,
      zone: "All times are Riyadh time (GMT+3). Times past midnight show \"+1\".",
      runAt: "Run at", sameDay: "Salaries arrive the same day.", nextBusiness: "After 4:00 PM · salaries arrive next business day.",
      selectTime: "Select time", cancel: "Cancel", ok: "OK", keyboard: "Type time", hourName: "Hour", minuteName: "Minute", periodName: "AM or PM",
    },
    ar: {
      am: "ص", pm: "م", now: "الآن", beforeCutoff: "قبل وقت الإيقاف", sendAt: "وقت الإرسال", slots: "المواعيد", openList: "فتح قائمة المواعيد",
      nextDay: "اليوم التالي", after: "خارج أوقات التحويل", cutoffNote: "التحويلات بعد 4:00 م تُرسل في يوم العمل التالي.",
      late: (day) => `بعد وقت الإيقاف · يصل ${day}`, soon: (day) => `يصل خلال دقائق · ${day}`, arrival: ["الخميس 15 أكتوبر", "الأحد 18 أكتوبر"], noSlot: "لا يوجد موعد مطابق. اكتب الوقت مثل 09:30.",
      payroll: "وقت تشغيل الرواتب", hour: "ساعة", minute: "دقيقة", period: "ص/م", done: "تم", twelve: "12 س", twentyFour: "24 س", format: "صيغة الوقت",
      openPanel: "فتح أعمدة الوقت",
      days: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"], today: "اليوم",
      branch: "فرع العليا · ساعات العمل", copyAll: "نسخ الأحد لكل الأيام", from: "من", to: "إلى", closed: "مغلق",
      split: "+ فترة ثانية", remove: "حذف الفترة", invalid: "يجب أن يكون الإغلاق بعد الفتح", change: "اضغط للتغيير",
      opening: "وقت الفتح", closing: "وقت الإغلاق", openOn: (day) => `مفتوح يوم ${day}`,
      summary: (open) => {
        const days = (n) => (n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n >= 3 && n <= 10 ? `${n} أيام` : `${n} يوم`);
        return `مفتوح ${days(open)} · مغلق ${days(7 - open)}`;
      },
      zone: "كل الأوقات بتوقيت الرياض (GMT+3). الأوقات بعد منتصف الليل تظهر \"\u200e+1\".",
      runAt: "وقت التشغيل", sameDay: "تصل الرواتب في نفس اليوم.", nextBusiness: "بعد 4:00 م · تصل الرواتب في يوم العمل التالي.",
      selectTime: "اختر الوقت", cancel: "إلغاء", ok: "موافق", keyboard: "كتابة الوقت", hourName: "الساعة", minuteName: "الدقيقة", periodName: "ص أو م",
    },
  };
  const copyFor = (lang) => COPY[lang === "ar" ? "ar" : "en"];

  function setLang(node, lang) {
    if (lang === "ar") {
      node.dir = "rtl";
      node.lang = "ar";
    }
    return node;
  }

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

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function format12(minutes, t = COPY.en) {
    const normalized = ((minutes % DAY) + DAY) % DAY;
    const hour = Math.floor(normalized / 60);
    const minute = normalized % 60;
    return `${pad(hour % 12 || 12)}:${pad(minute)} ${hour < 12 ? t.am : t.pm}`;
  }

  function formatClock(minutes, overnight, t) {
    /* In Arabic a left-to-right mark keeps the plus before the 1. */
    return format12(minutes, t) + (overnight ? (t === COPY.ar ? " \u200e+1" : " +1") : "");
  }

  function stepTime(minutes) {
    return minutes + STEP > DAY + 180 ? 300 : minutes + STEP;
  }
  function centerIn(list, selected) {
    if (!list || !selected || !list.clientHeight) return;
    const delta = selected.getBoundingClientRect().top - list.getBoundingClientRect().top - (list.clientHeight - selected.offsetHeight) / 2;
    list.scrollTop += delta;
  }

  /* Scroll positions can only be set once the node has a height. */
  function whenShown(node, fn) {
    const observer = new ResizeObserver(() => {
      if (!node.clientHeight) return;
      observer.disconnect();
      fn();
    });
    observer.observe(node);
  }

  function control(options) {
    if (window.createButton) return window.createButton(options);
    const node = el("button", "", options.label || options.ariaLabel);
    node.type = "button";
    return node;
  }

  /* The library text field with a clock on the end. The clock opens the picker when asked to. */
  function timeField(label, value, onToggle, toggleLabel) {
    const root = window.createInput({ label, value, trailingIcon: "clock", mono: true });
    const input = root.querySelector("input");
    input.setAttribute("autocomplete", "off");
    /* An Arabic time reads as the menu does: the digits first, then ص or م to their left. */
    if (/[\u0600-\u06ff]/.test(value)) input.dir = "rtl";
    const trail = root.querySelector(".input-trail");
    if (trail && onToggle) {
      trail.setAttribute("role", "button");
      trail.setAttribute("aria-label", toggleLabel);
      trail.tabIndex = 0;
      trail.addEventListener("click", onToggle);
      trail.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onToggle();
      });
    }
    return { root, input, trail };
  }

  function createTimeSlots(options = {}) {
    const t = copyFor(options.lang);
    const root = setLang(el("div", "tp-slots"), options.lang);
    const quick = el("div", "tp-quick");
    const anchor = el("div", "tp-anchor");
    const menu = el("div", "tp-menu");
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-label", t.slots);
    const help = el("p", "tp-help");
    help.setAttribute("aria-live", "polite");

    const slots = [];
    for (let time = 7 * 60; time <= 22 * 60; time += STEP) slots.push(time);
    const unavailable = 17 * 60;
    const shortcuts = [
      [t.now, 14 * 60 + 30],
      [format12(9 * 60, t).replace(/^0/, ""), 9 * 60],
      [format12(12 * 60, t), 12 * 60],
      [t.beforeCutoff, 15 * 60 + 30],
    ];
    const arrival = options.days || t.arrival;
    let slot = options.value ?? 10 * 60;
    let query = null;
    let open = options.open !== false;

    const field = timeField(t.sendAt, format12(slot, t), () => {
      open = !open;
      query = null;
      paint();
      if (open) field.input.focus();
    }, t.openList);
    const input = field.input;

    function matches(time, text) {
      if (!text) return true;
      const typed = text.replace(/\s/g, "").toLowerCase();
      const twelve = format12(time, t).replace(/\s/g, "").toLowerCase();
      const twenty = `${pad(Math.floor(time / 60))}:${pad(time % 60)}`;
      return twelve.includes(typed) || twenty.includes(typed);
    }

    function pick(time) {
      slot = time;
      query = null;
      input.focus();
      open = false;
      paint();
    }

    function paint() {
      const shown = query == null ? format12(slot, t) : query;
      if (input.value !== shown) input.value = shown;
      field.trail?.setAttribute("aria-expanded", open ? "true" : "false");
      const late = slot >= CUTOFF;
      help.textContent = late ? t.late(arrival[1]) : t.soon(arrival[0]);
      help.dataset.tone = late ? "warn" : "";
      quick.replaceChildren();
      shortcuts.forEach(([label, time]) => {
        const chip = control({ label, role: "chip", variant: "secondary", size: "sm", selected: slot === time });
        chip.addEventListener("click", () => pick(time));
        quick.append(chip);
      });
      menu.hidden = !open;
      menu.replaceChildren();
      const visible = slots.filter((time) => matches(time, query == null ? "" : query));
      if (!visible.length) menu.append(el("div", "tp-empty", t.noSlot));
      visible.forEach((time) => {
        const option = el("button", "tp-option");
        option.type = "button";
        option.setAttribute("role", "option");
        const on = time === slot;
        option.setAttribute("aria-selected", on ? "true" : "false");
        const text = el("span", "tp-option-copy");
        text.append(el("span", "", format12(time, t)));
        option.append(text);
        if (time === unavailable) {
          option.disabled = true;
          text.append(el("small", "", t.after));
        } else if (time >= CUTOFF) option.append(el("span", "tp-next", t.nextDay));
        if (on) {
          const mark = el("span", "tp-check");
          const glyph = icon("check", "inline");
          if (glyph) mark.append(glyph);
          option.append(mark);
        }
        option.addEventListener("click", () => pick(time));
        option.addEventListener("keydown", (event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          const list = [...menu.querySelectorAll('[role="option"]:not(:disabled)')];
          const index = list.indexOf(option);
          const next = event.key === "ArrowDown" ? Math.min(list.length - 1, index + 1) : Math.max(0, index - 1);
          list[next].focus();
        });
        menu.append(option);
      });
      if (open) whenShown(menu, () => centerIn(menu, menu.querySelector('[aria-selected="true"]')));
    }

    function close() {
      query = null;
      open = false;
      paint();
    }

    input.addEventListener("focus", () => {
      if (open) return;
      input.select();
      query = "";
      open = true;
      paint();
    });
    input.addEventListener("click", () => {
      if (open) return;
      query = "";
      open = true;
      paint();
    });
    input.addEventListener("input", () => {
      let value = input.value.replace(/[^\d:apmAPMصم ]/g, "");
      if (/^\d{3,}$/.test(value)) value = `${value.slice(0, 2)}:${value.slice(2, 4)}`;
      query = value;
      open = true;
      if (input.value !== value) input.value = value;
      paint();
    });
    input.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" || !open) return;
      event.preventDefault();
      menu.querySelector('[role="option"]:not(:disabled)')?.focus();
    });
    root.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !open) return;
      input.focus();
      close();
    });
    document.addEventListener("pointerdown", (event) => {
      if (options.open === false && open && !root.contains(event.target)) close();
    });

    anchor.append(field.root, help, menu);
    root.append(quick, anchor, el("p", "tp-note", t.cutoffNote));
    paint();
    return root;
  }

  function createTimeColumns(options = {}) {
    const t = copyFor(options.lang);
    const root = setLang(el("div", "tp-exact"), options.lang);
    const panel = el("div", "tp-panel");
    let [hour, minute] = [9, 30];
    let suffix = "AM";
    let format = 12;
    let open = true;
    let focusKey = "";

    const field = timeField(t.payroll, `09:30 ${t.am}`, () => {
      open = !open;
      paint();
    }, t.openPanel);
    field.input.readOnly = true;

    function hour24() {
      if (format === 24) return hour;
      return (hour % 12) + (suffix === "PM" ? 12 : 0);
    }

    function setFormat(mode) {
      if (format === mode) return;
      const current = hour24();
      format = mode;
      if (mode === 24) hour = current;
      else {
        hour = current % 12 || 12;
        suffix = current < 12 ? "AM" : "PM";
      }
      focusKey = "";
      paint();
    }

    function paint() {
      const word = suffix === "AM" ? t.am : t.pm;
      field.input.value = format === 12 ? `${pad(hour)}:${pad(minute)} ${word}` : `${pad(hour)}:${pad(minute)}`;
      field.trail?.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;

      const head = el("div", "tp-panel-head");
      head.append(el("strong", "", t.payroll));
      if (window.createButtonGroup) {
        head.append(window.createButtonGroup({
          kind: "segment", size: "sm", label: t.format,
          options: [{ value: "12", label: t.twelve }, { value: "24", label: t.twentyFour }],
          value: String(format),
          onChange: (value) => setFormat(Number(value)),
        }));
      }

      const lists = [
        [t.hour, t.hourName, format === 12 ? Array.from({ length: 12 }, (_, index) => index + 1) : Array.from({ length: 24 }, (_, index) => index), hour, (next) => { hour = next; }],
        [t.minute, t.minuteName, Array.from({ length: 12 }, (_, index) => index * 5), minute, (next) => { minute = next; }],
      ];
      if (format === 12) lists.push([t.period, t.periodName, ["AM", "PM"], suffix, (next) => { suffix = next; }]);
      const row = el("div", "tp-col-row");
      lists.forEach(([name, aria, items, current, set], column) => {
        const col = el("div", "tp-col");
        col.append(el("span", "tp-col-name", name));
        const list = el("div", "tp-col-list");
        list.setAttribute("role", "listbox");
        list.setAttribute("aria-label", aria);
        items.forEach((item) => {
          const text = item === "AM" ? t.am : item === "PM" ? t.pm : pad(item);
          const tick = el("button", "tp-tick", text);
          tick.type = "button";
          tick.setAttribute("role", "option");
          tick.setAttribute("aria-selected", item === current ? "true" : "false");
          tick.dataset.key = `${column}-${item}`;
          tick.addEventListener("click", () => {
            focusKey = tick.dataset.key;
            set(item);
            paint();
          });
          tick.addEventListener("keydown", (event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            event.preventDefault();
            const buttons = [...list.querySelectorAll("button")];
            const index = buttons.indexOf(tick);
            const next = event.key === "ArrowDown" ? Math.min(buttons.length - 1, index + 1) : Math.max(0, index - 1);
            buttons[next].click();
          });
          list.append(tick);
        });
        col.append(list);
        row.append(col);
      });

      const foot = el("div", "tp-panel-foot");
      const now = control({ label: t.now, variant: "ghost", size: "sm" });
      now.addEventListener("click", () => {
        focusKey = "";
        [hour, minute, suffix] = format === 12 ? [2, 30, "PM"] : [14, 30, suffix];
        paint();
      });
      const done = control({ label: t.done, variant: "ink", size: "sm" });
      done.addEventListener("click", () => {
        open = false;
        paint();
        field.trail?.focus();
      });
      foot.append(now, done);
      panel.replaceChildren(head, row, foot);
      if (!open) return;
      whenShown(panel, () => {
        const next = focusKey && panel.querySelector(`[data-key="${CSS.escape(focusKey)}"]`);
        /* Whole rows only: the chosen one sits third from the top. */
        panel.querySelectorAll(".tp-col-list").forEach((list) => {
          const rows = [...list.children];
          const at = rows.findIndex((row) => row.getAttribute("aria-selected") === "true");
          if (at >= 0) list.scrollTop = rows[Math.max(0, at - 2)].offsetTop - rows[0].offsetTop;
        });
        if (next) next.focus({ preventScroll: true });
      });
    }

    panel.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      open = false;
      paint();
      field.trail?.focus();
    });
    root.append(field.root, panel);
    paint();
    return root;
  }

  function timeButton(label, value) {
    const node = el("button", "tp-time");
    node.type = "button";
    node.append(el("span", "", label), el("b", "", value));
    return node;
  }

  function createOpeningHours(options = {}) {
    const t = copyFor(options.lang);
    const root = setLang(el("div", "tp-hours"), options.lang);
    const names = t.days;
    let days = [
      [[9 * 60, 23 * 60]],
      [[9 * 60, 23 * 60]],
      [[9 * 60, 23 * 60]],
      [[9 * 60, 23 * 60]],
      [[9 * 60, DAY + 60]],
      [[13 * 60, DAY + 60]],
      null,
    ];
    let focusKey = "";
    const head = el("div", "tp-hours-head");
    const titles = el("div", "");
    titles.append(el("h3", "", t.branch));
    const summary = el("p", "");
    summary.setAttribute("aria-live", "polite");
    titles.append(summary);
    const copy = control({ label: t.copyAll, variant: "secondary", size: "sm" });
    copy.addEventListener("click", () => {
      if (!days[0]) return;
      const source = days[0].map((range) => [...range]);
      days = days.map((ranges) => (ranges ? source.map((range) => [...range]) : ranges));
      focusKey = "";
      paint();
    });
    head.append(titles, copy);
    const list = el("div", "tp-days");
    const note = el("p", "tp-hours-note", t.zone);

    function paint() {
      const openCount = days.filter(Boolean).length;
      summary.textContent = t.summary(openCount);
      list.replaceChildren();
      days.forEach((ranges, index) => {
        const open = !!ranges;
        const today = index === (options.today ?? 4);
        const row = el("div", "tp-day");
        row.dataset.open = open ? "true" : "false";
        if (today) row.dataset.today = "true";
        row.append(el("span", "tp-day-name", today ? `${names[index]} · ${t.today}` : names[index]));
        const toggle = window.createChoice
          ? createChoice({
            kind: "switch",
            bare: true,
            checked: open,
            label: t.openOn(names[index]),
            onChange: () => {
              days[index] = open ? null : [[9 * 60, 23 * 60]];
              focusKey = `switch-${index}`;
              paint();
            },
          })
          : el("button", "", open ? "On" : "Off");
        toggle.tabIndex = 0;
        toggle.dataset.key = `switch-${index}`;
        row.append(toggle);
        const times = el("div", "tp-ranges");
        if (!open) {
          times.append(el("span", "tp-closed", t.closed));
        } else {
          const invalid = ranges.some(([start, end]) => end <= start);
          ranges.forEach(([start, end], range) => {
            const group = el("div", "tp-range");
            const bad = end <= start;
            const from = timeButton(t.from, formatClock(start, false, t));
            from.title = t.change;
            from.dataset.key = `from-${index}-${range}`;
            from.setAttribute("aria-label", `${names[index]} ${t.opening} ${formatClock(start, false, t)}`);
            if (bad) from.dataset.error = "true";
            from.addEventListener("click", () => {
              days[index] = ranges.map((item, itemIndex) => (itemIndex === range ? [stepTime(item[0]) % DAY, item[1]] : [...item]));
              focusKey = from.dataset.key;
              paint();
            });
            const to = timeButton(t.to, formatClock(end, end >= DAY, t));
            to.title = t.change;
            to.dataset.key = `to-${index}-${range}`;
            to.setAttribute("aria-label", `${names[index]} ${t.closing} ${formatClock(end, end >= DAY, t)}`);
            if (bad) to.dataset.error = "true";
            to.addEventListener("click", () => {
              days[index] = ranges.map((item, itemIndex) => (itemIndex === range ? [item[0], stepTime(item[1])] : [...item]));
              focusKey = to.dataset.key;
              paint();
            });
            group.append(from, el("span", "tp-dash", "–"), to);
            if (ranges.length > 1) {
              const remove = el("button", "tp-remove");
              remove.type = "button";
              remove.dataset.key = `remove-${index}-${range}`;
              remove.setAttribute("aria-label", t.remove);
              const glyph = icon("x", "inline");
              if (glyph) remove.append(glyph);
              remove.addEventListener("click", () => {
                days[index] = ranges.filter((_, itemIndex) => itemIndex !== range);
                focusKey = "";
                paint();
              });
              group.append(remove);
            }
            times.append(group);
          });
          if (ranges.length < 2) {
            const add = el("button", "tp-split", t.split);
            add.type = "button";
            add.dataset.key = `add-${index}`;
            add.addEventListener("click", () => {
              const end = ranges[0][1] > CUTOFF ? ranges[0][1] : 23 * 60;
              days[index] = [[ranges[0][0], 14 * 60], [CUTOFF, end]];
              focusKey = add.dataset.key;
              paint();
            });
            times.append(add);
          }
          if (invalid) times.append(el("span", "tp-day-error", t.invalid));
        }
        row.append(times);
        list.append(row);
      });
      if (focusKey) root.querySelector(`[data-key="${CSS.escape(focusKey)}"]`)?.focus();
    }

    root.append(head, list, note);
    paint();
    return root;
  }

  function createTimeWheel(options = {}) {
    const t = copyFor(options.lang);
    const root = setLang(el("div", "tp-sheet"), options.lang);
    const bar = el("div", "tp-sheet-head");
    const readout = el("span", "");
    readout.setAttribute("aria-live", "polite");
    bar.append(el("strong", "", t.runAt), readout);
    const wheels = el("div", "tp-wheels");
    wheels.append(el("span", "tp-band"));
    const note = el("p", "tp-sheet-note");
    const hours = Array.from({ length: 12 }, (_, index) => index + 1);
    const minutes = Array.from({ length: 12 }, (_, index) => index * 5);
    const suffixes = ["AM", "PM"];
    let hour = 9;
    let minute = 30;
    let suffix = "AM";
    const columns = [
      { name: t.hourName, items: hours, get: () => hour, set: (value) => { hour = value; } },
      { name: t.minuteName, items: minutes, get: () => minute, set: (value) => { minute = value; } },
      { name: t.periodName, items: suffixes, get: () => suffix, set: (value) => { suffix = value; } },
    ];

    function twentyFour() {
      return (hour % 12) + (suffix === "PM" ? 12 : 0);
    }

    function paintLabels() {
      readout.textContent = `${pad(hour)}:${pad(minute)} ${suffix === "AM" ? t.am : t.pm}`;
      note.textContent = twentyFour() >= 16 ? t.nextBusiness : t.sameDay;
      columns.forEach((column) => {
        const index = column.items.indexOf(column.get());
        [...column.node.children].forEach((item, itemIndex) => {
          if (!item.dataset.item) return;
          item.dataset.on = itemIndex - 1 === index ? "true" : "false";
          item.dataset.near = Math.abs(itemIndex - 1 - index) === 1 ? "true" : "false";
        });
        column.node.setAttribute("aria-valuenow", String(index + 1));
        column.node.setAttribute("aria-valuetext", column.node.children[index + 1].textContent);
      });
    }

    columns.forEach((column) => {
      const scroller = el("div", "tp-wheel");
      scroller.tabIndex = 0;
      scroller.setAttribute("role", "spinbutton");
      scroller.setAttribute("aria-label", column.name);
      scroller.setAttribute("aria-valuemin", "1");
      scroller.setAttribute("aria-valuemax", String(column.items.length));
      scroller.append(el("div", "tp-wheel-pad"));
      column.items.forEach((item) => {
        const row = el("div", "tp-wheel-item", typeof item === "number" ? pad(item) : item === "AM" ? t.am : t.pm);
        row.dataset.item = "true";
        scroller.append(row);
      });
      scroller.append(el("div", "tp-wheel-pad"));
      column.node = scroller;
      let lock = false;
      scroller.addEventListener("scroll", () => {
        if (lock) return;
        const item = scroller.querySelector("[data-item]");
        const size = item ? item.offsetHeight : 0;
        if (!size) return;
        const index = Math.max(0, Math.min(column.items.length - 1, Math.round(scroller.scrollTop / size)));
        if (column.items[index] === column.get()) return;
        column.set(column.items[index]);
        paintLabels();
      });
      scroller.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        const index = column.items.indexOf(column.get());
        const next = event.key === "ArrowDown"
          ? Math.min(column.items.length - 1, index + 1)
          : Math.max(0, index - 1);
        column.set(column.items[next]);
        paintLabels();
        const item = scroller.querySelector("[data-item]");
        const size = item ? item.offsetHeight : 0;
        lock = true;
        scroller.scrollTop = next * size;
        lock = false;
      });
      wheels.append(scroller);
    });
    const done = control({ label: t.done, variant: "primary", size: "lg", block: true });
    root.append(el("span", "tp-grab"), bar, wheels, note, done);
    paintLabels();
    whenShown(root, () => {
      columns.forEach((column) => {
        const item = column.node.querySelector("[data-item]");
        const size = item ? item.offsetHeight : 0;
        column.node.scrollTop = column.items.indexOf(column.get()) * size;
      });
    });
    return root;
  }

  function createTimeDial(options = {}) {
    const t = copyFor(options.lang);
    const dialog = setLang(el("div", "tp-dialog"), options.lang);
    dialog.append(el("p", "tp-dialog-title", t.selectTime));
    const readout = el("div", "tp-readout");
    const hourButton = el("button", "tp-big");
    hourButton.type = "button";
    const minuteButton = el("button", "tp-big");
    minuteButton.type = "button";
    const ampm = el("div", "tp-ampm");
    ampm.setAttribute("role", "group");
    ampm.setAttribute("aria-label", t.periodName);
    readout.dir = "ltr";
    readout.append(hourButton, el("span", "tp-colon", ":"), minuteButton);
    const dial = el("div", "tp-dial");
    dial.setAttribute("role", "group");
    const hand = el("span", "tp-hand");
    dial.append(hand, el("span", "tp-hub"));
    const foot = el("div", "tp-dial-foot");
    const key = el("button", "tp-key");
    key.type = "button";
    key.setAttribute("aria-label", t.keyboard);
    const keyboard = icon("keyboard");
    if (keyboard) key.append(keyboard);
    const actions = el("div", "tp-dial-actions");
    actions.append(control({ label: t.cancel, variant: "ghost", size: "sm" }), control({ label: t.ok, variant: "ghost", size: "sm" }));
    foot.append(key, actions);
    let mode = "hour";
    let hour = 4;
    let minute = 0;
    let suffix = "PM";

    function paint() {
      /* The numbers are rebuilt, so keep the keyboard on the chosen one. */
      const held = [ampm, dial].find((group) => group.contains(document.activeElement));
      hourButton.textContent = pad(hour);
      minuteButton.textContent = pad(minute);
      hourButton.setAttribute("aria-label", `${t.hourName} ${hour}`);
      minuteButton.setAttribute("aria-label", `${t.minuteName} ${pad(minute)}`);
      dial.setAttribute("aria-label", mode === "hour" ? t.hourName : t.minuteName);
      hourButton.setAttribute("aria-pressed", mode === "hour" ? "true" : "false");
      minuteButton.setAttribute("aria-pressed", mode === "minute" ? "true" : "false");
      ampm.replaceChildren();
      ["AM", "PM"].forEach((label) => {
        const button = el("button", "", label === "AM" ? t.am : t.pm);
        button.type = "button";
        button.setAttribute("aria-pressed", suffix === label ? "true" : "false");
        button.addEventListener("click", () => {
          suffix = label;
          paint();
        });
        ampm.append(button);
      });
      const numbers = mode === "hour"
        ? Array.from({ length: 12 }, (_, index) => (index === 0 ? 12 : index))
        : Array.from({ length: 12 }, (_, index) => index * 5);
      dial.querySelectorAll(".tp-num").forEach((node) => node.remove());
      numbers.forEach((number, index) => {
        const angle = (index / 12) * Math.PI * 2 - Math.PI / 2;
        const button = el("button", "tp-num", mode === "hour" ? String(number) : pad(number));
        button.type = "button";
        button.style.left = `calc(50% + ${Math.cos(angle) * 40}%)`;
        button.style.top = `calc(50% + ${Math.sin(angle) * 40}%)`;
        const selected = mode === "hour" ? number === hour : number === minute;
        button.setAttribute("aria-pressed", selected ? "true" : "false");
        button.addEventListener("click", () => {
          if (mode === "hour") {
            hour = number;
            mode = "minute";
          } else minute = number;
          paint();
        });
        dial.append(button);
      });
      const degrees = mode === "hour" ? (hour % 12) * 30 : (minute / 5) * 30;
      hand.style.transform = `rotate(${degrees}deg)`;
      if (held) held.querySelector('[aria-pressed="true"]').focus();
    }

    hourButton.addEventListener("click", () => {
      mode = "hour";
      paint();
    });
    minuteButton.addEventListener("click", () => {
      mode = "minute";
      paint();
    });
    dialog.append(readout, ampm, dial, foot);
    paint();
    return dialog;
  }

  window.createTimeSlots = createTimeSlots;
  window.createTimeColumns = createTimeColumns;
  window.createOpeningHours = createOpeningHours;
  window.createTimeWheel = createTimeWheel;
  window.createTimeDial = createTimeDial;
})();
