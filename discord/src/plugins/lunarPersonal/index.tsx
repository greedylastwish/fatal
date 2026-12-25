/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import * as DataStore from "@api/DataStore";
import { definePluginSettings } from "@api/Settings";
import { managedStyleRootNode } from "@api/Styles";
import { currentTheme } from "@plugins/lunarThemes";
import { withUndo } from "@plugins/lunarThemes/undo";
import { setCss } from "@utils/lunarCss";
import { onStage } from "@utils/lunarStage";
import { ColorField, GradientEditor } from "@components/lunar/colors";
import { wrapTab } from "@components/settings/tabs/BaseTab";
import SettingsPlugin from "@plugins/_core/settings";
import { lookCode, lookNow, readLook, wear } from "@plugins/lunarThemes/own";
import { addPanel, removePanel } from "@utils/lunarDock";
import { motifUrl } from "@utils/lunarMotifs";
import { accents, setFlag, setVar, whenPlain } from "@utils/lunarRoot";
import { markSelection } from "@plugins/lunarThemes/select";
import { copyToClipboard } from "@utils/clipboard";
import { removeFromArray } from "@utils/misc";
import { openFatal } from "@components/lunar/window";
import definePlugin, { IconComponent, OptionType, StartAt } from "@utils/types";
import { showToast, useState } from "@webpack/common";

import { previewVars } from "./preview";
import { iconsCss, partsCss } from "./parts";
import { clickOf, EXTRAS, FONTS, FRAME_REACH, frameImage, pointerImages, pointerOf, SHAPE_MOVED, SHAPES, shapeOf } from "./choices";
import { follow } from "./follow";
import { PersonalTab } from "./studio";

const change = () => apply();
const text = (description: string, value: string) => ({ type: OptionType.STRING as const, description, default: value, hidden: true, onChange: change });
const number = (description: string, value: number) => ({ type: OptionType.NUMBER as const, description, default: value, hidden: true, onChange: change });
const toggle = (description: string) => ({ type: OptionType.BOOLEAN as const, description, default: false, hidden: true, onChange: change });

const settings = definePluginSettings({
    font: text("Font for all of Discord. Empty uses the theme's", ""),
    fontFrom: text("Where the font comes from: web, pc or file", "pc"),
    headFont: text("Font for headings and names of places. Empty uses the same one as the rest", ""),
    fontWeight: number("How bold ordinary text is. 0 leaves it alone", 0),
    textSize: number("Size of message text, in percent", 100),
    lineGap: number("Space between lines of a message, in percent", 100),
    corners: text("Corners: theme, sharp, soft or round", "theme"),
    round: { type: OptionType.NUMBER, description: "How round corners are in pixels, or -1 for the theme's own", default: -1, hidden: true, onChange: () => apply() },
    chatWidth: number("Widest a message can be, in pixels. 0 for no limit", 0),
    avatar: text("Shape of profile pictures", "circle"),
    cursor: text("Mouse pointer", "normal"),
    click: text("What bursts out when you click", "none"),
    codeFont: text("Font for code. Empty leaves it alone", ""),
    letterGap: number("Space between letters of a message, in hundredths of an em", 0),
    extras: { type: OptionType.CUSTOM, default: {} as Record<string, boolean>, onChange: change },
    parts: { type: OptionType.CUSTOM, default: {} as Record<string, string>, onChange: change },
    iconPack: text("Icon pack. Empty keeps Discord's", ""),
    clock: toggle("Clock in the title bar"),
    seconds: toggle("Seconds on that clock"),
    calm: toggle("Stop all of Fatal's animations"),
    pace: number("How long Fatal's own menus and pages take to open, in percent. 0 is at once", 100),
    quiet: toggle("Fade buttons in the message box until you point at it"),
    avatarFrame: text("Frame around profile pictures in chat", "none"),
    cursorFill: text("Color of the pointer. Empty uses its own", ""),
    cursorEdge: text("Color of the pointer's outline. Empty is nearly black", ""),
    cursorSize: number("Size of the pointer in pixels", 32),
    follow: text("What follows the pointer", "none"),
    noCursor: toggle("Switch off every pointer effect at once")
});

