/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { MOTIFS } from "@utils/lunarMotifs";

const GOOGLE = `Rounded: Nunito, Quicksand, Varela Round, M PLUS Rounded 1c, Dongle, Rubik, Mali
Cute: Fredoka, Baloo 2, Comfortaa, Chewy, Sniglet, Grandstander, Bubblegum Sans, Gluten, Itim, Boogaloo, Cherry Bomb One, Coiny, Titan One
Anime: Mochiy Pop One, Kiwi Maru, Zen Maru Gothic, Hachi Maru Pop, Yusei Magic, DotGothic16, Potta One, RocknRoll One, Reggae One, Dela Gothic One, Rampart One, Stick
Handwritten: Patrick Hand, Caveat, Indie Flower, Gaegu, Kalam, Shadows Into Light, Gochi Hand, Architects Daughter, Klee One
Fancy: Dancing Script, Pacifico, Great Vibes, Satisfy, Sacramento, Lobster
Clean: Inter, Poppins, Outfit, Manrope, Sora, Plus Jakarta Sans, Montserrat, Space Grotesk
Easy to read: Atkinson Hyperlegible, Lexend, Andika
Elegant: Cormorant Garamond, Playfair Display, EB Garamond, Lora, Marcellus, Philosopher
Fantasy: Cinzel, MedievalSharp, Uncial Antiqua, Almendra, Metamorphous
Gothic: UnifrakturCook, Pirata One, Creepster, Nosifer, Butcherman
Pixels: Pixelify Sans, VT323, Press Start 2P, Silkscreen, Jersey 10
Sci-fi: Orbitron, Audiowide, Exo 2, Rajdhani, Oxanium
Code: JetBrains Mono, Fira Code, Space Mono`;

/** Name, what it's like, and whether it comes from Google Fonts. The rest are part of Windows */
export const FONTS: [string, string, boolean][] = [
    ...GOOGLE.split("\n").flatMap(line => {
        const [kind, names] = line.split(": ");
        return names.split(", ").map(n => [n, kind, true] as [string, string, boolean]);
    }),
    ...["Segoe UI", "Comic Sans MS", "Georgia", "Consolas", "Ink Free", "Segoe Print", "Gabriola", "Bahnschrift"].map(n => [n, "Windows", false] as [string, string, boolean])
];
export const FONT_KINDS = [...new Set(FONTS.map(f => f[1]))];

/** Fonts that go together: name, headings, everything else, and when it suits */
export const PAIRS: [name: string, head: string, body: string, about: string][] = [
    ["Editorial", "Playfair Display", "Inter", "A magazine headline over plain text"], ["Cathedral", "Cinzel", "EB Garamond", "Carved capitals and an old book"],
    ["Blackletter", "UnifrakturCook", "Lora", "Gothic titles you can still read past"], ["Signal", "Oxanium", "Manrope", "Angular titles, calm text"],
    ["Terminal", "Space Mono", "Space Grotesk", "Typewriter titles, a relative for the text"], ["Paper lantern", "Dela Gothic One", "Zen Maru Gothic", "Heavy Japanese poster type, soft text"],
    ["Storybook", "Almendra", "Philosopher", "A fairy tale, start to finish"], ["Soft", "Fredoka", "Nunito", "Round, and friendly to read"],
    ["Quiet", "Marcellus", "Atkinson Hyperlegible", "Roman titles over the clearest text there is"], ["Arcade", "Pixelify Sans", "Rubik", "Pixels where they fit, not in your messages"]
];

const svg = (body: string, size = 100) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='${size}' height='${size}'>${body}</svg>`)}")`;
const path = (d: string, round = 0) => svg(`<path d='${d}'${round ? ` stroke='#000' stroke-width='${round}' stroke-linejoin='round'` : ""}/>`);
const around = (n: number, r: (i: number) => number, turn = -90) => Array.from({ length: n }, (_, i) => {
    const a = (i / n * 360 + turn) * Math.PI / 180;
    return [50 + r(i) * Math.cos(a), 50 + r(i) * Math.sin(a)].map(v => +v.toFixed(1)) as [number, number];
});
const line = (points: [number, number][]) => `M${points.map(p => p.join(" ")).join("L")}Z`;

// ---------- Profile picture shapes ----------
/**
 * Name, what it does to the picture, and a corner radius or a mask. Hearts, stars and animals used to be here, but they cut
 * off faces. Everything left shows at least as much as Discord's own circle, except Scallop and Seal, which lose a sliver at the edge
 */
