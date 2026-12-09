# Status Paritas dan Kesiapan Publish — Standupindo Serang

**Status keputusan: 🟥 HOLD — belum siap publish.**  
**Snapshot: 26 November 2026.** Dokumen ini merangkum bukti yang tersedia saat audit. Jangan menganggap item “pernah dilakukan” sebagai bukti kondisi terbaru jika tabel menyebut perlu verifikasi ulang.

## Legenda warna

- **🟩 Aman/terverifikasi** — langkah atau pemeriksaan sudah dilakukan, dengan batasan yang disebutkan.
- **🟨 Perlu konfigurasi atau pengujian** — pekerjaan yang harus disiapkan sebelum publish.
- **🟥 Belum selesai atau blocker** — jangan lanjut ke publish sebelum dibereskan.

## Ringkasan tindakan

- 🟩 **Sudah aman:** project frontend Serang terarah ke Supabase Serang; ledger migration Serang cocok; pemeriksaan RLS dan build lokal pernah lulus; perbaikan jadwal Serang Sharing sudah diuji.
- 🟨 **Perlu konfigurasi:** Midtrans, Resend, ticket-access, Web Push/Vault, serta pemeriksaan ulang Storage dan 11 Edge Functions.
- 🟥 **Blocker publish:** belum ada akses pembanding database live Cilegon; data demo Cilegon masih ada di database Serang; staging/clean migration belum lulus; domain dan target hosting belum terverifikasi; seluruh role belum lulus uji; frontend belum dirilis.

## Patokan yang tidak boleh berubah

Standupindo Cilegon adalah **master perilaku dan fitur**. Serang harus memiliki fitur, alur, role, proteksi, database, dan hasil interaksi yang sama. Perbedaan yang dibolehkan hanya identitas Serang dan data operasional Serang.

Target ini belum dapat dinyatakan tercapai hanya dari kesamaan source code. Perbandingan database production Cilegon belum bisa dilakukan karena project live Cilegon tidak tersedia pada sesi Supabase. Data demo Cilegon juga masih ditemukan di database Serang. Karena itu, **jangan publish atau menyebut Serang replika 1:1 sampai seluruh gerbang pada dokumen ini lulus**.

## Ringkasan kondisi saat ini

| Area | Kondisi yang diketahui | Status |
| --- | --- | --- |
| Source code | HEAD Serang pernah dicocokkan dengan commit Cilegon `a242c0afe11eda642f971fe9415416abeb048b8d`; workspace Serang memiliki banyak perubahan lokal, termasuk perubahan branding dan beberapa perubahan fitur/akses. | 🟥 **Bekukan branch dan review diff sebelum rilis** |
| Supabase Serang | Project yang terhubung adalah Serang. Audit terakhir mencatat 139 migration lokal cocok dengan ledger remote Serang. | 🟩 **Ledger cocok**; ini bukan bukti schema sama dengan Cilegon |
| Supabase Cilegon | Tidak terhubung/tersedia untuk inspeksi live. | 🟥 **BLOCKER** untuk klaim paritas database 1:1 |
| Schema Serang | Snapshot read-only: 50/50 tabel public mengaktifkan RLS, 596 kolom, 274 constraint, 147 index, 110 policy public, 61 function, 17 trigger; 4 bucket dan 12 policy Storage. | 🟨 Sudah diinventarisasi; **perlu dibandingkan** dengan Cilegon live |
| Migration | Serang memiliki 139 file; manifest Cilegon yang dibandingkan memiliki 130. Ada migration tambahan Serang untuk beberapa kebutuhan akses/fungsi dan satu versi migration Cilegon diganti versinya di Serang. | 🟥 **Perlu rekonsiliasi** object dan dampaknya; jangan menghapus histori secara manual |
| Edge Functions | 11 function Serang tercatat aktif pada audit sebelumnya. | 🟨 **Cek ulang** status sebelum release; live Cilegon belum dibandingkan |
| Data terpisah | Database Serang masih berisi 2 event dan 3 Open Mic berlokasi “Cilegon”, seluruhnya published; ditemukan pula 1 akun Auth berdomain Cilegon. | 🟥 **BLOCKER** — jangan hapus sebelum backup, inventaris dependensi, dan persetujuan daftar data |
| Role | Guard/navigasi dan sejumlah perbaikan Admin sudah diperiksa. Tes end-to-end untuk semua role di Cilegon dan Serang belum lengkap. | 🟥 **Matriks role belum lulus** |
| Integrasi | Status Midtrans, Resend/domain, secrets ticketing, dan push/Vault di bawah berasal dari catatan konfigurasi terakhir; harus diverifikasi ulang. | 🟨 **Perlu konfigurasi/verifikasi** sebelum production |
| Domain/hosting | Domain produksi `standupindoserang.com` sudah mengarah ke IP DNS yang aktif dan dapat dipakai sebagai target domain. Sertifikat TLS serta konfigurasi project hosting/Vercel tetap perlu diverifikasi saat deployment. | 🟨 **Perlu verifikasi deployment** |
| Frontend | Typecheck, ESLint terpilih, dan build terakhir berhasil. Build memberi peringatan chunk Admin di atas 500 kB. Banyak perubahan lokal/uncommitted masih ada. | 🟩 Build lulus; 🟥 **belum menjadi release aman** |
| Publish | Tidak ada deployment frontend yang diverifikasi. | 🟥 **BELUM PUBLISH** |

