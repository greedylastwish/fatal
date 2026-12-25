/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { FormSwitch } from "@components/FormSwitch";
import { plugins } from "@api/PluginManager";
import { useSettings } from "@api/Settings";
import { promptToRestart } from "@utils/promptToRestart";
import { OptionType } from "@utils/types";

/** These change how Discord looks, so they're under Personalize and not between the plugins */
export const LOOK_PLUGINS = ["PlainFolderIcon", "BetterFolders", "MentionAvatars", "PlatformIndicators", "RoleColorEverywhere", "AlwaysExpandRoles", "MemberCount", "ServerListIndicators", "TypingIndicator", "TypingTweaks", "UserMessagesPronouns", "ShowMeYourName", "EditUsers", "TimeFormat", "CharacterCounter", "NightLight", "QuickSettings"];

/** "Rounder images, embeds and replies" is a title, and then what else it does */
const cut = (text: string) => {
    const at = text.search(/[.,:] /);
    return at < 0 ? [text, ""] : [text.slice(0, at), text[at + 2].toUpperCase() + text.slice(at + 3)];
};

/** The on and off settings of something that's built in */
export function BuiltIn({ name, skip = [] }: { name: string; skip?: string[]; }) {
    const store = useSettings([`plugins.${name}.*` as any]).plugins[name] as any, def = plugins[name]?.settings?.def as Record<string, any> ?? {};
    return <>{Object.entries(def).filter(([k, d]) => d.type === OptionType.BOOLEAN && !d.hidden && !skip.includes(k)).map(([k, d]) => (
        <FormSwitch key={k} title={d.displayName ?? cut(d.description)[0]} description={cut(d.description)[1]} value={store[k] ?? d.default ?? false} hideBorder onChange={(v: boolean) => { store[k] = v; if (d.restartNeeded) promptToRestart("relaunch"); }} />
    ))}</>;
}