const FILE = "LunarFontFile";
const ROUND: Record<string, number> = { sharp: 4, soft: 16, round: 30 };
/** Pixels, or -1 to leave it to the theme */
const roundness = () => settings.store.round >= 0 ? settings.store.round : ROUND[settings.store.corners] ?? -1;
let style: HTMLStyleElement | undefined;
let link: HTMLLinkElement | undefined;
let clock: HTMLElement | undefined;
let clockTimer: ReturnType<typeof setInterval> | undefined;
let running = false;

const clean = (name: string) => name.replace(/[^\p{L}\p{N} _-]/gu, "").trim();
const googleUrl = (names: string[]) => `https://fonts.googleapis.com/css?family=${names.map(n => `${encodeURIComponent(n).replace(/%20/g, "+")}:400,500,600,700`).join("%7C")}&display=swap`;

function setLink(url?: string) {
    if (!url) {
        link?.remove();
        link = undefined;
    } else if (link?.getAttribute("href") !== url || !link.isConnected) {
        link?.remove();
        link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = url;
        document.head.append(link);
    }
}

/** Your own font file is kept in Discord's local storage on this PC */
async function loadFile() {
    const file = await DataStore.get<Blob>(FILE);
    if (!file) return;
    const face = new FontFace("Lunar Own Font", await file.arrayBuffer());
    document.fonts.add(await face.load());
}

function apply() {
    const s = settings.store;
    if (!style?.isConnected) managedStyleRootNode.append(style ??= document.createElement("style"));
    const css: string[] = [];
    const font = running ? clean(s.font) : "";
    const codeFont = running ? clean(s.codeFont) : "", headFont = running ? clean(s.headFont) : "";
    const web = [FONTS.some(f => f[0] === headFont && f[2]) && headFont, font && s.fontFrom === "web" && font, FONTS.some(f => f[0] === codeFont && f[2]) && codeFont].filter(Boolean) as string[];
    setLink(web.length ? googleUrl(web) : undefined);

    if (running) {
        const themed = ":is(.theme-dark, .theme-light, .theme-darker, .theme-midnight)";
        // One id and one attribute more than the theme's own rule, so your choice wins
        const root = `html[data-lunar]:not(#_)${themed}, html[data-lunar]:not(#_) ${themed}`;
        const rules: string[] = [];
        if (font) for (const name of ["primary", "headline", "display"]) rules.push(`--font-${name}: "${font}", "Segoe UI", sans-serif !important;`);
        if (headFont) for (const name of ["headline", "display"]) rules.push(`--font-${name}: "${headFont}", "${font || "Segoe UI"}", sans-serif !important;`);
        if (codeFont) rules.push(`--font-code: "${codeFont}", Consolas, monospace !important;`);
        const round = roundness();
        setFlag("my-round", round >= 0);
        setFlag("my-icons", s.parts?.icons === "leaf");
        setVar("--lunar-round", round >= 0 ? `${round}px` : null);
        setVar("--lunar-k", round >= 0 ? `${(round / 18).toFixed(3)}` : null);
        const radii = round >= 0 ? [round * 0.35, round * 0.55, round * 0.75, round].map(Math.round) : undefined;
        if (radii) ["xs", "sm", "md", "lg"].forEach((n, i) => rules.push(`--radius-${n}: ${radii[i]}px !important;`));
        if (rules.length) css.push(`${root} { ${rules.join(" ")} }`);
        if (font) css.push("body { font-family: var(--font-primary); }");
        if (headFont) css.push(".fatal-window :is(h1, h2, h3), .lunar-now h2 { font-family: var(--font-headline); }");

        const message: string[] = [];
        if (s.textSize !== 100) message.push(`font-size: ${s.textSize / 100}rem !important;`);
        if (s.lineGap !== 100 || s.textSize !== 100) message.push(`line-height: ${(1.375 * s.lineGap / 100).toFixed(3)} !important;`);
        if (s.letterGap) message.push(`letter-spacing: ${s.letterGap / 100}em !important;`);
        if (s.fontWeight) message.push(`font-weight: ${s.fontWeight} !important;`);
        // The line above a reply has the same id, and only room for one small row
        if (message.length) css.push(`[id^="message-content-"]:not([class*="repliedMessage"] *, [class*="repliedText"]) { ${message.join(" ")} }`);

        if (s.chatWidth) css.push(`li[id^="chat-messages-"], [class*="chatContent_"] > form { width: 100%; max-width: ${s.chatWidth}px; margin-inline: auto; box-sizing: border-box; }`);

         css.push(...pictureCss(s.avatar, s.avatarFrame));
        const pointer = s.noCursor ? undefined : pointerOf(s.cursor);
        if (pointer) {
            const [plain, link] = pointerImages(pointer[0], s.cursorFill || pointer[1], s.cursorEdge, s.cursorSize || 32);
            css.push(`body { cursor: ${plain}, auto; } :is(a, button, summary, [role="button"], [role="tab"], [role="treeitem"], [role="menuitem"], [role="switch"], [role="radio"], [role="option"], [class*="interactive_"], [class*="clickable_"]) { cursor: ${link}, pointer !important; }`);
        }
        if (pointer) css.push(`body { cursor: ${pointer[0]}, auto; } :is(a, button, summary, [role="button"], [role="tab"], [role="treeitem"], [role="menuitem"], [role="switch"], [class*="interactive_"], [class*="clickable_"]) { cursor: ${pointer[1]}, pointer !important; }`);
        if (s.calm) css.push(`${"[data-lunar]"} :is([class*="lunar-"], li, [class*="interactive_"], [role="menuitem"]):is(*, ::before, ::after), [data-lunar] :is([class*="lunar-"], li, [class*="interactive_"], [role="menuitem"])::after { animation: none !important; }`);
        for (const [, list] of Object.values(EXTRAS)) for (const [id, , , rule] of list) if (s.extras?.[id]) css.push(rule);
        css.push(...partsCss(s.parts), iconsCss(s.iconPack));
        if (s.quiet) css.push('[class*="channelTextArea_"] [class*="buttons_"] { opacity: 0.25; transition: opacity 0.15s; } [class*="channelTextArea_"]:is(:hover, :focus-within) [class*="buttons_"] { opacity: 1; }');
    }
    setCss(style, css.join("\n"));
    setVar("--lu-pace", running && s.pace !== 100 ? `${s.pace / 100}` : null);
    setFlag("calm", running && s.calm);
    setFlag("no-cursor", running && s.noCursor);
    if (document.body) follow(running && !s.noCursor && !s.calm ? s.follow : "none");
    markSelection();
    drawClock();
}

