import assert from "node:assert/strict";
import test from "node:test";
import { assetPath, saveAsset } from "../src/services/assets";
import { snapshot } from "../src/features/editor/snapshot";

test("render accepts local image references, not arbitrary paths or hosts", () => {
    assert.match(assetPath("/uploads/old_photo-1.jpg"), /old_photo-1.jpg$/);
    assert.match(assetPath("/api/assets/" + "a".repeat(64) + ".png"), /a{64}\.png$/);
    for (const url of [
        "/uploads/../private.jpg", "/uploads/..\\private.jpg", "file:///etc/passwd",
        "https://example.org/photo.jpg", "/uploads/render-props.json", "/uploads/%2e%2e%2fsecret.png",
        "/api/assets/../secret.png", "/uploads/picture.svg", "/api/assets/photo.png",
    ]) assert.throws(() => assetPath(url));
});

test("rejects disguised HTML and expired object URLs", async () => {
    assert.equal(await saveAsset(Buffer.from("<script>alert(1)</script>")), null);
    await assert.rejects(snapshot([{ id: "missing", url: "blob:expired" }], []), /import it again/);
});

test("two uploads with the same filename retain independent identities", async t => {
    const images = ["a", "b"].map(id => ({
        id, url: "blob:" + id, file: new File([id], "photo.png"),
    }));
    t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
        assert.ok(init.body instanceof File);
        return Response.json({ url: "/api/assets/" + await init.body.text() });
    });
    const result = await snapshot(images, []);
    assert.deepEqual(result.images, [
        { id: "a", url: "/api/assets/a" },
        { id: "b", url: "/api/assets/b" },
    ]);
});
