/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import * as DataStore from "@api/DataStore";
import { addPanel, removePanel } from "@utils/lunarDock";
import definePlugin from "@utils/types";
import { useEffect, useState } from "@webpack/common";

import { FORTUNES } from "./fortunes";

const COLORS = [["lilac", "#c8a2e8"], ["midnight blue", "#2b3a7a"], ["peach", "#ffb48f"], ["mint", "#98e8c1"], ["cherry red", "#d3203c"], ["butter yellow", "#f7e08a"], ["silver", "#c3c9d2"], ["coral", "#ff7f6b"], ["sea green", "#2f9e83"], ["snow white", "#f5f7fb"], ["wine", "#7a1f3d"], ["ink black", "#15161c"], ["sky", "#8ecbff"], ["rust", "#b5532a"], ["rose", "#f08cab"], ["moss", "#6f8a4a"]];
const THINGS = ["strawberries", "ramen", "popcorn", "boba", "cold pizza", "dark chocolate", "green apple", "pancakes", "mango ice cream", "toast with too much butter", "sour candy", "iced coffee", "dumplings", "grapes", "cinnamon rolls", "a warm soda"];
const HOURS = ["just after sunrise", "10 in the morning", "lunchtime", "3 in the afternoon", "golden hour", "9 at night", "midnight", "2 in the morning, but go to bed"];
const LUCK = ["Not your day. Tomorrow, though.", "Slow and steady.", "Pretty decent.", "Lucky.", "Extremely lucky."];

/**
 * Fortunes come off a shuffled deck, and the deck is remembered, so none comes back until you've seen every one.
 * When it runs out it's shuffled again, with the last few kept away from the top
 */
interface Deck { left: number[]; seen: number[]; day?: string; now?: Slip; }
interface Slip { fortune: number; luck: number; number: number; color: number; thing: number; hour: number; }
const KEY = "FatalFortunes";
const any = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const shuffle = (list: number[]) => { for (let i = list.length - 1; i > 0; i--) { const j = any(i + 1); [list[i], list[j]] = [list[j], list[i]]; } return list; };

function draw(deck: Deck): Deck {
    let left = deck.left.filter(i => i < FORTUNES.length);
    if (!left.length) {
        const last = new Set(deck.seen.slice(0, 30));
        left = [...shuffle([...last]), ...shuffle(FORTUNES.map((_, i) => i).filter(i => !last.has(i)))];
    }
    const fortune = left.pop()!;
    return {
        left, seen: [fortune, ...deck.seen].slice(0, 60), day: new Date().toDateString(),
        now: { fortune, luck: [1, 2, 3, 3, 4, 4, 5][any(7)], number: 1 + any(99), color: any(COLORS.length), thing: any(THINGS.length), hour: any(HOURS.length) }
    };
}

const Cookie = ({ cracked }: { cracked?: boolean; }) => (
    <svg className="lunar-cookie-art" data-cracked={cracked || undefined} viewBox="0 0 120 84" width="132" height="92" aria-hidden="true">
        <g className="lunar-cookie-left"><path d="M60 18C38 2 8 16 8 44c0 16 12 28 28 28 10 0 18-6 24-16Z" fill="#e2a45c" /><path d="M60 18C44 14 26 22 22 42c8-12 22-18 38-16Z" fill="#f3c583" /><path d="M36 72c10 0 18-6 24-16v-8C54 60 44 66 30 66c2 4 4 6 6 6Z" fill="#b9793a" /></g>
        <g className="lunar-cookie-right"><path d="M60 18c22-16 52-2 52 26 0 16-12 28-28 28-10 0-18-6-24-16Z" fill="#dc9b52" /><path d="M60 18c16-4 34 4 38 24-8-12-22-18-38-16Z" fill="#efbd78" /><path d="M84 72c-10 0-18-6-24-16v-8c6 12 16 18 30 18-2 4-4 6-6 6Z" fill="#b07033" /></g>
    </svg>
);

function FortunePanel() {
    const [deck, setDeck] = useState<Deck>();
    const [open, setOpen] = useState(false);
    useEffect(() => { DataStore.get<Deck>(KEY).then(d => { const known = d?.left ? d : { left: [], seen: [] }; setDeck(known); setOpen(known.day === new Date().toDateString() && !!known.now); }); }, []);
    if (!deck) return null;
    const crack = () => {
        const next = draw(deck);
        setDeck(next);
        setOpen(true);
        DataStore.set(KEY, next);
    };
    const slip = deck.now;
    if (!open || !slip) return <button className="lunar-cookie" onClick={crack}><Cookie />Crack it open</button>;

    const [color, hex] = COLORS[slip.color];
    return (
        <div key={deck.seen[0]} className="lunar-stack lunar-fortune">
            <Cookie cracked />
            <p>{FORTUNES[slip.fortune] ?? FORTUNES[0]}</p>
            <div className="lunar-luck" role="img" aria-label={`${slip.luck} of 5. ${LUCK[slip.luck - 1]}`}>{LUCK.map((_, i) => <i key={i} data-on={i < slip.luck || undefined} />)}<small>{LUCK[slip.luck - 1]}</small></div>
            <div className="lunar-line"><span>Number</span><b>{slip.number}</b></div>
            <div className="lunar-line"><span>Color</span><b><i className="lunar-dot" style={{ background: hex }} />{color}</b></div>
            <div className="lunar-line"><span>Snack</span><b>{THINGS[slip.thing]}</b></div>
            <div className="lunar-line"><span>Best time</span><b>{HOURS[slip.hour]}</b></div>
            <button className="lunar-button" onClick={crack}>Crack another</button>
            <small className="lunar-left">{deck.left.length ? `${deck.left.length} you haven't seen yet` : "That was the last new one. The next cookie starts over"}</small>
        </div>
    );
}

export default definePlugin({
    name: "DailyFortune",
    description: `Fortune cookies in the dock. ${FORTUNES.length} fortunes, and none repeats until you've seen them all`,
    tags: ["Fun"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,

    start() {
        addPanel({ id: "fortune", icon: "ticket", name: "Fortune", Component: FortunePanel });
    },

    stop() {
        removePanel("fortune");
    }
});
