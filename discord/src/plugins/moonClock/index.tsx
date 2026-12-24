/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { addPanel, removePanel } from "@utils/lunarDock";
import { MoonIcon, moonPhase, phaseName } from "@utils/lunarMoon";
import definePlugin from "@utils/types";
import { useEffect, useReducer } from "@webpack/common";

const MONTH = 29.530588853;
const until = (target: number) => Math.round(((target - moonPhase()) % 1 + 1) % 1 * MONTH);
const days = (n: number) => n === 0 ? "tonight" : n === 1 ? "tomorrow" : `in ${n} days`;

function ClockPanel() {
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    useEffect(() => {
        const id = setInterval(refresh, 1000);
        return () => clearInterval(id);
    }, []);

    const now = new Date();
    const lit = Math.round((1 - Math.cos(moonPhase() * 2 * Math.PI)) * 50);
    return (
        <div className="lunar-stack" style={{ textAlign: "center", justifyItems: "center" }}>
            <MoonIcon size={110} />
            <div className="lunar-big" style={{ fontSize: 38 }}>{now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</div>
            <div>{now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}</div>
            <b>{phaseName()}, {lit}% lit</b>
            <div>Full moon {days(until(0.5))} · New moon {days(until(0))}</div>
        </div>
    );
}

export default definePlugin({
    name: "MoonClock",
    description: "The time, the date and tonight's real moon",
    tags: ["Fun", "Utility"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,

    start() {
        addPanel({ id: "clock", icon: "moon", name: "Moon clock", Component: ClockPanel });
    },

    stop() {
        removePanel("clock");
    }
});