export const SHAPES: Record<string, { name: string; about: string; radius?: string; mask?: string; keeps: number; }> = {
    circle: { name: "Circle", about: "Discord's own", radius: "50%", keeps: 79 },
    squircle: { name: "Squircle", about: "A square with very soft sides", mask: path("M50 0C88 0 100 12 100 50S88 100 50 100 0 88 0 50 12 0 50 0Z"), keeps: 92 },
    rounded: { name: "Rounded", about: "A square with round corners", radius: "26%", keeps: 94 },
    square: { name: "Square", about: "The whole picture", radius: "3px", keeps: 100 },
    leaf: { name: "Leaf", about: "Two corners round, two almost square", radius: "46% 8%", keeps: 91 },
    ticket: { name: "Notched", about: "Small bites out of the corners", mask: path("M14 0H86A14 14 0 0 0 100 14V86A14 14 0 0 0 86 100H14A14 14 0 0 0 0 86V14A14 14 0 0 0 14 0Z"), keeps: 94 },
    octagon: { name: "Octagon", about: "Corners cut straight", mask: path("M24 0H76L100 24V76L76 100H24L0 76V24Z"), keeps: 88 },
    hexagon: { name: "Hexagon", about: "Soft points at the top and bottom", mask: path("M50 4 92 27V73L50 96 8 73V27Z", 8), keeps: 80 },
    scallop: { name: "Scallop", about: "Twelve shallow waves", mask: svg(`${around(12, () => 38).map(([x, y]) => `<circle cx='${x}' cy='${y}' r='12'/>`).join("")}<circle cx='50' cy='50' r='43'/>`), keeps: 74 },
    seal: { name: "Seal", about: "A fine stamped edge", mask: path(line(around(80, i => i % 2 ? 47.2 : 50))), keeps: 74 }
};
const NEAR: Record<string, string> = { squircle: "38%", ticket: "14%", octagon: "28%" };
/** A frame needs a picture with a plain corner, so with one on, cut and wavy shapes use the closest round corner */
export const shapeOf = (id: string, framed = false) => framed && SHAPES[id]?.mask ? { ...SHAPES[id], mask: undefined, radius: NEAR[id] ?? "50%" } : SHAPES[id] ?? SHAPES.circle;
/** What the shapes that were taken out turned into. The animal ears live on as frames, outside the picture */
export const SHAPE_MOVED: Record<string, [shape: string, frame?: string]> = { cat: ["circle", "cat"], bear: ["circle", "bear"], bunny: ["circle", "bunny"], flower: ["scallop"], blossom: ["scallop", "petals"], daisy: ["scallop", "petals"], clover: ["scallop"], cloud: ["scallop"], sun: ["seal", "rays"], star: ["circle", "stars"], sixstar: ["circle", "stars"], sparkle: ["circle", "stars"], gear: ["seal"], crown: ["circle", "crown"], moon: ["circle", "orbit"], diamond: ["octagon"], pentagon: ["hexagon"], shield: ["hexagon"], puzzle: ["ticket"], tv: ["rounded"] };

// ---------- Frames around profile pictures ----------
/** Drawn outside the picture, on a square that's a quarter bigger than it, so no part of the picture is covered. The picture ends at 40 from the middle */
type Frame = (a: string, b: string) => string;
const circleLine = (r: number, w: number, c: string, extra = "") => `<circle cx='50' cy='50' r='${r}' fill='none' stroke='${c}' stroke-width='${w}' ${extra}/>`;
const blend = (a: string, b: string) => `<linearGradient id='g' x2='1' y2='1'><stop stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient>`;
const spread = (n: number, body: (i: number) => string, from = 0) => Array.from({ length: n }, (_, i) => `<g transform='rotate(${from + i * 360 / n} 50 50)'>${body(i)}</g>`).join("");
export const PIC_FRAMES: Record<string, [string, string, Frame?]> = {
    none: ["No frame", "Just the picture"],
    line: ["Fine ring", "A hairline with a small gap", a => circleLine(44.5, 1.6, a)],
    solid: ["Ring", "Your gradient, close to the picture", (a, b) => blend(a, b) + circleLine(43.5, 4, "url(#g)")],
    double: ["Double ring", "One thick, one thin", (a, b) => circleLine(43, 2.6, a) + circleLine(47.8, 1.1, b)],
    broken: ["Broken ring", "Three long arcs", (a, b) => blend(a, b) + circleLine(44, 3, "url(#g)", "stroke-dasharray='76 16' stroke-linecap='round'")],
    ticks: ["Dial", "Sixty small marks, like a watch", (a, b) => spread(60, i => `<path d='M50 ${i % 5 ? 4.5 : 2.5}V8' stroke='${i % 5 ? b : a}' stroke-width='${i % 5 ? 0.8 : 1.6}'/>`)],
    beads: ["Beads", "A string of dots", (a, b) => spread(24, i => `<circle cx='50' cy='5.5' r='${i % 6 ? 1.6 : 2.8}' fill='${i % 6 ? b : a}'/>`)],
    orbit: ["Orbit", "A thin path with one moon", (a, b) => circleLine(45, 1, b) + `<circle cx='81.8' cy='18.2' r='5.5' fill='${a}'/>`],
    points: ["Tracery", "Pointed arches, like a rose window", (a, b) => circleLine(42.5, 1.4, a) + spread(16, () => `<path d='M44.5 8.2Q47 5 50 1.5 53 5 55.5 8.2' fill='none' stroke='${a}' stroke-width='1.3'/><circle cx='50' cy='6.3' r='.9' fill='${b}'/>`)],
    laurel: ["Laurel", "Leaves up both sides", (a, b) => [-1, 1].map(side => Array.from({ length: 7 }, (_, i) => `<path transform='rotate(${side * (30 + i * 19) + 180} 50 50)' d='M50 8.5q${side * 5}-6 ${side * 9}-5.5q-1 5-${side > 0 ? "" : "-"}9 5.5Z' fill='${i % 2 ? b : a}'/>`.replace("--", "-")).join("")).join("")],
    petals: ["Petals", "Ten petals behind the picture", (a, b) => spread(10, i => `<path d='M50 0c5 3 7 7 4.5 11h-9C43 7 45 3 50 0Z' fill='${i % 2 ? b : a}'/>`)],
    rays: ["Rays", "Short lines of light", (a, b) => spread(24, i => `<path d='M50 ${i % 2 ? 3.5 : 0.5}V8.5' stroke='${i % 2 ? b : a}' stroke-width='1.6' stroke-linecap='round'/>`)],
    stars: ["Three stars", "On a fine ring, top right", (a, b) => circleLine(44.5, 1.2, b) + [[74, 12, 1], [85.5, 23, 0.72], [91.5, 36, 0.5]].map(([x, y, k]) => `<path transform='translate(${x} ${y}) scale(${k})' d='M0-9Q1.5-1.5 9 0 1.5 1.5 0 9-1.5 1.5-9 0-1.5-1.5 0-9Z' fill='${a}'/>`).join("")],
    corners: ["Viewfinder", "Four corners, for square shapes", a => `<path d='M3 18V3H18M82 3H97V18M97 82V97H82M18 97H3V82' fill='none' stroke='${a}' stroke-width='2.4'/>`],
    crown: ["Crown", "A small one on top", (a, b) => circleLine(44, 2, b) + `<path d='M33 12 35-1 43.5 6 50-4 56.5 6 65-1 67 12Q50 7 33 12Z' fill='${a}'/>`],
    cat: ["Cat ears", "Above the picture", (a, b) => circleLine(43.5, 3, a) + `<path d='M12 28 14-2 38 11ZM88 28 86-2 62 11Z' fill='${a}' stroke='${a}' stroke-width='3' stroke-linejoin='round'/><path d='M17 19 18 6 29 12ZM83 19 82 6 71 12Z' fill='${b}'/>`],
    bear: ["Bear ears", "Above the picture", (a, b) => `<circle cx='18' cy='14' r='13' fill='${a}'/><circle cx='82' cy='14' r='13' fill='${a}'/><circle cx='17' cy='13' r='6.5' fill='${b}'/><circle cx='83' cy='13' r='6.5' fill='${b}'/>` + circleLine(43.5, 3, a)],
    bunny: ["Bunny ears", "Above the picture", (a, b) => `<g transform='rotate(-14 32 10)'><ellipse cx='32' cy='5' rx='8.5' ry='18' fill='${a}'/><ellipse cx='32' cy='4' rx='4' ry='12' fill='${b}'/></g><g transform='rotate(14 68 10)'><ellipse cx='68' cy='5' rx='8.5' ry='18' fill='${a}'/><ellipse cx='68' cy='4' rx='4' ry='12' fill='${b}'/></g>` + circleLine(43.5, 3, a)]
};
/** Ears stand higher than the square, so those get a taller one. Discord's own CSS can't put a second picture on an image, but a border image can stick out of it */
export const frameImage = (id: string, a: string, b: string) => {
    const draw = PIC_FRAMES[id]?.[2];
    return draw && `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='-14 -14 128 128' width='256' height='256'>${draw(a, b)}</svg>`)}")`;
};
/** The picture is 80 of the frame's 128 units, so the frame reaches 30% past it on every side */
export const FRAME_REACH = 0.3;

