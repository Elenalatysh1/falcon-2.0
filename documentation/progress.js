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
    ["Normal", { spent: 12000, limit: 20000, note: { en: "Resets 1 Nov", ar: "يتجدد 1 نوفمبر" } }],
    ["Near limit", { spent: 18000, limit: 20000 }],
    ["Over limit", { spent: 21200, limit: 20000 }],
    ["Frozen", { spent: 12000, limit: 20000, status: "frozen" }],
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

  const mount = (name) => page.querySelector(`[data-pg="${name}"]`);
  const box = (node, className) => {
    const wrap = el("div", className ? `pgd-fill ${className}` : "pgd-fill");
    wrap.append(node);
    return wrap;
  };

  const meter = (spec, lang = "en") => createSpendMeter({ spent: spec.spent, limit: spec.limit, status: spec.status, note: spec.note && spec.note[lang], lang });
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
      ...METERS.map(([name, spec]) => [name, box(meter(spec), "pgd-meter")]),
      ["Arabic", rtl(box(meter(METERS[0][1], "ar"), "pgd-meter"))],
    ]));
  }

  function fillChecklist() {
    mount("checklist").append(lines([
      ["Try it", box(liveChecklist(), "pgd-meter")],
      ["Horizontal", box(checklist({ layout: "horizontal" }), "pgd-desk")],
      ["Arabic", rtl(box(checklist({ lang: "ar" }), "pgd-meter"))],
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
    const step = (status) => {
      const list = createProgressChecklist({
        steps: [
          { title: "Activate your card", description: "Tap Activate when the card arrives.", status, action: status === "current" ? "Activate" : status === "error" ? "Try again" : undefined },
          { title: "", status: "upcoming" },
        ],
      });
      const only = el("ol", "pg-check-steps");
      only.append(list.querySelector(".pg-check-step"));
      return only;
    };
    mount("marker").append(lines([
      ["Status", markers],
      ...[["Done", "done"], ["Current", "current"], ["Upcoming", "upcoming"], ["Error", "error"], ["Scheduled", "scheduled"]].map(([name, status]) => [name, box(step(status), "pgd-meter")]),
    ]));
  }

  function phone(title, body, lang = "en") {
    const screen = el("div", "lst-phone pgd-device");
    screen.lang = lang;
    const bar = el("div", "lst-phone-bar");
    bar.append(el("span", "lst-phone-large", title));
    const scroll = el("div", "lst-phone-scroll pgd-phone");
    scroll.append(...[].concat(body));
    screen.append(bar, scroll);
    return screen;
  }

  function fillMobile() {
    const details = createDetails([
      { label: "To", value: "Almarai Supply Co." },
      { label: "Amount", style: "amount", value: 2500 },
      { label: "From", value: "Main account •• 1951" },
      { label: "Arrives", value: "Today, before 5 pm" },
      { label: "Reference", value: "INV-2026-1043" },
    ]);
    const stack = el("div", "pgd-stack");
    METERS.slice(0, 3).forEach(([, spec]) => stack.append(meter(spec)));
    mount("mobile").append(lines([
      ["Stepper", phone("Send money", [stepper(2), details])],
      ["Spend meters", phone("Card limits", stack)],
      ["Checklist", phone("Activate card", checklist())],
      ["Arabic", rtl(phone("إرسال أموال", stepper(2, "ar"), "ar"))],
    ]));
  }

  fillStepper();
  fillMeter();
  fillChecklist();
  fillBar();
  fillRing();
  fillMarker();
  fillMobile();
})();
