# Status Konfigurasi Edge Functions Serang

Dokumen ini mencatat secret yang sudah dikonfigurasi dan pemeriksaan yang masih
perlu dilakukan. Dokumen ini sengaja hanya menyebut nama secret, bukan nilainya.

## Status pemeriksaan

Pemeriksaan terakhir dilakukan pada 4 Desember 2026 untuk project Supabase
Serang `gguiligvwnaqymmcfsjl`.

- Semua 11 Edge Function yang ada di source Serang berstatus **ACTIVE**.
- Seluruh migration lokal tercatat sudah diterapkan pada database project.
- Preflight CORS untuk `admin-create-member`, `admin-manage-members`, dan
  `send-web-push` sudah diperbaiki, di-deploy, dan mendapat HTTP 200 dengan
  metode `POST, OPTIONS`.
- `MIDTRANS_SECRET_KEY` dan `RESEND_API_KEY` telah dipasang oleh pemilik project.
- Tiga secret Ticket Access telah dibuat secara acak dan dipasang melalui Supabase
  CLI. Verifikasi daftar secret hanya menampilkan nama, bukan nilainya.
- `PUBLIC_SITE_URL` harus diset ke `https://standupindoserang.com` untuk produksi.
  Nilai lokal `http://localhost:5173` hanya boleh dipakai untuk pengujian
  sandbox. Domain `standupindoserang.com` dan `www.standupindoserang.com`
  sudah ter-resolve pada pemeriksaan DNS terbaru.
- Sebelum secret Ticket Access dibuat, database diperiksa dan berisi 0 order,
  0 kode akses, 0 instance tiket, dan 0 catatan percobaan login. Karena itu,
  pembuatan key baru tidak mengganti key yang sedang dipakai data tiket lama.
- Delapan fungsi tambahan Serang (Ticketing, Midtrans, push, dan annual recap)
  tidak ada pada source Cilegon yang terhubung di repo ini. Fitur Serang tersebut
  dipertahankan sesuai keputusan pemilik project.

Status **ACTIVE** hanya memastikan fungsi ter-deploy, bukan membuktikan semua
alur bisnis dapat berjalan.

## Secret dan dampaknya jika hilang

Semua secret berikut sudah terdaftar pada project Serang saat verifikasi terakhir.
Tabel mencatat dampaknya bila suatu saat secret terkait hilang atau tidak cocok.

| Secret | Dampak bila belum tersedia | Source terkait |
|---|---|---|
| `MIDTRANS_SECRET_KEY` | Pembuatan checkout dan pemeriksaan status transaksi mengembalikan error konfigurasi. Webhook Midtrans menolak notifikasi dengan HTTP 503. | [`ticketing-public`](../supabase/functions/ticketing-public/index.ts), [`midtrans-notification`](../supabase/functions/midtrans-notification/index.ts) |
| `TICKET_ACCESS_CODE_ENCRYPTION_KEY` | Kode akses/QR yang tersimpan tidak dapat dienkripsi atau didekripsi pada proses penerbitan dan akses tiket. | [`ticketing-public`](../supabase/functions/ticketing-public/index.ts), [`ticketing-admin`](../supabase/functions/ticketing-admin/index.ts), [`midtrans-notification`](../supabase/functions/midtrans-notification/index.ts) |
| `TICKET_ACCESS_CODE_PEPPER` | Pembuatan dan pencocokan hash kode akses gagal; login tiket dan penerbitan tiket yang membutuhkan kode akses tidak dapat berjalan. | [`ticketing-public`](../supabase/functions/ticketing-public/index.ts), [`ticketing-admin`](../supabase/functions/ticketing-admin/index.ts), [`midtrans-notification`](../supabase/functions/midtrans-notification/index.ts) |
| `TICKET_ACCESS_RATE_LIMIT_PEPPER` | Aksi login tiket secara eksplisit menolak diproses karena konfigurasi belum lengkap. | [`ticketing-public`](../supabase/functions/ticketing-public/index.ts) |
| `RESEND_API_KEY` | Email konfirmasi tiket tidak dapat dikirim. Penerbitan tiket dapat berhasil, tetapi status email akan gagal dan tercatat pada log email. | [`ticketing-admin`](../supabase/functions/ticketing-admin/index.ts), [`midtrans-notification`](../supabase/functions/midtrans-notification/index.ts) |

