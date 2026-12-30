# Cipung
## Build di Windows
Butuh Node 22, Rust (rustup), Microsoft C++ Build Tools ("Desktop development with C++").

    npm install
    npm run tauri dev                      # coba dulu
    npm run tauri build -- --no-bundle     # hasil: src-tauri/target/release/cipung.exe

## Tanpa install apa-apa
Upload isi folder ini (termasuk .github) ke repo GitHub, buka tab Actions, tunggu "build-exe", download artifact "cipung-portable".

## Pakai
- Klik kanan ikon Cipung di system tray: Atur pengingat / Keluar.
- Saat santai, Cipung tembus klik. Saat ada pengingat, klik "Udah" atau "Tunda 5 menit".
- Exe portable butuh WebView2 (bawaan Windows 11 dan umumnya Windows 10).
- Data pengingat disimpan di %LOCALAPPDATA%, tidak ikut pindah bersama exe.
- Pengingat hanya jalan selama Cipung terbuka.
