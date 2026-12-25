# muse-render

Render farm pribadi berbasis GitHub Actions untuk proyek video Remotion
(1080x1920, 30 fps). Render dipecah menjadi chunk paralel (matrix job),
lalu digabung (stitch) dan di-mux audio menjadi satu MP4 artifact.

## Menjalankan

- Manual: tab **Actions** -> workflow **render** -> **Run workflow** ->
  pilih mode `proof` (4 chunk x 90 frame) atau `full` (12 chunk, 2745 frame).
- Otomatis: ubah `render-request.json` (`{"mode": "proof"}` atau
  `{"mode": "full"}`) dan push; workflow berjalan sesuai mode tersebut.

Hasil akhir tersedia sebagai artifact `render-proof` / `render-full`
(retensi 7 hari) pada halaman run workflow.

## Catatan

- Runner GitHub tidak memiliki GPU; render berjalan di CPU
  (SwiftShader) dan kecepatannya datang dari paralelisme chunk.
- Audio disimpan sebagai `audio/mix.m4a.b64` (base64) agar bisa ikut
  snapshot teks; workflow men-decode-nya saat stitch.
- Repo ini publik: kode, aset, dan artifact terlihat siapa saja.
  Jangan taruh token atau data pribadi di sini.