## Apa yang sudah dilakukan

### 1. Source dan konfigurasi dasar

- 🟩 Repository Cilegon dipakai sebagai acuan source code; commit pembanding terakhir yang tercatat adalah `a242c0afe11eda642f971fe9415416abeb048b8d`.
- 🟩 Konfigurasi lokal `.env`/`.env.local` sebelumnya diperiksa secara aman: koneksi frontend mengarah ke project Serang, bukan project Cilegon. Nilai key tidak dicatat di dokumen ini.
- 🟩 Branding, nama, aset, warna, copy, dan beberapa URL telah disesuaikan untuk Serang.
- 🟥 Perubahan pada workspace **belum boleh dianggap sebagai release**: worktree memuat perubahan lokal dan file untracked lain, sehingga jangan melakukan `git push` terhadap seluruh workspace tanpa memilah dan mereview semua perubahan.

### 2. Database dan migration Serang

- 🟩 `supabase db push` ke project Serang pernah berhasil; audit berikutnya mencocokkan 139 versi migration lokal dengan ledger remote Serang.
- 🟩 Audit struktur Serang dilakukan read-only. Temuan angka pada tabel ringkasan di atas merupakan fingerprint Serang, bukan bukti kesamaan dengan Cilegon.
- 🟩 Perbaikan grant/RPC untuk akses Admin, profil Member melalui Edge Function, scope Admin, dan akses Admin Penuh ke fitur tiket pernah diterapkan/ditinjau pada pekerjaan sebelumnya.
- 🟥 Migration tambahan Serang tidak boleh dihapus atau diganti hanya supaya jumlah filenya sama dengan Cilegon. Sebagian dibuat karena masalah akses nyata di Serang. Bandingkan object, privilege, RLS, dan hasil perilakunya dengan Cilegon live terlebih dahulu.
- 🟥 Database lokal/container belum terbukti berhasil dibangun dari nol dengan `supabase db reset`. Ledger remote yang cocok tidak menggantikan uji clean database.

### 3. Akses role dan alur Admin

Model role yang harus dipertahankan:

1. Admin Penuh.
2. Admin Open Mic.
3. Admin Tiket.
4. Admin Event.
5. Admin QR Scanner.
6. Member.

