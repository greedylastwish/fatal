/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { Button } from "@components/Button";
import { Paragraph } from "@components/Paragraph";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";
import { PluginNative } from "@utils/types";
import { Alerts, NavigationRouter, Select, TextInput, useEffect, useState } from "@webpack/common";

import type { ArchiveEntry } from "./native";

const Native = VencordNative.pluginHelpers.MessageArchive as PluginNative<typeof import("./native")>;
type Found = ArchiveEntry & { images: string[]; };

const KINDS = [
    { label: "Deleted and edited", value: "" },
    { label: "Deleted", value: "deleted" },
    { label: "Edited", value: "edited" }
];

function SavedImage({ name }: { name: string; }) {
    const [url, setUrl] = useState<string>();

    useEffect(() => {
        let made: string | undefined;
        let gone = false;
        Native.readImage(name).then(data => {
            if (!data || gone) return;
            made = URL.createObjectURL(new Blob([data as any]));
            setUrl(made);
        });
        return () => {
            gone = true;
            if (made) URL.revokeObjectURL(made);
        };
    }, [name]);

    return url ? <img className="lunar-archive-image" src={url} alt="Saved attachment" /> : null;
}

function Entry({ entry, onRemove }: { entry: Found; onRemove(): void; }) {
    return (
        <div className={`lunar-archive-entry lunar-archive-${entry.kind}`}>
            <div className="lunar-archive-head">
                <img
                    className="lunar-archive-avatar"
                    alt=""
                    src={entry.avatar
                        ? `https://cdn.discordapp.com/avatars/${entry.authorId}/${entry.avatar}.webp?size=64`
                        : `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(entry.authorId) >> 22n) % 6}.png`}
                />
                <strong>{entry.author}</strong>
                <span>{entry.kind} · {entry.where} · {new Date(entry.time).toLocaleString()}</span>
                <a role="button" tabIndex={0} onClick={() => NavigationRouter.transitionTo(`/channels/${entry.guildId ?? "@me"}/${entry.channelId}/${entry.id}`)}>Go to</a>
                <a role="button" tabIndex={0} onClick={onRemove}>Remove</a>
            </div>
            {entry.before && <p className="lunar-archive-before">{entry.before}</p>}
            {entry.text && <p>{entry.text}</p>}
            {!!entry.files?.length && <p className="lunar-archive-files">Files: {entry.files.join(", ")}</p>}
            {entry.images.map(name => <SavedImage key={name} name={name} />)}
        </div>
    );
}

function ArchiveTab() {
    const [query, setQuery] = useState("");
    const [kind, setKind] = useState("");
    const [limit, setLimit] = useState(50);
    const [version, refresh] = useState(0);
    const [result, setResult] = useState<{ total: number; entries: Found[]; }>();

    const [stats, setStats] = useState<Awaited<ReturnType<typeof Native.stats>>>();

    useEffect(() => { Native.stats().then(setStats); }, [version]);

    useEffect(() => {
        let gone = false;
        const id = setTimeout(() => Native.search(query, kind, limit).then(r => gone || setResult(r)), query ? 200 : 0);
        return () => {
            gone = true;
            clearTimeout(id);
        };
    }, [query, kind, limit, version]);

    return (
        <SettingsTab>
            <div className="lunar-archive-stats">
                {([["Deleted", stats?.deleted], ["Edited", stats?.edited], ["Today", stats?.today], ["Saved images", stats?.images]] as const).map(([label, value]) => (
                    <div key={label}><b>{value ?? "–"}</b><span>{label}</span></div>
                ))}
            </div>
            <div className="lunar-archive-bar">
                <TextInput placeholder="Search text, people or channels" value={query} onChange={setQuery} />
                <Select options={KINDS} select={setKind} isSelected={v => v === kind} serialize={String} />
            </div>
            <div className="lunar-archive-actions">
                <Button size="small" variant="secondary" onClick={() => Native.openFolder()}>Open folder</Button>
                <Button
                    size="small"
                    variant="dangerPrimary"
                    onClick={() => Alerts.show({
                        title: "Clear the archive?",
                        body: "This deletes every saved message and image. It can't be undone.",
                        confirmText: "Delete everything",
                        cancelText: "Cancel",
                        onConfirm: () => Native.remove(null).then(() => refresh(v => v + 1))
                    })}
                >
                    Clear archive
                </Button>
            </div>
            {result && !result.entries.length && (
                <Paragraph>{query || kind ? "Nothing matches." : "Nothing here yet. Deleted and edited messages will show up here."}</Paragraph>
            )}
            {result?.entries.map(e => (
                <Entry key={e.id + e.time} entry={e} onRemove={() => Native.remove(e.id, e.time).then(() => refresh(v => v + 1))} />
            ))}
            {result && result.total > result.entries.length && (
                <Button size="small" variant="secondary" onClick={() => setLimit(l => l + 50)}>
                    Show more ({result.total - result.entries.length} left)
                </Button>
            )}
        </SettingsTab>
    );
}

export default wrapTab(ArchiveTab, "Archive");
