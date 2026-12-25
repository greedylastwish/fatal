/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/*
 * Fatal's stylesheets are written with loose selectors like [class*="sidebarList_"], because Discord renames its
 * classes with every update. The browser has to try those against every element on the page, which makes scrolling and
 * hovering slow. So before a stylesheet is used, this swaps them for the exact class names Discord has right now and
 * leaves out every rule that belongs to something that's switched off.
 */

const TOKEN = /\[class\*=(?:"([^"]+)"|'([^']+)'|([^\]\s]+))\]/g;
const FLAG = /\[data-lunar~=(?:"([^"]+)"|'([^']+)'|([^\]\s]+))\]/g;
/** Stands for something that can't match right now. Rules that need it are dropped */
const OFF = "._off";
const MOST = 40;

const live = new Map<HTMLStyleElement, string>();
const known = new Set<string>();
const read = new WeakSet<CSSStyleSheet>();
const names = new Map<string, string>();
let flags = new Set<string>();
let queued = false;
/** Set when the names came from last time, so there's no need to wait for Discord's stylesheets */
let ready = false;
/** Patterns that something new belongs to since the last time everything was written, and those new names */
const turnedUp = new Map<string, Set<string>>();
/** While only the additions are written: the names to use, and nothing else */
let adding: Map<string, Set<string>> | undefined;

function split(s: string, separator = ",") {
    const out: string[] = [];
    let depth = 0, from = 0, quote = "";
    for (let i = 0; i < s.length; i++) {
        const c = s[i];
        if (c === "\\") i++;
        else if (quote) { if (c === quote) quote = ""; }
        else if (c === '"' || c === "'") quote = c;
        else if (c === "(" || c === "[") depth++;
        else if (c === ")" || c === "]") depth--;
        else if (c === separator && !depth) {
            out.push(s.slice(from, i).trim());
            from = i + 1;
        }
    }
    out.push(s.slice(from).trim());
    return out;
}

/** Where the bracket that opens at `at` closes */
function close(s: string, at: number) {
    let depth = 0, quote = "";
    for (let i = at; i < s.length; i++) {
        const c = s[i];
        if (c === "\\") i++;
        else if (quote) { if (c === quote) quote = ""; }
        else if (c === '"' || c === "'") quote = c;
        else if (c === "(" || c === "[") depth++;
        else if ((c === ")" || c === "]") && !--depth) return i;
    }
    return s.length - 1;
}

/** Takes out the parts that can't match. Gives back nothing if that's all of it */
function prune(s: string): string | undefined {
    let out = "";
    for (let i = 0; i < s.length;) {
        const list = /^:(is|where|has|not)\(/.exec(s.slice(i, i + 8));
        if (list) {
            const end = close(s, i + list[0].length - 1);
            const arms = split(s.slice(i + list[0].length, end)).map(prune).filter(a => a !== undefined);
            if (arms.length) out += `${list[0]}${arms.join(",")})`;
            else if (list[1] !== "not") return;
            i = end + 1;
        } else if (s[i] === "[") {
            const end = close(s, i);
            out += s.slice(i, end + 1);
            i = end + 1;
        } else {
            if (s.startsWith(OFF, i)) return;
            out += s[i++];
        }
    }
    return out || "*";
}

type Weight = [number, number, number];
function weigh(s: string): Weight {
    const w: Weight = [0, 0, 0];
    for (let i = 0; i < s.length; i++) {
        const c = s[i];
        if (c === "#") w[0]++;
        else if (c === ".") w[1]++;
        else if (c === "[") {
            w[1]++;
            i = close(s, i);
            continue;
        } else if (c === ":") {
            const m = /^:(:?)([\w-]+)(\(?)/.exec(s.slice(i))!;
            const open = i + m[0].length - 1;
            if (m[1]) w[2]++;
            else if (["is", "not", "has"].includes(m[2])) {
                const most = split(s.slice(open + 1, close(s, open))).map(weigh).sort(heavier)[0];
                most.forEach((n, k) => w[k] += n);
            } else if (m[2] !== "where") w[1]++;
            i = m[3] ? close(s, open) : i + m[0].length - 1;
            continue;
        } else if (/[a-z]/i.test(c)) w[2]++;
        else continue;
        while (/[\w\\-]/.test(s[i + 1] ?? "")) i += s[i + 1] === "\\" ? 2 : 1;
    }
    return w;
}
const heavier = (a: Weight, b: Weight) => b[0] - a[0] || b[1] - a[1] || b[2] - a[2];

/** `.a :is(.b, .c)` becomes `.a .b` and `.a .c`. The browser can look those up by class instead of trying them everywhere */
function expand(s: string, room = 90): string[] {
    // The last part is the one the browser starts from
    let start = 0, joint = "";
    for (let i = 0; i < s.length; i++) {
        if (s[i] === "\\") i++;
        else if (s[i] === "(" || s[i] === "[") i = close(s, i);
        else if (" >+~".includes(s[i])) {
            joint = "";
            while (" >+~".includes(s[i])) joint += s[i++];
            start = i--;
        }
    }
    if (!s.startsWith(":is(", start)) return [s];
    const end = close(s, start + 3);
    const arms = split(s.slice(start + 4, end));
    if (arms.length > room) return [s];
    if (joint.trim() && arms.some(a => /[ >+~]/.test(a.replace(/\[[^\]]*\]|\([^)]*\)/g, "")))) return [s];
    const most = arms.map(weigh).sort(heavier)[0];
    return arms.flatMap(arm => {
        // Every arm of :is() counts as much as its heaviest one, so lighter ones are topped up
        const w = weigh(arm);
        const pad = most[0] > w[0] ? ":not(#_)".repeat(most[0] - w[0]) : most[0] === w[0] && most[1] > w[1] ? ":not(._)".repeat(most[1] - w[1]) : "";
        const pseudo = arm.search(/::/);
        const whole = pseudo < 0 ? arm + pad : arm.slice(0, pseudo) + pad + arm.slice(pseudo);
        return expand(s.slice(0, start) + whole + s.slice(end + 1), Math.floor(room / arms.length));
    });
}

