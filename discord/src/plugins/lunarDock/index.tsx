/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { addServerListElement, removeServerListElement, ServerListRenderPosition } from "@api/ServerList";
import ErrorBoundary from "@components/ErrorBoundary";
import { addPanel, buttonShown, DockPanel, listeners, listPanels, removePanel } from "@utils/lunarDock";
import { LunarIcon } from "@components/lunar/icons";
import { FatalLogo } from "@components/lunar/logo";
import { isOpen, openFatal, shutFatal } from "@components/lunar/window";
import definePlugin from "@utils/types";
import { Popout, Tooltip, useEffect, useReducer, useRef, useState } from "@webpack/common";

function Dock({ close }: { close(): void; }) {
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    const [open, setOpen] = useState<DockPanel>();

    useEffect(() => {
        listeners.add(refresh);
        return () => void listeners.delete(refresh);
    }, []);

    return (
        <div className="lunar-popup lunar-dock">
            <div className="lunar-dock-head">
                {open
                    ? <button aria-label="Back" onClick={() => setOpen(undefined)}><LunarIcon name="back" size={18} /></button>
                    : <FatalLogo height={34} />}
                {open ? open.name : ""}
            </div>
            <div className="lunar-dock-body">
                {open?.Component
                    ? <ErrorBoundary key={open.id} message="This panel didn't load"><open.Component /></ErrorBoundary>
                    : (
                        <div className="lunar-dock-grid">
                            {listPanels().map(panel => (
                                <button
                                    key={panel.id}
                                    className="lunar-edge"
                                    onClick={() => {
                                        if (panel.Component) return setOpen(panel);
                                        close();
                                        panel.open?.();
                                    }}
                                >
                                    <span><LunarIcon name={panel.icon} size={24} /></span>{panel.name}
                                </button>
                            ))}
                        </div>
                    )}
            </div>
        </div>
    );
}

const DockTile = ErrorBoundary.wrap(() => {
    const ref = useRef<HTMLButtonElement>(null);
    const [show, setShow] = useState(false);
    useEffect(buttonShown, []);

    return (
        <Popout
            position="right"
            align="top"
            spacing={12}
            shouldShow={show}
            onRequestClose={() => setShow(false)}
            targetElementRef={ref}
            renderPopout={() => <Dock close={() => setShow(false)} />}
        >
            {() => (
                <Tooltip text="Fatal. Right-click for quick tools" position="right" shouldShow={!show}>
                    {props => (
                        <button {...props} ref={ref} className="lunar-tile lunar-dock-tile" aria-label="Open Fatal" onClick={() => { setShow(false); isOpen() ? shutFatal() : openFatal(); }} onContextMenu={e => { e.preventDefault(); e.stopPropagation(); setShow(v => !v); }}>
                            <FatalLogo height={26} />
                        </button>
                    )}
                </Tooltip>
            )}
        </Popout>
    );
}, { noop: true });

export default definePlugin({
    name: "LunarDock",
    hidden: true,
    required: true,
    description: "Fatal's button in your server list. Click for everything, right-click for quick tools",
    tags: ["Utility", "Shortcuts"],
    authors: [{ name: "Fatal", id: 0n }],
    dependencies: ["ServerListAPI"],
    enabledByDefault: true,

    start() {
        addServerListElement(ServerListRenderPosition.Above, DockTile);
        addPanel({ id: "settings", icon: "gear", name: "Open Fatal", open: () => openFatal() });
    },

    stop() {
        removeServerListElement(ServerListRenderPosition.Above, DockTile);
        removePanel("settings");
    }
});