// ---------- Pointers ----------
type Point = (fill: string, edge: string) => string;
interface Pointer { name: string; about: string; kind: "Classic" | "Decorated" | "Precise" | "Companions"; draw: Point; link: Point; at?: [number, number]; fill?: string; edge?: string; }
const e = (edge: string, w = 5) => `stroke='${edge}' stroke-width='${w}' stroke-linejoin='round'`;
const hand = (d: string): Point => (f, x) => `<path ${e(x)} fill='${f}' d='${d}'/>`;
/** The same pointer with a small mark, so you can tell when something can be clicked */
const marked = (draw: Point, d = "M74 58v28M60 72h28"): Point => (f, x) => `${draw(f, x)}<path d='${d}' stroke='${x}' stroke-width='14' stroke-linecap='round' fill='none'/><path d='${d}' stroke='${f}' stroke-width='6' stroke-linecap='round' fill='none'/>`;
const simple = (name: string, about: string, kind: Pointer["kind"], draw: Point, extra: Partial<Pointer> = {}): Pointer => ({ name, about, kind, draw, link: marked(draw), ...extra });
const friend = (name: string, motif: string, fill: string): Pointer => {
    const draw = (f: string, x: string, big = 1) => `<g transform='translate(${58 - 27 * big} ${56 - 24 * big}) scale(${2.3 * big})'><path d='${MOTIFS[motif]}' fill='${f}' fill-rule='evenodd' stroke='${x}' stroke-width='2.4' stroke-linejoin='round' paint-order='stroke'/></g><path ${e(x, 5)} fill='${f}' d='M4 4 40 16 26 24 16 40Z'/>`;
    return { name, about: "Walks beside a small arrow", kind: "Companions", draw: (f, x) => draw(f, x), link: (f, x) => draw(f, x, 1.14), fill };
};
export const POINTERS: Record<string, Pointer> = {
    classic: simple("Classic", "The arrow you know, in your colors", "Classic", hand("M7 5V74L25 58 38 87 51 81 38 53H62Z")),
    slim: simple("Slim", "Narrow, no tail", "Classic", hand("M7 5 24 78 34 47 64 40Z")),
    soft: simple("Soft", "A round, friendly arrow", "Classic", (f, x) => `<path stroke='${x}' stroke-width='16' stroke-linejoin='round' fill='none' d='M14 12 72 42 45 50 34 76Z'/><path stroke='${f}' stroke-width='7' stroke-linejoin='round' fill='${f}' d='M14 12 72 42 45 50 34 76Z'/>`),
    outline: simple("Outline", "Hollow, only the edge", "Classic", (f, x) => `<path fill='none' stroke='${x}' stroke-width='13' stroke-linejoin='round' d='M9 7V70L25 56H58Z'/><path fill='none' stroke='${f}' stroke-width='5' stroke-linejoin='round' d='M9 7V70L25 56H58Z'/>`),
    needle: simple("Needle", "A long gothic point with a cross guard", "Decorated", (f, x) => `<path ${e(x, 4)} fill='${f}' d='M4 4 40 27 35 35 27 40Z'/><path d='M23 47 47 23' stroke='${x}' stroke-width='12' stroke-linecap='round'/><path d='M23 47 47 23' stroke='${f}' stroke-width='5' stroke-linecap='round'/><path ${e(x, 4)} fill='${f}' d='m40 36 4 4 30 38-9 9-29-43Z'/>`),
    thorn: simple("Thorn", "A bent spike with two barbs", "Decorated", hand("M4 4C30 12 52 26 62 48L46 45 54 78C44 66 38 54 34 40L22 52C20 34 14 18 4 4Z")),
    quill: simple("Quill", "Points with the nib", "Decorated", (f, x) => `<path ${e(x, 4)} fill='${f}' d='M5 5 15 24C30 58 58 74 88 90 88 58 70 28 26 14Z'/><path d='M9 9 66 68' stroke='${x}' stroke-width='3'/>`),
    ribbon: simple("Ribbon", "An arrow tied with a bow", "Decorated", (f, x) => `<path ${e(x)} fill='${f}' d='M6 5 62 34 40 42 30 64Z'/><g transform='translate(38 40) scale(2.2)'><path d='${MOTIFS.bow}' fill='${f}' stroke='${x}' stroke-width='2.4' paint-order='stroke' stroke-linejoin='round'/></g>`, { fill: "#f7b6cd" }),
    blade: simple("Blade", "A short sword", "Decorated", (f, x) => `<path ${e(x, 4)} fill='${f}' d='M5 5 24 9 64 50 50 64 9 24Z'/><path d='M44 74 74 44' stroke='${x}' stroke-width='13' stroke-linecap='round'/><path d='M44 74 74 44' stroke='${f}' stroke-width='5' stroke-linecap='round'/><path d='M64 64 86 86' stroke='${x}' stroke-width='15' stroke-linecap='round'/><path d='M64 64 86 86' stroke='${f}' stroke-width='6' stroke-linecap='round'/>`),
    wand: simple("Star wand", "Point with the star", "Decorated", (f, x) => `<path d='M42 42 88 88' stroke='${x}' stroke-width='15' stroke-linecap='round'/><path d='M42 42 88 88' stroke='${f}' stroke-width='6' stroke-linecap='round'/><path ${e(x)} fill='${f}' d='M28 4 36 20 54 23 41 36 44 54 28 45 12 54 15 36 2 23 20 20Z'/>`, { at: [9, 9], fill: "#f3dc8a" }),
    chrome: simple("Chrome", "Split like polished metal", "Decorated", (f, x) => `<path ${e(x)} fill='${f}' d='M6 5 72 44 44 52 30 80Z'/><path d='M6 5 44 52 30 80Z' fill='#000' opacity='.32'/><path d='M12 13 56 40' stroke='#fff' stroke-width='3' opacity='.8'/>`, { fill: "#cfd8e6" }),
    pixel: simple("Stepped", "Built from square blocks", "Classic", (f, x) => `<path shape-rendering='crispEdges' fill='${x}' d='M4 4h12v12h12v12h12v12h12v12h12v12H40v12h12v12H40V76H28V64H16v12H4Z'/><path shape-rendering='crispEdges' fill='${f}' d='M10 16h6v12h12v12h12v12h6v6H34v6H22V52H10Z'/>`),
    cross: simple("Crosshair", "Four lines and an open center", "Precise", (f, x) => `<g stroke='${x}' stroke-width='11'><path d='M50 6V36M50 64V94M6 50H36M64 50H94'/></g><g stroke='${f}' stroke-width='5'><path d='M50 8V36M50 64V92M8 50H36M64 50H92'/></g>`, { at: [16, 16], link: (f, x) => `<g stroke='${x}' stroke-width='11'><path d='M50 6V30M50 70V94M6 50H30M70 50H94'/></g><g stroke='${f}' stroke-width='5'><path d='M50 8V30M50 70V92M8 50H30M70 50H92'/></g><circle cx='50' cy='50' r='7' fill='${f}' stroke='${x}' stroke-width='3'/>` }),
    dot: simple("Dot", "A small dot that turns into a ring", "Precise", (f, x) => `<circle cx='50' cy='50' r='13' fill='${f}' stroke='${x}' stroke-width='5'/>`, { at: [16, 16], link: (f, x) => `<circle cx='50' cy='50' r='27' fill='none' stroke='${x}' stroke-width='13'/><circle cx='50' cy='50' r='27' fill='none' stroke='${f}' stroke-width='6'/>` }),
    hud: simple("Reticle", "Corners around a point", "Precise", (f, x) => ["15", "6"].map((w, i) => `<path d='M20 34V20H34M66 20H80V34M80 66V80H66M34 80H20V66' fill='none' stroke='${i ? f : x}' stroke-width='${w}'/>`).join("") + `<circle cx='50' cy='50' r='6' fill='${f}' stroke='${x}' stroke-width='4'/>`, { at: [16, 16], link: (f, x) => ["15", "6"].map((w, i) => `<path d='M30 40V30H40M60 30H70V40M70 60V70H60M40 70H30V60' fill='none' stroke='${i ? f : x}' stroke-width='${w}'/>`).join("") + `<circle cx='50' cy='50' r='6' fill='${f}' stroke='${x}' stroke-width='4'/>` }),
    "b-cat": friend("Cat", "cat", "#f6c98a"), "b-bunny": friend("Bunny", "bunny", "#f7dbe6"), "b-duck": friend("Duckling", "duck", "#f7dd6e"), "b-ghost": friend("Ghost", "ghost", "#eeecfa"), "b-bat": friend("Bat", "bat", "#a894cf"), "b-butterfly": friend("Butterfly", "butterfly", "#a6cdf0"), "b-fish": friend("Fish", "fish", "#8fd2d8"), "b-mushroom": friend("Mushroom", "mushroom", "#e8867a"),
    "b-moon": friend("Moon", "moon", "#f3e3a4"), "b-blossom": friend("Blossom", "blossom", "#f5bfd0"), "b-rose": friend("Rose", "rose", "#e2707f"), "b-strawberry": friend("Strawberry", "berry", "#ec7383"), "b-snow": friend("Snowflake", "flake", "#d3ebf8"), "b-pumpkin": friend("Pumpkin", "pumpkin", "#ee9a4d")
};
/** Pointers from before, and what draws them now */
const POINTER_MOVED: Record<string, [string, string?]> = { arrow: ["soft", "#f9a8d4"], glow: ["soft", "#93c5fd"], lilac: ["soft", "#c4b5fd"], mint: ["soft", "#a7f3d0"], red: ["soft", "#fca5a5"], gold: ["soft", "#fde68a"], black: ["soft", "#3f3f4a"], neoncross: ["cross", "#4ade80"], halo: ["dot"], paw: ["soft"], blackpaw: ["soft", "#3f3f4a"], sword: ["blade"], redsword: ["blade", "#ef4444"], pencil: ["quill", "#facc15"], heart: ["soft", "#fb7185"], star: ["wand"], moon: ["b-moon"], "b-voidcat": ["b-cat", "#4a4760"], "b-bow": ["ribbon"], "b-tulip": ["b-blossom"], "b-leaf": ["slim"], "b-crown": ["classic", "#f3dc8a"], "b-planet": ["b-moon"], "b-star": ["wand"] };
export const pointerOf = (id: string): [Pointer, string?] | undefined => {
    if (!id || id === "normal") return;
    const [now, fill] = POINTERS[id] ? [id] : POINTER_MOVED[id] ?? ["soft"];
    return [POINTERS[now], fill];
};
/** The two images for a pointer, normal and over something you can click, with where they point */
export function pointerImages(p: Pointer, fill?: string, edge?: string, size = 32): [string, string] {
    const [x, y] = (p.at ?? [2, 2]).map(v => Math.round(v * size / 32));
    return [p.draw, p.link].map(draw => `${svg(draw(fill || p.fill || "#ffffff", edge || p.edge || "#17181f"), size)} ${x} ${y}`) as [string, string];
}

