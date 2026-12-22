/**
 * HALA DNA icon API. Hala icons from the HALA DNA Figma set, twotone and filled.
 * A few names Hala does not draw stay on Lucide 0.453.0 (ISC).
 * Import foundations.css, then:
 *
 *   import { icon } from "./icons/api.js";
 *   button.append(icon("transfers"));
 *   row.append(icon("search", { size: "inline" }));
 *   tile.append(icon("cards", { tone: "default" }));
 *
 * Animated icons play only while their state is live, e.g. connecting or scanning:
 *
 *   const nfc = icon("contactless", { animated: false });
 *   setAnimated(nfc, true);   // reader is waiting
 *   setAnimated(nfc, false);  // finishes the current loop, then rests
 */

import "../vendor/hala-icons.js";

const { icons, createElement, mirror } = globalThis.halaIcons;

/** HALA DNA name → Hala icon name (or a kept Lucide name). */
export const catalog = globalThis.halaIcons.catalog;

const sizes = {
  inline: "--size-icon-inline",
  default: "--size-icon-default",
  nav: "--size-icon-nav",
  feature: "--size-icon-feature",
};

const tones = new Set(["default", "secondary"]);

function pascal(kebab) {
  return kebab
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function resolve(name) {
  const kebab = catalog[name] || name;
  const node = icons[pascal(kebab)];
  return node ? { kebab, node } : null;
}

/**
 * @param {string} name HALA DNA name (`transfers`) or Hala name (`send-2`)
 * @param {{ size?: "inline" | "default" | "nav" | "feature", active?: boolean, tone?: "default" | "secondary", animated?: boolean }} options
 *   tone shows the two Hala tones. Without it, both tones use currentColor.
 *   animated draws the moving parts of an icon that has an Animated variant and sets whether it plays.
 * @returns {SVGElement}
 */
export function icon(name, options = {}) {
  const found = resolve(name);
  if (!found) throw new Error(`Unknown HALA DNA icon "${name}"`);
  const size = sizes[options.size] ? options.size : "default";
  const parts = options.animated !== undefined && Boolean(found.node.animated);
  const svg = createElement(found.node, { animated: parts });
  if (parts) svg.dataset.animated = options.animated ? "on" : "off";
  svg.classList.add("hala-icon");
  svg.dataset.size = size;
  svg.dataset.icon = found.kebab;
  svg.style.width = `var(${sizes[size]})`;
  svg.style.height = `var(${sizes[size]})`;
  if (tones.has(options.tone)) svg.dataset.tone = options.tone;
  if (mirror.has(found.kebab)) svg.dataset.mirror = "true";
  if (options.active) svg.dataset.active = "true";
  svg.setAttribute("aria-hidden", "true");
  return svg;
}

export function iconNames() {
  return Object.keys(catalog);
}

/** True when the icon has an Animated variant in Figma. */
export function canAnimate(name) {
  const found = resolve(name);
  return Boolean(found && found.node.animated);
}

/**
 * Starts or stops an icon drawn with the `animated` option.
 * Stopping lets the current loop finish so the icon comes to rest instead of jumping.
 */
export function setAnimated(svg, on) {
  if (!svg.dataset.motion) return;
  if (on) {
    svg.dataset.animated = "on";
    return;
  }
  if (svg.dataset.animated !== "on") return;
  const running = svg.getAnimations ? svg.getAnimations({ subtree: true }).filter((a) => a.playState === "running") : [];
  if (!running.length) {
    svg.dataset.animated = "off";
    return;
  }
  svg.dataset.animated = "stopping";
  const rest = () => {
    svg.removeEventListener("animationiteration", rest);
    svg.removeEventListener("animationend", rest);
    if (svg.dataset.animated === "stopping") svg.dataset.animated = "off";
  };
  svg.addEventListener("animationiteration", rest);
  svg.addEventListener("animationend", rest);
}