- 🟩 Guard login Member dan guard akses langsung halaman Admin/Tiket/QR pernah diselaraskan atau ditinjau terhadap source Cilegon.
- 🟥 Validasi sistematis terhadap navigasi, URL langsung, API/Edge Functions, RLS, Storage, dan seluruh tindakan tiap role **belum lengkap untuk kedua project**.

### 4. Serang Sharing — perubahan terbaru

- 🟩 Penyebab label hari Rabu ditemukan: query Home tidak mengambil `date_override`, sehingga fungsi jadwal memakai default Rabu meskipun data menyimpan hari pilihan.
- 🟩 Query Home diperbaiki untuk menyertakan `date_override`. Uji fungsi pada tanggal yang tersimpan menghasilkan **30 November 2026 — Senin**.
- 🟩 Label menu Admin diubah menjadi **Jadwal Serang Sharing** dan judul di Home menjadi **SERANG SHARING**.
- 🟩 Jadwal aktif di Supabase diperbarui judulnya menjadi **SERANG SHARING**; tanggal 30 November, `date_override`, waktu, dan status publikasi tetap.
- 🟩 Warna teks **Buka lokasi di Maps** diubah menjadi gelap agar terbaca pada tombol kuning.
- 🟩 Perubahan frontend ini lulus typecheck, ESLint untuk file terkait, dan build. 🟥 **Belum dideploy.**

### 5. Edge Functions dan integrasi

Catatan konfigurasi terakhir menyebut 11 Edge Functions Serang aktif. Status function dan secret harus diperiksa ulang sebelum release, terutama:

| Integrasi | Status terakhir yang tercatat | Yang masih diperlukan sebelum menyatakan siap |
| --- | --- | --- |
| Midtrans | 🟨 Belum terkonfirmasi siap production. | Konfigurasi secret merchant Serang, merchant ID yang benar, URL webhook, dan uji sandbox sampai callback/status transaksi tervalidasi. |
| Email/Resend | 🟨 API key, domain pengirim terverifikasi, dan `PUBLIC_SITE_URL` belum terkonfirmasi lengkap. | Konfirmasi domain Serang, verifikasi sender, isi secret pada Supabase, lalu lakukan email uji dari staging. |
| Akses kode tiket | 🟨 Tiga secret ticket-access tercatat belum dikonfigurasi. | Buat secret kuat dan unik untuk project Serang; simpan hanya di Supabase Secrets, lalu uji rate-limit/enkripsi/verifikasi. |
| Web Push | 🟨 VAPID dan secret terkait pernah disetel; uji end-to-end dan nilai Vault untuk job otomatis masih tertunda. | Uji subscribe/push pada perangkat uji; konfigurasi URL project dan service-role key di Vault; aktifkan job hanya setelah endpoint dan secret terbukti benar. |
| Storage | 🟨 4 bucket dan 12 policy tercatat di Serang. | Cocokkan bucket/policy live dengan Cilegon dan uji upload/read/delete per role. |

Jangan menaruh `service_role`, Resend, Midtrans, VAPID private key, webhook secret, atau secret lain di `VITE_*`, frontend, dokumen ini, chat, atau Git.

## Yang belum selesai dan tidak boleh dilewati