function drawClock() {
    clearInterval(clockTimer);
    if (!running || !settings.store.clock || !document.body) {
        clock?.remove();
        clock = undefined;
        return;
    }
    if (!clock) {
        clock = document.createElement("div");
        clock.className = "lunar-title-clock";
    }
    if (!clock.isConnected) document.body.append(clock);
    const { seconds } = settings.store;
    const tick = () => {
        const now = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: seconds ? "2-digit" : undefined });
        if (clock && clock.textContent !== now) clock.textContent = now;
    };
    tick();
    clockTimer = setInterval(tick, seconds ? 1000 : 5000);
}

/** The shape and frame of profile pictures. A picture is never covered: frames are drawn outside its edge */
function pictureCss(shape: string, frame: string) {
    const [a, b] = accents(), art = frameImage(frame, a, b), { radius, mask } = shapeOf(shape, !!art);
    if (!art && shape === "circle") return [];
    const css = [`:is(li[id^="chat-messages-"] img[class*="avatar_"], .lunar-live-face) { ${mask ? `border-radius: 0 !important; mask: ${mask} center / 100% 100% no-repeat;` : `border-radius: ${radius} !important;`} ${art ? `border: 0 solid transparent; border-image: ${art} 50% / 50% / ${40 * FRAME_REACH}px stretch;` : ""} }`];
    // Discord cuts the small ones in lists to a circle with a mask of its own, which has to go first
    if (shape !== "circle") css.push(`[class*="avatar"] foreignObject { mask: none !important; } [class*="avatar"] foreignObject img { ${mask ? `border-radius: 0 !important; mask: ${mask} center / 100% 100% no-repeat;` : `border-radius: ${radius} !important;`} }`);
    return css;
}

