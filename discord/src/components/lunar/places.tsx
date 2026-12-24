/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { showIn } from "@utils/lunarScroll";
import { useEffect, useReducer } from "@webpack/common";
import type { ReactNode } from "react";

import { LunarIcon } from "./icons";
import { openFatal } from "./window";

/** Somewhere in Fatal's settings: a page, a part of it, and the exact setting there */
export interface Place { page: string; section?: string; find?: string; text?: string; }

let waiting: Place | undefined;
const visitors = new Set<(p: Place) => void>();

export const openPage = (page: string) => openFatal(page);
/** Goes to a setting, opens whatever it's folded away in, and lights it up for a moment */
export function jump(place: Place) {
    waiting = place;
    openPage(place.page);
    visitors.forEach(v => v(place));
}
/** A page calls this to hear where it should open */
export function usePlace(page: string, go: (p: Place) => void) {
    useEffect(() => {
        const visit = (p: Place) => {
            if (p.page !== page) return;
            waiting = undefined;
            go(p);
            if (p.text) flash(p.text);
        };
        if (waiting) visit(waiting);
        visitors.add(visit);
        return () => void visitors.delete(visit);
    }, []);
}
function flash(text: string, tries = 14) {
    const want = text.toLowerCase();
    const el = [...document.querySelectorAll<HTMLElement>(".lunar-page :is(label, h2, h3, h4, span, b, summary, button, legend)")]
        .find(e => !e.closest(".lunar-finder, .lunar-head") && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent!.trim().toLowerCase() === want));
    if (!el) return void (tries && setTimeout(flash, 90, text, tries - 1));
    for (let d = el.closest("details"); d; d = d.parentElement?.closest("details") ?? null) d.open = true;
    const row = el.closest<HTMLElement>(".lunar-field, .lunar-range, label, summary, .vc-form-switch-wrapper, .lunar-fold-item") ?? el.parentElement!;
    requestAnimationFrame(() => {
        showIn(row, "center");
        row.classList.remove("lunar-found");
        void row.offsetWidth;
        row.classList.add("lunar-found");
        setTimeout(() => row.classList.remove("lunar-found"), 2200);
    });
}

// ---------- Where you are ----------
/** Steps below the page itself, such as Themes, then Editor. Each can take you back to it */
type Step = [name: string, back?: () => void];
let steps: Step[] = [];
const watchers = new Set<() => void>();
export function useTrail(now: Step[]) {
    const key = now.map(s => s[0]).join(">");
    useEffect(() => {
        steps = now;
        watchers.forEach(w => w());
        return () => { steps = []; watchers.forEach(w => w()); };
    }, [key]);
}
export function useSteps() {
    const [, again] = useReducer((n: number) => n + 1, 0);
    useEffect(() => { watchers.add(again); return () => void watchers.delete(again); }, []);
    return steps;
}

/** Things you rarely change, folded away under a plain name that says what's inside */
export function Fold({ title, about, icon, open, children }: { title: string; about?: string; icon?: string; open?: boolean; children?: ReactNode; }) {
    return (
        <details className="lunar-fold" open={open}>
            <summary>{icon && <LunarIcon name={icon} size={20} />}<span>{title}{about && <small>{about}</small>}</span><LunarIcon name="chevron" size={18} /></summary>
            <div className="lunar-fold-in">{children}</div>
        </details>
    );
}
