// Builds Fatal. Unlike build.mjs it only needs esbuild.
// Point ESBUILD at an installed copy if it isn't in node_modules.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { join, relative, resolve } from "path";

const esbuild = createRequire(import.meta.url)(process.env.ESBUILD ?? "esbuild");
export const VERSION = "9.3.0";
/** The Vencord version Fatal started from */
const hash = "6955774";
const NAME = /definePlugin\(\{\s*(["'])?name\1:\s*(["'`])(.+?)\2/;
const entry = p => ["", ".ts", ".tsx", "/index.ts", "/index.tsx"].map(e => p + e).find(f => /\.tsx?$/.test(f) && existsSync(f));

const virtual = (id, make) => ({
    name: id,
    setup(b) {
        b.onResolve({ filter: new RegExp(`^~${id}$`) }, a => ({ path: a.path, namespace: id }));
        b.onLoad({ filter: /.*/, namespace: id }, () => ({ contents: make(), resolveDir: resolve("src"), loader: "ts" }));
    }
});

const plugins = virtual("plugins", () => {
    let code = "", list = "", meta = "", i = 0;
    for (const dir of ["plugins/_api", "plugins/_core", "plugins"])
        for (const f of readdirSync(`src/${dir}`)) {
            if (/^[_.]/.test(f) || f === "index.ts") continue;
            code += `import p${i} from "./${dir}/${f.replace(/\.tsx?$/, "")}";\n`;
            list += `[p${i}.name]:p${i},`;
            meta += `[p${i}.name]:${JSON.stringify({ folderName: `src/${dir}/${f}`.replace("src/plugins/", ""), userPlugin: false })},`;
            i++;
        }
    console.log(i, "plugins");
    return `${code}export default {${list}};export const PluginMeta={${meta}};export const ExcludedPlugins={};`;
});

const natives = virtual("pluginNatives", () => {
    let code = "", list = "", i = 0;
    for (const f of readdirSync("src/plugins")) {
        if (!entry(`src/plugins/${f}/native`)) continue;
        const name = NAME.exec(readFileSync(entry(`src/plugins/${f}`), "utf-8"))[3];
        code += `import * as n${i} from "./plugins/${f}/native";\n`;
        list += `${JSON.stringify(name)}:n${i++},`;
    }
    return `${code}export default {${list}};`;
});

const files = {
    name: "files",
    setup(b) {
        b.onResolve({ filter: /^file:\/\// }, a => ({ path: join(a.resolveDir, a.path.slice(7).split("?")[0]), namespace: "text", pluginData: a.path }));
        b.onLoad({ filter: /.*/, namespace: "text" }, a => {
            const base64 = a.pluginData.includes("base64");
            return { contents: `export default ${JSON.stringify(readFileSync(a.path, base64 ? "base64" : "utf-8").trimEnd())}` };
        });
        b.onResolve({ filter: /\.css\?managed$/ }, a => ({ path: relative(process.cwd(), join(a.resolveDir, a.path.replace("?managed", ""))), namespace: "managed" }));
        b.onLoad({ filter: /.*/, namespace: "managed" }, a => ({
            loader: "js",
            contents: readFileSync("scripts/build/module/style.js", "utf-8")
                .replaceAll("STYLE_SOURCE", JSON.stringify(readFileSync(a.path, "utf-8")))
                .replaceAll("STYLE_NAME", JSON.stringify(a.path))
        }));
    }
};

const define = Object.fromEntries(Object.entries({
    IS_STANDALONE: true, IS_DEV: false, IS_REPORTER: false, IS_ANTI_CRASH_TEST: false, IS_UPDATER_DISABLED: true,
    IS_WEB: false, IS_EXTENSION: false, IS_USERSCRIPT: false, IS_DISCORD_DESKTOP: true, IS_VESKTOP: false,
    VERSION, BUILD_TIMESTAMP: Date.now(),
    DESKTOP_MONACO_EDITOR_URL: "https://cdn.jsdelivr.net/npm/@vencord/monaco-editor@0.57.0-beta.4/dist/index.html"
}).map(([k, v]) => [k, JSON.stringify(v)]));

const common = {
    external: ["/assets/*", "diff"],
    bundle: true, minify: true, define, target: ["esnext"], logLevel: "warning", legalComments: "none",
    alias: { "@vencord/discord-types/enums": resolve("packages/discord-types/enums/index.ts") },
    banner: { js: `// Fatal ${VERSION}, a fork of Vencord ${hash}. GPL-3.0-or-later` },
    inject: ["./scripts/build/inject/react.mjs"],
    jsx: "transform", jsxFactory: "VencordCreateElement", jsxFragment: "VencordFragment",
    plugins: [files, virtual("git-hash", () => `export default ${JSON.stringify(hash)}`), virtual("git-remote", () => "export default \"Vendicated/Vencord\"")]
};
const node = { ...common, format: "cjs", platform: "node", external: ["electron", "original-fs", "electron/renderer"] };

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
const [, renderer] = await Promise.all([
    esbuild.build({ ...node, entryPoints: ["src/main/index.ts"], outfile: "dist/patcher.js", plugins: [...common.plugins, natives] }),
    esbuild.build({ ...common, format: "iife", globalName: "Vencord", entryPoints: ["src/Vencord.ts"], outfile: "dist/renderer.js", plugins: [...common.plugins, plugins], metafile: true, footer: { js: "//# sourceURL=file:///LunarRenderer" } }),
    esbuild.build({ ...node, entryPoints: ["src/preload.ts"], outfile: "dist/preload.js" })
]);
writeFileSync("dist/CREDITS.txt", readFileSync("scripts/build/CREDITS.txt"));
writeFileSync("dist/opening.mp4", readFileSync("scripts/build/opening.mp4"));
// The small previews are other people's art, so they aren't in the source. Without them the theme list shows colors
if (existsSync("scripts/build/thumbs.bin")) writeFileSync("dist/thumbs.bin", readFileSync("scripts/build/thumbs.bin"));
writeFileSync("dist/icon.ico", readFileSync("scripts/build/icon.ico"));
writeFileSync("dist/LICENSE.txt", readFileSync("LICENSE"));