// ---------- Clicks ----------
/** What bursts out when you click: a name and the shapes it throws */
export const CLICKS: Record<string, [string, string[]]> = {
    ring: ["Ring", ["ring"]], slash: ["Slashes", ["slash"]], pulse: ["Soft pulse", ["dot"]], ticks: ["Tick marks", ["streak"]], sparkles: ["Sparks", ["spark"]], dots: ["Dots", ["dot"]], shards: ["Shards", ["triangle", "diamond"]], hearts: ["Hearts", ["heart"]], stars: ["Stars", ["star", "spark"]], petals: ["Petals", ["petal", "blossom"]], roses: ["Roses", ["rose", "petal"]],
    snow: ["Snow", ["flake"]], leaves: ["Leaves", ["leaf", "maple"]], bubbles: ["Bubbles", ["bubble"]], notes: ["Notes", ["note"]], paws: ["Paw prints", ["paw"]], butterflies: ["Butterflies", ["butterfly"]], bats: ["Bats", ["bat"]], moons: ["Moons", ["moon", "spark"]], fire: ["Embers", ["flame", "dot"]], bolts: ["Lightning", ["bolt"]], bows: ["Bows", ["bow", "heart"]], berries: ["Strawberries", ["berry"]], cards: ["Card suits", ["spade", "heart", "club", "diamond"]], gems: ["Gems", ["gem"]]
};
const CLICK_MOVED: Record<string, string> = { ghosts: "bats", pumpkins: "leaves", space: "stars", clovers: "leaves", coins: "dots", cats: "paws", bunnies: "paws", ducks: "dots", candy: "bows", confetti: "shards", gifts: "stars", frogs: "leaves" };
export const clickOf = (id: string) => CLICKS[id] ?? CLICKS[CLICK_MOVED[id]];

