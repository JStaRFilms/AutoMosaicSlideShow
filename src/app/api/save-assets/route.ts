import { saveAsset } from "@/services/assets";

export async function POST(request: Request) {
    if (request.headers.get("x-automosaic") !== "1") return new Response(null, { status: 403 });
    if (Number(request.headers.get("content-length")) > 64 * 1024 * 1024) {
        return Response.json({ error: "Reduce this photo to under 64 MB." }, { status: 413 });
    }
    try {
        const url = await saveAsset(Buffer.from(await request.arrayBuffer()));
        return url ? Response.json({ url }) : Response.json({ error: "Choose a PNG, JPEG, WebP, GIF or AVIF photo." }, { status: 415 });
    } catch {
        return Response.json({ error: "Could not store the photo. Check disk space and folder permissions." }, { status: 500 });
    }
}
