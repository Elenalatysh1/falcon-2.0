/**
 * File upload. Load vendor/hala-icons.js, button.js, badges.js and lists.js first.
 *
 * createDropzone({ size, state, title, hint, dragTitle, browse, lang, onFiles })
 * createFileType(type)
 * createFileRow({ name, type, meta, state, progress, preview, lang, onCancel, onRetry, onRemove })
 *   preview: the address of the picked image, or true for the image icon
 * createDocumentSlot({ title, detail, status, layout, progress, lang, onAction })
 * createImportStat({ tone, count, label })
 * createImportIssue({ row, name, reason, lang, onFix, onSkip })
 *
 * Figma names: Dropzone (Size Full | Compact, State Default | Drag over | Error | Disabled),
 * File row (State Uploading | Uploaded | Failed, Show image preview), Document slot
 * (Status Required | Uploading | In review | Approved | Rejected, Layout Inline | Stacked),
 * Import stat (Tone Ready | Fix | Skipped), Import issue, File type (PDF | JPG | PNG | CSV).
 */
(function () {
  const COPY = {
    en: {
      title: "Drag files here",
      hint: "PDF, JPG or PNG · up to 10 MB each · max 5 files",
      drop: "Drop to upload",
      browse: "Browse files",
      cancel: "Cancel",
      retry: "Try again",
      remove: "Remove",
      done: "Uploaded",
      fix: "Fix",
      skip: "Skip",
      slot: { required: "Required", uploading: "Uploading", review: "In review", approved: "Approved", rejected: "Rejected" },
      action: { required: "Upload", uploading: "Cancel", approved: "View", rejected: "Upload again" },
      riyals: "riyals",
    },
    ar: {
      title: "اسحب الملفات هنا",
      hint: "ملفات PDF أو JPG أو PNG · حتى 10 ميجابايت للملف · 5 ملفات كحد أقصى",
      drop: "أفلت الملف لرفعه",
      browse: "تصفّح الملفات",
      cancel: "إلغاء",
      retry: "أعد المحاولة",
      remove: "حذف",
      done: "تم الرفع",
      fix: "تصحيح",
      skip: "تخطٍّ",
      slot: { required: "مطلوب", uploading: "جارٍ الرفع", review: "قيد المراجعة", approved: "مقبول", rejected: "مرفوض" },
      action: { required: "رفع", uploading: "إلغاء", approved: "عرض", rejected: "رفع مجدداً" },
      riyals: "ريال",
    },
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function glyph(name) {
    const set = window.halaIcons;
    if (!set || !set.icons[name]) return null;
    const svg = set.createElement(set.icons[name]);
    svg.classList.add("hala-icon");
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function direction(node, lang) {
    if (lang === "ar") {
      node.dir = "rtl";
      node.lang = "ar";
    }
    return node;
  }

  /* Words with Arabic letters read from the right on an Arabic screen, whatever they start with. */
  const reads = (text, lang) => (lang === "ar" && /[\u0600-\u06ff]/.test(text) ? "rtl" : "auto");

  /* File names and numbers stay Latin and read left to right. */
  function latin(text, className) {
    const node = el("bdi", className, text);
    node.dir = "ltr";
    return node;
  }

  /* A size keeps its unit, and a dot never starts a line. */
  const tied = (text) => typeof text !== "string" ? text : text.replace(/(\d) (?=[KMG]B|ميجابايت|كيلوبايت)/g, "$1\u00a0").replace(/ ·/g, "\u00a0·");

  function button(options, handler) {
    const node = window.createButton(options);
    if (handler) node.addEventListener("click", handler);
    return node;
  }

  function createDropzone(options = {}) {
    const { size = "full", state = "default", lang = "en", onFiles } = options;
    const t = COPY[lang];
    const node = direction(el("div", "upl-drop"), lang);
    node.dataset.size = size;
    const tile = el("span", "upl-tile");
    const title = el("strong", "upl-title");
    const copy = el("div", "upl-copy");
    copy.append(title, el("span", "upl-hint", tied(options.hint || t.hint)));
    node.append(tile, copy);

    const words = options.title || t.title;
    function show(now, text) {
      node.dataset.state = now;
      tile.dataset.tone = now === "error" ? "error" : size === "compact" && now !== "disabled" ? "brand" : "neutral";
      const mark = glyph(now === "error" ? "TriangleAlert" : "Upload");
      tile.replaceChildren(...(mark ? [mark] : []));
      title.textContent = text;
    }
    show(state, words);

    const holdsFiles = (event) => [...(event.dataTransfer?.types || [])].includes("Files");
    if (state === "disabled") {
      /* Without this the browser opens the file and the page is lost. */
      const refuse = (event) => {
        if (!holdsFiles(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "none";
      };
      node.addEventListener("dragover", refuse);
      node.addEventListener("drop", refuse);
      return node;
    }

    const browse = options.browse === undefined ? (size === "full" && state === "default" ? t.browse : "") : options.browse;
    const input = el("input");
    input.type = "file";
    input.multiple = true;
    input.hidden = true;
    input.addEventListener("change", () => {
      if (onFiles) onFiles([...input.files]);
      input.value = "";
    });
    node.append(input);
    if (browse) node.append(button({ label: browse, variant: "secondary", size: "sm" }, () => input.click()));
    else {
      node.tabIndex = 0;
      node.setAttribute("role", "button");
      node.addEventListener("click", () => input.click());
      node.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          input.click();
        }
      });
    }

    /* A real drag shows the Drag over state and its words, then puts the state and the words back.
       After an error too, so the right file can be dropped at once. */
    let leaving;
    const back = () => {
      clearTimeout(leaving);
      node.style.minBlockSize = "";
      show(state, words);
    };
    node.addEventListener("dragover", (event) => {
      if (!holdsFiles(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
      clearTimeout(leaving);
      if (node.dataset.state === "drag") return;
      /* The box never gets smaller under the file, or it would jump in and out of the drag. */
      node.style.minBlockSize = `${node.offsetHeight}px`;
      show("drag", options.dragTitle || t.drop);
    });
    /* Moving over the icon or the words is not leaving. A browser that does not say where the
       file went gets a moment: dragover comes again while the file is still here. */
    node.addEventListener("dragleave", (event) => {
      clearTimeout(leaving);
      if (!event.relatedTarget) leaving = setTimeout(back, 100);
      else if (!node.contains(event.relatedTarget)) back();
    });
    node.addEventListener("drop", (event) => {
      if (!holdsFiles(event)) return;
      event.preventDefault();
      back();
      if (onFiles) onFiles([...event.dataTransfer.files]);
    });
    return node;
  }

  function createFileType(type = "pdf") {
    const node = el("span", "upl-type", String(type).toUpperCase());
    node.dataset.type = String(type).toLowerCase();
    node.setAttribute("aria-hidden", "true");
    return node;
  }

  function createFileRow(options = {}) {
    const { state = "uploaded", lang = "en", progress = 60 } = options;
    const t = COPY[lang];
    const row = direction(el("div", "upl-row"), lang);
    row.dataset.state = state;

    const lead = el("span", "upl-lead");
    lead.append(createFileType(options.type || "pdf"));
    /* The picked image fills this well. The icon stands in until there is one, and when the upload failed. */
    if (options.preview) {
      const well = el("span", "upl-preview");
      const picked = typeof options.preview === "string" && state !== "failed";
      const picture = picked ? el("img") : glyph("Image");
      if (picked) {
        picture.src = options.preview;
        picture.alt = "";
      }
      if (picture) well.append(picture);
      lead.append(well);
    }

    const copy = el("div", "upl-copy");
    const head = el("div", "upl-name");
    const name = latin(options.name || "Contract-signed-final-v3.pdf", "upl-file");
    if (reads(name.textContent, lang) === "rtl") name.dir = "rtl";
    head.append(name);
    if (state === "uploading") head.append(latin(`${progress}%`, "upl-percent"));
    copy.append(head);
    if (state === "uploading") {
      const track = el("span", "upl-track");
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", options.name || "Contract-signed-final-v3.pdf");
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      track.setAttribute("aria-valuenow", String(progress));
      const bar = el("span", "upl-bar");
      bar.style.width = `${progress}%`;
      track.append(bar);
      copy.append(track);
    }
    copy.append(el("span", "upl-meta", tied(options.meta || "")));
    row.append(lead, copy);

    const tail = el("div", "upl-tail");
    if (state === "uploading") {
      tail.append(button({ label: t.cancel, icon: "close", iconOnly: true, variant: "quiet", size: "xs" }, options.onCancel));
    } else {
      if (state === "failed") tail.append(button({ label: t.retry, variant: "secondary", size: "xs" }, options.onRetry));
      else {
        const done = el("span", "upl-done");
        done.setAttribute("role", "img");
        done.setAttribute("aria-label", t.done);
        const check = glyph("Check");
        if (check) done.append(check);
        tail.append(done);
      }
      tail.append(button({ label: t.remove, icon: "trash", iconOnly: true, variant: "quiet", size: "xs" }, options.onRemove));
    }
    row.append(tail);
    return row;
  }

  const SLOT = {
    required: { tone: "neutral", icon: "Upload", badge: "pending", action: { variant: "primary" } },
    uploading: { tone: "info", icon: "Upload", badge: "processing", action: { variant: "ghost" } },
    review: { tone: "warning", icon: "Clock", badge: "processing", action: null },
    approved: { tone: "brand", icon: "TickCircle", badge: "settled", action: { variant: "secondary" } },
    rejected: { tone: "error", icon: "TriangleAlert", badge: "declined", action: { variant: "ink" } },
  };

  /* The parts have a dot between them. A file name, spaces included, moves to the next line whole
     when it fits there. Its dot takes no room, so it never pushes the name apart: the space after
     it is wider by the same amount, and at the end of a line that space is gone. */
  function details(text, lang) {
    const node = el("span", "upl-hint");
    if (typeof text !== "string") {
      node.append(text);
      return node;
    }
    let after = " ";
    text.split(/[ \u00a0]· /).forEach((part, index, parts) => {
      const last = index === parts.length - 1;
      if (index) node.append(after);
      after = " ";
      if (/\.(?=\w*[a-z])\w{2,5}$/i.test(part)) {
        const name = el("bdi", "", part);
        name.dir = reads(part, lang);
        const whole = el("span", "upl-whole");
        whole.append(name);
        if (!last) {
          whole.append(el("span", "upl-dot", "\u00a0·"));
          after = el("span", "upl-after", " ");
        }
        node.append(whole);
      } else node.append(tied(part) + (last ? "" : "\u00a0·"));
    });
    return node;
  }

  /* Inline: the badge follows the title, the button is at the end. Stacked, for phones: the badge
     is in the top corner and the button is under it. Inline becomes Stacked in a narrow space.
     The slot is a group with the title and the status as its name, so the status is heard first. */
  function createDocumentSlot(options = {}) {
    const { status = "required", layout = "inline", lang = "en", progress = 60 } = options;
    const t = COPY[lang];
    const spec = SLOT[status];
    const slot = direction(el("div", "upl-slot"), lang);
    slot.dataset.status = status;
    slot.dataset.layout = layout;
    slot.setAttribute("role", "group");
    slot.setAttribute("aria-label", [options.title, t.slot[status]].filter(Boolean).join(lang === "ar" ? "، " : ", "));

    const tile = el("span", "upl-tile");
    tile.dataset.tone = spec.tone;
    tile.dataset.size = "slot";
    const mark = glyph(spec.icon);
    if (mark) tile.append(mark);

    const copy = el("div", "upl-copy");
    copy.append(el("strong", "upl-title", options.title || ""), details(options.detail || "", lang));
    if (status === "uploading") {
      const track = el("span", "upl-track");
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", options.title || t.slot.uploading);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      track.setAttribute("aria-valuenow", String(progress));
      const bar = el("span", "upl-bar");
      bar.style.width = `${progress}%`;
      track.append(bar);
      copy.append(track);
    }
    const body = el("div", "upl-slot-body");
    body.append(tile, copy);
    if (window.createBadge) body.append(window.createBadge({ label: t.slot[status], tone: spec.badge, variant: "subtle", size: "sm", icon: true }));
    if (spec.action) body.append(button({ label: t.action[status], variant: spec.action.variant, size: "sm" }, options.onAction));
    slot.append(body);
    return slot;
  }

  function createImportStat(options = {}) {
    const node = el("div", "upl-stat");
    node.dataset.tone = options.tone || "ready";
    node.append(latin(String(options.count ?? 0), "upl-count"), el("span", "upl-label", options.label || ""));
    return node;
  }

  function createImportIssue(options = {}) {
    const lang = options.lang || "en";
    const t = COPY[lang];
    const node = direction(el("div", "upl-issue"), lang);
    node.append(latin(`#${options.row ?? 7}`, "upl-row-no"));
    const copy = el("div", "upl-copy");
    copy.append(el("strong", "upl-who", options.name || ""), el("span", "upl-why", options.reason || ""));
    const actions = el("div", "upl-tail");
    actions.append(
      button({ label: t.fix, variant: "secondary", size: "xs" }, options.onFix),
      button({ label: t.skip, variant: "ghost", size: "xs" }, options.onSkip),
    );
    node.append(copy, actions);
    return node;
  }

  window.createDropzone = createDropzone;
  window.createFileType = createFileType;
  window.createFileRow = createFileRow;
  window.createDocumentSlot = createDocumentSlot;
  window.createImportStat = createImportStat;
  window.createImportIssue = createImportIssue;
  window.halaUploadCopy = COPY;
})();