type Values = Record<string, any>;
/** What a look is made of, so you can take only some of it. Each is a name, and the settings that belong to it */
export const PIECES: Record<string, [string, Record<string, string[]>]> = {
    theme: ["Theme and background", { LunarThemes: ["theme", "backdrop"] }],
    text: ["Fonts and typing", { LunarPersonal: ["font", "fontFrom", "headFont"], TypingAnimations: ["*"] }],
    shape: ["Shapes, outlines and icons", { LunarThemes: ["frame", "layout"], LunarPersonal: ["corners", "round", "avatar", "avatarFrame", "parts", "iconPack"] }],
    pointer: ["Pointer and trail", { LunarPersonal: ["cursor", "cursorFill", "cursorEdge", "click"], CursorTrails: ["*"] }],
    decor: ["Decorations", { LunarThemes: ["drift"], SeasonalDecor: ["*"] }]
};
/** Only the settings of a look that belong to these pieces */
export function piecesOf(values: Record<string, Values>, keep: string[]) {
    if (keep.length === Object.keys(PIECES).length) return values;
    const out: Record<string, Values> = {};
    for (const id of keep) for (const [plugin, keys] of Object.entries(PIECES[id][1]))
        for (const [key, value] of Object.entries(values[plugin] ?? {})) if (keys[0] === "*" || keys.includes(key)) (out[plugin] ??= {})[key] = value;
    return out;
}
/** Which looks go together */
export const LOOK_KINDS: Record<string, string[]> = {
    Gothic: ["Fatal", "Only Roses", "Opera Ghost", "Mist Wood", "The Last Duel", "Black Gilt"],
    Night: ["Moon Tree", "Star Chart", "Falling Stars", "Green Night", "Night In", "Rainy Side Street", "Wide Screen"],
    Japan: ["The Last Duel", "Wisteria", "Shrine Visit", "Infrared Gate", "Petals on the Train", "Snowed In", "Woodblock"],
    Neon: ["The Red Train", "Endless Neon", "Sakura Line", "Cold Steel"],
    Playful: ["The Blue Playroom", "The Bunny Factory", "Bottom of the Sea", "The Black Cat", "Sakura Line"],
    Quiet: ["Ash Lilies", "Snowed In", "Rainy Side Street", "The Night Stand", "Morning Paper", "Clear Glass", "Lightest"]
};
/** Whole looks: name, what it's like, theme, font, corners, picture shape, picture frame, pointer, click, outline, trail, typing, decoration, icons, panel style and layout parts */
const LOOKS = `Fatal|Coal black, bone white, one red and a sword|fatal||sharp|rounded|none|slim|slash|flow|flame|ink|none|gothic|theme|
Only Roses|Red on black, thorns and a broad pen|redroses|Almendra|sharp|circle|laurel|thorn|roses|breathe|petal|ink|thorns|gothic|gilded|input:line,headers:rule,dividers:double
Mist Wood|Old gates, fog and one quiet light|mistwood|Marcellus|sharp|circle|points|needle|bolts|flicker|smoke|ink|gothic|gothic|outline|select:bracket,headers:caps,badges:outline
Opera Ghost|Velvet and candlelight|crimsoncitadel|Cinzel|sharp|circle|double|quill|bats|breathe|smoke|rise|vintage|ink|velvet|headers:caps,dividers:fade
The Last Duel|Ink, blades and no wasted space|redsamurai|Zen Maru Gothic|sharp|square|none|blade|slash|still|none|ink|japanese|ink|paper|input:line,select:bracket,headers:rule
Moon Tree|Deep blue, quiet and round|moontree|Nunito|soft|circle|orbit|classic|ring|orbit|comet|fade|celestial|line|glass|select:fade
Star Chart|Old serif letters under a night sky|openstars|Cormorant Garamond|soft|circle|ticks|needle|stars|twinkle|stars|fade|celestial|line|outline|headers:caps,dividers:dots,select:underline
Falling Stars|Cut corners and falling stars|meteorfall|Exo 2|soft|circle|orbit|slim|shards|flow|stars|glow|abstract|line|crystal|input:pill,select:plate
Green Night|An aurora over nothing at all|greenaurora|Manrope|soft|circle|line|slim|ring|tide|ribbon|fade|none|line|glass|gaps:wide,select:pill
Wisteria|Pink branches, petals on everything|nightblossom|Kiwi Maru|soft|scallop|petals|b-blossom|petals|sweep|petal|petals|floral|line|bubbles|input:pill,select:pill,tips:pill
Shrine Visit|Bamboo, one lantern and leaves|bamboolantern|Zen Maru Gothic|soft|circle|solid|classic|leaves|eclipse|leaf|ink|japanese|ink|paper|select:underline,headers:rule
Snowed In|A temple roof, red leaves, soft snow|snowtemple|Quicksand|round|circle|line|b-snow|snow|twinkle|snow|snow|frost|line|islands|gaps:wide,dividers:dots
Night In|A dark room, one window, nowhere to be|quietroom|Lora|soft|rounded|double|quill|snow|flicker|smoke|fade|vintage|sketch|velvet|arrange:spacious,select:plate
The Night Stand|A food stall, warm light and nowhere to be|noodlestand|EB Garamond|soft|leaf|laurel|quill|leaves|sunrise|leaf|ink|vintage|ink|gilded|headers:rule,dividers:double
Rainy Side Street|Streetlights, rain and a clear page|raindistrict|Atkinson Hyperlegible|soft|circle|none|slim|none|still|none|fade|none|regular|glass|arrange:reader
Ash Lilies|No color. Nothing in the way|ashlilies|Manrope|sharp|circle|none|slim|none|none|none|none|none|line|paper|arrange:minimal,input:line
The Red Train|Rain, glass and a red light going past|redtrain|Oxanium|sharp|octagon|broken|chrome|shards|glitch|lightning|neon|circuit|metal|neon|select:notch,badges:square
Endless Neon|Brackets, dials and too many signs|neonblocks|Rajdhani|sharp|octagon|ticks|hud|ticks|scanner|pixel|terminal|circuit|geometric|neon|select:bracket,headers:caps,badges:square
Sakura Line|Pixels and cherry trees|sakuraline|VT323|sharp|square|corners|pixel|petals|pixels|pixel|terminal|none|pixel|pixel|scroll:block,badges:square
The Blue Playroom|Square, loud and full of toys|toyroom|Sniglet|sharp|square|corners|pixel|stars|barber|sparkle|pop|geometric|pixel|pixel|menus:roomy,scroll:block
The Bunny Factory|Round corners and busy paws|bunnyfactory|Mali|round|squircle|bunny|b-bunny|paws|candy|paw|hearts|ribbon|bold|bubbles|input:pill,tips:pill,select:pill
Bottom of the Sea|Deep blue, slow light|deepbench|Comfortaa|round|scallop|beads|b-fish|bubbles|ripple|bubble|bubbles|abstract|line|bubbles|input:pill,select:fade
The Black Cat|Dark, soft and half asleep|blanketcat|Nunito|round|squircle|cat|b-cat|paws|breathe|paw|paws|none|bold|velvet|arrange:compact
Petals on the Train|Violet light, soft lines|petaltrain|Klee One|soft|leaf|laurel|b-butterfly|petals|sunrise|petal|petals|floral|sketch|paper|arrange:spacious,select:underline
Infrared Gate|Red leaves, thin gold lines|redtorii|Cormorant Garamond|soft|circle|laurel|quill|petals|flow|leaf|rise|floral|ink|gilded|headers:rule
Black Gilt|Gold leaf, black wood and candle smoke|whl8y212|Cinzel+EB Garamond|sharp|circle|double|needle|sparkles|sunrise|smoke|rise|vintage|ink|gilded|headers:caps,dividers:double
Woodblock|Printed waves, cut paper and a seal|whnrd5pw|Dela Gothic One+Zen Maru Gothic|sharp|seal|solid|classic|bubbles|still|none|ink|japanese|ink|paper|headers:rule,input:line
Cold Steel|Raw concrete, straight lines, no comfort|whk8j68d|Oxanium+Manrope|sharp|octagon|corners|cross|ticks|still|none|terminal|metal|stencil|brutal|select:notch,badges:square,headers:caps
Wide Screen|One boat, one moon and a lot of black|whlmzkky|Marcellus+Atkinson Hyperlegible|soft|circle|line|slim|pulse|breathe|none|fade|none|line|outline|gaps:wide,select:underline
Morning Paper|A light page, a headline and room to read|whl391z2|Playfair Display+Inter|sharp|rounded|none|slim|none|still|none|none|none|line|paper|arrange:reader,headers:rule,input:line
Clear Glass|Light through colored windows|wh5yk289|Outfit|round|squircle|line|soft|ring|flow|sparkle|fade|celestial|line|glass|select:pill,input:pill
Lightest|For older PCs. Everything holds still|comet||theme|circle|none|normal|none|none|none|none|none||theme|`;

