/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { discordColors } from "@utils/lunarCss";

import { scene } from "./scenes";
import { Theme } from "./themes";

const svg = (w: number, h: number, body: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${body}</svg>`)}")`;

export function pattern({ pattern, accent: [a, b, c], light }: Theme) {
    const o = light ? 0.17 : 0.13;
    const tiles: Record<Theme["pattern"], string> = {
        plain: "",
        stars: svg(260, 260, `<g fill='${c}'><circle cx='30' cy='40' r='1'/><circle cx='120' cy='22' r='.7'/><circle cx='210' cy='70' r='1.2'/><circle cx='70' cy='130' r='.8'/><circle cx='170' cy='160' r='1'/><circle cx='240' cy='200' r='.7'/><circle cx='40' cy='220' r='1.1'/><circle cx='130' cy='240' r='.7'/></g>`),
        dots: svg(36, 36, `<g fill='${a}' opacity='${o}'><circle cx='9' cy='9' r='3'/><circle cx='27' cy='27' r='3'/></g>`),
        hearts: svg(64, 64, `<path fill='${a}' opacity='${o}' d='M16 12c-3-5-10-2-8 4 1 4 8 8 8 8s7-4 8-8c2-6-5-9-8-4Zm32 30c-3-5-10-2-8 4 1 4 8 8 8 8s7-4 8-8c2-6-5-9-8-4Z'/>`),
        waves: svg(120, 40, `<path fill='none' stroke='${a}' stroke-width='1.5' opacity='${o}' d='M0 20q30-18 60 0t60 0'/>`),
        clouds: svg(240, 140, `<g fill='${light ? "#fff" : a}' opacity='${light ? 0.85 : 0.09}'><path d='M40 70a16 16 0 0 1 28-10 20 20 0 0 1 37 6 13 13 0 0 1-2 26H46a11 11 0 0 1-6-22Z'/><path d='M160 34a11 11 0 0 1 19-7 14 14 0 0 1 26 4 9 9 0 0 1-1 18h-40a8 8 0 0 1-4-15Z'/></g>`),
        snow: svg(180, 180, `<g fill='${light ? a : "#fff"}' opacity='${light ? 0.22 : 0.3}'><circle cx='20' cy='30' r='1.6'/><circle cx='90' cy='14' r='1'/><circle cx='150' cy='60' r='2'/><circle cx='50' cy='110' r='1.2'/><circle cx='120' cy='130' r='1.7'/><circle cx='165' cy='165' r='1'/></g>`)
    };
    return tiles[pattern];
}

/** The shape of the strip across the top of the chat */
export function trim({ trim, accent: [a, b] }: Theme) {
    const fill = `linear-gradient(90deg, ${a}, ${b}, ${a})`;
    const shapes: Record<Theme["trim"], [string, number] | null> = {
        none: null,
        scallop: [svg(24, 12, "<path d='M0 0h24a12 12 0 0 1-24 0Z'/>"), 12],
        drip: [svg(90, 24, "<path d='M0 0h90v6c-4 0-5 3-5 8a5 5 0 0 1-10 0c0-4-2-7-6-7s-5 4-5 9v2a5 5 0 0 1-10 0v-5c0-4-2-6-6-6s-6 1-6 5a4 4 0 0 1-8 0c0-4-3-6-7-6s-5 6-5 12a5 5 0 0 1-10 0c0-6-1-12-6-12H0Z'/>"), 24],
        icicle: [svg(70, 22, "<path d='M0 0h70v3l-5 10-5-10-6 19-6-19-7 9-6-9-5 14-6-14-6 7-6-7-4 11L5 3 0 5Z'/>"), 22],
        stripe: null,
        stitch: null,
        zigzag: [svg(16, 9, "<path d='M0 0h16L8 9Z'/>"), 9],
        blooms: [svg(64, 34, "<path d='M0 0h64v4H0Z'/><g><circle cx='10' cy='7' r='7'/><circle cx='10' cy='16' r='5'/><circle cx='10' cy='23' r='3.5'/><circle cx='10' cy='29' r='2'/><circle cx='32' cy='6' r='6'/><circle cx='32' cy='14' r='4'/><circle cx='32' cy='20' r='2.4'/><circle cx='53' cy='7' r='7'/><circle cx='53' cy='17' r='4.6'/><circle cx='53' cy='24' r='2.6'/></g>"), 22],
        thorns: [svg(60, 16, "<path d='M0 0h60v3q-15 5-30 1T0 4ZM8 4l-3 10 9-9ZM26 4l5 9 3-9ZM46 5l-2 10 9-9Z'/>"), 15],
        beads: [svg(26, 14, "<path d='M0 0h26v1.500q-13 9-26 0Z'/><circle cx='13' cy='9.500' r='4'/>".replaceAll(".500", ".5")), 13],
        arches: [svg(56, 18, "<path d='M0 0h56v18h-4Q50 6 28 5 6 6 4 18H0Z'/>"), 15],
        lace: [svg(30, 14, "<path fill-rule='evenodd' d='M0 0h30v2a15 12 0 0 1-30 0Zm15 5a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5ZM6 3.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3Zm18 0a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3Z'/>".replaceAll(".500", ".5")), 14]
    };
    if (trim === "stripe") return `height:7px;background:repeating-linear-gradient(115deg,${a} 0 12px,#fff 12px 24px)`;
    if (trim === "stitch") return `height:8px;background:repeating-linear-gradient(90deg,${a} 0 10px,transparent 10px 17px) 0 5px/100% 2px no-repeat`;
    const shape = shapes[trim];
    if (!shape) return "display:none";
    const height = Math.min(shape[1], trim === "blooms" ? 24 : 15);
    return `height:${height}px;background:${fill};mask:${shape[0]} repeat-x 0 0 / auto ${height}px`;
}

/** Darkens a color until white text on it is easy to read. Discord puts white on its accent color in many places */
export function solid(hex: string) {
    let [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const channel = (v: number) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    while (1.05 / (0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b) + 0.05) < 3.6)
        [r, g, b] = [r, g, b].map(v => v * 0.94);
    return "#" + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
}

const mix = (a: string, b: string, share: number) => {
    const [x, y] = [a, b].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
    return "#" + x.map((v, i) => Math.round(v * share + y[i] * (1 - share)).toString(16).padStart(2, "0")).join("");
};

/** Status colors, tinted by the theme but still easy to tell apart */
export function statusColors({ accent: [a, b], muted, light }: Theme): Record<string, string> {
    const tint = (base: string, accent: string) => light ? mix(mix(base, accent, 0.74), "#000000", 0.86) : mix(mix(base, accent, 0.7), "#ffffff", 0.88);
    return {
        online: tint("#22c55e", a),
        idle: tint("#f59e0b", a),
        dnd: tint("#ef3340", b),
        streaming: tint("#9146ff", b),
        offline: muted
    };
}

const THEMED = ":is(.theme-dark, .theme-light, .theme-darker, .theme-midnight, .custom-theme-background):not(.custom-user-profile-theme)";

export function themeCss(theme: Theme, { fonts: font, trim: drawTrim, statuses, clear, ink: own }: { fonts: boolean; trim: boolean; statuses: boolean; clear: number; ink: { text?: string; quiet?: string; link?: string; }; }) {
    const { accent: [a, b, c], surface: [back, panel, raised], light, layout } = theme;
    const text = own.text ?? theme.text, muted = own.quiet ?? theme.muted;
    const ink = light ? "0 0 0" : "255 255 255";
    const veil = (n: number) => `rgb(${ink} / ${n}%)`;
    const main = solid(a === "#ffffff" ? b : a);
    const second = solid(b);
    const strong = own.text ? text : light ? mix(text, "#000000", 0.75) : mix(text, "#ffffff", 0.45);
    const accentText = light ? main : a;
    const soft = (n: number) => `color-mix(in srgb, ${a} ${n}%, transparent)`;
    const lift = (n: number) => `color-mix(in srgb, ${raised} ${n}%, ${a})`;
    const status = statusColors(theme);

    const tokens: Record<string, string> = {
        // Surfaces
        "background-base-lowest": back, "background-base-lower": panel, "background-base-low": raised,
        "background-surface-high": raised, "background-surface-higher": lift(94), "background-surface-highest": lift(88), "bg-surface-raised": raised,
        "background-secondary-alt": raised, "background-accent": lift(72), "home-background": panel, "embed-background": raised, "embed-background-alternate": raised,
        "background-mod-muted": veil(3), "background-mod-subtle": veil(6), "background-mod-normal": veil(9), "background-mod-strong": veil(14),
        "app-frame-background": "transparent", "app-frame-border": veil(9),
        "card-background-default": raised, "chat-background": "transparent", "chat-background-default": raised, "channel-background-default": panel, "channeltextarea-background": raised,
        "modal-background": panel, "modal-footer-background": raised, "context-menu-backdrop-background": raised,
        "guild-profile-banner-background-default": raised, "polls-normal-image-background": raised,
        "background-code": veil(6), "background-brand": main,
        // Discord uses these instead of the ones above when you have one of its own color themes on
        "background-gradient-app-frame": "transparent", "background-gradient-chat": "transparent", "background-gradient-high": "transparent",
        "background-gradient-lowest": raised, "background-gradient-lower": raised, "background-gradient-low": raised, "background-gradient-higher": lift(94), "background-gradient-highest": raised,
        // Text and icons
        "text-strong": strong, "text-default": text, "text-subtle": `color-mix(in srgb, ${text} 70%, ${muted})`, "text-muted": muted, "chat-text-muted": `color-mix(in srgb, ${text} 62%, ${muted})`, "text-link": own.link ?? accentText, "text-brand": accentText,
        "text-code": text, "text-code-title": accentText, "text-code-keyword": light ? second : b, "text-code-string": accentText,
        "icon-strong": strong, "icon-default": text, "icon-subtle": `color-mix(in srgb, ${text} 65%, ${muted})`, "icon-muted": muted, "channel-icon": muted, "channels-default": muted, "channel-text-area-placeholder": muted,
        "interactive-text-default": `color-mix(in srgb, ${text} 65%, ${muted})`, "interactive-text-hover": text, "interactive-text-active": strong,
        "interactive-icon-default": `color-mix(in srgb, ${text} 60%, ${muted})`, "interactive-icon-hover": text, "interactive-icon-active": strong,
        "interactive-background-default": "transparent", "interactive-background-hover": veil(6), "interactive-background-active": soft(22), "interactive-background-selected": soft(16),
        "interactive-accent-background-default": soft(12), "interactive-accent-background-hover": soft(18), "interactive-accent-background-active": soft(24), "interactive-accent-background-selected": soft(24),
        // Lines
        "border-muted": veil(6), "border-subtle": veil(9), "border-normal": veil(15), "border-strong": veil(26), "border-focus": a,
        // Boxes to type in
        "input-background-default": light ? "#ffffff" : back, "input-border-default": veil(16), "input-border-hover": soft(50), "input-border-active": a, "input-placeholder-text-default": muted,
        // Messages
        "background-message-hover": "transparent", "message-background-hover": "transparent",
        "message-mentioned-background-default": soft(12), "message-mentioned-background-hover": soft(12), "message-highlight-background-default": soft(14), "message-highlight-background-hover": soft(14),
        "mention-background": soft(24), "mention-foreground": accentText, "keyword-highlight-background": soft(30),
        "reaction-background-default": veil(6), "reaction-background-hover": veil(11), "reaction-background-active": veil(14), "reaction-background-reacted-default": soft(26), "reaction-background-reacted-hover": soft(34),
        "spoiler-hidden-background": lift(76), "spoiler-hidden-background-hover": lift(68), "spoiler-revealed-background": veil(8),
        // Buttons
        "control-primary-background-default": main, "control-primary-background-hover": `color-mix(in srgb, ${main} 86%, black)`, "control-primary-background-active": `color-mix(in srgb, ${main} 74%, black)`,
        "control-primary-text-default": "#ffffff", "control-primary-text-hover": "#ffffff", "control-primary-text-active": "#ffffff", "control-primary-icon-default": "#ffffff",
        "control-primary-border-default": "transparent", "control-primary-border-hover": "transparent", "control-primary-border-active": "transparent",
        "control-secondary-background-default": veil(8), "control-secondary-background-hover": veil(14), "control-secondary-background-active": veil(18),
        "control-secondary-text-default": text, "control-secondary-text-hover": strong, "control-secondary-text-active": strong,
        "control-secondary-border-default": veil(6), "control-secondary-border-hover": veil(10), "control-secondary-border-active": veil(12),
        "control-icon-only-background-hover": veil(9), "control-icon-only-background-active": veil(14), "control-icon-only-icon-default": `color-mix(in srgb, ${text} 60%, ${muted})`, "control-icon-only-icon-hover": text, "control-icon-only-icon-active": strong,
        "control-brand-foreground": accentText, "control-brand-foreground-new": accentText,
        "togglebutton-background-selected": soft(20), "togglebutton-background-selected-hover": soft(26), "togglebutton-background-selected-active": soft(30), "togglebutton-border-selected": a, "togglebutton-icon-selected": accentText, "togglebutton-icon-only-icon-selected": accentText,
        // Switches, boxes and sliders. The knob stays white and the track always shows
        "switch-background-default": `color-mix(in srgb, ${muted} 55%, transparent)`, "switch-background-hover": `color-mix(in srgb, ${muted} 70%, transparent)`, "switch-background-active": `color-mix(in srgb, ${muted} 70%, transparent)`,
        "switch-background-selected-default": main, "switch-background-selected-hover": `color-mix(in srgb, ${main} 88%, black)`, "switch-thumb-background-default": "#ffffff", "switch-thumb-background-selected-default": "#ffffff",
        "checkbox-background-default": "transparent", "checkbox-background-hover": veil(8), "checkbox-background-selected-default": main, "checkbox-background-selected-hover": main, "checkbox-border-default": muted, "checkbox-border-selected-default": main, "checkbox-border-selected-hover": main,
        "radio-background-selected-default": main, "radio-background-selected-hover": main, "radio-border-default": muted, "radio-border-selected-default": main, "radio-border-selected-hover": main,
        "slider-track-background": veil(16), "slider-indicator-background": main, "progressbar-track-background": veil(14), "progressbar-indicator-background": main,
        "scrollbar-thin-thumb": soft(45), "scrollbar-auto-thumb": soft(45), "scrollbar-auto-scrollbar-color-thumb": soft(45), "scrollbar-auto-scrollbar-color-track": "transparent", "scrollbar-auto-track": "transparent",
        // Profiles, popups and small labels
        "user-profile-border": veil(9), "user-profile-overlay-background": lift(94), "user-profile-overlay-background-hover": lift(88), "user-profile-background-hover": veil(8), "user-profile-note-background-focus": back, "user-profile-toolbar-background": lift(92), "user-profile-toolbar-border": veil(8), "user-profile-activity-toolbar-background": lift(92),
        "badge-primary-background": main, "badge-primary-text": "#ffffff", "badge-secondary-background": veil(10), "badge-secondary-text": text, "tooltip-pointer-bg": raised,
        "datepicker-range-background-default": soft(18), "datepicker-range-background-hover": soft(26), "notice-background-info": main, "notice-text-info": "#ffffff",
        // The raw brand color
        ...Object.fromEntries([260, 300, 330, 345, 360, 400, 430].map(n => [`brand-${n}`, accentText])),
        ...Object.fromEntries([460, 500, 530].map(n => [`brand-${n}`, main])),
        ...Object.fromEntries([560, 600, 630].map(n => [`brand-${n}`, `color-mix(in srgb, ${main} 82%, black)`])),
        "blurple-26": accentText, "blurple-50": main
    };
    // Red, green and yellow words, bright enough for these panels
    const [bad, good, careful] = light ? ["#b3202c", "#1c6b3c", "#7a5200"] : ["#ff8b92", "#7fe0a4", "#ffd27a"];
    Object.assign(tokens, {
        "input-text-default": text, "text-feedback-critical": bad, "text-feedback-positive": good, "text-feedback-warning": careful, "icon-feedback-critical": bad, "icon-feedback-positive": good, "icon-feedback-warning": careful,
        ...Object.fromEntries(["default", "hover", "active"].flatMap(s => [[`control-critical-secondary-text-${s}`, bad], [`control-critical-secondary-icon-${s}`, bad]]))
    });
    if (statuses)
        for (const [name, color] of Object.entries(status))
            for (const prefix of ["icon-status-", "text-status-", "status-"]) tokens[prefix + name] = color;
    if (font && theme.font) for (const name of ["font-primary", "font-headline", "font-display"]) tokens[name] = theme.font;

    const tile = pattern(theme);
    const depth = `linear-gradient(160deg, ${soft(light ? 22 : 12)}, transparent 45%, color-mix(in srgb, ${b} ${light ? 24 : 14}%, transparent))`;
    // Discord may be on its light theme under a dark one of ours, or the other way around. Whatever isn't set above comes from the side that fits
    const side = light ? "light" : "dark", wrong = `.theme-${light ? "dark" : "light"}:not(.custom-user-profile-theme)`;
    const borrowed = discordColors(side).filter(([k]) => !(k.slice(2) in tokens)).map(([k, v]) => `${k}: ${v};`).join("");
    return `
${borrowed && `html[data-lunar]${wrong}, html[data-lunar] ${wrong} { ${borrowed} }`}
html[data-lunar], html[data-lunar] ${wrong} { color-scheme: ${side} !important; }
html[data-lunar] :is(input:not([type="color"]), textarea):not(.custom-user-profile-theme *) { color: ${text} !important; caret-color: ${text}; }
html[data-lunar] :is(input, textarea)::placeholder { color: ${muted} !important; opacity: 1; }
html[data-lunar]${THEMED}, html[data-lunar] ${THEMED}, html[data-lunar~="ui-profiles"] .custom-user-profile-theme {
${Object.entries(tokens).map(([k, v]) => `--${k}: ${v} !important;`).join("\n")}
}
:root {
    --t-chip: color-mix(in srgb, color-mix(in srgb, ${a} ${light ? 26 : 30}%, ${raised}) 90%, transparent); --t-back: ${back}; --t-panel: ${panel}; --t-raised: ${raised}; --t-text: ${text}; --t-solid: ${raised}; --t-muted: ${muted}; ${own.quiet ? `--t-quiet: ${muted};` : ""} --t-veil: ${veil(10)};
    --t-alpha: ${clear >= 0 ? 100 - clear : theme.picture ? (light ? 72 : 62) : { glass: 58, crystal: 62, velvet: 84, paper: 86 }[layout as string] ?? (light ? 76 : 74)}%;
    --t-scene: ${scene(theme)}; --t-glow: radial-gradient(80% 110% at 8% 0, color-mix(in srgb, ${a} 60%, transparent), transparent), radial-gradient(80% 110% at 100% 100%, color-mix(in srgb, ${b} 60%, transparent), transparent); --t-tile: ${tile || "none"}; --t-trim: ${drawTrim ? "block" : "none"};
}
html body { background: ${tile ? `${tile}, ` : ""}${depth}, ${back} !important; }
:is([data-lunar] [class*="page_"][data-collapsed], .lunar-band)::before { content: ""; position: absolute; z-index: 3; top: 0; left: 0; right: 0; pointer-events: none; ${drawTrim ? trim(theme) : "display:none"}; }
${light ? `/* Bright role colors stay as they are, with a dark edge so they show on a pale background */
:is([class*="username_"], [class*="name_"]):is([style*="color"]):not([class*="usernameGradient_"], [data-username-with-effects]) { text-shadow: 0 0 1px rgb(0 0 0 / 0.8), 0 1px 1px rgb(0 0 0 / 0.4) !important; }` : '[class*="usernameGradient_"] { filter: none !important; }'}
`;
}
