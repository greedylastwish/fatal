/*
 * Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors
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

import { downloadSettingsBackup, uploadSettingsBackup } from "@api/SettingsSync/offline";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";

function BackupAndRestoreTab() {
    return (
        <SettingsTab>
            <div className="lunar-group">
                <h3>Save a backup</h3>
                <div>Puts your plugin settings, themes and custom CSS in one file. Handy for a new PC or a clean start.</div>
                <div><button className="lunar-button lunar-button-main" onClick={() => downloadSettingsBackup()}>Save backup</button></div>
            </div>
            <div className="lunar-group">
                <h3>Restore a backup</h3>
                <div>This replaces all of your current settings.</div>
                <div><button className="lunar-button" onClick={() => uploadSettingsBackup()}>Choose a file</button></div>
            </div>
        </SettingsTab>
    );
}

export default wrapTab(BackupAndRestoreTab, "Backup");