### Penting untuk key dan pepper Ticketing

- Key Ticket Access saat ini dibuat baru setelah dipastikan tidak ada order,
  kode akses, tiket, atau percobaan login yang tersimpan.
- Jika data tiket lama dari project lain akan diimpor, nilai key/pepper harus
  ditinjau lagi dan strategi migrasi disiapkan sebelum data dipindahkan.
- Nilai encryption yang berbeda tidak dapat membuka ciphertext lama. Pepper
  yang berbeda tidak dapat mencocokkan hash kode akses yang sudah tersimpan.
- Jangan menyalin `SUPABASE_URL`, `SUPABASE_ANON_KEY`, atau
  `SUPABASE_SERVICE_ROLE_KEY` dari Cilegon. Nilai tersebut khusus untuk project
  masing-masing.
- Kode Midtrans saat ini menggunakan konfigurasi **Sandbox**. Pulihkan Server
  Key Sandbox yang cocok dengan konfigurasi tersebut. Jangan memasang Server
  Key Production sebelum proses cutover pada
  [`MIDTRANS-PRODUCTION-CUTOVER.md`](./MIDTRANS-PRODUCTION-CUTOVER.md).

### Konfigurasi URL situs untuk tes dan produksi

`PUBLIC_SITE_URL` tetap harus memakai origin HTTPS produksi
`https://standupindoserang.com` tanpa path, query, atau fragment. Callback
checkout Midtrans juga memakai Origin request yang diverifikasi untuk domain
Serang dan menormalkan `www` ke domain apex, sehingga nilai localhost yang
tertinggal di konfigurasi tidak membuat callback pembelian baru kembali ke
localhost. HTTP hanya diizinkan untuk localhost saat tes lokal.

Source validasinya ada pada
[`public-site-url.ts`](../supabase/functions/_shared/public-site-url.ts).
Checkout, callback, dan tautan email yang membangun URL publik dapat gagal
sampai konfigurasi ini tersedia.

### Resend dengan domain terverifikasi

Edge Function pengiriman tiket sekarang memakai
`noreply@standupindoserang.com` secara default melalui pengirim
`Standupindo Serang`. Semua panggilan Resend dapat diganti melalui secret
`RESEND_FROM_EMAIL`, tetapi alamat tersebut tetap dibatasi ke domain
`standupindoserang.com`.

Konfigurasi produksi tetap memerlukan `RESEND_API_KEY` dan `PUBLIC_SITE_URL`.
Ganti `PUBLIC_SITE_URL` ke `https://standupindoserang.com` (tanpa path) sebelum
mengirim email produksi. Tautan tidak boleh memakai `localhost` pada produksi.

## Catatan konfigurasi

Secret dibuat/disetel pada project Serang `gguiligvwnaqymmcfsjl`. Nilainya tidak
disimpan di repo atau dokumen. Jangan mengirimkan nilai secret atau output CLI
yang mungkin memuat nilainya melalui chat, issue, dokumentasi, atau log.

Kode Midtrans saat ini menggunakan konfigurasi **Sandbox**. Pastikan
`MIDTRANS_SECRET_KEY` cocok dengan Server Key Sandbox; jangan memasang Server
Key Production sebelum proses cutover pada
[`MIDTRANS-PRODUCTION-CUTOVER.md`](./MIDTRANS-PRODUCTION-CUTOVER.md).

## Verifikasi alur yang masih perlu dilakukan

