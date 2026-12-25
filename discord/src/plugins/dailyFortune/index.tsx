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
        <defs><linearGradient id="lunar-cookie" x2="0.3" y2="1"><stop stopColor="#f6cf8e" /><stop offset="0.55" stopColor="#e0a155" /><stop offset="1" stopColor="#a9682c" /></linearGradient></defs>
        <g className="lunar-cookie-left"><path d="M61 14C36 12 10 30 7 57c-1 9 8 14 16 10 13-7 25-11 38-11Z" fill="url(#lunar-cookie)" /><path d="M61 14C46 22 36 38 33 62c9-4 18-6 28-6Z" fill="#8a4f1f" opacity="0.26" /><path d="M54 18C35 21 19 33 14 50" fill="none" stroke="#fbe2b4" strokeWidth="3" strokeLinecap="round" opacity="0.75" /></g>
        <g className="lunar-cookie-right"><path d="M59 14c25-2 51 16 54 43 1 9-8 14-16 10-13-7-25-11-38-11Z" fill="url(#lunar-cookie)" /><path d="M59 14c15 8 25 24 28 48-9-4-18-6-28-6Z" fill="#8a4f1f" opacity="0.38" /><path d="M96 34c5 5 8 11 9 17" fill="none" stroke="#fbe2b4" strokeWidth="3" strokeLinecap="round" opacity="0.5" /></g>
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
