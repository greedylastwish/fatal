/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./window.css";

import ErrorBoundary from "@components/ErrorBoundary";
import { DockPanel, listeners as dockListeners, listPanels } from "@utils/lunarDock";
import { closeRows } from "@plugins/lunarThemes/later";
import { setFlag } from "@utils/lunarRoot";
import { createRoot, openModal, useEffect, useReducer, useRef } from "@webpack/common";
import type { ComponentType } from "react";

import { LunarIcon } from "./icons";
import { FatalLogo } from "./logo";

/*
 * Everything of Fatal's lives in this one window. Nothing of it sits in Discord's own settings.
 */

export interface FatalPage { name: string; key: string; icon: string; about: string; }
let pages: FatalPage[] = [];
let find: (key: string) => ComponentType | undefined = () => undefined;
/** BaseTab brings the names, the Settings plugin brings what each one shows */
export const givePages = (list: FatalPage[]) => void (pages = list);
export const giveFinder = (f: typeof find) => void (find = f);

let page = "vencord_main";
let close: (() => void) | undefined;
const watching = new Set<() => void>();
export const isOpen = () => !!close;
export const shutFatal = () => close?.();

function Window({ shut }: { shut(): void; }) {
    const [, again] = useReducer((n: number) => n + 1, 0);
    const box = useRef<HTMLDivElement>(null), main = useRef<HTMLElement>(null);

    useEffect(() => {
        const before = document.activeElement as HTMLElement | null;
        close = shut;
        watching.add(again);
        dockListeners.add(again);
        setFlag("settings-open", true);
        setFlag("fatal-open", true);
        // Focusing makes the browser work out the whole page on the spot, so that waits until the window is on screen
        const focus = setTimeout(() => { if (!box.current?.contains(document.activeElement)) box.current?.focus({ preventScroll: true }); }, 60);
        const key = (e: KeyboardEvent) => {
            if (e.key !== "Escape" || e.defaultPrevented) return;
            // A menu, a dropdown or another window on top closes first
            const top = [...document.querySelectorAll('[role="dialog"], [role="alertdialog"]')].at(-1);
            if (box.current?.querySelector('[role="menu"], [role="listbox"]') || top && top !== box.current && !top.contains(box.current)) return;
            e.preventDefault();
            e.stopPropagation();
            shut();
        };
        document.addEventListener("keydown", key);
        return () => {
            clearTimeout(focus);
            close = undefined;
            // The long list of themes isn't needed until next time
            setTimeout(() => { if (!close) closeRows(); }, 1200);
            watching.delete(again);
            dockListeners.delete(again);
            setFlag("settings-open", false);
            setFlag("fatal-open", false);
            document.removeEventListener("keydown", key);
            before?.focus?.({ preventScroll: true });
        };
    }, []);
    useEffect(() => { if (main.current) main.current.scrollTop = 0; }, [page]);

    const tool = page.startsWith("tool:") ? listPanels().find(p => p.id === page.slice(5)) : undefined;
    const Page = tool ? tool.Component : find(page) ?? find("vencord_main");
    const press = (p: DockPanel) => p.Component ? openFatal(`tool:${p.id}`) : p.open?.();
    // Those four are pages of their own already
    const tools = listPanels().filter(p => !["themes", "personal", "archive", "stats", "settings"].includes(p.id));
    const button = (key: string, name: string, icon: string, go: () => void) => (
        <button key={key} aria-current={key === page ? "page" : undefined} onClick={go}><LunarIcon name={icon} size={19} /><span>{name}</span></button>
    );

    return (
        <div ref={box} className="fatal-window" role="dialog" aria-modal="true" aria-label="Fatal" tabIndex={-1} data-lunar-settings="" onContextMenu={e => e.stopPropagation()}>
            <nav className="fatal-side" aria-label="Fatal">
                <FatalLogo height={46} />
                {pages.filter(p => find(p.key)).map(p => button(p.key, p.name, p.icon, () => openFatal(p.key)))}
                {!!tools.length && <><h2>Tools</h2>{tools.map(p => button(`tool:${p.id}`, p.name, p.icon, () => press(p)))}</>}
                <small>Fatal {VERSION}</small>
            </nav>
            <main ref={main} className="fatal-main">
                <div className="fatal-in">
                    {tool && <header className="fatal-tool"><h1>{tool.name}</h1></header>}
                    {Page && <ErrorBoundary key={page} message="This page didn't load">{tool ? <div className="fatal-tool-in lunar-dock-body"><Page /></div> : <Page />}</ErrorBoundary>}
                </div>
            </main>
            <button className="fatal-close" aria-label="Close Fatal" onClick={shut}><LunarIcon name="close" size={20} /><kbd>Esc</kbd></button>
        </div>
    );
}

/** If Discord ever changes its windows, Fatal still opens in one of its own */
function alone() {
    const host = document.createElement("div");
    host.className = "fatal-alone theme-dark";
    document.body.append(host);
    const root = createRoot(host);
    root.render(<Window shut={() => { root.unmount(); host.remove(); }} />);
}

export function openFatal(to = "vencord_main") {
    page = to;
    if (close) return watching.forEach(w => w());
    try {
        openModal(props => <ErrorBoundary message="Fatal's window didn't open"><Window shut={props.onClose} /></ErrorBoundary>);
    } catch {
        return alone();
    }
    setTimeout(() => {
        const at = document.querySelector(".fatal-window")?.getBoundingClientRect();
        if (at && at.width > innerWidth * 0.5) return;
        close?.();
        alone();
    }, 700);
}
