import { createReadStream } from "node:fs";
import { rm, stat } from "node:fs/promises";
import { Readable } from "node:stream";
import path from "node:path";
import { z } from "zod";
import { compositionPropsSchema, RESOLUTION_PRESETS } from "@/lib/types";
import { assetPath } from "@/services/assets";
import { startJob, type RenderJob } from "@/services/render";

const schema = z.object({ input: compositionPropsSchema, format: z.enum(["mp4", "png"]) });
const host: typeof globalThis & { mosaicJobs?: Map<string, RenderJob> } = globalThis;
const jobs = host.mosaicJobs ??= new Map<string, RenderJob>();

function failure(error: string, status: number) {
    return Response.json({ error }, { status });
}

export async function POST(req: Request) {
    if (req.headers.get("x-automosaic") !== "1") return failure("Open the local editor to export.", 403);
    if ([...jobs.values()].some(job => job.status === "running")) {
        return failure("Another export is running. Wait for it to finish, then retry.", 409);
    }
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return failure("Invalid slideshow. Check the settings and photos, then retry.", 400);
    const { input, format } = parsed.data;
    const { slides, width, height } = input;
    if (!slides.length || !Object.values(RESOLUTION_PRESETS).some(r => r.width === width && r.height === height)
        || slides.reduce((n, s) => n + s.durationFrames, 0) > input.fps * 3600
        || slides.some((s, i) => s.overlap > Math.min(s.durationFrames, slides[i + 1]?.durationFrames ?? 0) / 3
            || (s.transition === "none") !== (s.overlap === 0))) {
        return failure("Check the resolution and duration. Exports are limited to one hour.", 400);
    }
    try {
        for (const slide of slides) for (const image of slide.layout.images) assetPath(image.url);
    } catch {
        return failure("Only local photos can be exported. Import the missing files and retry.", 400);
    }

    const id = crypto.randomUUID();
    const { job, finished, dir } = startJob(id, input, format);
    jobs.set(id, job);
    void finished.catch(console.error).then(() => {
        setTimeout(() => {
            jobs.delete(id);
            void rm(dir, { recursive: true, force: true, maxRetries: 3 }).catch(console.error);
        }, 60 * 60 * 1000).unref();
    });
    return Response.json({ id }, { status: 202 });
}

export async function GET(req: Request) {
    const params = new URL(req.url).searchParams;
    const job = jobs.get(params.get("id") ?? "");
    if (!job) return failure("Export expired or the server restarted. Retry to render again.", 404);
    const { status, progress, stage } = job;
    if (!params.has("download")) return Response.json({ status, progress, stage });
    if (status !== "ready") return failure("Wait for the export to finish.", 409);
    const info = await stat(job.output);
    return new Response(Readable.toWeb(createReadStream(job.output)) as ReadableStream<Uint8Array>, {
        headers: {
            "Content-Disposition": `attachment; filename="${path.basename(job.output)}"`,
            "Content-Length": String(info.size),
            "Content-Type": job.output.endsWith(".mp4") ? "video/mp4" : "application/zip",
            "Cache-Control": "no-store",
        },
    });
}

export async function DELETE(req: Request) {
    const job = jobs.get(new URL(req.url).searchParams.get("id") ?? "");
    if (!job) return failure("Export not found.", 404);
    job.cancel();
    return Response.json({ status: job.status });
}
