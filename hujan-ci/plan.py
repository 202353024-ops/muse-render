#!/usr/bin/env python3
"""Plan chunk render 2.5D. Dipanggil workflow render-hujan (job plan).

Sumber mode, urutan prioritas:
  1. env INPUT_MODE (workflow_dispatch), INPUT_START/INPUT_END untuk segmen
  2. render-hujan-request.json di root repo: {"mode":"proof","run":1}
     mode segmen: {"mode":"segmen","run":2,"start":600,"end":839}
     "chunk" opsional: frame per chunk (bawaan 120).

proof dan full sama-sama merender SELURUH frame 1080x1920 (proof utuh,
bisa jadi master bila disetujui); bedanya hanya label mode/release.
Total frame dibaca dari hujan/film.json, bukan ditulis keras di sini.
"""
import json, os, sys

req = {}
if os.path.exists("render-hujan-request.json"):
    req = json.load(open("render-hujan-request.json"))
film = json.load(open("hujan/film.json"))
total = int(film["total"])

mode = (os.environ.get("INPUT_MODE") or req.get("mode") or "proof").strip()
if mode not in ("proof", "full", "segmen"):
    sys.exit(f"mode tidak dikenal: {mode!r} (pilih proof/full/segmen)")

if mode == "segmen":
    start = int(os.environ.get("INPUT_START") or req.get("start", 0))
    end = int(os.environ.get("INPUT_END") or req.get("end", total - 1))
else:
    start, end = 0, total - 1
if not (0 <= start <= end < total):
    sys.exit(f"rentang {start}-{end} di luar film 0-{total - 1}")

chunk = int(req.get("chunk") or os.environ.get("INPUT_CHUNK") or 120)
if chunk < 30:
    sys.exit("chunk minimal 30 frame")

ranges = []
a = start
while a <= end:
    b = min(a + chunk - 1, end)
    ranges.append((a, b))
    a = b + 1

matrix = {"include": [
    {"chunk": i + 1, "start": a, "end": b, "frames": f"{a}-{b}"}
    for i, (a, b) in enumerate(ranges)]}
# Frame pertama tiap chunk sesudah chunk 1 (relatif ke awal segmen),
# untuk still QA sambungan di stitch.
joins = [a - start for a, _ in ranges[1:]]
out = {
    "mode": mode,
    "matrix": json.dumps(matrix),
    "chunks": len(ranges),
    "audio_offset": f"{start / 30:.6f}",
    "total_frames": end - start + 1,
    "joins": ",".join(str(j) for j in joins),
}
print(f"{mode}: frame {start}-{end} ({out['total_frames']} frame), "
      f"{len(ranges)} chunk x maks {chunk}, offset audio {out['audio_offset']} dtk")
for i, (a, b) in enumerate(ranges):
    print(f"  chunk {i + 1}: {a}-{b} ({b - a + 1} frame)")
gh = os.environ.get("GITHUB_OUTPUT")
if gh:
    with open(gh, "a") as f:
        for k, v in out.items():
            f.write(f"{k}={v}\n")