export const PRESETS: [string, string, Record<string, Values>][] = LOOKS.split("\n").map(row => {
    const [name, hint, theme, font, corners, avatar, avatarFrame, cursor, click, frame, trail, typing, decor, iconPack, layout, parts] = row.split("|");
    const light = name === "Lightest";
    return [name, hint, {
        LunarThemes: { theme, frame, backdrop: light ? "still" : "own", layout, drift: light || trail === "none" ? "none" : "few" },
        LunarPersonal: { font: font.split("+").at(-1), headFont: font.includes("+") ? font.split("+")[0] : "", fontFrom: "web", corners, avatar, avatarFrame, cursor, cursorFill: "", cursorEdge: "", click, iconPack, calm: light, round: -1, parts: Object.fromEntries((parts ?? "").split(",").filter(Boolean).map(p => p.split(":"))) },
        CursorTrails: { enabled: trail !== "none", ...trail !== "none" && { shape: trail } },
        TypingAnimations: { enabled: typing !== "none", ...typing !== "none" && { effect: typing } },
        SeasonalDecor: { enabled: decor !== "none", ...decor !== "none" && { kind: "none", corner: decor } }
    }];
});

/** Small switches. Each is a name, what it does, and the CSS that does it */
export const EXTRAS: Record<string, [string, [string, string, string, string][]]> = {
    tidy: ["Tidy up", [
        ["nitro", "Hide Nitro Home", "Above your DMs", 'nav li:has(> div > a[href="/store"]), nav a[href="/store"] { display: none !important; }'],
        ["shop", "Hide the Shop", "Above your DMs", 'nav li:has(> div > a[href="/shop"]), nav a[href="/shop"] { display: none !important; }'],
        ["quests", "Hide Quests", "Above your DMs", 'nav li:has(> div > a[href="/quest-home"]), nav a[href="/quest-home"] { display: none !important; }'],
        ["active", "Hide Active Now", "On the friends page", '[class*="nowPlayingColumn_"] { display: none !important; }'],
        ["gift", "Hide the gift button", "In the message box", '[class*="channelTextArea_"] :is(button, [role="button"])[aria-label*="gift" i] { display: none !important; }'],
        ["gif", "Hide the GIF button", "In the message box", '[class*="channelTextArea_"] :is(button, [role="button"])[aria-label*="GIF"] { display: none !important; }'],
        ["sticker", "Hide the sticker button", "In the message box", '[class*="channelTextArea_"] :is(button, [role="button"])[aria-label*="sticker" i] { display: none !important; }'],
        ["apps", "Hide the apps button", "In the message box", '[class*="channelTextArea_"] :is(button, [role="button"])[aria-label*="app" i] { display: none !important; }'],
        ["help", "Hide the help button", "In the title bar", '[data-window-chrome] a[href*="support.discord"] { display: none !important; }'],
        ["tags", "Hide server tags", "The little labels after names", '[class*="clanTag"], [class*="chipletContainer"] { display: none !important; }'],
        ["decorations", "Hide picture decorations", "Hats and frames on profile pictures", 'svg[class*="avatarDecoration"], [class*="avatarDecoration"] { display: none !important; }'],
        ["nameplates", "Hide nameplates", "Animated backgrounds behind names", '[class*="nameplate" i]:not([class*="nameplated"]), section[class*="panels_"] video { display: none !important; }'],
        ["typing", "Hide typing dots", "Under the message box", '[class*="typingDots_"], [class*="channelTextArea_"] ~ [class*="typing_"] { display: none !important; }'],
        ["bars", "Hide scrollbars", "You can still scroll", "::-webkit-scrollbar { width: 0 !important; height: 0 !important; }"]
    ]],
    reading: ["Reading", [
        ["backing", "Shade behind messages", "Easier to read over busy pictures", 'li[id^="chat-messages-"] [id^="message-content-"]:not([class*="repliedMessage"] *, [class*="repliedText"]):not(:empty) { width: fit-content; max-width: calc(100% - 16px); padding: 3px 10px; margin: 2px 0 2px -10px; border-radius: 10px; background: color-mix(in srgb, var(--t-back, #000) 62%, transparent) !important; }'],
        ["emoji", "Bigger emoji", "In messages", '[id^="message-content-"]:not([class*="repliedMessage"] *, [class*="repliedText"]) img[class*="emoji"] { width: 2.2em !important; height: 2.2em !important; }'],
        ["avatars", "Bigger profile pictures", "In chat", 'li[id^="chat-messages-"] img[class*="avatar_"] { transform: scale(1.16); }'],
        ["links", "Underline links", "So they stand out", '[id^="message-content-"] a { text-decoration: underline; text-underline-offset: 2px; }'],
        ["dividers", "Lines between messages", "A thin one", 'li[id^="chat-messages-"] { border-bottom: 1px solid color-mix(in srgb, var(--lunar-a) 18%, transparent); }'],
        ["stripes", "Striped chat", "Every other message is tinted", 'li[id^="chat-messages-"]:nth-of-type(even) > div { background: color-mix(in srgb, var(--lunar-a) 7%, transparent) !important; }'],
        ["times", "Always show times", "On every message", 'li[id^="chat-messages-"] [class*="timestampVisibleOnHover"], li[id^="chat-messages-"] [class*="timestamp"][class*="alt_"] { opacity: 1 !important; }'],
        ["notimes", "Hide times", "On every message", 'li[id^="chat-messages-"] time { display: none !important; }'],
        ["small", "Smaller pictures in chat", "Up to 260 pixels tall", 'li[id^="chat-messages-"] :is([class*="imageWrapper_"], [class*="mosaicItem_"]) { max-height: 260px !important; max-width: 380px !important; }'],
        ["shadow", "Shadows under pictures", "In chat", 'li[id^="chat-messages-"] [class*="imageWrapper_"] { box-shadow: 0 10px 26px rgb(0 0 0 / 45%); }']
    ]],
    privacy: ["Privacy", [
        ["blurchat", "Blur chat when I'm away", "Clears when you come back to Discord", 'body.lunar-away [class*="chatContent_"] { filter: blur(14px); }'],
        ["blurpics", "Blur pictures until I point", "In chat", 'li[id^="chat-messages-"] [class*="imageWrapper_"]:not(:hover) :is(img, video) { filter: blur(26px); } li[id^="chat-messages-"] [class*="imageWrapper_"] { overflow: hidden; }'],
        ["blurdms", "Blur DM names until I point", "For screen sharing", '[class*="privateChannels_"] a[data-list-item-id^="private-channels"]:not(:hover) :is([class*="name_"], [class*="subText"], img) { filter: blur(7px); }'],
        ["blurme", "Blur my own name", "In the bottom left", 'section[class*="panels_"] [class*="nameTag_"]:not(:hover) { filter: blur(7px); }']
    ]],
    fun: ["Just for fun", [
        ["bounce", "Bouncy servers", "Icons hop when you point at them", 'nav[class*="guilds_"] [class*="listItem_"]:hover [class*="wrapper_"] { animation: lunar-x-hop 0.5s ease; } @keyframes lunar-x-hop { 30% { transform: translateY(-9px) scale(1.06); } 60% { transform: translateY(0) scale(0.96); } 80% { transform: translateY(-3px); } }'],
        ["wobble", "Wobbly emoji", "When you point at a message", 'li[id^="chat-messages-"]:hover img[class*="emoji"] { animation: lunar-x-wobble 0.6s ease-in-out infinite; } @keyframes lunar-x-wobble { 25% { transform: rotate(-11deg); } 75% { transform: rotate(11deg); } }'],
        ["zoom", "Pictures grow", "When you point at them", 'li[id^="chat-messages-"] [class*="imageWrapper_"] { transition: transform 0.2s; } li[id^="chat-messages-"] [class*="imageWrapper_"]:hover { transform: scale(1.03); }'],
        ["spin", "Spinning profile pictures", "When you point at them", 'li[id^="chat-messages-"] img[class*="avatar_"]:hover { rotate: 360deg; transition: rotate 0.7s; }'],
        ["float", "Floating message box", "It drifts up and down slowly", '[class*="channelTextArea_"]:not(:focus-within) { animation: lunar-x-float 5s ease-in-out infinite; } @keyframes lunar-x-float { 50% { transform: translateY(-4px); } }'],
        ["caps", "Quiet voices", "Every message in small letters", '[id^="message-content-"] { text-transform: lowercase; }'],
        ["tilt", "Tilted pictures", "Like photos on a wall", 'li[id^="chat-messages-"]:nth-of-type(odd) [class*="imageWrapper_"] { rotate: -1.6deg; } li[id^="chat-messages-"]:nth-of-type(even) [class*="imageWrapper_"] { rotate: 1.4deg; }']
    ]]
};