// ---------- Clicks ----------
/** Throws a few shapes out from a point. The previews use the same thing inside their own box */
export function burstAt(x: number, y: number, kind: string, into: HTMLElement = document.body, scale = 1) {
    const [, shapes] = clickOf(kind) ?? [];
    if (!shapes) return;
    const ring = kind === "ring", pulse = kind === "pulse", ticks = kind === "ticks", [a, b] = accents();
    const count = ring ? 2 : pulse ? 1 : 7;
    for (let i = 0; i < count; i++) {
        const bit = document.createElement("i"), size = (pulse ? 60 : ticks ? 15 : 13 + Math.random() * 6) * scale;
        bit.className = ring ? "lunar-click lunar-click-ring" : pulse ? "lunar-click lunar-click-pulse" : "lunar-click";
        bit.style.cssText = `left:${x}px;top:${y}px;${into === document.body ? "" : "position:absolute;"}${ring ? "" : `width:${size}px;height:${size}px;${pulse ? "" : `background:${motifUrl(shapes[i % shapes.length], i % 3 === 2 ? b : a)} center / contain no-repeat`}`}`;
        into === document.body ? onStage(bit) : into.append(bit);
        const angle = i / count * 6.28 + (ticks ? 0 : Math.random() * 0.6), far = (ticks ? 26 : 32 + Math.random() * 24) * scale, dx = Math.cos(angle) * far, dy = Math.sin(angle) * far, spin = ticks ? angle * 57.3 + 90 : Math.random() * 80 - 40;
        const animation = bit.animate(ring
            ? [{ transform: "translate(-50%, -50%) scale(0.2)", opacity: 1 }, { transform: "translate(-50%, -50%) scale(2.4)", opacity: 0 }]
            : pulse ? [{ transform: "translate(-50%, -50%) scale(0.2)", opacity: 0.55 }, { transform: "translate(-50%, -50%) scale(1.3)", opacity: 0 }]
                : ticks ? [{ transform: `translate(calc(-50% + ${dx * 0.45}px), calc(-50% + ${dy * 0.45}px)) rotate(${spin}deg) scaleY(0.4)`, opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${spin}deg)`, opacity: 0 }]
                    : [{ transform: "translate(-50%, -50%) scale(0.4)", opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${spin}deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy * 1.15 + 16 * scale}px)) scale(0.7) rotate(${spin}deg)`, opacity: 0 }],
        { duration: ring ? 460 : pulse ? 420 : ticks ? 320 : 680, delay: ring ? i * 90 : 0, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "both" });
        animation.onfinish = () => bit.remove();
    }
}
function burst(e: PointerEvent) {
    if (!running) return;
    const s = settings.store;
    if (e.button !== 0 || s.calm || s.noCursor || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    burstAt(e.clientX, e.clientY, s.click);
}
const away = () => document.body.classList.add("lunar-away");
const back = () => document.body.classList.remove("lunar-away");

// ---------- Sharing a look ----------
function copyLook() {
    copyToClipboard(lookCode(lookNow()));
    showToast({ text: "Copied. Send it to a friend who uses Fatal", variant: "success" });
}
function useLook(code: string) {
    const look = readLook(code);
    if (!look) {
        showToast({ text: "That isn't a Fatal look. Copy the whole code and try again", variant: "critical" });
        return false;
    }
    withUndo("Using a shared look", () => wear(look));
    return true;
}

/** Two to six hex codes, or let something else decide */
function PairPicker({ value, set, options, vars }: { value: string; set(v: string): void; options: [string, string][]; vars(colors: string[]): Record<string, string>; }) {
    const own = /^#/.test(value);
    const colors = own ? value.split(",").map(c => c.trim()) : (currentTheme()?.accent ?? ["#c7d2fe", "#818cf8"]).slice(0, 2);
    return (
        <>
            <div className="lunar-chips" style={{ margin: 0 }}>
                {options.map(([id, label]) => <button key={id} className="lunar-chip" aria-pressed={value === id} onClick={() => set(id)}>{label}</button>)}
                <button className="lunar-chip" aria-pressed={own} onClick={() => set(colors.join(", "))}>My own colors</button>
            </div>
            {own && <GradientEditor colors={colors} live={c => previewVars(vars(c))} set={c => set(c.join(", "))} reset={() => set((currentTheme()?.accent ?? ["#c7d2fe", "#818cf8"]).slice(0, 2).join(", "))} />}
        </>
    );
}

const TINTS = [["textColor", "Text", "Messages, names and titles", ["--t-text", "--text-default"]], ["quietColor", "Quieter text", "Statuses, times and hints", ["--text-muted"]], ["linkColor", "Links", "Links and mentions of pages", ["--text-link"]]] as const;
function TextColors({ store }: { store: any; }) {
    const [open, setOpen] = useState("");
    const t = currentTheme();
    const usual = { textColor: t?.text ?? "#ffffff", quietColor: t?.muted ?? "#9a9aa5", linkColor: t?.accent[0] ?? "#c7d2fe" };
    return <>{TINTS.map(([key, title, about, names]) => (
        <ColorField
            key={key} label={title} about={store[key] ? about : `${about} · theme's own`} value={store[key] || usual[key]} against={t?.surface[0]} open={open === key} onOpen={o => setOpen(o ? key : "")}
            live={hex => previewVars(Object.fromEntries(names.map(n => [n, hex])))} set={hex => { store[key] = hex; }}
            reset={() => { store[key] = ""; }} extra={!!store[key] && <button className="lunar-mini" onClick={() => { store[key] = ""; }}>Theme's own</button>}
        />
    ))}</>;
}

export { PairPicker, TextColors, settings };
export { loadFile, FILE, clean, googleUrl, roundness, copyLook, useLook };

const Icon: IconComponent = props => (
    <svg viewBox="0 0 24 24" width={24} height={24} fill="currentColor" {...props}>
        <path d="M9 4h4.2l5.3 16h-3.2l-1.3-4.2H8.100L6.800 20H3.700L9 4Zm2 3.600-2 5.600h4L11.100 7.600ZM19.500 2l.7 1.800 1.800.7-1.800.7-.7 1.800-.7-1.800-1.800-.7 1.800-.7Z" />
    </svg>
);
const entry = { key: "lunar_personal", title: "Personalize", Component: wrapTab(PersonalTab, "Personalize"), Icon };

let forgetPlain: (() => void) | undefined;
export default definePlugin({
    name: "LunarPersonal",
    hidden: true,
    required: true,
    description: "Layouts, icons, fonts, profile pictures, pointers and small details, each with a preview, and codes to share your whole look",
    tags: ["Appearance", "Customisation"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,
    startAt: StartAt.DOMContentLoaded,
    settings,

    start() {
        running = true;
        forgetPlain = whenPlain(on => { running = !on; apply(); });
        // Shapes that cut off faces are gone. Their ears, petals and stars became frames around the picture
        const moved = SHAPE_MOVED[settings.store.avatar];
        if (moved || !SHAPES[settings.store.avatar]) {
            settings.store.avatar = moved?.[0] ?? "circle";
            if (moved?.[1] && settings.store.avatarFrame === "none") settings.store.avatarFrame = moved[1];
        }
        if (settings.store.iconPack === "emoji") settings.store.iconPack = "solid";
        apply();
        if (settings.store.fontFrom === "file") loadFile().catch(() => { });
        document.addEventListener("pointerdown", burst, { passive: true });
        window.addEventListener("lunar-colors", apply);
        window.addEventListener("blur", away);
        window.addEventListener("focus", back);
        SettingsPlugin.customEntries.unshift(entry);
        addPanel({ id: "personal", icon: "brush", name: "Personalize", open: () => openFatal("lunar_personal") });
    },

    stop() {
        forgetPlain?.();
        running = false;
        apply();
        document.removeEventListener("pointerdown", burst);
        window.removeEventListener("lunar-colors", apply);
        window.removeEventListener("blur", away);
        window.removeEventListener("focus", back);
        back();
        removePanel("personal");
        removeFromArray(SettingsPlugin.customEntries, e => e.key === entry.key);
    }
});