1. 🟥 **Belum ada pembandingan live Cilegon.** Minta akses read-only yang sah atau export schema/function/policy dari project Cilegon. Tanpa bukti tersebut, kesamaan database dan konfigurasi backend tidak dapat diklaim.
2. 🟥 **Data Serang masih tercampur dengan seed Cilegon.** Ada 2 event, 3 Open Mic published berlokasi Cilegon, dan 1 akun Auth berdomain Cilegon. Runbook lama menyebut data demo ini pernah dipertahankan. Instruksi sekarang mengharuskan data terpisah, jadi status lama tidak boleh dipakai sebagai alasan mengabaikan temuan.
3. 🟥 **Jangan menghapus/menonaktifkan data secara massal.** Sebelum cleanup: backup database, inventarisasi ID dan foreign-key/dependensi tiket/pendaftaran/Storage/Auth, tentukan data Serang yang harus dipertahankan, buat daftar perubahan yang disetujui, uji pada staging, baru jadwalkan perubahan production.
4. 🟥 **Belum ada bukti clean migration build.** Perlu staging kosong dan migration canonical/urutan yang diuji. Jangan menjalankan semua file historis secara manual atau mengedit migration production yang sudah tercatat.
5. 🟥 **Belum semua role dan fitur diuji end-to-end.** Tes visual saja tidak cukup; API, RLS, Edge Functions, Storage, dan URL langsung harus ikut dites.
6. 🟥 **Domain belum dikonfirmasi.** Jangan menebak domain dari alamat email. Sitemap directive di `public/robots.txt` belum dapat diisi dengan URL production yang terverifikasi.
7. 🟨 **Integrasi eksternal perlu konfigurasi dan uji.** Midtrans, Resend, ticket-access, Web Push/Vault, DNS, Auth redirect, dan email/ticket URL perlu diverifikasi dengan akun/secret Serang.
8. 🟥 **Frontend belum dirilis.** Vercel CLI tidak tersedia; target hosting dan pemicu deploy belum terverifikasi. Jangan push seluruh workspace yang dirty.
9. 🟨 **Quality gate penuh belum tuntas.** Build, typecheck, dan ESLint terpilih lulus; jalankan juga `npm run lint` penuh di branch release.

## Urutan kerja dari kondisi sekarang sampai publish

Jalankan berurutan. Jika sebuah gerbang gagal, berhenti pada tahap itu—jangan lanjut ke production.

### 🟥 Gerbang 1 — Bekukan source Cilegon sebagai master

- Sepakati commit Cilegon yang menjadi master dan catat hash-nya.
- Pastikan semua perubahan aplikasi yang dibutuhkan Serang dibuat dari versi master itu.
- Review diff dengan kategori: **fitur/perilaku**, **branding/identitas**, **data/config**, dan **perbaikan khusus Serang**.
- Semua perbedaan non-branding harus punya alasan, bukti perilaku yang sama, dan tes. Jangan samakan jumlah file saja.
- Pindahkan hanya perubahan yang sudah disetujui ke branch release bersih. Jangan menyertakan perubahan workspace lain yang tidak terkait.

**Lulus bila:** diff release diketahui seluruhnya, perubahan fitur sama dengan master, dan perubahan wilayah dibatasi pada identitas/konfigurasi Serang yang sah.

### 🟥 Gerbang 2 — Dapatkan bukti Cilegon dan inventaris dua database

- Hubungkan teknisi dengan akses **read-only** ke project Cilegon atau minta export schema yang dibuat dari sumber resmi.
- Bandingkan tabel/kolom/tipe, PK/FK/constraint/index, function/RPC, trigger, grants, RLS/policy, extension, Storage bucket/policy, scheduler, Edge Functions, dan konfigurasi Auth.
- Catat selisih per object beserta dampak ke setiap fitur. Jangan menganggap migration repository sama dengan kondisi live.
- Periksa target Supabase frontend dan function; pastikan Serang hanya mengarah ke project Serang.

**Lulus bila:** semua selisih memiliki keputusan teruji; tidak ada backend parity yang hanya diasumsikan.

### 🟥 Gerbang 3 — Amankan data dan pisahkan demo lama

- Ambil backup/point-in-time snapshot Serang dan pastikan prosedur restore tersedia.
- Identifikasi akun demo, 2 event, 3 Open Mic, profil Komika dan semua record turunan/Storage yang berasal dari seed Cilegon.
- Tentukan dengan pemilik data record mana yang harus dihapus, diubah menjadi data Serang, atau disimpan terisolasi sebagai arsip. **Jangan mengubah data hanya berdasarkan label kota tanpa pemeriksaan.**
- Uji rencana pada staging copy. Gunakan transaksi/daftar ID eksplisit dan verifikasi record terkait sebelum dan sesudah.
- Buat Admin Penuh Serang melalui Auth dengan email/password Serang. Rotasi/nonaktifkan akun demo Cilegon hanya setelah pemilik mengonfirmasi tidak ada ketergantungan.

