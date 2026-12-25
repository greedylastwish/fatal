/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { isMoving, onClose, rowOf } from "./later";
import { TAGGED } from "./tags.data";
import type { Theme } from "./themes";

/** What every theme says about itself. Each one has a value in all of these, so none can go missing from a dropdown */
export interface Facts { type: string; series: string; genre: string; colors: string[]; motion: string; tone: string; words: string[]; }
const facts = new Map<string, Facts>(TAGGED.trim().split("\n").map(row => {
    const [id, type, series, genre, colors, motion, tone, words] = row.split("|");
    return [id, { type, series, genre, colors: colors.split(" "), motion, tone, words: words.split(" ").filter(Boolean).map(w => w.replace(/-/g, " ")) }];
}));

/** Those of the long list, worked out when they're asked for */
const passing = new Map<string, Facts>();
onClose(() => passing.clear());
function factsLater(id: string) {
    const had = passing.get(id), line = had ? undefined : rowOf(id);
    if (!line) return had;
    const [, , series, kind, colors, , , , , , look] = line.split("|"), [type, genre, words = ""] = kind.split(";");
    const f: Facts = { type, series, genre, colors: colors.split(" "), motion: isMoving(id) ? "moving" : "still", tone: look.endsWith(" 1") ? "light" : "dark", words: words.split(",").filter(Boolean) };
    passing.set(id, f);
    return f;
}

export const DOT: Record<string, string> = {
    red: "#e5323f", orange: "#f28a33", yellow: "#f2cf46", green: "#4cab5f", teal: "#2fb5b0", blue: "#4a86ee", purple: "#9561e2", pink: "#f285b5", brown: "#8a5d3c", black: "#0c0c0f", gray: "#8b8e98", white: "#f7f7f9"
};

/** The nearest color word for a color, for themes people make themselves */
function colorName(hex: string) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), top = Math.max(r, g, b), span = top - Math.min(r, g, b);
    if (span < 26) return top > 200 ? "white" : top < 60 ? "black" : "gray";
    const h = (top === r ? ((g - b) / span + 6) % 6 : top === g ? (b - r) / span + 2 : (r - g) / span + 4) * 60;
    return h < 18 || h > 345 ? "red" : h < 43 ? "orange" : h < 67 ? "yellow" : h < 157 ? "green" : h < 192 ? "teal" : h < 256 ? "blue" : h < 292 ? "purple" : "pink";
}
export const factsOf = (t: Theme): Facts => facts.get(t.id) ?? factsLater(t.id) ?? { type: "Made by me", series: "", genre: "Made by me", colors: [...new Set([colorName(t.accent[0]), colorName(t.accent[1])])], motion: "still", tone: t.light ? "light" : "dark", words: [] };

/** The dropdowns above the themes: what it filters, what it says when nothing is picked, a theme's values for it, and a fixed order if there is one */
export const NONE = "Not from a series";
/** Who a theme is about, from its name. The ones without a known character are together under Scenes */
export const whoOf = (t: Theme) => { const who = t.name.split(" — ")[0].replace(/ [IVX]+$/, ""); return who.startsWith("Scene in ") ? "Scenes" : who; };
export const SELECTORS: { id: string; label: string; all: string; of(f: Facts, t: Theme): string[]; order?: string[]; /** Only there once this one has something picked */ after?: string; }[] = [
    { id: "color", label: "Color", all: "All", of: f => f.colors, order: Object.keys(DOT) },
    { id: "type", label: "Type", all: "All", of: f => [f.type] },
    { id: "series", label: "Anime or game", all: "All", of: f => [f.series || NONE] },
    { id: "character", label: "Character", all: "All", of: (_, t) => [whoOf(t)], after: "series" },
    { id: "genre", label: "Genre", all: "All", of: f => [f.genre] },
    { id: "motion", label: "Moving or still", all: "All", of: f => [f.motion], order: ["moving", "still"] }
];
export type Picks = Record<string, string>;
export const passes = (t: Theme, picks: Picks, but?: string) => { const f = factsOf(t); return SELECTORS.every(s => s.id === but || !picks[s.id] || s.of(f, t).includes(picks[s.id])); };

/** What people type for something that's called something else here */
export const SAME: Record<string, string> = {
    rabbit: "bunny", rabbits: "bunny", bunnies: "bunny", cats: "cat", kitten: "cat", kitty: "cat", dogs: "dog", puppy: "dog", foxes: "fox", wolves: "wolf", dragons: "dragon", animal: "animals", animated: "moving", video: "moving", gif: "moving", live: "moving", static: "still", picture: "still", image: "still",
    romantic: "romance", love: "romance", funny: "comedy", scary: "horror", creepy: "horror", grey: "gray", violet: "purple", cyan: "teal", turquoise: "teal", crimson: "red", gold: "yellow", games: "game", gaming: "game", "video game": "game", scifi: "sci-fi", "science fiction": "sci-fi", nature: "scenery", landscape: "scenery",
    sakura: "cherry blossom", "cherry blossoms": "cherry blossom", flower: "flowers", rose: "roses", lily: "lilies", star: "stars", cloud: "clouds", tree: "forest", trees: "forest", woods: "forest", sea: "ocean", katana: "sword", blade: "sword", swords: "sword", guns: "gun", melancholic: "sad", melancholy: "sad", depressing: "sad", emo: "gothic", goth: "gothic", edgy: "gothic", kawaii: "cute", bright: "light", pixel: "pixel art", pixelart: "pixel art", bw: "monochrome", "black and white": "monochrome", vampires: "vampire", film: "movie", webtoon: "manhwa", chill: "calm", relaxing: "calm", winter: "cold", trains: "train", moonlight: "moon", favourite: "favorites", favorite: "favorites", favs: "favorites", mine: "my themes", stream: "water", sport: "sports", volleyball: "All", soccer: "blue lock", football: "All"
};
export const tagFor = (word: string) => SAME[word] ?? word;

/** Everything a theme can be found by, its own tags last */
export function tagsOf(theme: Theme, store: any): string[] {
    const f = factsOf(theme);
    return [...new Set([...f.colors, f.type.toLowerCase(), f.genre.toLowerCase(), f.motion, f.tone, ...f.words, ...theme.id.startsWith("own") ? ["my themes"] : [], ...store.tags?.[theme.id] ?? [], ...store.stars?.includes(theme.id) ? ["favorites"] : []])];
}
export function countTags(themes: Theme[], store: any) {
    const n = new Map<string, number>();
    for (const t of themes) for (const tag of tagsOf(t, store)) n.set(tag, (n.get(tag) ?? 0) + 1);
    return n;
}
