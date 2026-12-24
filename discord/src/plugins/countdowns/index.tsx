/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import * as DataStore from "@api/DataStore";
import { addPanel, removePanel } from "@utils/lunarDock";
import definePlugin from "@utils/types";
import { useEffect, useReducer, useState } from "@webpack/common";

interface Event { name: string; at: number; }

const KEY = "LunarCountdowns";
let own: Event[] = [];

/** The next time a yearly date comes round */
function yearly(name: string, month: number, day: number): Event {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const date = new Date(now.getFullYear(), month - 1, day);
    if (date < today) date.setFullYear(now.getFullYear() + 1);
    return { name, at: date.getTime() };
}

function left(at: number) {
    const ms = at - Date.now();
    if (ms <= 0) return "Today!";
    const days = Math.floor(ms / 86_400_000);
    const hours = Math.floor(ms / 3_600_000) % 24;
    return days ? `${days}d ${hours}h` : `${hours}h ${Math.floor(ms / 60_000) % 60}m`;
}

function CountdownsPanel() {
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    const [name, setName] = useState("");
    const [date, setDate] = useState("");
    useEffect(() => {
        const id = setInterval(refresh, 30_000);
        return () => clearInterval(id);
    }, []);

    const save = () => {
        DataStore.set(KEY, own);
        refresh();
    };
    const events = [yearly("Christmas", 12, 25), yearly("New Year", 1, 1), yearly("Valentine's Day", 2, 14), yearly("Spring", 3, 20), yearly("Summer", 6, 21), yearly("Halloween", 10, 31), ...own]
        .sort((a, b) => a.at - b.at);

    return (
        <div className="lunar-stack">
            {events.map(event => (
                <div key={event.name + event.at} className="lunar-line">
                    <div>{event.name}</div>
                    <b>{left(event.at)}</b>
                    {own.includes(event) && <button className="lunar-x" aria-label="Remove" onClick={() => { own = own.filter(e => e !== event); save(); }}>✕</button>}
                </div>
            ))}
            <input className="lunar-input" placeholder="Something you're looking forward to" value={name} onChange={e => setName(e.currentTarget.value)} />
            <input className="lunar-input" type="date" aria-label="Date" value={date} onChange={e => setDate(e.currentTarget.value)} />
            <button
                className="lunar-button lunar-button-main"
                disabled={!name.trim() || !date}
                onClick={() => {
                    own.push({ name: name.trim(), at: new Date(`${date}T00:00`).getTime() });
                    own = own.filter(e => e.at > Date.now() - 86_400_000);
                    setName("");
                    setDate("");
                    save();
                }}
            >
                Add
            </button>
        </div>
    );
}

export default definePlugin({
    name: "Countdowns",
    description: "Counts down to Christmas, New Year and other days, plus any you add",
    tags: ["Fun", "Utility"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,

    async start() {
        own = await DataStore.get<Event[]>(KEY) ?? [];
        addPanel({ id: "countdowns", icon: "calendar", name: "Countdowns", Component: CountdownsPanel });
    },

    stop() {
        removePanel("countdowns");
    }
});
