import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const localDir = path.join(process.cwd(), ".automosaic");
const assets = path.join(localDir, "assets");
const fileName = /^[a-f0-9]{64}\.(png|jpeg|webp|gif|avif)$/;
const legacy = /^\/uploads\/([a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:png|jpe?g|webp|gif|avif))$/i;

export function assetPath(url: string) {
    const old = legacy.exec(url);
    if (old) return path.join(process.cwd(), "public", "uploads", old[1]);
    const name = url.slice("/api/assets/".length);
    if (url.startsWith("/api/assets/") && fileName.test(name)) return path.join(assets, name);
    throw new Error("This photo is unavailable. Remove it and import it again.");
}

function format(bytes: Buffer) {
    if (bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "png";
    if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "jpeg";
    if (/^GIF8[79]a/.test(bytes.toString("ascii", 0, 6))) return "gif";
    if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
    if (/^ftypavi[fs]$/.test(bytes.toString("ascii", 4, 12))) return "avif";
}

export async function saveAsset(bytes: Buffer) {
    const ext = format(bytes);
    if (!ext) return null;
    const name = createHash("sha256").update(bytes).digest("hex") + "." + ext;
    await mkdir(assets, { recursive: true });
    try {
        await writeFile(path.join(assets, name), bytes, { flag: "wx" });
    } catch (error) {
        if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) throw error;
    }
    return "/api/assets/" + name;
}
