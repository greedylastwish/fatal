/*
 * Vencord, a modification for Discord's desktop app
 * Copyright (c) 2023 Vendicated and contributors
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
*/

import "@components/lunar/page.css";

import ErrorBoundary from "@components/ErrorBoundary";
import { handleComponentFailed } from "@components/handleComponentFailed";
import { addEntries, Entry, Finder } from "@components/lunar/finder";
import { LunarIcon } from "@components/lunar/icons";
import { useSteps } from "@components/lunar/places";
import { givePages } from "@components/lunar/window";
import { onlyOnce } from "@utils/onlyOnce";
import { Modal, openModal } from "@webpack/common";
import type { ComponentType, PropsWithChildren } from "react";

export function SettingsTab({ children }: PropsWithChildren) {
    return (
        <section className="vc-settings-tab">{children}</section>
    );
}

/** Name, key, icon and what it's for */
export const PAGES: [name: string, key: string, icon: string, about: string][] = [
    ["Home", "vencord_main", "home", "What's on now, and settings for the app itself"],
    ["Themes", "lunar_themes", "palette", "Backgrounds and colors for all of Discord"],
    ["Personalize", "lunar_personal", "brush", "Fonts, corners, icons, pointers and small details"],
    ["Plugins", "vencord_plugins", "puzzle", "Extra features you can switch on and off"],
    ["Archive", "lunar_archive", "archive", "Deleted and edited messages Fatal kept"],
    ["Stats", "lunar_stats", "chart", "How much you've talked, and streaks"],
    ["Custom CSS", "vencord_themes", "code", "Themes and code from elsewhere"],
    ["Backup", "vencord_backup_restore", "undo", "Save all your settings to a file, or bring them back"]
];
givePages(PAGES.map(([name, key, icon, about]) => ({ name, key, icon, about })));
const WORDS: Record<string, string> = { Themes: "appearance wallpaper colors", Personalize: "appearance look style customize", Backup: "import export save restore reset", Archive: "deleted messages history", "Custom CSS": "import code developer" };
addEntries(() => PAGES.map(([name, page, , about]): Entry => [name, about, "Pages", { page }, `page settings ${WORDS[name] ?? ""}`]));

function PageHeader({ page }: { page: string; }) {
    const steps = useSteps(), [, , , about] = PAGES.find(p => p[0] === page)!;
    const back = steps.length ? steps[steps.length - 2]?.[1] ?? steps[steps.length - 1][1] : undefined;
    return (
        <div className="lunar-head">
            <div className="lunar-head-top">
                <header>
                    {!!back && <button className="lunar-back" aria-label="Back" title="Back" onClick={back}><LunarIcon name="back" size={20} /></button>}
                    <div>
                        <h1>{steps.length ? <><button onClick={back}>{page}</button>{steps.map(([name]) => <span key={name}>{name}</span>)}</> : page}</h1>
                        {!steps.length && <p>{about}</p>}
                    </div>
                </header>
                <Finder />
            </div>
        </div>
    );
}

export const handleSettingsTabError = onlyOnce(handleComponentFailed);

export function wrapTab(component: ComponentType<any>, tab: string) {
    const Content = component;
    const page = () => <div className="lunar-page"><PageHeader page={tab} /><Content /></div>;
    const wrapped = ErrorBoundary.wrap(PAGES.some(([name]) => name === tab) ? page : component, {
        displayName: `${tab}SettingsTab`,
        message: `Failed to render the ${tab} tab. If this issue persists, try using the installer to reinstall!`,
        onError: handleSettingsTabError,
    });

    return wrapped;
}

export function openSettingsTabModal(Tab: ComponentType<any>) {
    Tab = wrapTab(Tab, Tab.displayName || "SettingsTab");

    try {
        openModal(props => (
            <Modal
                {...props}
                size="lg"
                title={Tab.displayName?.replace("SettingsTab", "") || "Settings"}
            >
                <Tab />
            </Modal>
        ));
    } catch {
        handleSettingsTabError();
    }
}
