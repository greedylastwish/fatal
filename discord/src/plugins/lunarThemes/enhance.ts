/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import * as DataStore from "@api/DataStore";

import { MEDIUM, Pass, SMALL } from "./networks";

const VERTEX = `#version 300 es
in vec2 p; out vec2 uv; uniform float flip;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p.x, p.y * flip, 0, 1); }`;

// The last step sharpens a touch and stops halos by staying between the neighbouring pixels
const FINISH = `vec4 hook() {
  vec3 c = MAIN_tex(MAIN_pos).rgb, n = MAIN_texOff(vec2(0,-1)).rgb, s = MAIN_texOff(vec2(0,1)).rgb, e = MAIN_texOff(vec2(1,0)).rgb, w = MAIN_texOff(vec2(-1,0)).rgb;
  vec3 lo = min(c, min(min(n, s), min(e, w))), hi = max(c, max(max(n, s), max(e, w)));
  return vec4(clamp(c + (c * 4.0 - n - s - e - w) * 0.12, lo, hi), 1);
}`;

interface Texture { id: WebGLTexture; w: number; h: number; }

/** Redraws pictures at two or four times their size on the graphics card, made for anime but fine on photos */
class Upscaler {
    canvas = document.createElement("canvas");
    private gl: WebGL2RenderingContext;
    private programs = new Map<string, WebGLProgram>();
    private targets = new Map<string, Texture & { buffer: WebGLFramebuffer; }>();
    private input: Texture;

    constructor(private w: number, private h: number, private steps: Pass[][]) {
        const gl = this.canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power", preserveDrawingBuffer: true });
        if (!gl || !gl.getExtension("EXT_color_buffer_float")) throw new Error("No WebGL");
        this.gl = gl;
        const scale = 2 ** steps.length;
        if (w * scale > gl.getParameter(gl.MAX_TEXTURE_SIZE)) throw new Error("Too big");
        [this.canvas.width, this.canvas.height] = [w * scale, h * scale];
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        this.input = this.texture(w, h, gl.RGBA8);
    }