**Lulus bila:** database Serang hanya berisi data Serang yang disetujui; tidak ada akun/credential/data operasional Cilegon yang dapat digunakan atau tampil di Serang.

### 🟥 Gerbang 4 — Validasi schema/migration dari database kosong

- Buat Supabase staging baru atau resettable yang tidak berisi data production.
- Susun paket migration canonical berdasarkan schema yang telah dibandingkan; pastikan seluruh fitur pada commit release didukung.
- Jangan menghapus, mengganti nama, atau mengedit migration historis yang sudah tercatat di production. Perbaikan production dilakukan dengan migration baru dan review.
- Jalankan reset/apply dari database kosong. Verifikasi urutan dependency dan hasil object.
- Uji grants dan RLS dengan anon, Member, dan tiap role Admin. Uji Storage dan function dengan JWT role yang benar.
- Ambil fingerprint staging dan cocokkan dengan hasil target Serang serta object Cilegon yang relevan.

**Lulus bila:** clean setup berhasil; tidak ada SQL manual tersembunyi; semua role mendapat akses tepat dan tidak lebih.

### 🟨 Gerbang 5 — Konfigurasi domain, Auth, hosting, dan secrets

- Konfirmasi domain production Serang yang dimiliki/dikelola pengelola; siapkan DNS dan HTTPS.
- Atur Supabase Auth Site URL dan redirect URLs untuk preview serta production yang benar.
- Set `PUBLIC_SITE_URL` hanya setelah URL production/preview terverifikasi.
- Lengkapi Resend, Midtrans, ticket-access, VAPID/Web Push, dan Vault sesuai fitur yang benar-benar akan diaktifkan. Gunakan credential Serang yang unik.
- Pastikan job/scheduler tidak aktif sebelum function, secret, dan endpoint diuji.
- Set environment hosting hanya dengan nilai publik yang diperlukan frontend: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, dan (jika push aktif) `VITE_VAPID_PUBLIC_KEY`.
- Pastikan tidak ada URL Supabase, email, sender, callback, logo, atau kontak Cilegon yang masih dipakai sebagai fallback aktif.
- Domain resmi saat ini masih 🟥 blocker; jangan isi setting dengan domain tebakan.

**Lulus bila:** semua konfigurasi mengarah ke layanan Serang, domain/redirect benar, dan tidak ada secret server di bundle frontend.

### 🟥 Gerbang 6 — Uji parity per role dan fitur

Uji pada staging, desktop dan mobile. Untuk tiap aksi, cek navigasi, URL langsung, API/Edge Function, RLS, Storage, loading/error/empty state, dan perubahan data.

| Role | Uji yang wajib lulus |
| --- | --- |
| Admin Penuh | Semua dashboard, pengaturan, CRUD dan fitur operasional termasuk event, Open Mic, member/admin, tiket, QR, laporan, voucher, konten dan pengelolaan sistem. |
| Admin Open Mic | Hanya area Open Mic dan scope terkait yang memang ada di master; URL/API/DB untuk area lain ditolak. |
| Admin Tiket | Hanya tiket dan scope event yang diberikan; tanpa akses ke event/komunitas lain di luar master. |
| Admin Event | Kelola event dan alur peserta/partner sesuai master; akses admin lain ditolak. |
| Admin QR Scanner | Validasi/scan tiket dan laporan yang diizinkan; tidak bisa mengubah konfigurasi atau data administrasi lain. |
| Member | Login dan fitur member berfungsi; dashboard/URL/API administrasi ditolak. |