- **Hambatan tes Sandbox:** pemeriksaan database terakhir menemukan empat
  kategori tiket aktif, semuanya untuk event bertanggal 25 September 2026.
  Ekspor CSV yang dibagikan juga berisi event historis dan transaksi; hanya
  kolom publik event/tiket yang dipakai, tanpa mengimpor order, member, email,
  atau nomor telepon. Fixture `UJI COBA SANDBOX` kini memakai kategori `Normal`
  Rp150.000 dari data tersebut, bertanggal 18 Desember 2026, dan diberi label
  jelas bahwa event/tiket tidak berlaku untuk acara nyata. Event dan tiket
  publik saat ini aktif agar dapat dilihat pada situs lokal.
- Satu order uji sempat berhasil dibuat, tetapi `ticket-availability`
  merespons HTTP 500 dan `create-midtrans-transaction` merespons HTTP 404
  walaupun order masih menunggu pembayaran dan nomor uji cocok. Tidak ada
  transaksi Snap yang dibuat. Order uji ditandai `Expired` secara manual saat
  cleanup.
- **Availability diperbaiki:** akar masalahnya adalah `service_role` tidak
  memiliki izin `SELECT` untuk kolom yang dipakai Edge Function, bukan secret
  atau RLS. Migration
  [`20261203055000_restore_service_role_ticket_checkout_reads.sql`](../supabase/migrations/20261203055000_restore_service_role_ticket_checkout_reads.sql)
  sudah diterapkan. Grant hanya mencakup kolom baca yang diperlukan; tidak
  memberi `INSERT`, `UPDATE`, atau `DELETE`.
- Endpoint `ticketing-public` → `ticket-availability` sekarang berhasil diuji
  pada project Serang dan mengembalikan kategori `Normal` Rp150.000 dengan
  kuota tersisa **100**, `sold_out: false`, dan
  `temporarily_unavailable: false`. Halaman event:
  `http://localhost:5173/event/uji-coba-sandbox-standupindo-serang-20261218`.
- Screenshot terbaru menunjukkan checkout Midtrans berstatus menunggu
  konfirmasi, tetapi percobaan checkout ulang ditolak sementara dengan pesan
  “Checkout sedang disiapkan”. Aksi
  `midtrans-payment-status` juga membaca `ticket_orders.payment_method_snapshot`;
  grant kolom ini sebelumnya terlewat. Migration
  [`20261203055100_restore_service_role_midtrans_status_read.sql`](../supabase/migrations/20261203055100_restore_service_role_midtrans_status_read.sql)
  sudah diterapkan dan hak baca kolom terkait telah diverifikasi.
- Frontend lokal pada [`TicketOrderPage.tsx`](../src/pages/public/TicketOrderPage.tsx)
  sekarang membaca pesan error dari response Edge Function agar error berikutnya
  tidak hanya tampil sebagai pesan generik. Order dari screenshot 3 Desember
  berhasil diverifikasi Midtrans sebagai `settlement`; setelah grant akses
  diperbaiki, status order menjadi **Lunas** dan 2 tiket tercatat terbit.
  Login tiket belum diuji. Status email konfirmasi masih `pending`.
- **Informasi pembayaran Admin Tiket diperbaiki:** aksi `payment-methods`
  membaca `event_payment_methods`, tetapi `service_role` tidak memiliki izin
  baca sehingga daftar gagal dimuat atau gagal dimuat ulang setelah penyimpanan.
  Migration
  [`20261203055300_restore_service_role_payment_method_reads.sql`](../supabase/migrations/20261203055300_restore_service_role_payment_method_reads.sql)
  sudah diterapkan. Akses `service_role` hanya `SELECT` kolom yang digunakan
  fungsi.
  RPC penyimpanan sudah tersedia dan hak `EXECUTE` untuk `service_role` telah
  terverifikasi. Pengujian simpan lewat sesi Admin Tiket masih perlu dikonfirmasi.
