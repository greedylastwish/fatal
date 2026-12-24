/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./picker.css";

import { showIn } from "@utils/lunarScroll";
import { ReactDOM, useEffect, useLayoutEffect, useMemo, useRef, useState } from "@webpack/common";

export interface Choice<T = any> { label: string; value: T; hint?: string; disabled?: boolean; /** A color to show beside it, and how many things it stands for */ dot?: string; count?: number; }
interface PickerProps<T> {
    options: readonly Choice<NoInfer<T>>[];
    value: T;
    set(v: NoInfer<T>): void;
    label?: string;
    placeholder?: string;
    disabled?: boolean;
}

let made = 0;
/** Long lists get a search box, so nobody scrolls through a hundred themes */
const SEARCH_FROM = 12;

/**
 * A dropdown that's always big enough for what's in it. The menu hangs from the page itself, so nothing can cut it off,
 * and it opens upwards when there's more room there
 */
export function Picker<T>({ options, value, set, label, placeholder = "Choose one", disabled }: PickerProps<T>) {
    const button = useRef<HTMLButtonElement>(null), menu = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [at, setAt] = useState(0);
    const id = useMemo(() => `lunar-select-${++made}`, []);
    const typed = useRef({ text: "", when: 0 });
    const now = options.find(o => o.value === value);
    const long = options.length >= SEARCH_FROM;
    const q = query.trim().toLowerCase();
    const shown = open ? options.filter(o => !q || `${o.label} ${o.hint ?? ""}`.toLowerCase().includes(q)) : [];

    const place = () => {
        const box = menu.current, r = button.current?.getBoundingClientRect();
        if (!box || !r) return;
        // As wide as its longest line, never narrower than the button, never past the window
        Object.assign(box.style, { width: "max-content", minWidth: `${r.width}px`, maxWidth: `${Math.min(480, innerWidth - 24)}px` });
        const below = innerHeight - r.bottom - 18, above = r.top - 18, up = below < Math.min(box.scrollHeight, 260) && above > below;
        box.style.maxHeight = `${Math.min(440, up ? above : below)}px`;
        box.style.left = `${Math.max(12, Math.min(r.left, innerWidth - box.offsetWidth - 12))}px`;
        box.style.top = up ? "" : `${r.bottom + 6}px`;
        box.style.bottom = up ? `${innerHeight - r.top + 6}px` : "";
        box.toggleAttribute("data-up", up);
    };
    const show = () => {
        if (disabled) return;
        setQuery("");
        setAt(Math.max(0, options.findIndex(o => o.value === value)));
        setOpen(true);
    };
    const hide = (focus = true) => {
        setOpen(false);
        if (focus) button.current?.focus();
    };
    const pick = (o?: Choice<T>) => {
        if (!o || o.disabled) return;
        hide();
        if (o.value !== value) set(o.value);
    };

    useLayoutEffect(() => {
        if (!open) return;
        place();
        showIn(menu.current?.querySelector('[aria-selected="true"]'), "center");
        const outside = (e: Event) => { if (!menu.current?.contains(e.target as Node) && !button.current?.contains(e.target as Node)) hide(false); };
        // The page behind moved, so the menu follows it
        const moved = (e: Event) => { if (!menu.current?.contains(e.target as Node)) place(); };
        addEventListener("pointerdown", outside, true);
        addEventListener("scroll", moved, true);
        addEventListener("resize", place);
        return () => {
            removeEventListener("pointerdown", outside, true);
            removeEventListener("scroll", moved, true);
            removeEventListener("resize", place);
        };
    }, [open]);
    useEffect(() => { if (open) showIn(menu.current?.querySelector("[data-at]"), "nearest"); }, [at]);

    const keys = (e: any) => {
        if (!open) {
            if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); show(); }
            return;
        }
        const last = shown.length - 1;
        const step = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: last, PageDown: at + 8, PageUp: at - 8 }[e.key as string];
        if (step !== undefined && !(long && ["Home", "End"].includes(e.key))) {
            e.preventDefault();
            setAt(step > last ? (e.key === "ArrowDown" ? 0 : last) : step < 0 ? (e.key === "ArrowUp" ? last : 0) : step);
        } else if (e.key === "Enter" || e.key === " " && !long) {
            e.preventDefault();
            pick(shown[at]);
        } else if (e.key === "Escape") {
            // Only this closes, not the settings behind it
            e.preventDefault();
            e.stopPropagation();
            e.nativeEvent?.stopImmediatePropagation?.();
            hide();
        } else if (e.key === "Tab") hide();
        else if (long && (e.key === "Backspace" || e.key.length === 1 && !e.ctrlKey && !e.altKey)) {
            // Discord's windows keep the focus to themselves, so the button takes the typing for the search box
            e.preventDefault();
            e.stopPropagation();
            setQuery(e.key === "Backspace" ? query.slice(0, -1) : query + e.key);
            setAt(0);
        } else if (e.key.length === 1 && !e.ctrlKey && !e.altKey) {
            const t = typed.current, time = performance.now();
            t.text = (time - t.when > 700 ? "" : t.text) + e.key.toLowerCase();
            t.when = time;
            const next = shown.findIndex(o => o.label.toLowerCase().startsWith(t.text));
            if (next >= 0) setAt(next);
        }
    };

    return (
        <>
            <button ref={button} type="button" className="lunar-select" role="combobox" aria-label={label ? `${label}: ${now?.label ?? placeholder}` : undefined} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined} aria-activedescendant={open && shown[at] ? `${id}-${at}` : undefined} disabled={disabled} onClick={() => open ? hide() : show()} onKeyDown={keys}>
                <span>{now?.dot && <i className="lunar-select-dot" style={{ background: now.dot }} />}{now?.label ?? placeholder}</span>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            {open && ReactDOM.createPortal(
                <div ref={menu} className="lunar-select-menu" onMouseDown={e => e.preventDefault()}>
                    {long && <div className="lunar-select-find" data-empty={!query || undefined}>{query || `Type to search ${options.length} options`}</div>}
                    <div id={id} role="listbox" aria-label={label} className="lunar-select-list">
                        {shown.map((o, i) => (
                            <div key={String(o.value)} id={`${id}-${i}`} role="option" aria-selected={o.value === value} aria-disabled={o.disabled} data-at={i === at || undefined} onMouseMove={() => at !== i && setAt(i)} onClick={() => pick(o)}>
                                <span>{o.dot && <i className="lunar-select-dot" style={{ background: o.dot }} />}{o.label}{o.count !== undefined && <em>{o.count}</em>}{o.hint && <small>{o.hint}</small>}</span>
                                {o.value === value && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.500L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                            </div>
                        ))}
                        {!shown.length && <p>Nothing matches “{query}”</p>}
                    </div>
                </div>, document.body)}
        </>
    );
}
