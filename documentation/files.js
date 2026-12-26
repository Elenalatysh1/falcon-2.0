/* The files of the Downloads page. Each one is made in the browser, at the moment of the click, from the
   same files the site uses, so a download is never older than the library.
   npm run build:downloads (scripts/downloads.mjs) uses the token functions here too, so nothing on this
   page may touch the document while it loads. */
(function (global) {
  const LIBRARY = "../icons/library.json";
  const LICENSES = "../icons/LICENSES.txt";
  const FOUNDATIONS = "../styles/foundations.css";
  const PICTURES = "../media/illustrations-library";
  const ANIMATIONS = "../media/animations";

  async function read(path, as) {
    const answer = await fetch(encodeURI(path));
    if (!answer.ok) throw new Error(`${path}: ${answer.status}`);
    return answer[as]();
  }

  /* ---------- ZIP, stored without compression ---------- */

  const CRC = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) c = CRC[(c ^ bytes[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  /* entries: [path, text or bytes] */
  function zip(entries, when = new Date()) {
    const encoder = new TextEncoder();
    const time = (when.getHours() << 11) | (when.getMinutes() << 5) | (when.getSeconds() >> 1);
    const date = ((when.getFullYear() - 1980) << 9) | ((when.getMonth() + 1) << 5) | when.getDate();
    const head = (signature, fields) => {
      const bytes = new Uint8Array(4 + fields.reduce((sum, [size]) => sum + size, 0));
      const view = new DataView(bytes.buffer);
      view.setUint32(0, signature, true);
      let at = 4;
      fields.forEach(([size, value]) => {
        if (size === 2) view.setUint16(at, value, true);
        else view.setUint32(at, value, true);
        at += size;
      });
      return bytes;
    };
    const parts = [];
    const index = [];
    let offset = 0;
    entries.forEach(([path, content]) => {
      const name = encoder.encode(path);
      const data = typeof content === "string" ? encoder.encode(content) : content;
      /* version 2.0, names in UTF-8, stored */
      const shared = [[2, 20], [2, 0x0800], [2, 0], [2, time], [2, date], [4, crc32(data)], [4, data.length], [4, data.length], [2, name.length], [2, 0]];
      const local = head(0x04034b50, shared);
      parts.push(local, name, data);
      index.push(head(0x02014b50, [[2, 20], ...shared, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]), name);
      offset += local.length + name.length + data.length;
    });
    const size = index.reduce((sum, bytes) => sum + bytes.length, 0);
    const end = head(0x06054b50, [[2, 0], [2, 0], [2, entries.length], [2, entries.length], [4, size], [4, offset], [2, 0]]);
    return new Blob([...parts, ...index, end], { type: "application/zip" });
  }

  function save(name, content, type) {
    const link = document.createElement("a");
    const url = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], { type }));
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  /* ---------- Icons ---------- */

  /* [[group, [[name, source, Figma id, paths], ...]], ...] in the order of Figma. A path is [tone, rule, d, opacity]. */
  let library = null;
  function icons() {
    library = library || read(LIBRARY, "json").catch((error) => {
      library = null;
      throw error;
    });
    return library;
  }
  /* The licence of Iconsax does not allow its files to be offered for download. */
  const free = ([, source]) => source !== "iconsax";

  /* A file has the two colours of icon/primary and icon/secondary in Light, as when Figma exports it.
     Code takes the colour of the text around it, as icons/api.js draws it. */
  const FILE = ["#0C1F1A", "#4A615A"];
  const CODE = ["currentColor", "var(--icon-secondary, currentColor)"];
  function iconSvg(paths, inCode = false) {
    const colours = inCode ? CODE : FILE;
    const shapes = paths.map(([tone, rule, d, opacity]) => `<path${rule === "e" ? ' fill-rule="evenodd" clip-rule="evenodd"' : ""} fill="${colours[tone - 1]}"${opacity ? ` fill-opacity="${opacity}"` : ""} d="${d}"/>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">${shapes.join("")}</svg>\n`;
  }

  async function iconsZip() {
    const [groups, licences] = await Promise.all([icons(), read(LICENSES, "text")]);
    const files = groups.flatMap(([group, items]) => items.filter(free).map((icon) => [`hala-icons/${group}/${icon[0]}.svg`, iconSvg(icon[3])]));
    return zip([...files, ["hala-icons/LICENSES.txt", licences]]);
  }

  /* ---------- Illustrations ---------- */

  /* entries: [path in the ZIP, address] */
  async function gather(entries, progress) {
    const files = new Array(entries.length);
    let next = 0;
    let done = 0;
    const worker = async () => {
      while (next < entries.length) {
        const at = next;
        next += 1;
        files[at] = [entries[at][0], new Uint8Array(await read(entries[at][1], "arrayBuffer"))];
        done += 1;
        progress?.(done, entries.length);
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    return zip(files);
  }
  const illustrationsZip = (names, progress) => gather(names.map((name) => [`hala-illustrations/${name}.png`, `${PICTURES}/${name}.png`]), progress);
  const animationsZip = (names, progress) => gather(names.map((name) => [`hala-animations/${name}`, `${ANIMATIONS}/${name}`]), progress);

  /* ---------- Logo ---------- */

  const LOGOS = {
    word: { path: "../media/type=full, color=brand.svg", name: "hala-wordmark", scale: 16 },
    symbol: { path: "../media/type=short, color=brand.svg", name: "hala-symbol", scale: 25.6 },
    app: { path: "../media/type=app-icon, surface=white.svg", name: "hala-app-icon", scale: 32 },
  };
  /* The colours in the files above. The other versions take the same drawing with other colours. */
  const BRAND = "#009A78";
  const TILE = ["#FFFFFF", "#E5E5E5", BRAND];
  const swap = (svg, pairs) => pairs.reduce((text, [from, to]) => {
    if (!text.includes(`="${from}"`)) throw new Error(`The logo file has no ${from}`);
    return text.replaceAll(`="${from}"`, `="${to}~"`);
  }, svg).replaceAll('~"', '"');

  /* The browser draws the SVG at the size of the PNG, so its edges stay sharp. */
  async function png(svg, scale) {
    const [, width, height] = svg.match(/<svg width="(\d+)" height="(\d+)"/).map(Number);
    const size = [Math.round(width * scale), Math.round(height * scale)];
    const url = URL.createObjectURL(new Blob([svg.replace(/<svg width="\d+" height="\d+"/, `<svg width="${size[0]}" height="${size[1]}"`)], { type: "image/svg+xml" }));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = size;
      canvas.getContext("2d").drawImage(image, 0, 0, ...size);
      const blob = await new Promise((resolve) => { canvas.toBlob(resolve, "image/png"); });
      if (!blob) throw new Error("The browser could not draw the PNG");
      return new Uint8Array(await blob.arrayBuffer());
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /* The versions and their colours are the ones on the Logo page. */
  async function logoZip() {
    const { COLOURS, SURFACES } = global.halaLogo;
    const [word, symbol, app, css] = await Promise.all([...Object.values(LOGOS).map(({ path }) => read(path, "text")), read(FOUNDATIONS, "text")]);
    const { light } = values(css);
    const hex = (value) => (value.startsWith("--") ? light[value.slice(2)] : value.replace(/^#fff$/i, "#FFFFFF"));
    const versions = new Map(COLOURS.map(([, , colour, , , , ending]) => [ending, hex(colour)]));
    const files = [];
    [["word", word], ["symbol", symbol]].forEach(([kind, svg]) => versions.forEach((colour, ending) => {
      files.push([ending ? `${LOGOS[kind].name}-${ending}` : LOGOS[kind].name, swap(svg, [[BRAND, colour]]), LOGOS[kind].scale]);
    }));
    SURFACES.forEach(([key, , fill, line, brand, mono]) => [["", brand], ["-mono", mono]].forEach(([ending, colour]) => {
      files.push([`${LOGOS.app.name}-${key}${ending}`, swap(app, TILE.map((from, at) => [from, [fill, line, colour][at]])), LOGOS.app.scale]);
    }));
    const pictures = await Promise.all(files.map(([, svg, scale]) => png(svg, scale)));
    return zip([
      ...files.map(([name, svg]) => [`hala-logo/svg/${name}.svg`, svg]),
      ...files.map(([name], at) => [`hala-logo/png/${name}.png`, pictures[at]]),
    ]);
  }

  /* ---------- Tokens ---------- */

  const IMPORT = /@import url\("[^"]*"\);/g;

  /* [selector, body] of each rule at the top of a style sheet. */
  function rules(css) {
    const list = [];
    let depth = 0;
    let start = 0;
    let selector = "";
    for (let i = 0; i < css.length; i += 1) {
      if (css.startsWith("/*", i)) {
        i = css.indexOf("*/", i) + 1;
      } else if (css[i] === "{") {
        depth += 1;
        if (depth === 1) {
          selector = css.slice(start, i).replace(/\/\*[\s\S]*?\*\//g, "").replace(IMPORT, "").trim();
          start = i + 1;
        }
      } else if (css[i] === "}") {
        depth -= 1;
        if (depth === 0) {
          list.push([selector, css.slice(start, i)]);
          start = i + 1;
        }
      }
    }
    return list;
  }

  /* The rules that only set tokens: the first values, then each mode. */
  const MODES = [
    ["light", ":root", "Light, on a wide screen"],
    ["dark", '[data-theme="dark"]', "Dark"],
    ["mobile", "@media (max-width: 599px)", "Mobile"],
    ["arabic", ':lang(ar),\n[dir="rtl"]', "Arabic"],
    ["reduceMotion", '[data-reduce-motion="true"]', "Reduce Motion"],
    ["ios", '[data-platform="ios"]', "iOS"],
    ["android", '[data-platform="android"]', "Android"],
  ];
  const PLAIN = /\/\*[\s\S]*?\*\//g;
  const DECLARATION = /--([\w-]+):\s*([^;]+);/g;

  /* Without the values that only this site uses. */
  const product = (body) => body
    .replace(/[ \t]*\/\*(?:(?!\*\/)[\s\S])*Documentation site[\s\S]*?\*\/\n?/g, "")
    .replace(/[ \t]*--docs-[\w-]+:[^;]+;\n?/g, "");

  function modes(css) {
    const all = rules(css);
    return MODES.map(([key, selector, name]) => {
      const body = all.filter(([found]) => found === selector).map((rule) => rule[1]).join("\n");
      if (!body) throw new Error(`foundations.css has no ${selector}`);
      return [key, selector, product(body), name];
    });
  }

  const DOT = "·";
  function tokensCss(css, note) {
    const font = (css.match(IMPORT) || []).join("\n");
    const body = modes(css).map(([, selector, text, name]) => `/* ${name} */\n${selector} {\n${text.replace(/^\s*\n/, "").replace(/\n{3,}/g, "\n\n").trimEnd()}\n}`);
    const reduce = rules(css).find(([selector]) => selector === "@media (prefers-reduced-motion: reduce)")[1];
    const root = rules(reduce).find(([selector]) => selector === ":root")[1];
    body.push(`/* Reduce Motion, from the settings of the device */\n@media (prefers-reduced-motion: reduce) {\n  :root {${product(root).trimEnd()}\n  }\n}`);
    return `/* Hala DNA tokens. ${note}\n   For Dark, set data-theme="dark" on any container. */\n\n${font}\n\n${body.join("\n\n")}\n`;
  }

  /* Every token with its real value in each mode. */
  function values(css) {
    const own = Object.fromEntries(modes(css).map(([key, , text]) => [key, Object.fromEntries([...text.replace(PLAIN, "").matchAll(DECLARATION)].map(([, name, value]) => [name, value.trim().replace(/\s+/g, " ")]))]));
    const out = {};
    Object.keys(own).forEach((mode) => {
      const table = { ...own.light, ...own[mode] };
      const real = (value, path) => {
        const at = value.indexOf("var(--");
        if (at < 0) return value;
        let depth = 0;
        let end = at + 3;
        for (; end < value.length; end += 1) {
          if (value[end] === "(") depth += 1;
          if (value[end] === ")") depth -= 1;
          if (!depth) break;
        }
        const [, name, , spare] = value.slice(at + 4, end).match(/^--([\w-]+)(\s*,\s*([\s\S]*))?$/);
        if (path.includes(name)) throw new Error(`${name} points to itself`);
        const found = table[name] ?? spare;
        /* A token that a component sets later stays as it is written. */
        const text = found === undefined ? `var${DOT}(--${name})` : real(found, [...path, name]);
        return real(value.slice(0, at) + text + value.slice(end + 1), path);
      };
      out[mode] = Object.fromEntries(Object.entries(table).map(([name, value]) => [name, real(value, [name]).replaceAll(DOT, "")]));
    });
    return out;
  }

  /* { "text-primary": { "light": "#0C1F1A", "dark": "#FFFFFF" } }. A mode is there only when it changes the value. */
  function tokensJson(css, about) {
    const all = values(css);
    const tokens = Object.fromEntries(Object.entries(all.light).map(([name, light]) => {
      const changes = MODES.slice(1).map(([mode]) => [mode, all[mode][name]]).filter(([, value]) => value !== light);
      return [name, changes.length ? { light, ...Object.fromEntries(changes) } : light];
    }));
    return `${JSON.stringify({ ...about, tokens }, null, 2)}\n`;
  }

  global.halaFiles = {
    icons, free, iconSvg, save,
    iconsZip, illustrationsZip, animationsZip, logoZip,
    tokensCss, tokensJson,
    foundations: () => read(FOUNDATIONS, "text"),
  };
})(typeof window !== "undefined" ? window : globalThis);
