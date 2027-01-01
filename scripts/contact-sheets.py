"""Draw matched planning diagrams and synthetic upload fixtures. Requires Pillow."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

work = Path(".automosaic")
evidence = Path("docs/evidence")
evidence.mkdir(exist_ok=True)
reports = json.loads((work / "benchmark.json").read_text())
palettes = [
    ("#f8ba75", "#df7044", "#913858", "#341f42"),
    ("#78d3da", "#2588a9", "#155575", "#09273b"),
    ("#c5d4f7", "#8f87c0", "#655395", "#28245c"),
    ("#ebe7be", "#91b694", "#467c76", "#17404b"),
    ("#fca69a", "#e66578", "#ac4479", "#472d60"),
]


def art(img):
    w, h, k = img["width"], img["height"], int(img["id"].split("_")[0])
    x, y = [round(size * img["focalPoint"][axis] / 100) for size, axis in [(w, "x"), (h, "y")]]
    sky, *hills = palettes[(k - 1) % len(palettes)]
    photo = Image.new("RGB", (w, h), sky)
    d = ImageDraw.Draw(photo)
    for i, color in enumerate(hills):
        d.polygon([(0, h), (0, h * (.35 + .18 * i)), (w * (.21 + .05 * i), h * (.49 + .2 * i)),
                   (w * (.43 + .16 * i), h * (.2 + .23 * i)), (w, h * (.46 + .15 * i)), (w, h)], color)
    r = round(min(w, h) * .08)
    d.ellipse((x-r, y-r, x+r, y+r), "#fff6c3")
    d.text((x, y), str(k), "#171524", font=ImageFont.load_default(size=r), anchor="mm")
    return photo


for i, placement in enumerate(sum(reports["Mixed"]["after"]["placements"], [])[:9]):
    art(placement["img"]).save(work / f"photo-{i+1}.png")

for name, report in reports.items():
    columns = 3
    sheet = Image.new("RGB", (3 * 400 + 32, 2 * 305 + 16), "#15151a")
    draw = ImageDraw.Draw(sheet)
    for row, key in enumerate(["before", "after"]):
        label = "Roadmap" if not row else "Planned"
        stats = report[key]["stats"]
        top = row * 305
        draw.text((24, top + 15), f"{name}    /    {label}     ·     {stats['retained']}% retained     ·     {stats['uses']} placements",
                  "white", font=ImageFont.load_default(size=22))
        for col, slide in enumerate(report[key]["placements"][:columns]):
            canvas = Image.new("RGB", (1920, 1080))
            for item in slide:
                tile = item["tile"]
                pos = [v / 100 for v in item["position"]]
                size = (round(tile["width"]), round(tile["height"]))
                photo = ImageOps.fit(art(item["img"]), size, centering=pos)
                canvas.paste(photo, (round(tile["x"]), round(tile["y"])))
            sheet.paste(canvas.resize((384, 216)), (24 + 400 * col, top + 58))
    sheet.crop((0, 0, 32 + 400 * min(columns, max(len(x["placements"]) for x in report.values())), 608)).save(evidence / f"{name}.png")
