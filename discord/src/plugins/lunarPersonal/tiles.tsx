/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./tiles.css";

import { showIn } from "@utils/lunarScroll";
import { useEffect, useRef, useState } from "@webpack/common";

export interface Tile { id: string; name: string; about?: string; preview?: any; group?: string; style?: any; }

/** One set of choices, each with a preview of what it really does. Works like radio buttons: arrow keys move between them */
export function Tiles({ label, list, value, set, size = "medium", find }: { label: string; list: Tile[]; value: string; set(id: string): void; size?: "small" | "medium" | "large"; find?: string; }) {
    const box = useRef<HTMLDivElement>(null);
    // Search in Personalize brings you here, to the exact one
    useEffect(() => {
        if (find) showIn(box.current?.querySelector(`[data-id="${CSS.escape(find)}"]`), "center");
    }, [find]);
    const kinds = [...new Set(list.map(t => t.group))];
    const at = Math.max(0, list.findIndex(t => t.id === value));
    return (
        <div ref={box} role="radiogroup" aria-label={label} className="lunar-tilebox" onKeyDown={e => {
            const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!by) return;
            e.preventDefault();
            const all = [...box.current!.querySelectorAll<HTMLElement>("[role=radio]")], next = all[(all.indexOf(document.activeElement as HTMLElement) + by + all.length) % all.length];
            next?.focus();
        }}>
            {kinds.map(kind => (
                <div key={kind ?? ""}>
                    {kind && <h4>{kind}</h4>}
                    <div className={`lunar-tilegrid lunar-tilegrid-${size}`}>
                        {list.map((t, i) => t.group === kind && (
                            <button key={t.id} type="button" role="radio" data-id={t.id} data-found={find === t.id || undefined} aria-checked={i === at && t.id === value} tabIndex={i === at ? 0 : -1} style={t.style} onClick={() => set(t.id)}>
                                {t.preview !== undefined && <div className="lunar-tile-art">{t.preview}</div>}
                                <b>{t.name}</b>{t.about && <small>{t.about}</small>}
                            </button>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

/** Previews that draw something wait until they're on screen */
export function useSeen<T extends Element>() {
    const ref = useRef<T>(null), [seen, setSeen] = useState(false);
    useEffect(() => {
        const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); watch.disconnect(); } }, { rootMargin: "120px" });
        if (ref.current) watch.observe(ref.current);
        return () => watch.disconnect();
    }, []);
    return [ref, seen] as const;
}
/** Animated previews hold still until you point at them or reach them with the keyboard, so a page of them costs nothing */
export function useActive(ref: { current: Element | null; }) {
    const [on, setOn] = useState(false);
    useEffect(() => {
        const host = ref.current?.closest("button");
        if (!host) return;
        const yes = () => setOn(true), no = () => setOn(false);
        const list = [["pointerenter", yes], ["focus", yes], ["pointerleave", no], ["blur", no]] as const;
        for (const [name, f] of list) host.addEventListener(name, f);
        return () => { for (const [name, f] of list) host.removeEventListener(name, f); };
    }, []);
    return on;
}
