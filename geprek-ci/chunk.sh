#!/usr/bin/env bash
# Render satu chunk frame 2.5D lalu encode jadi chunk-N.mp4 (bisu).
# Dipakai workflow render-geprek; logika di sini (ikut ter-push) supaya
# perbaikan tidak perlu menempel ulang workflow.
#   bash geprek-ci/chunk.sh <chunk> <start> <end>
# Env: JENDELA (Chrome bersamaan, bawaan 2), CHROME (lokasi Chrome),
#      DRY_RUN=1 hanya mencetak perintah.
set -euo pipefail
trap 'echo "::error::chunk.sh gagal di baris $LINENO (exit $?), frame jadi $(find geprek/frame -name "*.jpg" 2>/dev/null | wc -l)"' ERR
CHUNK=$1; START=$2; END=$3
JENDELA=${JENDELA:-1}
N=$((END - START + 1))
run() { if [ "${DRY_RUN:-}" = 1 ]; then echo "+ $*"; else "$@"; fi; }

# --- decode aset biner (snapshot push hanya menerima UTF-8) ---
if [ "${DRY_RUN:-}" != 1 ]; then
  while IFS= read -r -d '' f; do base64 -d "$f" > "${f%.b64}"; done \
    < <(find geprek -name '*.b64' -print0)
  # Subtitle menempel di mesin lewat web/subs.json; kalau hilang render
  # tetap jalan TANPA subtitle, jadi gagalkan keras di sini.
  python3 - <<'PY'
import json, sys
try:
    s = json.load(open("geprek/web/subs.json"))
except Exception as e:
    sys.exit(f"geprek/web/subs.json tidak terbaca ({e}); jalankan tools/subs.py sebelum push")
if not s:
    sys.exit("geprek/web/subs.json kosong; subtitle tidak akan menempel")
print(f"subtitle: {len(s)} baris, sampai {s[-1][1]} dtk")
PY
  test -f geprek/film.json || { echo "geprek/film.json hilang"; exit 1; }
  command -v ffmpeg >/dev/null || { echo "ffmpeg tidak ada di runner"; exit 1; }
  if [ -z "${CHROME:-}" ]; then
    CHROME=$(command -v google-chrome || command -v google-chrome-stable \
      || command -v chromium || command -v chromium-browser || true)
  fi
  [ -n "${CHROME:-}" ] && [ -x "$CHROME" ] || { echo "Chrome tidak ditemukan (CHROME=${CHROME:-})"; exit 1; }
  export CHROME
  echo "Chrome: $CHROME ($("$CHROME" --version 2>/dev/null || echo '?'))"
  echo "Node: $(node --version) | ffmpeg: $(ffmpeg -version | head -1)"
fi

# --- render frame JPG 1080x1920 (subtitle sudah menempel) ---
# --rentang: render.mjs hanya menggambar frame rentang itu ke geprek/frame/.
# Mesin baru (director/rig/lighting/smooth-tools) ikut lewat geprek/web/;
# gerbang low-poly render.mjs aktif di chunk (tanpa --tetap): chunk gagal
# keras bila masih ada benda low poly, jadi QC lokal wajib lolos sebelum push.
# tidak menyusun video. Di Linux ia memakai SwiftShader (CPU), sama seperti VM.
cd geprek
# Render bisa dilanjutkan: frame yang sudah jadi dilewati. Coba sampai 3x
# (Chrome SwiftShader kadang mati di tengah; percobaan berikut melanjutkan).
BERHASIL=0
for percobaan in 1 2 3; do
  echo "percobaan render $percobaan/3 (jendela $JENDELA)"
  if [ "${DRY_RUN:-}" = 1 ]; then run node render.mjs --rentang "$START-$END" --jendela "$JENDELA"; BERHASIL=1; break; fi
  if node render.mjs --rentang "$START-$END" --jendela "$JENDELA" 2>&1 | tee "../render-chunk-$CHUNK.log"; then BERHASIL=1; break; fi
  echo "::notice::percobaan $percobaan chunk $CHUNK gagal, frame jadi $(find frame -name '*.jpg' 2>/dev/null | wc -l) dari $N, log: $(tail -3 ../render-chunk-$CHUNK.log 2>/dev/null | tr '\n' ' ' | cut -c1-500)"
done
cd ..
if [ "$BERHASIL" != 1 ]; then
  echo "::error::render chunk $CHUNK gagal 3x, frame jadi $(find geprek/frame -name '*.jpg' 2>/dev/null | wc -l)/$N. Log terakhir: $(tail -5 render-chunk-$CHUNK.log 2>/dev/null | tr '\n' ' ' | cut -c1-800)"
  exit 1
fi

if [ "${DRY_RUN:-}" != 1 ]; then
  GOT=$(find geprek/frame -name '*.jpg' | wc -l)
  echo "::notice::chunk $CHUNK frame jadi $GOT dari $N"
  [ "$GOT" -eq "$N" ] || { echo "JUMLAH FRAME SALAH: $GOT != $N"; exit 1; }
  for f in "$START" "$END"; do
    printf -v p 'geprek/frame/%04d.jpg' "$f"
    [ -f "$p" ] || { echo "frame ujung hilang: $p"; exit 1; }
  done
fi

# --- encode chunk bisu; konversi warna sama persis dengan render.mjs video() ---
if [ "${DRY_RUN:-}" = 1 ]; then run ffmpeg -v error -y -framerate 30 -start_number "$START" -i geprek/frame/%04d.jpg -frames:v "$N" "chunk-$CHUNK.mp4";
elif ! ffmpeg -y -framerate 30 -start_number "$START" \
  -i geprek/frame/%04d.jpg -frames:v "$N" \
  -vf 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p' \
  -c:v libx264 -preset veryfast -crf 18 \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -video_track_timescale 30000 "chunk-$CHUNK.mp4" > "encode-chunk-$CHUNK.log" 2>&1; then
  echo "::error::encode chunk $CHUNK gagal: $(tail -8 encode-chunk-$CHUNK.log | tr '\n' ' ' | cut -c1-900)"
  exit 1
fi
echo "::notice::chunk $CHUNK encode selesai $(stat -c%s chunk-$CHUNK.mp4 2>/dev/null) byte"

if [ "${DRY_RUN:-}" != 1 ]; then
  FR=$(ffprobe -v error -count_frames -select_streams v:0 \
    -show_entries stream=nb_read_frames -of csv=p=0 "chunk-$CHUNK.mp4" | tr -dc '0-9')
  echo "::notice::chunk-$CHUNK.mp4 terverifikasi $FR frame dari $N, $(stat -c%s "chunk-$CHUNK.mp4") byte"
  [ "$FR" = "$N" ] || { echo "::error::FRAME CHUNK SALAH: [$FR] != $N"; exit 1; }
fi