Juga uji login/logout/reset, pembuatan Member/Admin, registrasi, upload, Open Mic, event, tiket/pembayaran, check-in, notifikasi, recap, push, email, dan seluruh alur yang aktif di Cilegon. Buat matriks hasil **LULUS / GAGAL / BELUM DIUJI** dan simpan bukti yang tidak berisi data pribadi atau secret.

**Lulus bila:** semua perilaku setara dengan Cilegon untuk role yang sama dan semua penolakan akses terbukti di backend, bukan hanya menu tersembunyi.

### 🟨 Gerbang 7 — Preview dan quality gate

Pada branch release bersih:

```powershell
npm ci
npm run typecheck
npm run lint
npm run build
```

- Buat preview deployment; jangan langsung production.
- Uji domain preview, Supabase staging, Auth redirect, role, dan semua smoke test.
- Periksa console/network/log Edge Function tanpa mengekspos token, key, password, data pribadi, atau kode tiket.
- Periksa mobile, refresh URL langsung, PWA, robots/sitemap, SEO, dan semua link yang keluar ke layanan eksternal.

**Lulus bila:** seluruh quality gate dan smoke test lulus pada commit yang sama; error tidak disembunyikan sebagai fallback.

### 🟥 Gerbang 8 — Backup, persetujuan, publish, dan verifikasi

- Ambil backup sebelum perubahan production dan pastikan restore dapat dilakukan.
- Minta persetujuan pemilik untuk commit, domain, jadwal release, perubahan data, dan rencana rollback.
- Deploy hanya commit release bersih yang diuji di Preview. Pastikan frontend, migration, Edge Functions, secrets, dan environment berasal dari versi/target yang cocok.
- Jalankan smoke test production untuk tiap role tanpa mengubah data nyata; gunakan akun uji yang disepakati.
- Pantau log/monitoring dan siapkan rollback jika login, role, CRUD, pembayaran, email, push, atau tiket gagal.
- Catat commit production, URL, versi migration, function, hasil uji, backup, dan penanggung jawab.

**Lulus publish:** semua gerbang 1–8 lulus, seluruh matriks parity 100% terverifikasi, data terisolasi, dan rollback siap.

## Checklist keputusan saat ini

- 🟥 Akses read-only/ekspor schema Cilegon tersedia.
- 🟥 Commit master Cilegon dan branch release Serang dibekukan.
- 🟥 Diff release dibersihkan dari perubahan lain yang tidak terkait.
- 🟥 Backup Serang dan prosedur restore diverifikasi.
- 🟥 Rencana data seed Cilegon disetujui dan lulus uji staging.
- 🟥 Schema, RLS, Storage, functions, triggers, grants, dan secrets dibandingkan.
- 🟥 Clean migration setup pada staging kosong berhasil.
- 🟥 Semua role dan seluruh alur penting lulus pada staging.
- 🟥 Domain Serang resmi, DNS, HTTPS, Auth URLs, sitemap, dan hosting terkonfirmasi.
- 🟨 Midtrans, Resend, ticket-access, push/Vault diuji atau fitur terkait dinonaktifkan dengan persetujuan.
- 🟨 `npm ci`, typecheck, full lint, build, dan Preview lulus pada commit release.
- 🟥 Backup, persetujuan publish, smoke test production, dan rollback siap.

**Kesimpulan:** status saat ini tetap **🟥 HOLD / BELUM SIAP PUBLISH**. Item paling awal yang harus dibereskan adalah akses pembanding Cilegon, rencana aman pemisahan seed Cilegon di Serang, dan branch release bersih. Jangan publish sebelum semua checklist di atas tercentang dan bukti pengujiannya disimpan.

## Dokumen rujukan

- [COMMUNITY_CLONE_RUNBOOK.md](./COMMUNITY_CLONE_RUNBOOK.md) — detail historis migration, layanan, dan temuan teknis.
- [COMMUNITY_CLONE_START_TO_FINISH.md](./COMMUNITY_CLONE_START_TO_FINISH.md) — panduan tahap setup, staging, deployment, smoke test, dan serah terima.

