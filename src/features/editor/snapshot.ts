import type { ImageAsset, SlideConfig } from "@/lib/types";

// A filename is not an identity: two folders can both contain IMG_001.jpg.
export async function snapshot(images: ImageAsset[], slides: SlideConfig[], signal?: AbortSignal,
    onProgress?: (fraction: number) => void) {
    const stored = new Map<string, ImageAsset>();
    for (const image of images) {
        signal?.throwIfAborted();
        const { file, ...copy } = image;
        if (image.url.startsWith("blob:")) {
            if (!file) throw new Error("A draft photo has expired. Remove it and import it again.");
            const res = await fetch("/api/save-assets", {
                method: "POST", headers: { "X-AutoMosaic": "1" }, body: file, signal,
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.error);
            copy.url = result.url;
        }
        stored.set(image.id, copy);
        onProgress?.(stored.size / images.length);
    }
    return {
        images: Array.from(stored.values()),
        slides: slides.map(s => ({
            ...s,
            layout: {
                ...s.layout,
                images: s.layout.images.map(image => {
                    const result = stored.get(image.id);
                    if (!result) throw new Error("The photo list changed. Try again.");
                    return result;
                }),
            },
        })),
    };
}
