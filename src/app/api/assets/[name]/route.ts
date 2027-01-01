import { readFile } from "node:fs/promises";
import { assetPath } from "@/services/assets";

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
    const { name } = await params;
    try {
        const bytes = await readFile(assetPath("/api/assets/" + name));
        return new Response(new Uint8Array(bytes), { headers: {
            "Content-Type": "image/" + name.split(".").pop(),
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "private, max-age=31536000, immutable",
        } });
    } catch {
        return new Response(null, { status: 404 });
    }
}