function classFor(token: string) {
    const extra = adding?.get(token);
    if (extra) return extra.size === 1 ? `.${CSS.escape([...extra][0])}` : `:is(${[...extra].map(c => `.${CSS.escape(c)}`).join(",")})`;
    let found = names.get(token);
    if (found) return found;
    // A leading space in the pattern means the name has to start like that
    const start = token.startsWith(" "), text = token.trim();
    const all: string[] = [];
    for (const c of known) if (start ? c.startsWith(text) : c.includes(text)) all.push(CSS.escape(c));
    found = !all.length ? OFF : all.length === 1 ? `.${all[0]}` : all.length > MOST ? `[class*="${token}"]` : `:is(${all.map(c => `.${c}`).join(",")})`;
    names.set(token, found);
    return found;
}

function selector(text: string) {
    const exact = ready || known.size > 400;
    const swapped = text
        .replace(FLAG, (all, a, b, c) => flags.has(a ?? b ?? c) ? all : OFF)
        .replace(TOKEN, (all, a, b, c) => exact ? classFor(a ?? b ?? c) : all);
    return split(swapped).map(prune).filter(s => s !== undefined).flatMap(s => expand(s)).join(",");
}

export function tighten(css: string): string {
    let out = "", i = 0;
    while (i < css.length) {
        if (/\s/.test(css[i])) {
            i++;
            continue;
        }
        if (css.startsWith("/*", i)) {
            i = css.indexOf("*/", i) + 2;
            if (i < 2) break;
            continue;
        }
        // Up to the next block or the end of a line like @import
        let j = i, quote = "", depth = 0;
        for (; j < css.length; j++) {
            const c = css[j];
            if (c === "\\") j++;
            else if (quote) { if (c === quote) quote = ""; }
            // An apostrophe in a comment isn't a quote. Reading it as one left everything after it as it was
            else if (c === "/" && css[j + 1] === "*") j = (css.indexOf("*/", j) + 1 || css.length);
            else if (c === '"' || c === "'") quote = c;
            else if (c === "(") depth++;
            else if (c === ")") depth--;
            else if (!depth && (c === "{" || c === ";" || c === "}")) break;
        }
        const head = css.slice(i, j).trim();
        if (css[j] !== "{") {
            if (head && !adding) out += `${head};`;
            i = j + 1;
            continue;
        }
        const end = block(css, j);
        const body = css.slice(j + 1, end);
        i = end + 1;
        if (adding && !/^@(media|supports|layer|container)/.test(head)) {
            if (head.startsWith("@")) continue;
            const some = split(head.replace(/\/\*.*?\*\//gs, "")).filter(part => [...part.matchAll(TOKEN)].some(([, a, b, c]) => adding!.has(a ?? b ?? c)));
            const only = some.length ? selector(some.join(",")) : "";
            if (only) out += `${only}{${body}}\n`;
            continue;
        }
        if (/^@(media|supports|layer|container)/.test(head)) {
            const inside = tighten(body);
            if (inside.trim()) out += `${head}{${inside}}\n`;
        } else if (head.startsWith("@")) out += `${head}{${body}}\n`;
        else {
            const s = selector(head.replace(/\/\*.*?\*\//gs, ""));
            if (s) out += `${s}{${body}}\n`;
        }
    }
    return out;
}

function block(css: string, at: number) {
    let depth = 0, quote = "";
    for (let i = at; i < css.length; i++) {
        const c = css[i];
        if (c === "\\") i++;
        else if (quote) { if (c === quote) quote = ""; }
        else if (css.startsWith("/*", i)) i = css.indexOf("*/", i) + 1;
        else if (c === '"' || c === "'") quote = c;
        else if (c === "{") depth++;
        else if (c === "}" && !--depth) return i;
    }
    return css.length;
}

/** The rules that were added next to a stylesheet since it was written */
const added = new Map<HTMLStyleElement, HTMLStyleElement[]>();
function dropAdded(node: HTMLStyleElement) {
    added.get(node)?.forEach(p => p.remove());
    added.delete(node);
}
const write = (node: HTMLStyleElement, css: string) => {
    restore();
    const text = tighten(css);
    if (node.textContent !== text) node.textContent = text;
    dropAdded(node);
};

function rewrite() {
    queued = false;
    turnedUp.clear();
    for (const [node, css] of live) write(node, css);
}

/**
 * Discord loads a stylesheet with nearly everything you open for the first time. Writing all of Fatal's rules again for
 * it made the browser look at every element on the page, right while something was opening. So only the rules for what's
 * new are added, next to the ones already there. The next start has them all in their proper place
 */
function addNew() {
    if (!turnedUp.size) return;
    const fresh = adding = new Map(turnedUp);
    turnedUp.clear();
    let redo = false;
    for (const [node, css] of live) {
        const text = tighten(css);
        if (text) {
            // Each time in an element of its own, so what's there already isn't read again
            const part = document.createElement("style"), all = added.get(node) ?? [];
            part.textContent = text;
            (all.at(-1) ?? node).after(part);
            added.set(node, [...all, part]);
        }
        // "Everything but this" can't be put right by adding something
        redo ||= [...fresh.keys()].some(t => css.includes(`:not([class*="${t}"]`));
    }
    adding = undefined;
    keepNames();
    if (redo) clearTimeout(redoTimer), redoTimer = setTimeout(() => requestIdleCallback(rewrite), 60_000);
}
let redoTimer: ReturnType<typeof setTimeout> | undefined;

/** The names Fatal's rules turned out to need, kept for as long as Discord stays the same version */
const KEPT = "FatalNames";
// Discord hides this from pages soon after it starts, so it's taken now. The launcher reads this file without a page at all
const store = typeof window === "undefined" ? undefined : window.localStorage;
const build = () => String((window as any).GLOBAL_ENV?.BUILD_NUMBER ?? "");
let restored = false, keepTimer: ReturnType<typeof setTimeout> | undefined;
function restore() {
    if (restored || !build()) return;
    restored = true;
    try {
        const kept = JSON.parse(store?.getItem(KEPT) ?? "null");
        if (kept?.build !== build() || !(kept.names?.length > 40)) return;
        for (const name of kept.names) known.add(name);
        for (const side of ["dark", "light"] as const) for (const [name, value] of kept[side]) discord[side].set(name, value);
        names.clear();
        ready = true;
    } catch { /* They're read from the page again */ }
}
function keepNames() {
    clearTimeout(keepTimer);
    keepTimer = setTimeout(() => requestIdleCallback(() => {
        if (!build() || known.size <= 400 && !ready) return;
        const tokens = [...names.keys()].map(t => t.trim());
        const wanted = [...known].filter(n => !/^(?:vc|lunar|messagelogger)-/.test(n) && tokens.some(t => n.includes(t)));
        try { store?.setItem(KEPT, JSON.stringify({ build: build(), names: wanted, dark: [...discord.dark], light: [...discord.light] })); } catch { /* No room, so it learns them again */ }
    }), 5000);
}
const queue = () => {
    if (queued) return;
    queued = true;
    queueMicrotask(rewrite);
};

function learn(css: string) {
    let more = false;
    for (const [, name] of css.matchAll(/\.((?:[A-Za-z_]|-[A-Za-z_-])(?:[\w-]|\\.)*)/g)) {
        const c = name.replace(/\\(.)/g, "$1");
        if (c === "_off" || c === "_" || known.has(c)) continue;
        known.add(c);
        // Something Fatal styles has just turned up
        for (const token of [...names.keys(), ...turnedUp.keys()]) if (token.startsWith(" ") ? c.startsWith(token.trim()) : c.includes(token)) {
            names.delete(token);
            const now = turnedUp.get(token) ?? turnedUp.set(token, new Set()).get(token)!;
            now.add(c);
            more = true;
        }
    }
    return more;
}

/** Discord's own colors for its dark and light theme, by variable name. A theme needs the ones it doesn't set itself */
const discord = { dark: new Map<string, string>(), light: new Map<string, string>() };
const waiting = new Set<() => void>();
let fresh = false;
function learnColors(rule: CSSStyleRule) {
    for (const side of ["dark", "light"] as const) {
        const all = discord[side], own = new RegExp(`^(?:(?:html|:root)?(?:\\.visual-refresh)? ?)?\\.theme-${side}$`);
        if (!split(rule.selectorText).some(s => own.test(s))) continue;
        for (const name of rule.style) {
            const value = rule.style.getPropertyValue(name).trim();
            if (!name.startsWith("--") || !value || all.get(name) === value) continue;
            all.set(name, value);
            fresh = true;
        }
    }
}
/** Everything Discord colors differently in its other theme, as it is on this side */
export const discordColors = (side: "dark" | "light") => {
    const other = discord[side === "dark" ? "light" : "dark"];
    return [...discord[side]].filter(([name, value]) => other.has(name) && other.get(name) !== value);
};
export function onDiscordColors(f: () => void) {
    waiting.add(f);
    return () => void waiting.delete(f);
}

function readSheet(sheet: CSSStyleSheet) {
    if (read.has(sheet)) return false;
    let text = "";
    const walk = (rules: CSSRuleList) => {
        for (const rule of rules as any) {
            if (rule.selectorText) {
                text += rule.selectorText + "\n";
                if (rule.selectorText.includes(".theme-") && !(rule.parentRule instanceof CSSMediaRule)) learnColors(rule);
            } else if (rule.cssRules && !(rule instanceof CSSKeyframesRule)) walk(rule.cssRules);
        }
    };
    try {
        walk(sheet.cssRules);
    } catch {
        // Not Discord's own, so it can't be read
    }
    read.add(sheet);
    return learn(text);
}

/** Discord loads more stylesheets as you open more of it */
export function readSheets() {
    restore();
    const before = known.size;
    let more = false;
    for (const sheet of document.styleSheets)
        if ((sheet.ownerNode as Element | null)?.localName === "link") more = readSheet(sheet) || more;
    if (before <= 400 && known.size > 400 && !ready) queue();
    else if (more && (ready || before > 400)) addNew();
    else if (more) queue();
    if (known.size > before) keepNames();
    if (fresh) {
        fresh = false;
        waiting.forEach(f => f());
    }
}

/** Fills a style element with the tightened version of some CSS, and keeps it right from then on */
export function setCss(node: HTMLStyleElement, css: string) {
    if (live.get(node) === css) return;
    live.set(node, css);
    for (const name of css.match(/\.(?:vc|lunar|messagelogger)-[\w-]+/g) ?? []) known.add(name.slice(1));
    write(node, css);
}
export function dropCss(node: HTMLStyleElement) {
    live.delete(node);
    dropAdded(node);
}

export function setCssFlags(now: Set<string>) {
    if (now.size === flags.size && [...now].every(f => flags.has(f))) return;
    flags = new Set(now);
    queue();
}

export function watchSheets() {
    readSheets();
    new MutationObserver(changes => {
        for (const { addedNodes } of changes)
            for (const node of addedNodes)
                if (node instanceof HTMLLinkElement && node.rel === "stylesheet") node.addEventListener("load", readSheets, { once: true });
    }).observe(document.head, { childList: true });
    // Some are there before their contents are
    addEventListener("load", readSheets, { once: true });
    setTimeout(readSheets, 4000);
}
