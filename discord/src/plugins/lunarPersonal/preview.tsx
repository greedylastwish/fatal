/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./preview.css";

import { useSettings } from "@api/Settings";
import { frameElement } from "@plugins/lunarThemes/frames";
import { canUndo, undo } from "@plugins/lunarThemes/undo";
import { setFlag } from "@utils/lunarRoot";
import { useEffect, useRef, UserStore, useState } from "@webpack/common";

/** Shows colors on the small preview only. The real thing changes once you let go */
export function previewVars(vars: Record<string, string>) {
    for (const stage of document.querySelectorAll<HTMLElement>(".lunar-live-stage")) for (const [k, v] of Object.entries(vars)) stage.style.setProperty(k, v);
}
const clearVars = () => { for (const stage of document.querySelectorAll<HTMLElement>(".lunar-live-stage")) for (const k of [...stage.style]) if (k.startsWith("--")) stage.style.removeProperty(k); };

let back: ReturnType<typeof setTimeout> | undefined;

/** Hides the settings for a moment, so you see Discord itself. Any click or key brings them back */
function peek(e: any) {
    const box = document.querySelector<HTMLElement>("[data-lunar-settings]") ?? e.currentTarget.closest('[role="dialog"]');
    if (!box) return;
    const note = document.createElement("div");
    note.className = "lunar-peek";
    note.textContent = "Peeking. Click anywhere to go back";
    const end = (e?: Event) => {
        e?.preventDefault();
        e?.stopPropagation();
        clearTimeout(back);
        note.remove();
        box.classList.remove("lunar-peeking");
        setFlag("settings-open", box.isConnected);
        setFlag("peeking", false);
        removeEventListener("click", end, true);
        removeEventListener("keydown", end, true);
    };
    box.classList.add("lunar-peeking");
    setFlag("settings-open", false);
    setFlag("peeking", true);
    document.body.append(note);
    back = setTimeout(end, 15_000);
    // The click that opened this is still on its way
    setTimeout(() => {
        addEventListener("click", end, true);
        addEventListener("keydown", end, true);
    });
}

function Panel({ className, frame, children }: { className: string; frame: string; children: any; }) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const made = frame === "none" ? undefined : frameElement(frame);
        if (made) ref.current?.append(made);
        return () => made?.remove();
    }, [frame]);
    return <div ref={ref} className={`${className}${frame === "none" ? " lunar-live-still" : ""}`}>{children}</div>;
}

/**
 * A tiny Discord that uses the same styles as the real one, so every choice shows up here right away.
 * Its messages carry the same kind of names as real ones, which is how text, bubbles and shapes reach them
 */
export function LivePreview() {
    const { LunarThemes: t, LunarPersonal: p } = useSettings(["plugins.LunarThemes.*", "plugins.LunarPersonal.*", "plugins.LunarLook.*"]).plugins as any;
    const [open, setOpen] = useState(true);
    // Whatever was only shown here is now real, or was taken back
    useEffect(clearVars);
    const frame = t.frame ?? "orbit";
    const me = UserStore.getCurrentUser() as any;
    const name = me?.globalName ?? me?.username ?? "You";
    const line = (id: string, who: string, text: any, extra = "") => (
        <li id={`chat-messages-lunar-${id}`} className={`lunar-live-message ${extra}`}>
            <i className="lunar-live-face" style={{ ...who === name && me?.getAvatarURL && { backgroundImage: `url("${me.getAvatarURL(undefined, 64)}")` } }} />
            <div>
                <header><b>{who}</b><span className="lunar-live-tag">tag</span><time>1:24 PM</time></header>
                <div id={`message-content-lunar-${id}`}>{text}</div>
            </div>
        </li>
    );

    return (
        <div className="lunar-live">
            <div className="lunar-live-bar">
                <b>Live preview</b>
                {canUndo() && <button className="lunar-mini" onClick={undo}>Undo last change</button>}
                <button className="lunar-mini" onClick={peek}>Peek at Discord</button>
                <button className="lunar-mini" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide" : "Show"}</button>
            </div>
            {open && (
                <div className="lunar-live-stage">
                    <Panel className="lunar-live-panel lunar-live-side" frame={frame}>
                        <span className="lunar-live-pill">Read all</span>
                        {["Friends", "murdered", "general"].map((label, i) => <span key={label} className="lunar-live-row" data-on={i === 1 || undefined}>{label}</span>)}
                    </Panel>
                    <Panel className="lunar-live-panel lunar-live-chat" frame={frame}>
                        <ul>
                            {line("1", "mira", <>did you see the <a>new theme</a>?</>)}
                            {line("2", name, "yeah, it goes hard")}
                            {line("3", "mira", "this one was deleted", "messagelogger-deleted")}
                        </ul>
                        <Panel className="lunar-live-box" frame={frame}><span>Message #murdered</span><button className="lunar-button lunar-button-main" tabIndex={-1}>Send</button></Panel>
                    </Panel>
                </div>
            )}
        </div>
    );
}
