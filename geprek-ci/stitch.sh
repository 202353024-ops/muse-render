#!/usr/bin/env bash
# Gabung chunk-N.mp4 + mux audio final -> render-<mode>.mp4 (+ copy 720p,
# probe.json, stills.jpg sambungan chunk). Dipakai workflow render-geprek.
#   bash geprek-ci/stitch.sh <mode> <chunks> <audio_offset_dtk> <total_frames> <joins_csv>
set -euo pipefail
trap 'echo "::error::stitch.sh gagal di baris $LINENO (exit $?)"' ERR
MODE=$1; CHUNKS=$2; OFFSET=$3; TOTAL=$4; JOINS=${5:-}
OUT="render-$MODE.mp4"
DUR=$(python3 -c "print(f'{$TOTAL / 30:.6f}')")

ls -lh chunk-*.mp4
for i in $(seq 1 "$CHUNKS"); do
  [ -f "chunk-$i.mp4" ] || { echo "chunk-$i.mp4 hilang"; exit 1; }
  echo "file 'chunk-$i.mp4'"
done > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy silent.mp4

# Audio final dari final.wav proyek (VO+musik+efek, sudah -14 LUFS dari
# mix.py), dikonversi AAC 256k oleh siapkan-paket.py lalu dikirim base64
# karena snapshot push hanya menerima UTF-8.
[ -f geprek/audio.m4a.b64 ] || { echo "geprek/audio.m4a.b64 hilang; paket belum lengkap"; exit 1; }
base64 -d geprek/audio.m4a.b64 > audio.m4a

# -ss sebelum input audio = seek akurat (decode); audio di-encode ulang AAC
# 256k (sama jalur lokal render.mjs) supaya offset segmen tepat dan loudness tidak berubah berarti.
# Tanpa -shortest: jumlah frame video harus persis TOTAL.
ffmpeg -v error -y -i silent.mp4 -ss "$OFFSET" -i audio.m4a \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -ar 48000 \
  -t "$DUR" -movflags +faststart "$OUT"

FR=$(ffprobe -v error -count_frames -select_streams v:0 \
  -show_entries stream=nb_read_frames -of csv=p=0 "$OUT" | tr -dc '0-9')
echo "$OUT: $FR frame (target $TOTAL), $(stat -c%s "$OUT") byte"
[ "$FR" -eq "$TOTAL" ] || { echo "JUMLAH FRAME AKHIR SALAH: $FR != $TOTAL"; exit 1; }

# Copy ringan WhatsApp 720x1280 (target <=18 MB).
ffmpeg -v error -y -i "$OUT" -vf 'scale=720:1280' \
  -c:v libx264 -preset veryfast -crf 24 -c:a aac -b:a 128k \
  -movflags +faststart "render-$MODE-720p.mp4"
echo "render-$MODE-720p.mp4: $(stat -c%s "render-$MODE-720p.mp4") byte"

ffprobe -v error -count_frames \
  -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_read_frames,sample_rate \
  -show_entries format=duration,size -of json "$OUT" > probe.json

# --- QA di workflow: keras untuk frame/resolusi/fps/durasi/audio,
# --- laporan (qa.json + log) untuk loudness/black/freeze.
python3 - "$OUT" "$TOTAL" <<'PY'
import json, re, subprocess, sys
out, total = sys.argv[1], int(sys.argv[2])
probe = json.load(open("probe.json"))
v = next(s for s in probe["streams"] if s["codec_type"] == "video")
a = [s for s in probe["streams"] if s["codec_type"] == "audio"]
dur = float(probe["format"]["duration"])
qa = {"file": out, "frames": int(v["nb_read_frames"]), "target_frames": total,
      "width": v["width"], "height": v["height"], "fps": v["r_frame_rate"],
      "duration_s": dur, "target_duration_s": total / 30,
      "audio_streams": len(a)}
gagal = []
if qa["frames"] != total: gagal.append(f"frame {qa['frames']} != {total}")
if (v["width"], v["height"]) != (1080, 1920): gagal.append(f"resolusi {v['width']}x{v['height']} != 1080x1920")
if v["r_frame_rate"] != "30/1": gagal.append(f"fps {v['r_frame_rate']} != 30/1")
if abs(dur - total / 30) > 0.15: gagal.append(f"durasi {dur:.3f} != {total/30:.3f} dtk")
if not a: gagal.append("tidak ada stream audio")

def jalan(args):
    return subprocess.run(args, capture_output=True, text=True).stderr
ebur = jalan(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128=peak=true",
              "-f", "null", "-"])
m = re.findall(r"I:\s+(-?[\d.]+) LUFS", ebur)
qa["loudness_lufs"] = float(m[-1]) if m else None
black = jalan(["ffmpeg", "-hide_banner", "-i", out, "-vf",
               "blackdetect=d=0.5:pix_th=0.10", "-an", "-f", "null", "-"])
qa["black_segments"] = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", black)
freeze = jalan(["ffmpeg", "-hide_banner", "-i", out, "-vf",
                "freezedetect=n=-60dB:d=1.0", "-an", "-f", "null", "-"])
qa["freeze_starts"] = re.findall(r"freeze_start: ([\d.]+)", freeze)
qa["gagal"] = gagal
json.dump(qa, open("qa.json", "w"), indent=1)
print("QA:", json.dumps(qa))
if qa["loudness_lufs"] is not None and not (-16.5 <= qa["loudness_lufs"] <= -11.5):
    print(f"::warning::loudness {qa['loudness_lufs']} LUFS di luar -16.5..-11.5 (target -14)")
if qa["black_segments"]:
    print(f"::warning::segmen hitam >=0.5 dtk: {qa['black_segments']}")
if gagal:
    sys.exit("QA GAGAL: " + "; ".join(gagal))
print("QA keras lolos: frame/resolusi/fps/durasi/audio persis target")
PY

# Stills QA: frame sebelum+sesudah tiap sambungan chunk (atau 3 titik umum).
python3 - "$JOINS" "$TOTAL" <<'PY' > stills-filter.txt
import sys
joins = [int(x) for x in sys.argv[1].split(",") if x.strip()]
total = int(sys.argv[2])
pts = []
for j in joins:
    pts += [j - 1, j]
if not pts:
    pts = [10, total // 2, max(0, total - 10)]
pts = sorted({p for p in pts if 0 <= p < total})[:56]  # 27 chunk = 26 sambungan x2 = 52 titik, semua tercover
sel = "+".join(rf"eq(n\,{p})" for p in pts)
cols = min(len(pts), 8)
rows = (len(pts) + cols - 1) // cols
print(f"select='{sel}',scale=270:480,tile={cols}x{rows}")
PY
ffmpeg -v error -y -i "$OUT" -vf "$(cat stills-filter.txt)" \
  -frames:v 1 stills.jpg || true
ls -lh "$OUT" "render-$MODE-720p.mp4" probe.json qa.json stills.jpg