- **Informasi pembayaran checkout diperbaiki:** checkout publik gagal membaca
  `event_payment_methods` karena role `anon` dan `authenticated` tidak memiliki
  hak `SELECT`, meskipun assignment aktif tersedia dan policy RLS sudah benar.
  Migration
  [`20261203134900_restore_public_checkout_payment_method_reads.sql`](../supabase/migrations/20261203134900_restore_public_checkout_payment_method_reads.sql)
  memberi hak baca hanya untuk kolom yang dipakai checkout; RLS tetap membatasi
  data ke metode pembayaran aktif pada Event publik yang akan datang. Migration
  sudah diterapkan, hak kolom diverifikasi, dan halaman checkout uji coba tidak
  lagi menampilkan error.
- **Perbaikan lanjutan daftar event penggunaan:** error berikutnya ternyata
  berasal dari query event yang membutuhkan kolom `title` dan `date`; hak baca
  `service_role` untuk kedua kolom itu belum diberikan. Migration
  [`20261203130600_restore_service_role_payment_event_reads.sql`](../supabase/migrations/20261203130600_restore_service_role_payment_event_reads.sql)
  sudah diterapkan dan dicatat pada migration history. Hak baca `id`, `title`,
  `date`, dan `status` sekarang terverifikasi. Tidak perlu deploy ulang Edge
  Function untuk grant database ini; muat ulang halaman lalu uji simpan lewat
  sesi Admin Tiket.
- **Perbaikan kirim ulang Access Code:** tombol Admin mengembalikan pesan seolah
  kode tidak ada karena query backend juga memerlukan `ticket_orders.order_type`
  dan metadata `ticket_access_codes` yang belum dapat dibaca `service_role`.
  Migration
  [`20261203131800_restore_service_role_access_code_reads.sql`](../supabase/migrations/20261203131800_restore_service_role_access_code_reads.sql)
  sudah diterapkan; grant hanya untuk `service_role`, dan verifikasi memastikan
  `anon`/`authenticated` tetap tidak dapat membaca ciphertext. `ticketing-admin`
  sudah di-deploy dengan penanganan error query yang eksplisit. Order pada
  screenshot sudah memiliki Access Code aktif dan 3 tiket terbit; muat ulang
  detail order untuk mencoba pengiriman ulang.
- **Perbaikan simpan mode pembayaran:** aksi Admin Tiket mengubah lalu membaca
  kembali `events.ticket_payment_mode`, tetapi `service_role` tidak memiliki
  hak `UPDATE`/`SELECT` untuk kolom itu. Migration
  [`20261203132400_restore_service_role_ticket_payment_mode_access.sql`](../supabase/migrations/20261203132400_restore_service_role_ticket_payment_mode_access.sql)
  sudah diterapkan dan `ticketing-admin` versi 14 sudah aktif. Grant hanya
  diberikan kepada `service_role`; muat ulang form dan simpan mode sekali lagi.
- Pemilik belum memiliki domain; `PUBLIC_SITE_URL` sementara `http://localhost:5173`
  saat ini hanya untuk Sandbox lokal. Fungsi `ticketing-public` telah di-deploy
  dengan validasi URL sebelum transaksi diberi status `creating`, agar konfigurasi
  URL yang hilang tidak meninggalkan transaksi dalam status tersebut. Ganti URL
  ini dengan origin HTTPS Serang yang terverifikasi sebelum produksi.
- **Perbaikan rekonsiliasi Midtrans:** source sebelumnya menolak transaksi jika
  Merchant ID dari Status API berbeda dari konstanta merchant Cilegon yang
  tertanam. Ketergantungan itu dihapus; status tetap diverifikasi melalui Status
  API yang terautentikasi dengan `MIDTRANS_SECRET_KEY`, dengan pencocokan order
  ID, nominal, mata uang, dan merchant pada respons Status API terhadap notifikasi.
  `ticketing-public` dan `midtrans-notification` sudah di-deploy dengan validasi
  ini. ID berawalan `SIC-` adalah Provider Order ID, bukan Merchant ID. Sinkronisasi
  berikutnya sempat gagal karena `service_role` tidak dapat membaca
  `ticket_orders.access_code_id` dan ciphertext kode akses. Migration
  [`20261203131100_restore_service_role_midtrans_ticket_issue_reads.sql`](../supabase/migrations/20261203131100_restore_service_role_midtrans_ticket_issue_reads.sql)
  sudah diterapkan dan diverifikasi. Order yang sama kini tercatat **Lunas**,
  transaksi `settlement`, alokasi `issued`, tanpa alasan review; jangan buat
  order pengganti untuk pengujian ini.
