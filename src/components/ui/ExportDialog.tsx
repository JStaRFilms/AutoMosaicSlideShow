import { useRef, useState } from "react";
import { Check, Download, Film, Images, X } from "lucide-react";
import { snapshot } from "@/features/editor/snapshot";
import { calculateTotalFrames } from "@/features/layout/LayoutEngine";
import { useEditorStore } from "@/stores/editor-store";
import type { CompositionProps } from "@/lib/types";

type Status = "idle" | "running" | "cancelled" | "failed" | "ready";

interface ExportProps {
    input: CompositionProps;
    onClose: () => void;
}

async function request(url: string, init?: RequestInit) {
    const res = await fetch(url, init);
    if (!res.headers.get("content-type")?.includes("application/json")) {
        throw new Error("The local renderer did not respond. Check that AutoMosaic is running and retry.");
    }
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    return result;
}

export function ExportDialog({ input, onClose }: ExportProps) {
    const images = useEditorStore(s => s.images);
    const [format, setFormat] = useState<"mp4" | "png">("mp4");
    const [status, setStatus] = useState<Status>("idle");
    const [stage, setStage] = useState("");
    const [progress, setProgress] = useState(0);
    const [url, setUrl] = useState("");
    const controller = useRef<AbortController | null>(null);
    const running = status === "running";
    const frames = calculateTotalFrames(input.slides);

    async function start() {
        const abort = new AbortController();
        controller.current = abort;
        setStatus("running");
        setStage("Saving local photos");
        setProgress(0);
        try {
            const { slides } = await snapshot(images, input.slides, abort.signal, f => setProgress(f * 10));
            abort.signal.throwIfAborted();
            setStage("Starting renderer");
            // Keep the creation response even if cancelled in flight: we need its ID to stop the job.
            const { id } = await request("/api/export", {
                method: "POST", headers: { "Content-Type": "application/json", "X-AutoMosaic": "1" },
                body: JSON.stringify({ input: { ...input, slides }, format }),
            });
            const endpoint = `/api/export?id=${id}`;
            setUrl(endpoint);
            while (!abort.signal.aborted) {
                const job = await request(endpoint, { cache: "no-store" });
                if (abort.signal.aborted) break;
                setProgress(10 + job.progress * .9);
                setStage(job.stage);
                setStatus(job.status);
                if (job.status !== "running") return;
                await new Promise(resolve => setTimeout(resolve, 500));
            }
            await request(endpoint, { method: "DELETE" });
            setStatus("cancelled");
        } catch (error) {
            if (error instanceof DOMException && error.name === "AbortError") {
                setStatus("cancelled");
            } else {
                setStatus("failed");
                setStage(error instanceof TypeError ? "Connection lost. Check the local server, then retry."
                    : error instanceof Error ? error.message : "Export failed. Check your photos and retry.");
            }
        }
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <section role="dialog" aria-modal="true" aria-label="Export slideshow"
                className="w-full max-w-md rounded-xl bg-surface border border-zinc-700 p-6 shadow-xl space-y-5">
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold">Export slideshow</h2>
                    {!running && <button onClick={onClose} aria-label="Close"><X size={18} /></button>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                    {(["mp4", "png"] as const).map(mode => (
                        <button key={mode} disabled={running} aria-pressed={format === mode}
                            onClick={() => { setFormat(mode); setStatus("idle"); }}
                            className="flex items-center justify-center gap-2 border border-zinc-700 rounded-lg text-sm py-4 aria-pressed:bg-blue-500/10 aria-pressed:border-blue-500 aria-pressed:text-blue-300">
                            {mode === "mp4" ? <><Film size={17} />MP4 video</> : <><Images size={17} />PNG sequence</>}
                        </button>
                    ))}
                </div>
                <div className="text-sm space-y-1">
                    <p>{input.width} × {input.height} · {input.fps} fps · {format === "mp4" ? "H.264" : "ZIP"}</p>
                    <p className="text-secondary">{input.slides.length} slides · {frames} frames · {(frames / input.fps).toFixed(2)} s</p>
                </div>
                <div aria-live="polite" className="text-sm text-secondary">
                    {running ? <>
                        <div className="flex justify-between"><span>{stage}</span><span>{Math.floor(progress)}%</span></div>
                        <progress className="w-full mt-2 accent-blue-500" value={progress} max={100} />
                    </> : status === "failed" ? <p role="alert" className="text-red-300">{stage}</p>
                        : status === "ready" ? <p className="text-emerald-400 flex gap-2"><Check size={18} />Ready to download for one hour.</p>
                        : status === "cancelled" ? "Export cancelled. Your project is unchanged."
                        : "Rendered on this computer. Keep this window open until the download is ready."}
                </div>
                {running ? (
                    <button className="w-full border border-zinc-600 py-2 rounded-md" onClick={() => {
                        controller.current?.abort();
                        setStage("Cancelling…");
                    }}>Cancel export</button>
                ) : status === "ready" ? (
                    <a className="flex items-center justify-center gap-2 bg-blue-600 py-2 rounded-md text-white"
                        href={url + "&download=1"} download><Download size={17} />Download {format === "mp4" ? "MP4" : "ZIP"}</a>
                ) : (
                    <button onClick={start} className="w-full bg-blue-600 hover:bg-blue-500 py-2 rounded-md text-white font-medium">
                        {status === "idle" ? format === "mp4" ? "Export MP4" : "Export PNGs" : "Retry export"}
                    </button>
                )}
            </section>
        </div>
    );
}
