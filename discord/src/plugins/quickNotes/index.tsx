/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import * as DataStore from "@api/DataStore";
import { addPanel, removePanel } from "@utils/lunarDock";
import definePlugin from "@utils/types";
import { ChannelStore, SelectedChannelStore, useEffect, useState } from "@webpack/common";

const KEY = "LunarQuickNotes";
type Notes = Record<string, string>;

function Note({ id, title, notes }: { id: string; title: string; notes: Notes; }) {
    const [text, setText] = useState(notes[id] ?? "");
    return (
        <label className="lunar-note">
            <strong>{title}</strong>
            <textarea
                className="lunar-input"
                rows={5}
                value={text}
                placeholder="Write anything. It saves by itself"
                onChange={e => {
                    const value = e.currentTarget.value;
                    setText(value);
                    if (value.trim()) notes[id] = value;
                    else delete notes[id];
                    DataStore.set(KEY, notes);
                }}
            />
        </label>
    );
}

function NotesPanel() {
    const [notes, setNotes] = useState<Notes>();
    useEffect(() => { DataStore.get<Notes>(KEY).then(n => setNotes(n ?? {})); }, []);
    if (!notes) return null;

    const channel = ChannelStore.getChannel(SelectedChannelStore.getChannelId() as string);
    return (
        <div className="lunar-stack">
            {channel && <Note key={channel.id} id={channel.id} title={channel.name ? `For #${channel.name}` : "For this chat"} notes={notes} />}
            <Note id="everywhere" title="For everywhere" notes={notes} />
        </div>
    );
}

export default definePlugin({
    name: "QuickNotes",
    description: "Private notes for each chat, plus one for everything else. Kept on your PC",
    tags: ["Utility"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,

    start() {
        addPanel({ id: "notes", icon: "note", name: "Notes", Component: NotesPanel });
    },

    stop() {
        removePanel("notes");
    }
});
