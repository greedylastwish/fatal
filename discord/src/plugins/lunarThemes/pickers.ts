/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/*
 * The sticker, GIF and emoji pickers. Discord decides how many stickers fit on a row from the space it measures, and a
 * different scrollbar or font can cost it a column and leave a gap down the side. This measures the finished rows and
 * spreads them over the space that's really there.
 */

const PANELS = "#sticker-picker-tab-panel, #gif-picker-tab-panel, #emoji-picker-tab-panel";
let style: HTMLStyleElement | undefined, watch: ResizeObserver | undefined, timers: number[] = [];

/** The whole floating box around a panel, tabs and search included */
function boxOf(panel: HTMLElement) {
    let box = panel;
    const wide = panel.offsetWidth;
    for (let up = panel.parentElement; up && up !== document.body && Math.abs(up.offsetWidth - wide) < 6; up = up.parentElement) box = up;
    return box;
}

/** Plain backgrounds inside the box would cover the glass. Small things and headings that stay put keep theirs */
function clear(box: HTMLElement) {
    const least = box.offsetWidth * box.offsetHeight * 0.05;
    const visit = (el: Element, depth: number) => {
        if (!(el instanceof HTMLElement) || el.offsetWidth * el.offsetHeight < least) return;
        if (el.matches("input, button, img, canvas, video, [class*='searchBar'], [class*='inspector']")) return;
        const look = getComputedStyle(el);
        if (look.position === "sticky") el.dataset.lunarStuck = "";
        else if (look.backgroundColor !== "rgba(0, 0, 0, 0)") el.dataset.lunarBare = "";
        if (depth < 9) for (const child of el.children) visit(child, depth + 1);
    };
    box.dataset.lunarPicker = "";
    for (const child of box.children) visit(child, 0);
}

function spread(panel: HTMLElement) {
    const rows = new Map<HTMLElement, DOMRect[]>();
    for (const art of panel.querySelectorAll<HTMLElement>("img, canvas")) {
        if (art.offsetWidth < 56) continue;
        // Up from the picture to the thing that sits beside its neighbours
        let cell: HTMLElement = art;
        while (cell.parentElement && cell.parentElement !== panel && cell.parentElement.offsetWidth < art.offsetWidth * 1.6) cell = cell.parentElement;
        const row = cell.parentElement;
        if (!row || row === panel) continue;
        rows.set(row, [...rows.get(row) ?? [], cell.getBoundingClientRect()]);
    }
    let full: [HTMLElement, DOMRect[]] | undefined;
    for (const entry of rows) if (entry[1].length > (full?.[1].length ?? 1)) full = entry;
    if (!full) return;
    const [row, cells] = full, look = getComputedStyle(row), n = cells.length, first = cells[0], end = cells[n - 1];
    if (!/flex|grid/.test(look.display) || cells.some(c => Math.abs(c.top - first.top) > 3)) return;
    let scroller: HTMLElement | null = row;
    while (scroller && scroller !== panel && !/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    const area = (scroller ?? panel).getBoundingClientRect(), zoom = area.width / (scroller ?? panel).offsetWidth || 1;
    const side = (first.left - area.left) / zoom, free = area.width / zoom - ((end.right - area.left) / zoom) - Math.max(side, 12) - 6;
    const name = [...row.classList].map(c => `.${CSS.escape(c)}`).join("");
    if (free < 14 || !name) return;
    const gap = (cells[1].left - first.right) / zoom + free / (n - 1);
    // Cells with a margin of their own keep it, so only what's missing is added
    const now = parseFloat(look.columnGap) || 0;
    style!.textContent = `#${panel.id} ${name} { column-gap: ${(now + gap - (cells[1].left - first.right) / zoom).toFixed(1)}px !important; ${look.display.includes("grid") ? `grid-template-columns: repeat(${n}, ${(first.width / zoom).toFixed(1)}px) !important; justify-content: start !important;` : ""} width: auto !important; max-width: none !important; }`;
}

function seen(e: AnimationEvent) {
    if (e.animationName !== "fatal-picker") return;
    const panel = (e.target as HTMLElement).closest<HTMLElement>(PANELS);
    if (!panel) return;
    timers.forEach(clearTimeout);
    watch?.disconnect();
    style!.textContent = "";
    clear(boxOf(panel));
    if (panel.id !== "sticker-picker-tab-panel") return;
    // Rows fill in as stickers arrive
    const run = () => panel.isConnected && !style!.textContent && spread(panel);
    timers = [60, 300, 900, 2500].map(t => window.setTimeout(run, t));
    let width = panel.offsetWidth;
    watch = new ResizeObserver(() => {
        if (!panel.isConnected) return watch!.disconnect();
        if (Math.abs(panel.offsetWidth - width) < 4) return;
        width = panel.offsetWidth;
        style!.textContent = "";
        timers.push(window.setTimeout(run, 120));
    });
    watch.observe(panel);
}

export function watchPickers() {
    style = document.createElement("style");
    document.head.append(style);
    document.addEventListener("animationstart", seen, true);
}
export function leavePickers() {
    document.removeEventListener("animationstart", seen, true);
    timers.forEach(clearTimeout);
    watch?.disconnect();
    style?.remove();
}
