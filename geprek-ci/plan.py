#!/usr/bin/env python3
"""Plan chunk render 2.5D. Dipanggil workflow render-geprek (job plan).

Sumber mode, urutan prioritas:
  1. env INPUT_MODE (workflow_dispatch), INPUT_START/INPUT_END untuk segmen
  2. render-geprek-request.json di root repo: {"mode":"proof","run":1,"chunks":27}
     mode segmen: {"mode":"segmen","run":2,"start":600,"end":839,"chunks":4}
     "chunks" = jumlah chunk paralel (bawaan 27); "chunk" lama (frame per
     chunk) tetap diterima dan diubah jadi jumlah chunk.

Chunk dibagi SEIMBANG: ukuran antar-chunk beda paling banyak 1 frame, jadi
tidak ada chunk ekor kecil / chunk raksasa yang menentukan waktu total.
Proof film ini: 1.615 frame / 27 chunk = 22 chunk x 60 + 5 chunk x 59.

proof dan full sama-sama merender SELURUH frame 1080x1920 (proof utuh,
bisa jadi master bila disetujui); bedanya hanya label mode/release.
Total frame dibaca dari geprek/film.json, bukan ditulis keras di sini.
"""
import json, math, os, sys

req = {}
if os.path.exists("render-geprek-request.json"):
    req = json.load(open("render-geprek-request.json"))
film = json.load(open("geprek/film.json"))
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
n_frames = end - start + 1

n_chunks = int(os.environ.get("INPUT_CHUNKS") or req.get("chunks") or 0)
if not n_chunks and req.get("chunk"):
    n_chunks = math.ceil(n_frames / int(req["chunk"]))
if not n_chunks:
    n_chunks = 27 if mode != "segmen" else max(1, math.ceil(n_frames / 60))
n_chunks = max(1, min(n_chunks, n_frames))
if n_frames / n_chunks < 30 and mode != "segmen":
    sys.exit(f"chunk terlalu kecil: {n_frames} frame / {n_chunks} chunk")

# Bagi seimbang: sisa frame disebar satu-satu ke chunk-chunk awal.
base, sisa = divmod(n_frames, n_chunks)
ranges, a = [], start
for i in range(n_chunks):
    ukuran = base + (1 if i < sisa else 0)
    ranges.append((a, a + ukuran - 1))
    a += ukuran
assert a == end + 1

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
    "total_frames": n_frames,
    "joins": ",".join(str(j) for j in joins),
}
print(f"{mode}: frame {start}-{end} ({n_frames} frame), "
      f"{len(ranges)} chunk seimbang {base}-{base + (1 if sisa else 0)} frame, "
      f"offset audio {out['audio_offset']} dtk")
for i, (a, b) in enumerate(ranges):
    print(f"  chunk {i + 1}: {a}-{b} ({b - a + 1} frame)")
gh = os.environ.get("GITHUB_OUTPUT")
if gh:
    with open(gh, "a") as f:
        for k, v in out.items():
            f.write(f"{k}={v}\n")