- **Smoke test aman (4 Desember 2026):** login tiket dengan input uji tidak
  valid merespons HTTP 400 validasi; permintaan checkout memakai UUID order
  yang tidak ada merespons HTTP 404. Tidak ada data/transaksi yang dibuat.
  Ini hanya memastikan endpoint mencapai respons aplikasi, bukan membuktikan
  checkout, webhook, penerbitan tiket, atau email end-to-end.
- **Ticket login:** order pada screenshot sudah memiliki Access Code aktif dan
  event terhubung. Pesan “Event untuk Kode Akses tidak ditemukan” disebabkan
  kolom `poster` dan `event_rules` pada `events` belum dapat dibaca `service_role`;
  jalur lanjutannya juga memerlukan izin terbatas pada sesi dan instance tiket.
  Migration
  [`20261203132200_restore_service_role_ticket_access_reads.sql`](../supabase/migrations/20261203132200_restore_service_role_ticket_access_reads.sql)
  sudah diterapkan dan diverifikasi, tanpa memberi akses ciphertext QR kepada
  `anon`/`authenticated`. `ticketing-public` sudah di-deploy versi 14. Coba login
  kembali dengan data dari email; jangan buat kode atau order baru.
- **Midtrans Sandbox:** alur satu order berhasil diverifikasi: Status API
  `settlement`, order **Lunas**, alokasi `issued`, dan dua tiket tercatat untuk
  order tersebut. Jangan simpulkan pembayaran berhasil hanya dari halaman
  redirect Midtrans.
- **Email:** status log konfirmasi order tersebut masih `pending`; periksa
  penyelesaian email dengan menekan **Periksa status lagi** pada order yang sama
  setelah fungsi terbaru aktif. Fungsi pengiriman memakai sender uji bawaan
  Resend; email hanya terkirim jika alamat penerima diizinkan oleh akun Resend.
  Jangan menyalin token atau data pribadi ke log/chat.
- **Push:** uji pengiriman dari jalur server yang semestinya; CORS sudah diuji,
  tetapi pengiriman push end-to-end belum dibuktikan dalam audit ini.
- **Diagnostik uji Push:** source kini menampilkan pesan response Edge Function
  alih-alih error generik, menganggap uji gagal jika penyedia Push tidak menerima
  notifikasi, dan menyertakan kode error database yang aman bila tersedia.
  `send-web-push` versi 15 dan `manage-push-subscription` versi 13 sudah
  di-deploy pada 9 Desember 2026. JWT gateway dinonaktifkan khusus untuk
  `send-web-push` karena pemanggil internal memakai `PUSH_WEBHOOK_SECRET`;
  fungsi tetap menolak request tanpa secret tersebut. Pengujian mobile
  end-to-end tetap perlu dilakukan dengan perangkat yang sudah mengaktifkan
  subscription.
- **Statistik dashboard:** buka Dashboard Admin Tiket dan periksa
  `ticketing-admin` → Logs pada waktu request `scanner-summary`. Error statistik
  sebelumnya masih perlu ditelusuri lewat pesan/log runtime; status ACTIVE dan
  preflight CORS yang berhasil tidak membuktikan query statistik berhasil.
- Periksa kembali status Edge Function dan lakukan pengujian dengan akun/role
  yang sesuai. Jangan menggunakan endpoint mutasi produksi untuk pengujian
  tanpa data uji yang aman.

