/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Picker } from "@components/lunar/picker";
import { useSettings } from "@api/Settings";
import ErrorBoundary from "@components/ErrorBoundary";
import { Heading } from "@components/Heading";
import { Margins } from "@components/margins";
import { Paragraph } from "@components/Paragraph";
import { IS_WINDOWS } from "@utils/constants";

export function WindowsMaterialSettings() {
    const settings = useSettings(["windowsMaterial"]);

    if (!IS_WINDOWS || IS_WEB || !VencordNative.native.supportsWindowsMaterial()) return null;

    return (
        <ErrorBoundary noop>
            <Heading className={Margins.bottom8}>Background Material</Heading>
            <Paragraph className={Margins.bottom8}>
                Windows transparent background effects. You need a theme that supports transparency or this will do nothing. A restart is required after changing this setting.
            </Paragraph>

            <Picker
                label="Window material"
                options={[
                    { label: "None", value: "none" },
                    { label: "Mica", hint: "Tinted by your desktop wallpaper", value: "mica" },
                    { label: "Tabbed", hint: "Mica with a stronger tint", value: "tabbed" },
                    { label: "Acrylic", hint: "Blurs whatever is behind Discord", value: "acrylic" }
                ]}
                value={settings.windowsMaterial}
                set={v => (settings.windowsMaterial = v)}
            />
        </ErrorBoundary>
    );
}
