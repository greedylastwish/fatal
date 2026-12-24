/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { ApplicationCommandInputType, findOption, OptionalMessageOption } from "@api/Commands";
import definePlugin from "@utils/types";

const pick = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];

const FACES: Record<string, [string, string[]]> = {
    hug: ["Send a hug", ["(っ◔◡◔)っ", "⊂(・﹏・⊂)", "(づ｡◕‿‿◕｡)づ", "ʕっ•ᴥ•ʔっ"]],
    pat: ["Pat someone's head", ["( ´･･)ﾉ(._.`)", "(｡･ω･)ﾉﾞ", "ヾ(・ω・`)"]],
    boop: ["Boop", ["(ฅ^•ﻌ•^ฅ) boop", "( ◕‿◕)☞ boop", "*boop!* (≧◡≦)"]],
    love: ["Send some love", ["(｡♥‿♥｡)", "♡( ◡‿◡ )", "(´｡• ᵕ •｡`) ♡"]],
    sleepy: ["Too tired for this", ["(－ω－) zzZ", "(∪｡∪)｡｡｡zzz", "( ˘ω˘ )"]],
    cheer: ["Cheer someone on", ["٩(ˊᗜˋ*)و", "＼(＾▽＾)／", "ヽ(•‿•)ノ"]],
    cry: ["Dramatic sobbing", ["(╥﹏╥)", "(｡•́︿•̀｡)", "｡ﾟ(ﾟ´Д`ﾟ)ﾟ｡"]],
    hide: ["Hide", ["┬┴┬┴┤(･_├┬┴┬┴", "|･ω･)", "(⁄ ⁄•⁄ω⁄•⁄ ⁄)"]],
    kitty: ["Summon a kitty", ["(=^･ω･^=)", "ฅ^•ﻌ•^ฅ", "(^=◕ᴥ◕=^)"]],
    bunny: ["Summon a bunny", ["(\\_/)\n( •_•)\n/ >🥕", "(\\(\\\n( -.-)\no_(\")(\")"]]
};

export default definePlugin({
    name: "CuteCommands",
    description: "Slash commands for affection: /hug, /pat, /boop, /love, /cheer, /sleepy, /cry, /hide, /kitty and /bunny",
    tags: ["Fun", "Commands"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,
    dependencies: ["CommandsAPI"],

    commands: Object.entries(FACES).map(([name, [description, faces]]) => ({
        name,
        description,
        inputType: ApplicationCommandInputType.BUILT_IN_TEXT,
        options: [OptionalMessageOption],
        execute: (args: any) => {
            const face = pick(faces);
            const text = findOption(args, "message", "");
            return { content: face.includes("\n") ? `${text}\n\`\`\`\n${face}\n\`\`\`` : `${text} ${face}`.trim() };
        }
    }))
});