## Status penerapan perubahan

- Penanganan pesan error `scanner-summary` pada
  [`AdminPage.tsx`](../src/pages/admin/AdminPage.tsx) sudah diperbaiki agar
  membaca pesan respons Edge Function. Perubahan frontend ini belum di-deploy.
- Audit terhadap baseline `upstream/master` menemukan bahwa migration role
  operasional Serang
  [`20260916100000_add_operational_admin_roles.sql`](../supabase/migrations/20260916100000_add_operational_admin_roles.sql)
  sama dengan Cilegon untuk role `admin`, `event_admin`, dan `open_mic_admin`.
  Ketidaksesuaian ditemukan pada pengelolaan akun: sebelumnya `event_admin`
  juga dapat membuat/mengelola akun admin, sedangkan endpoint Cilegon hanya
  menerima `admin`. Akses Akun Admin kini dibatasi ke Admin Penuh; Admin Penuh
  tetap tidak dapat membuat atau mengubah akun `admin`. Endpoint
  [`admin-manage-admins`](../supabase/functions/admin-manage-admins/index.ts)
  sudah di-deploy (v12); perubahan tampilan frontend masih perlu deployment
  situs.
- `admin_ticket` dan `admin_qr` adalah role tambahan khusus ticketing Serang,
  tidak ada di baseline Cilegon. Keduanya dipertahankan dengan scope Event;
  hanya Admin Penuh yang dapat membuat dan mengelolanya.
- Migration
  [`20261203132600_restore_service_role_ticketing_data_access.sql`](../supabase/migrations/20261203132600_restore_service_role_ticketing_data_access.sql)
  menyatukan izin baca backend ticketing untuk `service_role`, membatasi update
  ke kolom yang dipakai Edge Functions, dan memberi delete hanya untuk aksi
  hapus order kedaluwarsa/informasi pembayaran. Ini tidak mengubah izin
  `anon` atau `authenticated`; migration ini sudah diterapkan dan grant
  `service_role` untuk baca order, update status order/sesi, dan mode pembayaran
  sudah diverifikasi.
- Kode halaman order lama memiliki jalur update `ticket_orders.status` langsung.
  Policy RLS ticketing Serang sengaja menghapus UPDATE browser dan
  mempertahankan status hanya melalui service-only RPC. Grant kolom
  `authenticated` yang sempat
  ditambahkan oleh
  [`20261203132700_restore_rls_backed_ticket_order_status_updates.sql`](../supabase/migrations/20261203132700_restore_rls_backed_ticket_order_status_updates.sql)
  sudah dicabut oleh
  [`20261203132800_revoke_browser_ticket_order_status_update.sql`](../supabase/migrations/20261203132800_revoke_browser_ticket_order_status_update.sql).
  Admin Full/Admin Tiket tetap memproses status melalui Edge Function; Admin
  Event hanya membaca audience berstatus Lunas.
- `service_role` adalah identitas backend, bukan role Admin pengguna. Edge
  Functions tetap wajib memverifikasi role dan scope Event sebelum memakai
  kredensial tersebut.
- `supabase/config.toml` mencatat `verify_jwt = false` untuk
  `automate-public-event-push`, sesuai konfigurasi project aktif. Source
  konfigurasi ini perlu dipertahankan saat deployment berikutnya.

## Batas verifikasi audit

Build dan typecheck frontend berhasil; seluruh 16 file TypeScript Edge Function
berhasil diparse. Tiga fungsi CORS yang diperbaiki berhasil di-bundle dan
di-deploy melalui Supabase CLI. Namun, runtime lokal Deno/Docker tidak tersedia,
secret yang hilang menghalangi pengujian alur terkait, dan request
`scanner-summary` memerlukan sesi admin. Karena itu, belum dapat dinyatakan
bahwa seluruh alur produksi bebas error sampai konfigurasi dan checklist di atas
selesai.
