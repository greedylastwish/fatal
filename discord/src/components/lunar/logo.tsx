/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { BRAND } from "@utils/fatal";
import { LOGO } from "@utils/fatalArt";

export const FatalLogo = ({ height }: { height: number; }) => <img className="fatal-logo" src={LOGO} alt={BRAND} height={height} width={Math.round(height * 720 / 315)} draggable={false} />;
