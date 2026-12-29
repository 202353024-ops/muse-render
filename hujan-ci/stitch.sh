#!/usr/bin/env bash
# Gabung chunk-N.mp4 + mux audio final -> render-<mode>.mp4 (+ copy 720p,
# probe.json, stills.jpg sambungan chunk). Dipakai workflow render-hujan.
#   bash hujan-ci/stitch.sh <mode> <chunks> <audio_offset_dtk> <total_frames> <joins_csv>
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

# Audio final (VO+musik+efek, sudah -14 LUFS dari mix.py) dikirim base64
# karena snapshot push hanya menerima UTF-8.
[ -f hujan/audio.m4a.b64 ] || { echo "hujan/audio.m4a.b64 hilang; paket belum lengkap"; exit 1; }
base64 -d hujan/audio.m4a.b64 > audio.m4a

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

ffprobe -v error -count_frames -select_streams v:0 \
  -show_entries stream=width,height,r_frame_rate,nb_read_frames,codec_name \
  -show_entries format=duration,size -of json "$OUT" > probe.json
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 \
  | grep -A2 'Integrated loudness' || true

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
pts = sorted({p for p in pts if 0 <= p < total})[:48]  # chunk 60 = 22 sambungan, semua tercover
sel = "+".join(rf"eq(n\,{p})" for p in pts)
cols = min(len(pts), 8)
rows = (len(pts) + cols - 1) // cols
print(f"select='{sel}',scale=270:480,tile={cols}x{rows}")
PY
ffmpeg -v error -y -i "$OUT" -vf "$(cat stills-filter.txt)" \
  -frames:v 1 stills.jpg || true
ls -lh "$OUT" "render-$MODE-720p.mp4" probe.json stills.jpg
