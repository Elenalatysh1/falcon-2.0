(function () {
  const page = document.querySelector('[data-page="file-upload"]');
  if (!page || !window.createDropzone || !window.halaSpecimens) return;
  const { el, lines } = window.halaSpecimens;

  const mount = (name) => page.querySelector(`[data-upl="${name}"]`);
  const group = (title, ...content) => {
    const node = el("div", "upl-group");
    node.append(el("h3", "upl-sub", title), ...content);
    return node;
  };
  const stack = (className, ...nodes) => {
    const node = el("div", className);
    node.append(...nodes);
    return node;
  };
  const meanings = (title, items) => {
    const list = el("div", "studio-rows");
    items.forEach(([name, text]) => {
      const line = el("div");
      line.append(el("b", "", name), el("span", "", text));
      list.append(line);
    });
    return group(title, list);
  };
  const pair = (...nodes) => stack("upl-pair", ...nodes);

  /* Specimens don't take focus or join the tab order. */
  function still(node) {
    node.querySelectorAll("button, input, a, [tabindex]").forEach((control) => { control.tabIndex = -1; });
    return node;
  }

  const FULL = [
    ["Default", { state: "default" }],
    ["Drag over", { state: "drag", title: "Drop to upload" }],
    ["Error", { state: "error", title: "This is a .docx file", hint: "Upload a PDF, JPG or PNG." }],
    ["Disabled", { state: "disabled", title: "5 of 5 files added", hint: "Remove one to add another." }],
  ];
  const STATES = ["default", "drag", "error", "disabled"];
  /* Each state says the reason and the next step: a plain translation of the English Figma copy (to confirm). */
  const AR_FULL = {
    drag: { title: "أفلت الملف لرفعه" },
    error: { title: "هذا ملف DOCX", hint: "ارفع ملف PDF أو JPG أو PNG." },
    disabled: { title: "تمت إضافة 5 من 5 ملفات", hint: "احذف ملفاً لإضافة آخر." },
  };
  const AR_COMPACT = {
    default: { title: "أفلت السجل التجاري أو تصفّح", dragTitle: "أفلت السجل التجاري لرفعه", hint: "ملف PDF أو JPG · حتى 10 ميجابايت" },
    drag: { title: "أفلت السجل التجاري لرفعه", hint: "ملف PDF أو JPG · حتى 10 ميجابايت" },
    error: { title: "هذا ملف DOCX", dragTitle: "أفلت السجل التجاري لرفعه", hint: "ارفع ملف PDF أو JPG." },
    disabled: { title: "تمت إضافة السجل التجاري", hint: "احذفه لرفع ملف آخر." },
  };
  const COMPACT = [
    ["Default", { state: "default", title: "Drop CR document or browse", dragTitle: "Drop CR document to upload", hint: "PDF, JPG · up to 10 MB" }],
    ["Drag over", { state: "drag", title: "Drop CR document to upload", hint: "PDF, JPG · up to 10 MB" }],
    ["Error", { state: "error", title: "This is a .docx file", dragTitle: "Drop CR document to upload", hint: "Upload a PDF or JPG." }],
    ["Disabled", { state: "disabled", title: "CR already added", hint: "Remove it to upload another." }],
  ];

  /* The company logo is cropped, so it needs a square. The store logo is used as it is. */
  const LOGO = {
    company: "Square PNG or SVG · at least 512\u00a0×\u00a0512",
    store: { en: "JPG or PNG · up to 10 MB", ar: "ملف JPG أو PNG · حتى 10 ميجابايت" },
  };

  /* The picture somebody picked. A failed file shows the image icon instead. */
  const PICKED = "../media/samples/noor-logo.png";
  const row = (lang, state, extra) => createFileRow({ lang, state, ...extra });
  const ROWS = {
    en: {
      uploading: { name: "Contract-signed-final-v3.pdf", meta: "2.1 MB · 3 s left", progress: 60 },
      uploaded: { name: "Invoice-2041-Olaya.pdf", meta: "1.2 MB · Uploaded" },
      failed: { name: "Delivery-note-scan.jpg", type: "jpg", meta: "Too large · 14.2 MB. Max 10 MB." },
    },
    ar: {
      uploading: { name: "Contract-signed-final-v3.pdf", meta: "2.1 ميجابايت · بقي 3 ث", progress: 60 },
      uploaded: { name: "Invoice-2041-Olaya.pdf", meta: "1.2 ميجابايت · تم الرفع" },
      failed: { name: "Delivery-note-scan.jpg", type: "jpg", meta: "كبير جداً · 14.2 ميجابايت. الحد 10 ميجابايت." },
    },
  };

  function fillDropzone() {
    const ar = el("div", "upl-grid");
    STATES.forEach((state) => ar.append(still(createDropzone({ lang: "ar", state, ...AR_FULL[state] }))));
    const rowsEn = ["uploading", "uploaded", "failed"].map((state) => [state[0].toUpperCase() + state.slice(1), still(row("en", state, ROWS.en[state]))]);
    rowsEn.push(["With image", still(row("en", "uploaded", { name: "noor-logo.png", type: "png", meta: "1.2 MB · Uploaded", preview: PICKED }))]);
    const types = el("div", "upl-types");
    ["pdf", "jpg", "png", "csv"].forEach((type) => types.append(createFileType(type)));
    rowsEn.push(["File type", types]);
    const rowsAr = el("div", "upl-stack");
    ["uploading", "uploaded", "failed"].forEach((state) => rowsAr.append(still(row("ar", state, ROWS.ar[state]))));
    rowsAr.append(still(row("ar", "uploaded", { name: "noor-logo.png", type: "png", meta: "1.2 ميجابايت · تم الرفع", preview: PICKED })));

    const several = (lang) => {
      const list = el("div", "upl-stack");
      if (lang === "ar") {
        list.append(
          createDropzone({ lang }),
          row(lang, "uploading", ROWS.ar.uploading),
          row(lang, "uploaded", ROWS.ar.uploaded),
          row(lang, "failed", ROWS.ar.failed),
        );
      } else {
        list.append(
          createDropzone({ lang }),
          row(lang, "uploaded", ROWS.en.uploaded),
          row(lang, "uploaded", { name: "Delivery-note-scan.jpg", type: "jpg", meta: "3.4 MB · Uploaded" }),
          row(lang, "failed", { name: "Contract-signed-final-v3.pdf", meta: "Too large · 14.2 MB. Max 10 MB." }),
          el("span", "upl-count-note", "2 of 3 uploaded"),
        );
      }
      return still(list);
    };

    mount("dropzone").append(
      group("Dropzone", lines(FULL.map(([name, spec]) => [name, still(createDropzone(spec))]))),
      group("Dropzone · Arabic", ar),
      meanings("What each state means", [
        ["Default", "Ready for files. It says the types, the size and how many."],
        ["Drag over", "A file is held over the dropzone. Let go to upload it."],
        ["Error", "The last file was not accepted. The words say why and what to choose instead."],
        ["Disabled", "No more files can be added. The words say what to do first."],
      ]),
      group("File row", lines(rowsEn)),
      group("File row · Arabic", rowsAr),
      meanings("What each file state means", [
        ["Uploading", "The file is on its way. The row shows the percentage, the time left and Cancel."],
        ["Uploaded", "The file arrived. The row shows a check mark and Remove."],
        ["Failed", "The file did not arrive. The row shows the reason, Try again and Remove."],
      ]),
      group("Several files", pair(several("en"), several("ar"))),
    );
  }

  function fillCompact() {
    const ar = el("div", "upl-grid");
    STATES.forEach((state) => ar.append(still(createDropzone({ size: "compact", lang: "ar", state, ...AR_COMPACT[state] }))));
    const form = el("div", "upl-stack");
    form.append(
      createDropzone({ size: "compact", ...COMPACT[0][1] }),
      row("en", "uploading", { name: "CR-2346041544.pdf", meta: "2.1 MB · 2 s left", progress: 60 }),
      row("en", "uploaded", { name: "CR-2346041544.pdf", meta: "2.1 MB · Uploaded" }),
    );
    const logos = el("div", "upl-stack");
    logos.append(
      createDropzone({ size: "compact", lang: "ar", title: "أضف شعار متجرك", hint: LOGO.store.ar }),
      row("ar", "uploading", { type: "png", name: "noor-logo.png", meta: "1.2 ميجابايت · بقي 3 ث", progress: 60, preview: PICKED }),
      row("ar", "uploaded", { type: "png", name: "noor-logo.png", meta: "1.2 ميجابايت · تم الرفع", preview: PICKED }),
      row("ar", "failed", { type: "png", name: "noor-logo.png", meta: "كبير جداً · الحد 10 ميجابايت.", preview: PICKED }),
    );
    mount("compact").append(
      group("Compact dropzone", lines(COMPACT.map(([name, spec]) => [name, still(createDropzone({ size: "compact", ...spec }))]))),
      group("Compact dropzone · Arabic", ar),
      group("In a form", still(form)),
      group("In a form · Arabic", still(logos)),
    );
  }

  const SLOTS = {
    en: [
      { status: "approved", title: "Commercial registration (CR)", detail: "CR-2346041544.pdf · 2.1 MB ·\u00a0approved 12\u00a0Oct" },
      { status: "review", title: "VAT certificate", detail: "VAT-310245.pdf · 0.8 MB · Usually within 1\u00a0business day" },
      { status: "rejected", title: "National address", detail: "The address is cut off. Upload the full page." },
      { status: "uploading", title: "Bank letter (IBAN)", detail: "bank-letter.pdf · 60%", progress: 60 },
      { status: "required", title: "Owner ID / Iqama", detail: "PDF, JPG or PNG · up to 10 MB" },
    ],
    ar: [
      { status: "approved", title: "السجل التجاري", detail: "قُبل 12 أكتوبر · 2.1 ميجابايت · CR-2346041544.pdf" },
      { status: "review", title: "شهادة ضريبة القيمة المضافة", detail: "عادةً خلال يوم عمل · 0.8 ميجابايت · VAT-310245.pdf" },
      { status: "rejected", title: "العنوان الوطني", detail: "العنوان مقصوص. ارفع الصفحة كاملة." },
      { status: "uploading", title: "خطاب البنك (الآيبان)", detail: "60% · bank-letter.pdf", progress: 60 },
      { status: "required", title: "هوية المالك / الإقامة", detail: "حتى 10 ميجابايت · PDF أو JPG أو PNG" },
    ],
  };

  function fillSlots() {
    const build = (lang, layout) => {
      const list = el("div", "upl-stack");
      if (layout) list.dataset.layout = layout;
      SLOTS[lang].forEach((spec) => list.append(createDocumentSlot({ lang, layout, ...spec })));
      return still(list);
    };
    mount("slots").append(
      group("Company documents", el("p", "upl-note", "2 of 5 submitted · 3 need action"), build("en")),
      group("Company documents · Arabic", build("ar")),
      group("Stacked, for phones", pair(build("en", "stacked"), build("ar", "stacked"))),
      meanings("Which layout to use", [
        ["Inline", "For web. The badge follows the title and the button is at the end. In a slot under 460 wide it changes to Stacked by itself."],
        ["Stacked", "For phones. The badge is in the top corner, on the line of the title, and the button is under it. The title and the details wrap beside them."],
      ]),
      meanings("What each status means", [
        ["Required", "Nothing uploaded yet. The action is Upload."],
        ["Uploading", "The file is on its way. The action is Cancel."],
        ["In review", "We are checking the document. There is nothing to do."],
        ["Approved", "The document is accepted. The action is View."],
        ["Rejected", "The document was not accepted. The reason is under the title, and the action is Upload again."],
      ]),
    );
  }

  function fillImport() {
    const ISSUES = {
      en: [[7, "Fahad Al-Qahtani", "IBAN is 22 characters. Saudi IBANs have 24."], [19, "Sara Al-Otaibi", "Amount is empty."], [33, "Mohammed Ali", "Same national ID as row 12."]],
      ar: [[7, "فهد القحطاني", "رقم الآيبان 22 خانة، والآيبان السعودي 24 خانة."], [19, "سارة العتيبي", "المبلغ فارغ."], [33, "محمد علي", "رقم الهوية نفسه في الصف 12."]],
    };
    const STATS = {
      en: [["ready", 39, "Ready to pay"], ["fix", 3, "Need fixing"], ["skipped", 0, "Skipped"]],
      ar: [["ready", 39, "جاهز للدفع"], ["fix", 3, "يحتاج إلى تصحيح"], ["skipped", 0, "تم تخطيه"]],
    };
    const check = (lang) => {
      const box = el("div", "upl-stack");
      box.dir = lang === "ar" ? "rtl" : "ltr";
      const stats = el("div", "upl-stats");
      STATS[lang].forEach(([tone, count, label]) => stats.append(createImportStat({ tone, count, label })));
      box.append(stats);
      ISSUES[lang].forEach(([no, name, reason]) => box.append(createImportIssue({ lang, row: no, name, reason })));
      return still(box);
    };

    const upload = el("div", "upl-stack");
    upload.append(
      createFileRow({ type: "csv", name: "payroll-october-2026.csv", meta: "48 KB · 42 rows", state: "uploaded" }),
    );
    const template = el("p", "upl-note upl-template");
    template.append("Not sure about columns? ", window.createLink ? window.createLink({ label: "Download the template" }) : "Download the template");
    upload.append(template, el("p", "upl-note", "CSV or XLSX · up to 1,000 rows. Columns: name, national ID, IBAN, amount."));

    const total = el("div", "upl-total");
    const sum = el("span", "upl-sum");
    sum.append("39 employees · ", window.createAmount(166900, { size: "s" }));
    total.append(sum, window.createButton({ label: "Continue with 39 rows", variant: "primary" }));
    const step2 = el("div", "upl-stack");
    step2.append(check("en"), total, el("p", "upl-note", "3 rows are saved as a draft to fix later."));

    mount("import").append(
      group("Step 1 · Upload", still(upload)),
      group("Step 2 · Check", still(step2)),
      group("Step 2 · Check · Arabic", check("ar")),
      meanings("What each result means", [
        ["Ready", "The row is complete and can be paid."],
        ["Fix", "Something in the row is wrong or missing. Fix is for correcting it, Skip leaves the row out."],
        ["Skipped", "The row was left out by the user."],
      ]),
    );
  }

  /* Phones are built from the studio blocks, which load after this script. */
  const modes = { theme: "light" };
  const scroll = document.querySelector(".docs-scroll");
  if (scroll?.dataset.theme) modes.theme = scroll.dataset.theme;

  function sheetNode(...children) {
    const sheet = el("div", "upl-sheet");
    sheet.append(el("span", "upl-grab"), ...children);
    return sheet;
  }

  function zoomRow() {
    const zoom = el("div", "upl-zoom");
    const track = el("span", "upl-zoom-track");
    track.append(el("span", "upl-zoom-bar"), el("span", "upl-zoom-knob"));
    zoom.append(el("span", "", "−"), track, el("span", "", "+"));
    return zoom;
  }

  const VIEWS = {
    source() {
      const merchant = el("div", "upl-merchant");
      merchant.append("Jarir Bookstore · ", window.createAmount(1249, { size: "s" }));
      return {
        platform: "ios", title: "Receipts", sheet: true,
        node: sheetNode(
          el("h4", "upl-sheet-title", "Add receipt"), merchant,
          createDropzone({ title: "Add photo or file", hint: "JPG, PNG, PDF · up to 10 MB", browse: "Take photo" }),
        ),
      };
    },
    crop() {
      const logo = el("span", "upl-logo");
      logo.append(el("span", "", "K"));
      const preview = el("div", "upl-crop");
      preview.append(logo);
      const shape = window.createButtonGroup({ kind: "segment", size: "sm", label: "Logo shape", options: [{ value: "rounded", label: "Rounded" }, { value: "circle", label: "Circle" }], value: "rounded" });
      return {
        platform: "ios", title: "Company profile", sheet: true,
        node: sheetNode(
          el("h4", "upl-sheet-title", "Company logo"), preview, zoomRow(), shape,
          el("p", "upl-note", LOGO.company),
          window.createButton({ label: "Save logo", variant: "primary", size: "md", block: true }),
        ),
      };
    },
    scan() {
      const frame = el("div", "upl-scan");
      frame.append(el("span", "upl-corner"), el("span", "upl-corner"), el("span", "upl-corner"), el("span", "upl-corner"));
      const controls = el("div", "upl-scan-controls");
      controls.append(el("span", "", "Upload file"), el("span", "upl-shutter"), el("span", "", "Auto capture"));
      const hold = window.createBadge ? window.createBadge({ variant: "frosted", label: "Hold still · capturing", size: "md", icon: "dot" }) : el("span", "", "Hold still · capturing");
      /* A camera screen looks the same in both themes. */
      return { platform: "android", title: "Owner ID · front", camera: true, action: "Flash: Auto", node: stack("upl-scan-body", frame, hold, controls) };
    },
    logos() {
      const list = el("div", "upl-stack");
      list.append(
        createDropzone({ size: "compact", title: "Add your store logo", hint: LOGO.store.en }),
        createFileRow({ type: "png", name: "noor-logo.png", meta: "1.2 MB · 3 s left", state: "uploading", progress: 60, preview: PICKED }),
        createFileRow({ type: "png", name: "noor-logo.png", meta: "1.2 MB · Uploaded", state: "uploaded", preview: PICKED }),
        createFileRow({ type: "png", name: "noor-logo.png", meta: "Too large · Max 10 MB.", state: "failed", preview: PICKED }),
      );
      return { platform: "android", title: "Store logo", node: list };
    },
  };

  function phone(view, theme) {
    const spec = VIEWS[view]();
    const frame = window.halaStudio.device({ lang: "en", platform: spec.platform, theme: spec.camera ? "light" : theme }, null, () => ({ title: spec.title, node: spec.node }));
    const body = frame.querySelector(".studio-body");
    if (spec.sheet) body.classList.add("upl-sheet-body");
    if (spec.camera) body.classList.add("upl-camera-body");
    if (spec.action) frame.querySelector(".studio-appbar").append(el("span", "upl-appbar-action", spec.action));
    still(frame);
    return frame;
  }
  window.halaUploadPhone = phone;

  const painters = [];
  function host(view) {
    const node = el("div", "upl-phone-host");
    node.dataset.view = view;
    painters.push(() => node.replaceChildren(phone(view, modes.theme)));
    return node;
  }

  function fillPhones() {
    mount("mobile").append(
      group("Source sheet and logo crop · iOS", pair(host("source"), host("crop"))),
      group("Document scan and logo upload · Android", pair(host("scan"), host("logos"))),
    );
    painters.forEach((paint) => paint());
  }

  function ready() {
    fillDropzone();
    fillCompact();
    fillSlots();
    fillImport();
    fillPhones();
    document.addEventListener("docs:modes", (event) => {
      modes.theme = event.detail.theme;
      painters.forEach((paint) => paint());
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
