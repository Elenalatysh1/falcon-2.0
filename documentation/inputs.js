/* Input fields, Usage tab: sections in the order of the Figma board. Labels once, Arabic as a row in each group. */
(function () {
  const page = document.querySelector('[data-page="inputs"]');
  if (!page || !window.createInput || !window.halaSpecimens) return;
  const { el, lines, rtl } = window.halaSpecimens;

  const mount = (name) => page.querySelector(`[data-inputs="${name}"]`);
  const field = (options) => window.createInput(options);

  function label(name, note) {
    const node = el("span", "spec-row", name);
    if (note) node.append(el("small", "", note));
    return node;
  }

  function cell(...nodes) {
    const wrap = el("div", "in-cell");
    wrap.append(...nodes);
    return wrap;
  }

  function arabic(...nodes) {
    return rtl(...nodes.map((node) => cell(node)));
  }

  const banks = { 80: "Al Rajhi", 10: "SNB", 20: "Riyad Bank", 45: "SAB", 15: "Albilad", "05": "Alinma" };

  function anatomy() {
    const root = mount("anatomy");
    const sample = cell(
      field({ label: "Company name (English)", state: "empty", hint: "As written on your CR" }),
      field({ label: "CR number", value: "2346041544", mono: true, state: "success", hint: "Verified with Wathq" }),
    );
    const parts = el("ol", "in-parts");
    [
      ["Container", "A quiet border that turns dark with a soft ring on focus."],
      ["Floating label", "Sits inside as the placeholder and moves up when the field is focused or filled."],
      ["Value", "Numbers use mono digits, and the caret is brand green."],
      ["Trailing slot", "A status mark or an action such as show password."],
      ["Helper line", "Short guidance, replaced by the error message and never shown with it."],
    ].forEach(([name, copy]) => {
      const item = el("li");
      item.append(el("b", "", name), el("span", "", copy));
      parts.append(item);
    });
    root.append(sample, parts);
  }

  function states() {
    const root = mount("states");
    const rows = [
      ["Empty", "Label sits inside as the placeholder.", { state: "empty", label: "Company name (English)", hint: "As written on your CR" }],
      ["Hover", "Web only. The border darkens.", { state: "hover", label: "Company name (English)", hint: "As written on your CR" }],
      ["Focus", "Label floats up, caret in the action colour.", { state: "focus", label: "Company name (English)", value: "Khamis Arabia Trading Co", hint: "As written on your CR" }],
      ["Filled", "Resting state after input.", { state: "filled", label: "Company name (English)", value: "Khamis Arabia Trading Co", hint: "As written on your CR" }],
      ["Error", "Shown on blur or submit. Says how to fix it.", { state: "error", fill: "error", label: "Mobile number", value: "50 333 12", mono: true, hint: "Enter 9 digits starting with 5" }],
      ["Success", "Only after a server check, not for format.", { state: "success", label: "CR number", value: "2346041544", mono: true, hint: "Verified with Wathq" }],
      ["Disabled", "Explain why it is locked.", { state: "disabled", label: "Number of locations", value: "3–10", hint: "Turn off \"Apply to all CRs\" to edit" }],
      ["Read-only", "Selectable and copyable, not editable.", { state: "readonly", label: "Commercial registration", value: "Khamis Arabia Trading Co", hint: "From Wathq. Contact support to change." }],
    ].map(([name, note, options]) => [label(name, note), cell(field(options))]);

    rows.push([label("Try it", "Type, then click away with fewer than 3 characters. It checks on blur, not while typing."), cell(field({
      label: "Company name (English)",
      hint: "As written on your CR",
      validate(value, { touched }) {
        if (touched && value.trim().length > 0 && value.trim().length < 3) return { error: "Name must be at least 3 characters" };
        return { hint: "As written on your CR" };
      },
    }))]);
    rows.push([label("Arabic"), arabic(
      field({ label: "اسم المنشأة", value: "شركة خميس العربية للتجارة", hint: "كما هو في السجل التجاري" }),
    )]);
    root.append(lines(rows));
  }

  function password() {
    const root = mount("password");
    const meta = el("div", "in-meta");
    const link = el("a", "in-link", "Forgot password?");
    link.href = "#inputs/inputs-password";
    const shown = field({ type: "password", label: "Password", value: "Hala@2026" });
    shown.querySelector(".input-action")?.click();
    meta.append(el("span", "", "3 attempts left before a 15-minute lock"), link);
    root.append(lines([
      [label("Create password", "Strength meter and a live checklist."), cell(field({ type: "password", label: "Create password", value: "Hala2026", strength: true }))],
      [label("Strength", "Weak, Fair, Good and Strong. The bars, the word and the checklist change as people type."), ...["hala", "hala2026", "Hala2026", "Hala@2026"].map((value) => cell(field({ type: "password", label: "Create password", value, strength: true })))],
      [label("Sign-in", "Hidden, with show and hide."), cell(field({ type: "password", label: "Password", value: "Hala@2026" })), cell(shown)],
      [label("Error"), cell(field({ label: "Password", value: "•••••••", mask: "strong", state: "error", fill: "error", hint: "Wrong password", trailingIcon: "show" }), meta)],
      [label("Arabic"), arabic(
        field({ type: "password", label: "كلمة المرور", value: "Hala@2026", hint: "8 أحرف على الأقل" }),
        field({ type: "password", label: "إنشاء كلمة المرور", value: "Hala2026", strength: true }),
      )],
    ]));
  }

  function otp() {
    if (!window.createOtp) return;
    const root = mount("otp");
    const state = (name, value, status, active) => [label(name), cell(window.createOtp({ value, status, active, interactive: false }))];
    root.append(lines([
      [label("Try it", "Demo code 123456."), cell(window.createOtp({ title: "Enter the code", description: "Sent by SMS to +966 50 ••• •• 26", match: "123456", countdown: 42 }))],
      state("Empty", "", "", -1),
      state("Active", "482", "", 3),
      state("Filled", "482910", "", -1),
      state("Error", "482910", "error", -1),
      state("Success", "482913", "success", -1),
      state("Disabled", "", "disabled", -1),
      [label("Arabic"), arabic(window.createOtp({
        title: "أدخل الرمز",
        description: "أُرسل برسالة نصية إلى +966 50 ••• •• 26",
        value: "482",
        active: 3,
        interactive: false,
        lang: "ar",
        prompt: "لم يصلك الرمز؟",
        resendLabel: "إعادة الإرسال",
        resendIn: "إعادة الإرسال خلال",
      }))],
    ]));
  }

  function formatted() {
    const root = mount("special");
    root.append(lines([
      [label("Phone", "Formats while typing."), cell(field({ label: "Mobile number", value: "50 333 12", format: "phone", prefix: "+966", placeholder: "5X XXX XXXX", phone: { success: "Matches Absher record", error: "Enter 9 digits starting with 5" } }))],
      [label("Phone, verify"), cell(field({ label: "Store contact number", value: "55 214 7380", mono: true, prefix: "+966", state: "filled", hint: "New number. Verify it before customers see it.", action: { label: "Verify" } }))],
      [label("Phone, verified"), cell(field({ label: "Store contact number", value: "55 214 7380", mono: true, prefix: "+966", state: "success", hint: "Verified number. Visible to customers." }))],
      [label("IBAN", "The bank is detected from the number."), cell(field({ label: "IBAN", value: "SA03 8000 0000 6080 1016 7519", format: "iban", placeholder: "SA00 0000 0000 0000 0000 0000", iban: { banks, done: "24 characters · bank detected from the IBAN" } }))],
      [label("Amount", "Riyal sign, Hala Mono digits."), cell(field({ label: "Amount", value: "25,000.00", format: "amount", placeholder: "0.00", amount: { limit: 1284530.2, available: "Available  1,284,530.20", over: "More than your available  1,284,530.20" } }))],
      [label("Date"), cell(field({ label: "Date of birth", value: "12 / 12 / 1991", mono: true, state: "filled", hint: "DD / MM / YYYY. Gregorian or Hijri in the picker." }))],
      [label("Link"), cell(field({ label: "Store link", value: "noor-perfumes", format: "link", prefix: "hala.com/", state: "filled", hint: "Customers use this link to open your store." }))],
      [label("Link, available"), cell(field({ label: "Store link", value: "noor-perfumes", format: "link", prefix: "hala.com/", state: "success", hint: "Link available" }))],
      [label("Link, read-only", "Tap copy to share it."), cell(field({ label: "Store link", value: "hala.com/noor-perfumes", state: "readonly", trailingIcon: "copy", hint: "Tap copy to share it with customers." }))],
      [label("Arabic"), arabic(
        field({ label: "رقم الجوال", value: "50 333 12", format: "phone", prefix: "+966", phone: { togo: () => "بقي رقمان" } }),
        field({ label: "رابط المتجر", value: "noor-perfumes", format: "link", prefix: "hala.com/", state: "success", hint: "الرابط متاح" }),
        field({ label: "المبلغ", value: "25,000.00", format: "amount", amount: { available: "المتاح  1,284,530.20" } }),
      )],
    ]));
  }

  function compact() {
    const root = mount("compact");
    const filter = (options) => field({ size: "sm", float: false, ...options });
    const pill = (name, value, lang) => filter({ shape: "pill", label: name, value, state: "filled", trailingIcon: "expand" });
    const row = (...nodes) => {
      const wrap = el("div", "spec-items");
      wrap.append(...nodes);
      return wrap;
    };
    const search = filter({ shape: "pill", leadingIcon: "search", placeholder: "Search transactions", kbd: "⌘K" });
    search.classList.add("in-search");
    const amount = filter({ shape: "pill", label: "Min", value: "500", format: "amount", state: "focus" });
    const byName = filter({ leadingIcon: "search", placeholder: "Filter by name or IBAN" });
    byName.classList.add("in-search");
    const bad = filter({ label: "Min", value: "-20", format: "amount", state: "error", fill: "error" });
    const off = filter({ label: "Status", value: "Disabled", state: "disabled" });
    const ar = arabic(pill("الحالة", "مُسدَّد"), pill("الجهاز", "الكل"));
    root.append(lines([
      [label("Toolbar", "Pill shape."), row(search, pill("Status", "Settled"), pill("Terminal", "All"), amount)],
      [label("Tables and side panels", "Rect shape, 36 high."), row(byName, bad, off)],
      [label("Hover and focus", "The border darkens, then gets a soft ring."), row(
        filter({ label: "Max", value: "5,000", format: "amount", state: "hover" }),
        filter({ label: "Max", value: "5,000", format: "amount", state: "focus" }),
      )],
      [label("Arabic"), ar],
    ]));
  }

  function pageNotes() {
    const note = el("p", "in-meta");
    note.append("Textarea, file upload, dropdowns and selection controls have their own pages: ");
    [["Textarea", "textarea"], ["File upload", "file-upload"], ["Drop down", "dropdown"], ["Selection controls", "selection"]].forEach(([text, id]) => {
      const link = el("a", "in-link", text);
      link.href = `#${id}`;
      note.append(link);
    });
    mount("special").append(note);
  }

  anatomy();
  states();
  password();
  otp();
  formatted();
  compact();
  pageNotes();
})();