    private texture(w: number, h: number, format: number): Texture {
        const { gl } = this;
        const id = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, id);
        gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h);
        for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
        for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
        return { id, w, h };
    }

    private program(binds: string[], code: string) {
        const known = this.programs.get(code);
        if (known) return known;
        const { gl } = this;
        const names = binds.map(b => `uniform sampler2D ${b}; uniform vec2 ${b}_size;
#define ${b}_pos uv
#define ${b}_pt (1.0 / ${b}_size)
#define ${b}_tex(q) texture(${b}, q)
#define ${b}_texOff(o) texture(${b}, uv + (o) * ${b}_pt)`).join("\n");
        const program = gl.createProgram()!;
        for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float; precision highp int; in vec2 uv; out vec4 result_;\n${names}\n${code}\nvoid main() { result_ = hook(); }`]] as const) {
            const shader = gl.createShader(type)!;
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
        }
        gl.bindAttribLocation(program, 0, "p");
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Shader failed");
        this.programs.set(code, program);
        return program;
    }

    private run(binds: string[], textures: Record<string, Texture>, code: string, w: number, h: number, buffer: WebGLFramebuffer | null) {
        const { gl } = this;
        const program = this.program(binds, code);
        gl.useProgram(program);
        gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
        gl.viewport(0, 0, w, h);
        binds.forEach((b, i) => {
            gl.activeTexture(gl.TEXTURE0 + i);
            gl.bindTexture(gl.TEXTURE_2D, textures[b].id);
            gl.uniform1i(gl.getUniformLocation(program, b), i);
            gl.uniform2f(gl.getUniformLocation(program, `${b}_size`), textures[b].w, textures[b].h);
        });
        // Rows run downwards in pictures and upwards on the screen
        gl.uniform1f(gl.getUniformLocation(program, "flip"), buffer ? 1 : -1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    draw(source: TexImageSource) {
        const { gl } = this;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.input.id);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.w, this.h, gl.RGBA, gl.UNSIGNED_BYTE, source as any);
        const textures: Record<string, Texture> = { MAIN: this.input };
        this.steps.forEach((passes, step) => {
            for (const [binds, save, scale, code] of passes) {
                const w = this.w * 2 ** step * scale, h = this.h * 2 ** step * scale;
                const key = `${step}${save}`;
                let target = this.targets.get(key);
                if (!target) {
                    const buffer = gl.createFramebuffer()!;
                    target = { ...this.texture(w, h, gl.RGBA16F), buffer };
                    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
                    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.id, 0);
                    this.targets.set(key, target);
                }
                this.run(binds, textures, code, w, h, target.buffer);
                textures[save] = target;
            }
        });
        this.run(["MAIN"], textures, FINISH, this.canvas.width, this.canvas.height, null);
    }

    /** Frees everything except the finished picture */
    settle() {
        for (const { id, buffer } of this.targets.values()) {
            this.gl.deleteTexture(id);
            this.gl.deleteFramebuffer(buffer);
        }
        this.targets.clear();
    }
    close() {
        this.gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
}

const SHARPEN = `#version 300 es
precision highp float; in vec2 uv; out vec4 color; uniform sampler2D pic; uniform vec2 size;
vec3 at(vec2 q) { return texture(pic, q / size).rgb; }
void main() {
  // A smoother way to enlarge than the browser's own, in five samples
  vec2 q = vec2(uv.x, 1.0 - uv.y) * size, c = floor(q - 0.5) + 0.5, f = q - c, f2 = f * f, f3 = f2 * f;
  vec2 w0 = f2 - 0.5 * (f3 + f), w1 = 1.5 * f3 - 2.5 * f2 + 1.0, w3 = 0.5 * (f3 - f2), w2 = 1.0 - w0 - w1 - w3, s = w1 + w2, m = c + w2 / s, a = c - 1.0, b = c + 2.0;
  vec4 r = vec4(at(vec2(m.x, a.y)), 1) * s.x * w0.y + vec4(at(vec2(a.x, m.y)), 1) * w0.x * s.y + vec4(at(m), 1) * s.x * s.y + vec4(at(vec2(b.x, m.y)), 1) * w3.x * s.y + vec4(at(vec2(m.x, b.y)), 1) * s.x * w3.y;
  // Crisper edges, held between the pixels around them so nothing gets a halo
  vec3 n = at(q - vec2(0, .7)), t = at(q + vec2(0, .7)), e = at(q + vec2(.7, 0)), w = at(q - vec2(.7, 0)), o = r.rgb / r.a;
  vec3 lo = min(o, min(min(n, t), min(e, w))), hi = max(o, max(max(n, t), max(e, w)));
  color = vec4(clamp(o + (o * 4.0 - n - t - e - w) * 0.22, lo, hi), 1);
}`;

/** One light pass over each frame. Anything heavier would take power away from the rest of Discord */
class Sharpener {
    canvas = document.createElement("canvas");
    private gl: WebGL2RenderingContext;
    constructor(w: number, h: number) {
        const gl = this.canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" })!;
        if (!gl) throw new Error("No WebGL");
        this.gl = gl;
        const scale = Math.min(2.5, Math.max(1, Math.min(1920, innerWidth * devicePixelRatio) / w));
        [this.canvas.width, this.canvas.height] = [Math.round(w * scale), Math.round(h * scale)];
        const program = gl.createProgram()!;
        for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, SHARPEN]] as const) {
            const shader = gl.createShader(type)!;
            gl.shaderSource(shader, code);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
        }
        gl.bindAttribLocation(program, 0, "p");
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Shader failed");
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.uniform1f(gl.getUniformLocation(program, "flip"), 1);
        gl.uniform2f(gl.getUniformLocation(program, "size"), w, h);
        gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }
    draw(source: TexImageSource) {
        const { gl } = this;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    close() {
        this.gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
}

export interface Playing { canvas: HTMLCanvasElement | HTMLImageElement; still: boolean; pause(): void; resume(): void; stop(): void; }

const KEPT = "FatalSharpened";
async function finished(data: Blob): Promise<Playing> {
    const image = new Image(), url = URL.createObjectURL(data);
    image.src = url;
    await image.decode();
    return { canvas: image, still: true, pause() { }, resume() { }, stop() { URL.revokeObjectURL(url); } };
}

/** How many times to double a picture so it's sharp on this screen */
function stepsFor(w: number) {
    const need = innerWidth * devicePixelRatio;
    if (w >= need * 0.9) return [];
    return w * 2 >= need * 0.75 ? [MEDIUM] : [MEDIUM, SMALL];
}

/** Plays a picture, GIF or video through the upscaler. Gives back nothing if it's already sharp or can't be done */
export async function enhance(file: Blob, url: string, moving: boolean): Promise<Playing | undefined> {
    let up: Upscaler | Sharpener | undefined;
    try {
        if (file.type.startsWith("video/")) {
            const video = document.createElement("video");
            Object.assign(video, { src: url, muted: true, loop: true, playsInline: true, preload: "auto" });
            await new Promise((done, fail) => {
                video.onloadeddata = done;
                video.onerror = fail;
            });
            if (!stepsFor(video.videoWidth).length) return;
            const pen = up = new Sharpener(video.videoWidth, video.videoHeight);
            pen.draw(video);
            let on = false, id = 0, last = 0;
            const tick = (now: number) => {
                if (!on) return;
                // Thirty frames a second is as smooth as a background needs
                if (now - last > 28) {
                    last = now;
                    pen.draw(video);
                }
                id = video.requestVideoFrameCallback(tick);
            };
            return {
                canvas: up.canvas,
                still: false,
                pause() {
                    on = false;
                    video.cancelVideoFrameCallback(id);
                    video.pause();
                },
                resume() {
                    if (on || !moving) return;
                    on = true;
                    id = video.requestVideoFrameCallback(tick);
                    video.play().catch(() => { });
                },
                stop() {
                    this.pause();
                    video.removeAttribute("src");
                    video.load();
                    up!.close();
                }
            };
        }

        const Decoder = (window as any).ImageDecoder;
        if (file.type === "image/gif" && Decoder) {
            const decoder = new Decoder({ data: await file.arrayBuffer(), type: file.type });
            await decoder.tracks.ready;
            await decoder.completed;
            const count = decoder.tracks.selectedTrack.frameCount;
            let { image } = await decoder.decode({ frameIndex: 0 });
            const pen = up = new Sharpener(image.displayWidth, image.displayHeight);
            pen.draw(image);
            let on = false, index = 0, timer: ReturnType<typeof setTimeout>;
            const next = async () => {
                if (!on) return;
                const wait = Math.max(20, (image.duration ?? 100_000) / 1000);
                const start = performance.now();
                image.close();
                index = (index + 1) % count;
                ({ image } = await decoder.decode({ frameIndex: index }));
                if (!on) return;
                pen.draw(image);
                timer = setTimeout(next, Math.max(0, wait - (performance.now() - start)));
            };
            return {
                canvas: up.canvas,
                still: count === 1,
                pause() {
                    on = false;
                    clearTimeout(timer);
                },
                resume() {
                    if (on || !moving || count === 1) return;
                    on = true;
                    timer = setTimeout(next, 60);
                },
                stop() {
                    this.pause();
                    decoder.close();
                    up!.close();
                }
            };
        }

        // The last one is kept, so starting Discord doesn't redraw it every time
        const need = Math.round(innerWidth * devicePixelRatio), key = `${file.size}-${file.type}-${need}`;
        const kept = await DataStore.get<{ key: string; data: Blob; }>(KEPT).catch(() => undefined);
        if (kept?.key === key) return await finished(kept.data);

        const picture = await createImageBitmap(file);
        const steps = stepsFor(picture.width);
        if (!steps.length) return void picture.close();
        const once = up = new Upscaler(picture.width, picture.height, steps);
        once.draw(picture);
        picture.close();
        // Only the finished picture stays. Drawing it takes hundreds of megabytes on the graphics card, and those aren't
        // given back for as long as this is open
        const { canvas } = once, wide = Math.min(canvas.width, Math.max(1280, need));
        const flat = new OffscreenCanvas(wide, Math.round(canvas.height * wide / canvas.width)), pen = flat.getContext("2d")!;
        pen.imageSmoothingQuality = "high";
        pen.drawImage(canvas, 0, 0, flat.width, flat.height);
        once.settle();
        once.close();
        canvas.width = canvas.height = 1;
        up = undefined;
        const data = await flat.convertToBlob({ type: "image/jpeg", quality: 0.95 });
        flat.width = flat.height = 1;
        DataStore.set(KEPT, { key, data }).catch(() => { });
        return await finished(data);
    } catch {
        up?.close();
    }
}
