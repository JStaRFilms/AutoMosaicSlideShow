import { bundle } from "@remotion/bundler";
import { makeCancelSignal, renderFrames, renderMedia, selectComposition } from "@remotion/renderer";
import { createWriteStream } from "node:fs";
import { copyFile, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { ZipFile } from "yazl";
import type { CompositionProps } from "@/lib/types";
import { assetPath, localDir } from "./assets";

export interface RenderJob {
    status: "running" | "cancelled" | "failed" | "ready";
    stage: string;
    progress: number;
    cancel: () => void;
    output: string;
}

async function zipFrames(directory: string, output: string, signal: AbortSignal) {
    const zip = new ZipFile();
    const files = await readdir(directory);
    for (const name of files) zip.addFile(path.join(directory, name), name, { compress: false });
    zip.end();
    await pipeline(zip.outputStream, createWriteStream(output), { signal });
}

export function startJob(id: string, input: CompositionProps, format: "mp4" | "png") {
    const dir = path.join(localDir, "renders", id);
    const work = path.join(dir, "work");
    const output = path.join(dir, format === "mp4" ? "slideshow.mp4" : "frames.zip");
    const controller = new AbortController();
    const { cancelSignal, cancel } = makeCancelSignal();
    const job: RenderJob = {
        status: "running", stage: "Checking photos", progress: 0, output,
        cancel() {
            if (job.status !== "running") return;
            job.status = "cancelled";
            controller.abort();
            cancel();
        },
    };

    async function run() {
        const publicDir = path.join(work, "photos");
        await mkdir(publicDir, { recursive: true });
        let index = 0;
        for (const slide of input.slides) {
            for (const image of slide.layout.images) {
                controller.signal.throwIfAborted();
                const file = assetPath(image.url);
                const name = `asset-${index++}${path.extname(file)}`;
                await copyFile(file, path.join(publicDir, name));
                image.url = name;
            }
        }
        controller.signal.throwIfAborted();
        job.stage = "Preparing composition";
        const serveUrl = await bundle({
            entryPoint: path.join(process.cwd(), "src", "index.ts"),
            publicDir, outDir: path.join(work, "bundle"),
            onProgress: percent => { job.progress = percent * .15; },
        });
        controller.signal.throwIfAborted();
        job.stage = "Starting Chrome";
        const options = { serveUrl, inputProps: input, browserExecutable: process.env.REMOTION_BROWSER_EXECUTABLE };
        const composition = await selectComposition({ ...options, id: "AutoMosaic" });
        controller.signal.throwIfAborted();
        const common = { ...options, composition, cancelSignal, concurrency: 1 };
        job.stage = "Rendering frames";
        if (format === "mp4") {
            await renderMedia({
                ...common, codec: "h264", muted: true, outputLocation: output,
                onProgress: ({ progress, renderedFrames }) => {
                    if (renderedFrames === composition.durationInFrames) job.stage = "Encoding video";
                    job.progress = 15 + progress * 84;
                },
            });
        } else {
            const frames = path.join(work, "frames");
            await renderFrames({
                ...common, outputDir: frames, imageFormat: "png",
                onStart: () => undefined,
                onFrameUpdate: n => { job.progress = 15 + n / composition.durationInFrames * 80; },
            });
            controller.signal.throwIfAborted();
            job.stage = "Packing PNGs";
            await zipFrames(frames, output, controller.signal);
        }
        controller.signal.throwIfAborted();
        job.progress = 100;
        job.status = "ready";
        job.stage = "Download ready";
    }

    const finished = run().catch(error => {
        if (controller.signal.aborted) return;
        console.error("AutoMosaic render failed", error);
        job.status = "failed";
        job.stage = job.stage === "Checking photos" ? "Check that all photos are available. Reimport missing photos and retry."
            : job.stage === "Starting Chrome" ? "Chrome could not start. Check your browser installation or internet connection, then retry."
            : `${job.stage} failed. Check disk space, try a smaller resolution and retry.`;
    }).finally(async () => {
        await rm(job.status === "ready" ? work : dir, { recursive: true, force: true, maxRetries: 3 });
    });
    return { job, finished, dir };
}
