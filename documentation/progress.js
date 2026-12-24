/* Progress & steppers docs: every example on the Usage tab, one component per section. */
(function () {
  const page = document.querySelector('[data-page="progress"]');
  if (!page || !window.createStepper || !window.createSpendMeter || !window.halaSpecimens) return;
  const { el, matrix, lines, rtl } = window.halaSpecimens;

  const STEPS = {
    en: ["Recipient", "Amount", "Review", "Approval", "Confirm"],
    ar: ["المستفيد", "المبلغ", "المراجعة", "الموافقة", "التأكيد"],
  };
  const METERS = [
    ["Normal", { spent: 12000, limit: 20000, note: { en: "Resets 1 Nov", ar: "يتجدد 1 نوفمبر" } }, "Under 80% of the limit. Says what is left."],
    ["Near limit", { spent: 18000, limit: 20000 }, "80% to 100% used. Amber, with a warning icon."],
    ["Over limit", { spent: 21200, limit: 20000 }, "More than the limit. Red, and says by how much."],
    ["Frozen", { spent: 12000, limit: 20000, status: "frozen" }, "The card is frozen, so nothing can be spent."],
  ];
  const CHECKLIST = {
    en: [
      { title: "Order placed", description: "Done 14 Oct", status: "done" },
      { title: "Card printed", description: "Done 18 Oct", status: "done" },
      { title: "Activate your card", description: "Tap Activate when the card arrives.", status: "current", action: "Activate" },
      { title: "Set your PIN", description: "Available after activation.", status: "upcoming", action: "Set PIN" },
    ],
    ar: [
      { title: "تم الطلب", description: "تم في 14 أكتوبر", status: "done" },
      { title: "طُبعت البطاقة", description: "تم في 18 أكتوبر", status: "done" },
      { title: "فعّل بطاقتك", description: "اضغط تفعيل عند وصول البطاقة.", status: "current", action: "تفعيل" },
      { title: "عيّن الرقم السري", description: "متاح بعد التفعيل.", status: "upcoming", action: "تعيين" },
    ],
  };
  const TONES = [["Brand", "brand"], ["Warning", "warning"], ["Error", "error"], ["Neutral", "neutral"]];
  const SIZES = { S: "s", M: "m", L: "l" };

  const label = (name, note) => {
    const node = el("span", "spec-row", name);
    if (note) node.append(el("small", "", note));
    return node;
  };
  const mount = (name) => page.querySelector(`[data-pg="${name}"]`);
  const box = (node, className) => {
    const wrap = el("div", className ? `pgd-fill ${className}` : "pgd-fill");
    wrap.append(node);
    return wrap;
  };

  const meter = (spec, lang = "en") => createSpendMeter({ label: spec.label, spent: spec.spent, limit: spec.limit, status: spec.status, note: spec.note && spec.note[lang], lang });
  const checklist = (options = {}) => createProgressChecklist({ ...options, steps: CHECKLIST[options.lang || "en"] });
  const stepper = (current, lang = "en", count = 4) => createStepper({ steps: STEPS[lang].slice(0, count), current, lang, label: lang === "ar" ? "خطوات التحويل" : "Transfer steps" });

  function stepperFlow(lang = "en") {
    const wrap = el("div", "pgd-flow");
    const node = stepper(2, lang);
    const actions = el("div", "pgd-actions");
    const back = createButton({ label: lang === "ar" ? "رجوع" : "Back", variant: "secondary", size: "sm" });
    const next = createButton({ label: lang === "ar" ? "متابعة" : "Continue", variant: "primary", size: "sm" });
    function sync() {
      back.disabled = node.getCurrent() === 1;
      next.disabled = node.getCurrent() === 4;
    }
    back.addEventListener("click", () => { node.setCurrent(node.getCurrent() - 1); sync(); });
    next.addEventListener("click", () => { node.setCurrent(node.getCurrent() + 1); sync(); });
    sync();
    actions.append(back, next);
    wrap.append(node, actions);
    return wrap;
  }

  function liveChecklist() {
    const wrap = el("div", "pgd-card");
    let list = checklist();
    const reset = createButton({ label: "Reset", variant: "ghost", size: "sm", icon: "refresh" });
    reset.addEventListener("click", () => {
      const next = checklist();
      list.replaceWith(next);
      list = next;
    });
    wrap.append(list, reset);
    return wrap;
  }

  function fillStepper() {
    const width = (name, node) => {
      const frame = box(node, "pgd-width");
      frame.dataset.width = name;
      return frame;
    };
    mount("stepper").append(lines([
      ["Try it", box(stepperFlow())],
      ["Current 1", box(stepper(1), "pgd-desk")],
      ["Current 2", box(stepper(2), "pgd-desk")],
      ["Current 3", box(stepper(3), "pgd-desk")],
      ["Current 4", box(stepper(4), "pgd-desk")],
      ["Five steps", box(stepper(3, "en", 5), "pgd-desk")],
      ["Tablet", width("tablet", stepper(3))],
      ["Mobile", width("mobile", stepper(3))],
      ["Arabic", rtl(box(stepperFlow("ar")))],
    ]));
  }

  function fillMeter() {
    mount("meter").append(lines([
      ...METERS.map(([name, spec, note]) => [label(name, note), box(meter(spec), "pgd-meter")]),
      ...METERS.map(([name, spec]) => [`Arabic · ${name}`, rtl(box(meter(spec, "ar"), "pgd-meter"))]),
    ]));
  }

  function fillChecklist() {
    mount("checklist").append(lines([
      ["Try it", box(liveChecklist(), "pgd-meter")],
      ["Horizontal", box(checklist({ layout: "horizontal" }), "pgd-desk")],
      ["Arabic", rtl(box(checklist({ lang: "ar" }), "pgd-meter"))],
      ["Arabic · Horizontal", rtl(box(checklist({ lang: "ar", layout: "horizontal" }), "pgd-desk"))],
    ]));
  }

  function fillBar() {
    const host = mount("bar");
    host.append(matrix(Object.keys(SIZES), TONES, (column, tone) => box(createProgressBar({ tone, size: SIZES[column], value: 60, label: `${tone} ${column}` }))));
    host.append(lines([
      ...[0, 20, 40, 60, 80, 100].map((value) => [`Value ${value}`, box(createProgressBar({ value, label: `${value}%` }))]),
      ["Arabic", rtl(box(createProgressBar({ value: 60, label: "60%" })))],
    ]));
  }

  function fillRing() {
    const host = mount("ring");
    host.append(matrix(Object.keys(SIZES), TONES, (column, tone) => {
      const cell = el("div", "pgd-cell");
      cell.append(createProgressRing({ tone, size: SIZES[column], value: 80, label: `${tone} ${column}` }));
      return cell;
    }));
    host.append(lines([
      ["Arabic", rtl(createProgressRing({ value: 80, label: "التقدم" }))],
    ]));
  }

  function fillMarker() {
    const markers = el("div", "pgd-markers");
    ["done", "current", "upcoming", "error", "scheduled"].forEach((status) => markers.append(createStepMarker({ status, number: 1 })));
    const words = {
      en: { title: "Activate your card", description: "Tap Activate when the card arrives.", current: "Activate", error: "Try again" },
      ar: { title: "فعّل بطاقتك", description: "اضغط تفعيل عند وصول البطاقة.", current: "تفعيل", error: "أعد المحاولة" },
    };
    const step = (status, lang = "en") => {
      const { title, description, ...actions } = words[lang];
      const list = createProgressChecklist({
        lang,
        steps: [
          { title, description, status, action: actions[status] },
          { title: "", status: "upcoming" },
        ],
      });
      /* One step inside its own list, which sets the language and the font. */
      list.querySelector(".pg-check-head").remove();
      list.querySelector(".pg-check-step + .pg-check-step").remove();
      return list;
    };
    const statuses = [
      ["Done", "done", "Finished. A green check."],
      ["Current", "current", "The step to do now. It is the one with the main action."],
      ["Upcoming", "upcoming", "Not started yet. The title is quiet."],
      ["Error", "error", "Something went wrong. The person can try again."],
      ["Scheduled", "scheduled", "Will happen by itself on a set date."],
    ];
    mount("marker").append(lines([
      ["Status", markers],
      ...statuses.map(([name, status, note]) => [label(name, note), box(step(status), "pgd-meter")]),
      ...statuses.map(([name, status]) => [`Arabic · ${name}`, rtl(box(step(status, "ar"), "pgd-meter"))]),
    ]));
  }

  const MOBILE = {
    en: {
      send: "Send money", next: "Continue", limits: "Card limits", activate: "Activate card",
      cards: ["Purchase card •• 3399", "Marketing card •• 4417", "Travel card •• 7731"],
      details: [["To", "Almarai Supply Co."], ["Amount", 2500], ["From", "Main account •• 7519"], ["Arrives", "Today, before 5 pm"], ["Reference", "INV-2026-1043"]],
    },
    ar: {
      send: "إرسال أموال", next: "متابعة", limits: "حدود البطاقات", activate: "تفعيل البطاقة",
      cards: ["بطاقة المشتريات \u200e•• 3399", "بطاقة التسويق \u200e•• 4417", "بطاقة السفر \u200e•• 7731"],
      details: [["إلى", "شركة المراعي للتوريد"], ["المبلغ", 2500], ["من", "الحساب الرئيسي \u200e•• 7519"], ["الوصول", "اليوم، قبل 5 مساءً"], ["الرقم المرجعي", "INV-2026-1043"]],
    },
  };
  const card = (...nodes) => {
    const node = el("section", "scr-card");
    node.append(...nodes);
    return node;
  };
  const SCREENS = {
    stepper: (lang, t) => ({
      title: t.send,
      body: [stepper(2, lang), card(createDetails(t.details.map(([name, value]) => ({ label: name, value, style: typeof value === "number" ? "amount" : "text" }))))],
      footer: [window.halaScreens.actionBar({ actions: [createButton({ label: t.next, variant: "primary", size: "lg" })] })],
    }),
    meters: (lang, t) => ({ title: t.limits, body: t.cards.map((name, index) => card(meter({ ...METERS[index][1], label: name }, lang))) }),
    checklist: (lang, t) => ({ title: t.activate, body: [card(checklist({ lang }))] }),
  };

  /* The screens load after this script. Each phone follows the platform and the theme of the page. */
  function fillMobile() {
    const scroll = document.querySelector(".docs-scroll");
    const modes = { platform: scroll?.dataset.platform, theme: scroll?.dataset.theme || "light" };
    const painters = [];
    const phone = (name, lang) => {
      const host = el("div", "pgd-phone");
      painters.push(() => {
        const { title, ...screen } = SCREENS[name](lang, MOBILE[lang]);
        host.replaceChildren(window.halaScreens.phone({ lang, theme: modes.theme, platform: modes.platform === "android" ? "android" : "ios", bar: { type: "standard", title }, ...screen }));
      });
      return host;
    };
    mount("mobile").append(lines([["Stepper", "stepper"], ["Spend meters", "meters"], ["Checklist", "checklist"]].map(([name, key]) => [label(name, "English and Arabic"), phone(key, "en"), phone(key, "ar")])));
    const paint = () => painters.forEach((draw) => draw());
    paint();
    document.addEventListener("docs:modes", ({ detail }) => {
      Object.assign(modes, { platform: detail.platform, theme: detail.theme });
      paint();
    });
  }

  fillStepper();
  fillMeter();
  fillChecklist();
  fillBar();
  fillRing();
  fillMarker();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fillMobile);
  else fillMobile();
})();
