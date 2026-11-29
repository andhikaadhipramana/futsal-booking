# DOKUMENTASI PROJECT FUTSAL BOOKING

## 1. Informasi Project

- **Nama paket:** `futsal-booking` versi `0.1.0`, paket privat. **Nama publik:** Beyond Futsal, venue di Ploso, Kabupaten Jombang.
- **Workspace audit:** `C:\futsal-booking`, Windows, snapshot Git `c57a4f6`. Working tree bersih sebelum laporan dibuat.
- **Status terbaru:** halaman pelanggan tetap demo/WhatsApp dan tidak mencatat reservasi. Fondasi Supabase menambahkan jalur booking persisten melalui REST API dan dashboard pengelolaan lapangan. Keduanya belum diaktifkan atau diverifikasi di Supabase/Vercel milik venue.
- **URL publik:** [futsal-booking-phi.vercel.app](https://futsal-booking-phi.vercel.app/), tercantum di [data/venue.ts](c:/futsal-booking/frontend/data/venue.ts). Audit HTTP mendapati `/` merespons 200 dan `/beranda` merespons 308 ke `/`. Pemeriksaan ini tidak membuktikan commit mana yang ter-deploy atau pengaturan internal Vercel.
- **Cakupan:** bagian pelanggan yang merujuk pada audit adalah snapshot historis. Bagian 9–13 dan 18 mencatat implementasi backend terbaru. Tidak ada deployment, pembacaan nilai kredensial, atau migrasi ke database produksi pada pekerjaan backend.

## 2. Teknologi yang Digunakan

Bukti: [package.json](c:/futsal-booking/package.json), [package-lock.json](c:/futsal-booking/package-lock.json), [next.config.ts](c:/futsal-booking/next.config.ts). Versi tabel adalah versi terkunci, bukan sekadar rentang manifest.

| Teknologi | Versi | Kegunaan |
|---|---:|---|
| Next.js | 16.4.6 | App Router, layout, Server Components, routing, metadata, gambar dan font |
| React / React DOM | 19.3.0 | Komponen dan interaksi klien |
| TypeScript | 5.9.3 | Bahasa utama `.ts` / `.tsx`, mode strict |
| Tailwind CSS / `@tailwindcss/turbopack` | 4.3.3 | Utility CSS dan pemrosesan CSS melalui Turbopack |
| Lucide React | 1.79.0 | Ikon |
| Radix React Slot | 1.5.0 | `Button asChild`, untuk menata tautan dengan gaya tombol |
| clsx / tailwind-merge | 2.1.1 / 3.7.1 | Menyusun dan menggabungkan kelas di `cn()` |
| Sonner | 2.0.8 | Toast global |
| Supabase JS / Supabase SSR | 2.95.3 / 0.8.0 | PostgreSQL melalui Data API/RPC, Supabase Auth, dan sesi cookie admin |
| ESLint / eslint-config-next | 9.39.5 / 16.4.6 | Lint Next.js Core Web Vitals dan TypeScript |
| `@types/node`, `@types/react`, `@types/react-dom` | 20.19.43 / 19.3.0 / 19.3.0 | Tipe untuk pengembangan |

Stil ditulis terutama dengan kelas Tailwind dan CSS global. Font Geist diambil melalui `next/font/google`. Ada konfigurasi JavaScript `.mjs` dan lockfile JSON npm v3. Backend memakai Supabase tanpa ORM atau SDK pembayaran. Runtime lokal: **Node v26.13.1, npm 11.20.0**; Next membutuhkan Node `>=20.9.0`. Versi runtime Production Vercel belum diketahui.

## 3. Struktur Folder dan File

Nama di bawah ini disingkat relatif terhadap `C:\futsal-booking`; tautan bukti menunjuk ke file absolut. Daftar rute dan perangkat UI dirinci lagi pada bagian 5 dan 8.

| Area | Fungsi dan file |
|---|---|
| [app](c:/futsal-booking/app) | `layout.tsx`: HTML `lang="id"`, Geist, metadata dasar, `Toaster`; `globals.css`: Tailwind, tema dasar dan seleksi teks; `favicon.ico`: ikon tab. |
| [app/(pelanggan)](c:/futsal-booking/app/(pelanggan)) | Layout navigasi pelanggan. `(beranda)` memiliki `page`, `loading`, `error`; `jadwal` juga memiliki ketiganya; `lapangan` memiliki daftar dan `[id]` dengan `page`, `loading`, `not-found`; `login`, `akun`, `checkout`, `pesanan` masing-masing memiliki `page.tsx`. |
| [app/admin](c:/futsal-booking/app/admin) | Layout/navbar tetap; halaman login dan dashboard; Tampilan ada di [frontend/screens/admin](c:/futsal-booking/frontend/screens/admin); pembacaan data dan Server Actions ada di [backend/admin](c:/futsal-booking/backend/admin). |
| [app/api/v1](c:/futsal-booking/app/api/v1) | Entry point untuk health, katalog lapangan, dan booking; implementasi ada di [backend/api/v1](c:/futsal-booking/backend/api/v1). |
| [backend](c:/futsal-booking/backend), [shared/supabase](c:/futsal-booking/shared/supabase) | Akses dan validasi backend, respons HTTP, serta klien Supabase terpisah berdasarkan tingkat akses. |
| [supabase](c:/futsal-booking/supabase) | Migrasi PostgreSQL dan pengujian SQL transaksional. |
| [components](c:/futsal-booking/frontend/components) | `navbar`, `brand-logo`, `court-card`, `schedule-booking`, `slot-button`, `demo-booking-panel`, `account-panel`, `demo-account-action`; subfolder `ui` berisi `button` dan `sonner`. |
| [data](c:/futsal-booking/frontend/data) | `mock.ts`: lapangan, slot contoh, jam, fasilitas, langkah WhatsApp; `testimonials.ts`: konten dan flag demo; `venue.ts`: URL situs, alamat/postal address, patokan, WhatsApp, dan pembentuk tautan. |
| [frontend/demo](c:/futsal-booking/frontend/demo), [frontend/lib](c:/futsal-booking/frontend/lib) | `catalog.ts`: pembacaan data lokal dan pembentukan slot; `demo-booking.ts`: penyimpanan/validasi demo dan format waktu; `demo-account.ts`: status masuk demo; `venue-time.ts`: tanggal dan waktu WIB; `pricing.ts`: label jam; `utils.ts`: `cn` dan format rupiah. |
| [types/index.ts](c:/futsal-booking/frontend/types/index.ts) | Tipe `Court`, `TimeSlot` dan status slot. Tipe draft/pesanan demo tinggal di `frontend/demo/demo-booking.ts`. |
| [public](c:/futsal-booking/public) | `beranda-beyond.jpg`, `lapangan-a.jpg`, `lapangan-b.jpg`, `logo-beyond.png`. URL browser tidak memakai awalan `/public`. |
| Root konfigurasi | `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `.gitignore`. `README.md` memuat cara menjalankan dan batas demo. `AGENTS.md` mengarahkan agen membaca panduan Next versi terpasang sebelum menulis kode. `p.txt` merupakan catatan, bukan bagian runtime; lihat bagian 16. |
| Direktori/file lokal atau hasil generasi | `.git` adalah metadata Git. `.next` adalah keluaran/cache Next; `node_modules` dependensi terpasang; `next-env.d.ts` deklarasi hasil generasi. Bukan sumber fitur dan tidak perlu diaudit file per file sebagai kode aplikasi. |

## 4. Arsitektur Project

Satu aplikasi Next.js: `app/` menjaga routing, `frontend/` menampung tampilan dan simulasi, `backend/` menampung logika server. Pemisahan tersebut mempertahankan **rute server**, **komponen interaktif klien**, **modul data lokal**, dan **penyimpanan browser**. Route group tidak mengubah URL. Layout root membungkus semua rute; layout pelanggan dan admin menentukan mode navbar. TypeScript alias `@/*` menunjuk ke root proyek.

```text
Request halaman -> Next App Router -> Server Component -> fungsi frontend/demo/catalog.ts -> data/mock.ts
Interaksi jadwal -> ScheduleBooking (klien) -> frontend/demo/catalog.ts (panggilan fungsi lokal)
Demo booking -> frontend/demo/demo-booking.ts -> sessionStorage -> checkout / riwayat
Demo akun -> frontend/demo/demo-account.ts -> sessionStorage + event browser -> navbar / akun
Kontak dan lokasi -> tautan WhatsApp / Google Maps -> layanan eksternal
REST API -> autentikasi server dan validasi -> Supabase Data API/RPC -> PostgreSQL
Dashboard admin -> Supabase Auth + profil admin -> RLS untuk baca / aksi server untuk tulis
```

Halaman server membaca data contoh dan memberi data (misalnya `courts`) ke komponen klien. Pada jadwal dan checkout, `getCourtAvailability` diimpor oleh Client Component sehingga berjalan di browser; tidak ada request ke backend booking. Nama `catalog.ts` tidak berarti modul tersebut server-only. Metadata, React Server Component payload, gambar teroptimasi, dan berkas statis disajikan Next; itu bukan backend bisnis.

## 5. Daftar Halaman dan Routing

| URL | File di bawah `app/` | Perilaku |
|---|---|---|
| `/` | `(pelanggan)/(beranda)/page.tsx` | Beranda publik; slug `(beranda)` tidak masuk URL. |
| `/beranda` | `next.config.ts` di root | Redirect permanen 308 ke `/`; bukan halaman terpisah. |
| `/lapangan` | `(pelanggan)/lapangan/page.tsx` | Daftar lapangan aktif, `Suspense` dan skeleton lokal. |
| `/lapangan/[id]` | `(pelanggan)/lapangan/[id]/page.tsx` | Detail `court-1`/`court-2`, foto, fasilitas, tarif, tautan jadwal; `generateStaticParams`, `Suspense`, dan `notFound()` untuk ID tak dikenal. |
| `/jadwal` | `(pelanggan)/jadwal/page.tsx` | Tanggal, lapangan, slot, harga, WhatsApp dan checkout demo. Query opsional `courtId` harus ID lapangan aktif; `restore=1` meminta pemulihan draft. Query array tidak dipakai sebagai ID/flag. |
| `/login` | `(pelanggan)/login/page.tsx` | Masuk demo tanpa kredensial. |
| `/akun` | `(pelanggan)/akun/page.tsx` | Profil fiktif atau ajakan masuk; keputusan di klien. |
| `/checkout` | `(pelanggan)/checkout/page.tsx` | Tinjau draft dan konfirmasi demo; keadaan kosong jika draft tidak ada. |
| `/pesanan` | `(pelanggan)/pesanan/page.tsx` | Riwayat demo dari tab, atau keadaan kosong; tidak wajib login. |
| `/admin` | `admin/page.tsx` | Shell/login dapat dibuka publik. Data dan tindakan dashboard hanya untuk admin yang diverifikasi di server. |

Anchor beranda `#lapangan`, `#cara-booking`, `#testimoni`, `#lokasi`, `#faq` bukan rute tambahan. Tidak ditemukan halaman registrasi, lupa kata sandi, pembayaran, atau subhalaman admin. File `loading.tsx`, `error.tsx`, dan `not-found.tsx` adalah konvensi UI Next, bukan endpoint terpisah. `/favicon.ico`, aset `public`, dan optimisasi gambar adalah fasilitas framework.

## 6. Daftar Fitur Website

- **Beranda Sporty Arena:** foto dan CTA, harga awal minimum dari lapangan aktif, jam operasional, dua kartu lapangan, fasilitas, alur konsultasi WhatsApp, testimoni berlabel demo, blok alamat/patokan, FAQ, dan footer. Konten dinamis berasal dari data lokal. FAQ memakai `<details>` tanpa kebutuhan state React.
- **Katalog:** foto kartu responsif dengan `coverPosition` per lapangan, tarif normal/ramai, kapasitas, tautan detail dan jadwal terpilih. Foto utama pada detail memakai `object-contain`; foto tambahan bila ada memakai `object-cover`.
- **Jadwal simulasi:** filter hari/lapangan, jam WIB, pemilihan berurutan, status teks dan warna, total, hapus pilihan, skeleton/error/retry, interval pembaruan, dan bilah ringkasan HP setelah slot dipilih.
- **WhatsApp:** tautan `wa.me` dengan teks yang dikodekan. Setelah slot dipilih, menyertakan lapangan, tanggal, dan rentang jam WIB. Tanpa pilihan, membuka pesan umum. Pengguna mengirim sendiri; situs tidak menerima balasan atau konfirmasi.
- **Pemesanan demo:** draft, halaman tinjau, validasi ulang terhadap data mock, kode `DEMO-…`, dan riwayat tab; dapat kembali dan memulihkan pilihan yang tersedia.
- **Akun demo dan navigasi:** UI masuk/keluar, profil contoh, indikator menu aktif, tautan cepat Lokasi/FAQ pada HP. Tidak ada akun pengguna nyata.
- **Identitas dan berbagi:** logo, favicon, metadata judul/deskripsi, canonical root, Open Graph, Twitter card, JSON-LD `SportsActivityLocation` dengan alamat, foto, kontak dan jam. Tidak mencantumkan rating demo atau koordinat patokan sebagai koordinat venue.
- **Lokasi:** pencarian alamat dan tautan SMK Diponegoro Ploso sebagai patokan, bukan pin Beyond. Tidak ada peta interaktif terintegrasi atau pin Beyond yang terverifikasi dalam kode.

## 7. Alur Kerja Sistem Booking

Bukti utama: [jadwal/page.tsx](c:/futsal-booking/app/(pelanggan)/jadwal/page.tsx), [schedule-booking.tsx](c:/futsal-booking/frontend/components/schedule-booking.tsx), [frontend/demo/catalog.ts](c:/futsal-booking/frontend/demo/catalog.ts), [frontend/demo/demo-booking.ts](c:/futsal-booking/frontend/demo/demo-booking.ts), dan [demo-booking-panel.tsx](c:/futsal-booking/frontend/components/demo-booking-panel.tsx).

1. **Masuk ke jadwal.** Kartu/detail dapat membuka `/jadwal?courtId=court-1`. Rute mengambil dan memfilter lapangan aktif, lalu menggunakan ID valid atau lapangan aktif pertama. Jika tidak ada lapangan aktif, UI menampilkan keadaan kosong.
2. **Tanggal dan slot.** Tanggal awal dan minimum mengikuti `Asia/Jakarta`. Perubahan lapangan/tanggal mengosongkan pilihan. `getCourtAvailability` menunggu sekitar 350 ms lalu menghasilkan 13 slot satu jam, dari `10:00` hingga slot terakhir `22:00–23:00`. `booked` dari contoh mengalahkan `expired`; selain itu waktu mulai yang sudah tercapai berstatus `expired`, sisanya `available`. `selected` hanyalah status presentasi UI. Contoh `booked` tidak bergantung tanggal. Data dimuat ulang setiap 60 detik ketika tanggal/lapangan tersedia.
3. **Tarif dan pemilihan.** Kedua lapangan saat audit: Rp100.000/jam normal (`10:00–17:00`, `22:00–23:00`) dan Rp120.000/jam ramai (`17:00–22:00`). Slot yang dipesan/lewat dinonaktifkan. Tambahan harus menempel di awal/akhir rentang; hapus dari ujung atau kosongkan semua. Total dihitung dengan penjumlahan harga tiap slot, bukan satu tarif untuk seluruh rentang.
4. **Jalur WhatsApp.** Tombol utama memakai detail pilihan yang masih valid di UI, atau salam umum tanpa pilihan. Pada HP ada tombol serupa di bilah bawah. Tidak ada data yang dikirim sebelum pengguna menekan kirim di WhatsApp; admin harus mengonfirmasi di luar aplikasi. Tidak ada sinkronisasi percakapan atau penguncian slot.
5. **Jalur demo.** Tombol **Coba Booking Demo** memeriksa ID slot, urutan, status dan harga terhadap daftar saat itu. `saveDemoDraft` menyimpan `courtId`, `courtName`, `date`, dan daftar `{id,time,price}`. Klien pindah ke `/checkout`; pengguna melihat lapangan, tanggal, rentang, durasi dan total.
6. **Kembali atau konfirmasi.** **Kembali ke Jadwal** mengirim `courtId` dan `restore=1`; draft dipulihkan jika tanggal belum lewat dan lapangan cocok/aktif. Slot yang tidak tersedia dibuang; jika sisa tidak berurutan, semua pilihan dikosongkan. Konfirmasi memanggil ulang ketersediaan mock dan memeriksa harga. `confirmDemoDraft` mencocokkan draft dengan data tersimpan, membuat kode dari delapan karakter awal UUID, membuang draft, lalu menaruh pesanan di awal riwayat. Klien mengganti rute ke `/pesanan`. Ini mencegah konfirmasi ulang draft yang sama setelah dihapus, bukan idempotensi lintas perangkat atau reservasi global.

Pembayaran tidak tersedia. Tidak ada DP, transaksi, gateway, webhook, faktur, atau refund otomatis. Tidak ada pengisian data pelanggan dalam checkout demo.

## 8. Komponen Frontend

| Komponen | Tanggung jawab dan pemakaian |
|---|---|
| [Navbar](c:/futsal-booking/frontend/components/navbar.tsx) | Dipakai layout pelanggan dan admin. `usePathname`, `aria-current`, menu aktif pada subrute lapangan, menu HP, label akun demo. |
| [BrandLogo](c:/futsal-booking/frontend/components/brand-logo.tsx) | Simbol lokal `next/image`, dipakai navbar dan footer beranda. |
| [CourtCard](c:/futsal-booking/frontend/components/court-card.tsx) | Dipakai beranda dan daftar lapangan. Foto, spesifikasi, tarif, aksi jadwal/detail. |
| [ScheduleBooking](c:/futsal-booking/frontend/components/schedule-booking.tsx) | Komponen klien jadwal: filter, refresh, state slot, ringkasan, CTA WhatsApp dan draft. |
| [SlotButton](c:/futsal-booking/frontend/components/slot-button.tsx) | Dipakai berulang untuk setiap jam; `aria-pressed`, label status dan harga, disabled untuk slot tidak tersedia. |
| [DemoBookingPanel](c:/futsal-booking/frontend/components/demo-booking-panel.tsx) | Dipakai `/checkout` dan `/pesanan` melalui prop `mode`. `BookingSummary` internal dipakai keduanya. |
| [AccountPanel](c:/futsal-booking/frontend/components/account-panel.tsx) dan [DemoAccountAction](c:/futsal-booking/frontend/components/demo-account-action.tsx) | Menampilkan profil/status; aksi masuk dan keluar dibagi antara halaman login dan profil. |
| [Button](c:/futsal-booking/frontend/components/ui/button.tsx) dan [Toaster](c:/futsal-booking/frontend/components/ui/sonner.tsx) | Primitif tombol/tautan dipakai lintas halaman; Toaster dipasang sekali di root untuk toast klien. |

Beranda merender fasilitas, langkah konsultasi, testimoni, lokasi, FAQ dan footer langsung di file halaman. Skeleton dan error boundary terkait rute tidak merupakan komponen global. Tidak ada design-system package selain primitif yang disebut di atas. Gaya visual memakai hijau gelap/lime pada beranda dan panel terang pada jadwal.

## 9. Backend dan API

| Metode dan rute | Akses | Kontrak |
|---|---|---|
| `GET /api/v1/health` | Publik | `200` jika aplikasi melayani request. Tidak memeriksa database. |
| `GET /api/v1/courts` | Publik | Hanya lapangan aktif. `limit` 1–100 (default 20), `offset` 0–10000 (default 0). |
| `GET /api/v1/bookings` | Bearer token pengguna Supabase **atau** `x-api-key` | Hanya booking pemilik kredensial. Paginasi sama dengan katalog, terbaru dahulu. |
| `POST /api/v1/bookings` | Bearer token pengguna Supabase **atau** `x-api-key` | JSON maksimum 4096 byte berisi `court_id` (UUID dari katalog), `booking_date` (`YYYY-MM-DD`), `start_time` dan `end_time` (`HH:00`, WIB). Field ekstra ditolak; pemilik, harga dan status ditentukan server. `201` setelah tersimpan. |
| `GET /api/v1/bookings/[id]` | Bearer token pengguna Supabase **atau** `x-api-key` | `id` UUID. Booking yang bukan milik pemohon sama-sama `404` dengan ID yang tidak ditemukan. |

Respons handler memakai `{data,error:null}` atau `{data:null,error:{code,message}}`, dengan `Cache-Control: private, no-store`. Kode mencakup 400 (input), 401 (kredensial), 403 (pemilik ditolak database), 404 (jadwal/lapangan tidak ditemukan sesuai rute), 409 (bentrok), 413 (body terlalu besar), 415 (bukan JSON), dan 503 (backend belum siap). Respons infrastruktur/framework, misalnya 405 untuk metode yang tidak didukung, berada di luar kontrak handler. JWT Bearer harus berupa access token **pengguna**, bukan anon key atau service role. Integrasi eksternal bersifat server-to-server; jangan menaruh `x-api-key` dalam kode browser. Belum ada CORS lintas domain, webhook, idempotency key, atau rate limit khusus integrasi. Jika koneksi putus sesudah POST, cek daftar booking sebelum mencoba ulang; bentrok tidak membuktikan bahwa booking sebelumnya milik pemohon.

Halaman pelanggan tetap memakai fungsi lokal [frontend/demo/catalog.ts](c:/futsal-booking/frontend/demo/catalog.ts), bukan REST API ini.

## 10. Database dan Relasinya

Migrasi [fondasi backend](c:/futsal-booking/supabase/migrations/20261129000100_backend_foundation.sql) mendefinisikan:

| Tabel | Relasi dan aturan |
|---|---|
| `profiles` | PK UUID sekaligus FK `auth.users`, ditambah otomatis untuk user baru dan diisi untuk user lama. Role default `customer`; `admin` dipromosikan oleh operator tepercaya. Email profil adalah snapshot, bukan sumber otorisasi. |
| `courts` | PK UUID, nama unik, deskripsi, tarif rupiah bulat, jam buka/tutup dalam satu hari, status aktif, timestamp. |
| `bookings` | PK UUID, kode unik `BF-…`, FK ke lapangan, dan tepat satu pemilik: `customer_id` atau tambahan `api_client_id`. Status awal `confirmed`; `cancelled` disiapkan tanpa endpoint pembatalan. |
| `booking_slots` | FK komposit ke booking, lapangan dan tanggal yang sama; satu baris per jam dengan harga pada waktu pemesanan. |
| `payments` | FK ke booking; jumlah, metode, status dan `paid_at` konsisten. Belum ada jalur tulis aplikasi atau payment gateway. |
| `api_clients` | PK UUID, nama project unik, SHA-256 unik (hex), status aktif, dan timestamp. Tidak menyimpan key mentah. |

RPC `create_booking` hanya bisa dieksekusi oleh service role dari aplikasi. Dalam satu transaksi RPC memeriksa pemilik, status lapangan, tanggal maksimal 90 hari, slot jam bulat yang belum mulai, jam operasional, dan harga normal/ramai (`17:00–22:00` WIB). Booking dan seluruh slot ditulis bersama. Constraint eksklusi GiST (`btree_gist`) membandingkan rentang `[mulai, selesai)` pada lapangan yang sama untuk status `confirmed`: jam yang menempel di batas diperbolehkan, tumpang tindih ditolak database termasuk jika request bersamaan. Penguncian baris lapangan menahan perubahan tarif/jam selama transaksi. Index lain mendukung histori pemilik, jadwal lapangan, daftar admin dan relasi pembayaran.

Relasi dan penyimpanan **demo** pelanggan tetap berbeda:

| Data | Penyimpanan dan kaitan |
|---|---|
| `Court` | Array `mockCourts`, identitas `id`, foto, jenis, ukuran, tarif, fasilitas, `active`. |
| `TimeSlot` | Dibentuk saat fungsi dipanggil; ID `${date}-${courtId}-${time}`. `mockBookedSlots` hanya memetakan ID lapangan → jam contoh. Tidak ada tabel slot. |
| `BookingDetails` / `DemoOrder` | Snapshot lapangan, tanggal, dan beberapa slot; `DemoOrder` menambah `code`. Satu draft dan array pesanan dalam `sessionStorage` dengan key `beyond-futsal:demo-bookings-v1`. Tidak ada FK, histori server atau user ID. |
| Akun demo | Flag `active` di key `beyond-futsal:demo-account`, terpisah dari pesanan. |
| Konten venue & testimoni | Objek/array TypeScript, berubah melalui perubahan sumber dan deployment. |

Refresh pada tab yang sama biasanya mempertahankan penyimpanan sesi browser; bukan penyimpanan lintas perangkat dan tidak dapat dipakai sebagai catatan operasional. Konfirmasi demo tidak mengubah `mockBookedSlots`.

## 11. Authentication dan Authorization

Login pelanggan masih demo dan tidak menghasilkan access token. Untuk `/admin`, login memakai email/kata sandi Supabase Auth, cookie SSR, dan `auth.getUser()` di server. [Proxy](c:/futsal-booking/proxy.ts) menangani refresh cookie hanya untuk `/admin`; bukan sumber otorisasi. Dashboard dan aksi simpan sama-sama memeriksa role terkini di `profiles`. Data dashboard dibaca melalui sesi pengguna dan RLS. Aksi tulis memakai service role server-only setelah pemeriksaan admin dan validasi form.

RLS aktif pada keenam tabel: publik hanya membaca lapangan aktif; akun terautentikasi membaca profil sendiri dan booking/slot/pembayaran miliknya; role admin juga dapat membaca lapangan nonaktif dan semua booking beserta relasinya. Tidak ada grant tulis untuk browser atau grant baca `api_clients` untuk klien publik. REST API sendiri selalu memfilter kepemilikan, termasuk jika token berasal dari akun admin. Role pengguna tidak ditentukan dari metadata yang bisa diedit atau dari input client.

## 12. Environment Variables

Salin [.env.example](c:/futsal-booking/.env.example) menjadi `.env.local` dan isi nilai sebenarnya hanya di mesin Anda. Template adalah satu-satunya `.env*` yang tidak diabaikan Git.

| Nama | Isi dan cakupan |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL dari Supabase Connect / Project Settings → Data API. Boleh publik. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Publishable key** (`sb_publishable_`) dari Project Settings → API Keys → Publishable and secret API keys. Dipakai oleh browser, klien publik di server, dan sesi pengguna. Akses data tetap ditentukan oleh RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret key** (`sb_secret_`) dari tab yang sama. Hanya dibaca oleh modul `server-only`; jangan gunakan prefix `NEXT_PUBLIC_`, kirim ke browser, bagikan kepada integrasi, atau commit ke Git. |

Nama env tetap sama untuk kompatibilitas konfigurasi, tetapi nilainya memakai format baru, bukan JWT API key legacy. Key project tidak menggantikan access token pengguna atau `x-api-key` integrasi. Gunakan tiga nilai dari project yang sama. Jika secret key baru salah dimasukkan ke `NEXT_PUBLIC_SUPABASE_ANON_KEY`, Next.js menolak konfigurasi sebelum build. Jika public env tidak lengkap atau format publishable key tidak valid, demo dan health tetap tersedia; katalog mengembalikan 503 dan dashboard menampilkan pesan konfigurasi. Perubahan variabel `NEXT_PUBLIC_` butuh build ulang.

## 13. Konfigurasi Build dan Deployment Vercel

- **Lokal:** `npm run dev` (`next dev`), default `http://localhost:3000`. Pada checkout baru, README menyebut `npm install`; instalasi reproducible dapat memakai `npm ci` dengan lockfile. Perintah instalasi tersebut hanya referensi, tidak dijalankan dalam audit.
- **Validasi dan produksi:** `npm run lint` menjalankan ESLint. `npm run build` menjalankan `next build`; setelah build, `npm run start` menjalankan `next start`. Untuk cek tipe tanpa emit dan tanpa cache incremental, gunakan `npx tsc --noEmit --incremental false` dengan dependensi lokal. Next menghasilkan tipe rute di `.next` dan `next-env.d.ts`.
- **Setelan:** `cacheComponents: true`, `partialPrefetching: true`, aturan loader CSS Tailwind di Turbopack, redirect `/beranda`, dan `images.remotePatterns` untuk HTTPS Unsplash. TypeScript memakai modul `bundler`, `strict`, `noEmit`. ESLint mengabaikan keluaran Next/build. Rujuk panduan di `node_modules/next/dist/docs/` sesuai `AGENTS.md`, terutama sebelum mengganti caching, rute, atau metadata.
- **Vercel:** tidak ditemukan `vercel.json` atau workflow CI yang tercatat. Untuk project Git yang memang terhubung, alur umumnya commit/push ke branch Production → Vercel memasang dependensi dari manifest/lockfile → build Next → publish deployment. Branch Production, override Build Command/Install Command, runtime, region, dan commit deployment belum diketahui dari kode; periksa dashboard bila diperlukan. Jangan mengasumsikan `main` pasti Production hanya dari riwayat repo.
- **Setelah deploy:** periksa `/` 200, `/beranda` 308 ke `/`, detail dan aset, metadata preview, WhatsApp, serta layout mobile. Jika domain berubah, perubahan `venue.websiteUrl` memengaruhi canonical/OG/JSON-LD. Build produksi baru tidak dijalankan pada audit ini agar tidak menulis artefak atau file generasi.

## 14. Fitur yang Sudah Berjalan

- **Terverifikasi pada audit:** ESLint dan TypeScript exit 0. Local dev server merespons HTTP 200 untuk `/`, `/lapangan`, kedua ID detail valid, `/jadwal`, `/login`, `/akun`, `/checkout`, `/pesanan`, dan `/admin`; `/beranda` 308 ke `/`. Dua request detail sempat timeout saat pemeriksaan paralel pertama, lalu berhasil ketika diulang. HTTP 200 membuktikan halaman disajikan, bukan bahwa seluruh interaksi di browser lulus.
- **Terimplementasi di kode:** pemilihan dan pemulihan slot, validasi demo, riwayat tab, akun demo, tautan eksternal, menu responsif, metadata, dan fallback galeri/jadwal. Audit tidak mencoba log in/out, mengonfirmasi draft, mengirim WhatsApp, menguji cache pratinjau, atau menilai pixel mobile di browser.
- **Publik:** rute utama dan redirect lama merespons sesuai konfigurasi saat dicek. Paritas semua halaman lokal dengan deployment publik tidak diaudit.

## 15. Fitur yang Belum Selesai

- Jadwal aktual yang dapat diubah admin; slot global, hold/reservasi transaksi, pembatalan dan reschedule terpusat.
- Penyimpanan pesanan lintas perangkat, akun pelanggan sungguhan, registrasi, verifikasi identitas, serta riwayat yang terkait pengguna.
- Dashboard admin dasar dan proteksi sudah diimplementasikan. Belum ada kalender operasional, ubah status/reschedule booking, audit perubahan, atau rekap lanjutan.
- Pembayaran, DP, bukti, refund, notifikasi otomatis, atau sinkronisasi WhatsApp.
- Pin Google Maps venue yang terverifikasi, isi kebijakan kedatangan/sepatu/DP/pembatalan yang dikonfirmasi, dan penggantian entri testimoni demo dengan ulasan yang diperbolehkan untuk publikasi. Status demo didasarkan pada flag sumber, bukan asumsi keaslian nama.
- Tes SQL fondasi ada; belum ada suite browser E2E, konfigurasi CI, sitemap atau robots khusus.

## 16. Potensi Bug dan Kekurangan

| Temuan | Bukti / konsekuensi |
|---|---|
| **Catatan yang berpotensi sensitif tercatat di Git** | `p.txt` bukan bagian aplikasi dan memuat teks yang tampak seperti kredensial. Nilainya tidak dicantumkan di laporan; validitas atau layanan terkait tidak diverifikasi. Tinjau dan rotasi jika nyata atau dipakai ulang; penghapusan file pada commit baru saja tidak menghapus riwayat. |
| **Admin belum diverifikasi pada Supabase staging** | Kode memeriksa sesi dan role; verifikasi login/logout, penolakan akun customer dan simpan lapangan sebelum membuka akses operasional. |
| **ID tidak dikenal dapat menjadi soft 404** | `/lapangan/tidak-ada` merespons HTTP 200 pada server dev audit walau UI `not-found` tersedia. Konsisten dengan `notFound()` yang baru dipanggil setelah pembacaan async di dalam `Suspense`, ketika streaming dapat sudah mulai. Status Production untuk kasus ini belum diuji. |
| **Lapangan nonaktif masih berpotensi dapat dibuka langsung** | Daftar, beranda dan jadwal memfilter `active`; `generateStaticParams`, `getCourtById` dan `getCourtAvailability` tidak menegakkan filter yang sama. Tidak terlihat saat audit karena dua lapangan aktif. Tetapkan kebijakan detail dan validasi konsisten bila status akan dipakai operasional. |
| **Jadwal contoh tampak sama setiap tanggal** | `mockBookedSlots` hanya berkunci ID lapangan, bukan tanggal. Konfirmasi demo tidak memblokir slot. Status `booked` menang atas `expired` pada jam yang sama; ini semantik mock, bukan kondisi venue sebenarnya. |
| **Data sesi tak divalidasi bentuknya** | `JSON.parse(raw) as BookingState` tidak memvalidasi struktur. JSON rusak dapat tertangkap, tetapi JSON valid dengan `orders`/`slots` yang hilang atau `slots: []` dapat membuat panel gagal render (`booking.slots[0].time`). Tidak ada recovery eksplisit untuk mereset data rusak pada tab. |
| **Slot kedaluwarsa tidak langsung hilang pada batas menit** | Refresh tiap 60 detik. UI bisa menunjukkan pilihan lama sampai refresh berikutnya, terutama bila tab di-background. Demo checkout memeriksa ulang, sedangkan tautan WhatsApp bukan proses validasi reservasi. `hasVenueSlotStarted` tidak menolak input tanggal/jam invalid secara eksplisit. |
| **Pilihan bisa berubah tanpa penjelasan terarah** | `getRestorableSlotIds` membuang slot yang berubah dan mengosongkan semua bila ada celah. Tidak ada pemberitahuan khusus bahwa sebagian slot atau seluruh rentang terhapus pada refresh/pemulihan. |
| **Duplikasi/struktur yang bisa dirapikan** | `schedule-booking.tsx` menggabungkan state, refresh, aturan pemilihan, format ringkasan, CTA, dan semua markup dalam satu file. Ringkasan/total dan beberapa markup tombol berulang di jadwal dan `DemoBookingPanel`; pembungkus halaman akun/pesanan/checkout serupa; halaman beranda menampung banyak seksi sekaligus. `mockFacilities.description` tidak lagi tampil pada deretan ikon beranda; periksa sebelum menghapus. |
| **Konfigurasi/aset historis** | Host Unsplash masih diizinkan meski foto utama saat ini lokal. Detail masih memakai prop `priority`, beranda memakai `preload`; cek panduan versi terpasang sebelum standardisasi. Font Google saat build dapat menjadi ketergantungan lingkungan. Belum ada build baru untuk membuktikan kondisi produksi audit ini. |
| **Naskah dan data belum siap dijadikan kebijakan** | FAQ meminta pengunjung konfirmasi jam kedatangan, sol, DP, perubahan jadwal, dan pembatalan via kontak resmi; tidak menetapkan persyaratan. Catatan fasilitas tidak membuktikan sertifikasi standar internasional. Jangan menambah klaim tanpa konfirmasi pengelola. |

Temuan potensi dari inspeksi kode dibedakan dari hasil pengamatan HTTP. Audit tidak melakukan eksploitasi, pemeriksaan rahasia eksternal, ataupun pengujian di luar aplikasi ini.

## 17. Rekomendasi Pengembangan

1. **Amankan repo terlebih dahulu.** Telaah `p.txt` secara privat, rotasi kredensial jika nyata, keluarkan materi sensitif dari repo mengikuti prosedur tim, dan audit riwayat tanpa menyalin nilai ke issue atau dokumentasi.
2. **Stabilkan versi demo.** Validasi skema sesi/parameter waktu, sediakan reset data demo, beri umpan balik saat pilihan berubah, samakan perlakuan lapangan nonaktif, dan verifikasi status not-found di build produksi. Ekstrak aturan slot/pricing menjadi fungsi murni dan pisahkan panel, filter, serta state dari komponen jadwal besar. Hindari memindahkan data privat ke modul yang diimpor klien.
3. **Tambahkan pengujian yang dapat diulang.** Prioritaskan batas WIB/tengah malam, tarif lintas jam ramai, pemilihan berurutan, pemulihan draft, storage rusak, klik menu HP, detail tidak ada, serta alur demo sampai riwayat. Buat smoke test preview Vercel setelah deploy; uji ukuran layar dan navigasi keyboard.
4. **Sebelum menerima booking operasional,** konfirmasi alur WhatsApp, pembatalan, dan siapa yang boleh membuat booking. Uji dua POST tumpang tindih secara paralel di staging; integrasikan jadwal pelanggan hanya setelah alur bisnis disetujui. Jangan pakai `sessionStorage` untuk reservasi nyata. Pertimbangkan rate limit di Vercel/WAF dan MFA admin sebelum produksi.
5. **Tunda pembayaran hingga jadwal dan administrasi stabil.** Tentukan aturan DP/refund dan gateway sebelum membuka jalur tulis pembayaran.
6. **Rawat konten dan dokumentasi.** Perbarui alamat/pin dan kebijakan setelah dikonfirmasi, pertahankan label demo bila masih ada contoh, dan sinkronkan metadata dengan domain produksi. Perbarui laporan ketika model data, kontrak server atau proses deployment berubah.

## 18. Aktivasi Staging, Vercel, dan Verifikasi

1. Buat project Supabase khusus staging. Ambil URL dan kedua key sesuai bagian 12; jangan kirim kredensial di chat. Pastikan Data API untuk skema `public` dan provider email diaktifkan. Jika pendaftaran publik belum diperlukan, nonaktifkan signup publik dan buat akun uji dari dashboard.
2. Pada **SQL Editor project staging yang sudah dikonfirmasi**, terapkan isi [migrasi](c:/futsal-booking/supabase/migrations/20261129000100_backend_foundation.sql) sekali. Jangan jalankan terhadap produksi tanpa persetujuan. Buat admin di Authentication → Users dengan email terverifikasi, salin UUID-nya, lalu dengan akun operator jalankan `update public.profiles set role = 'admin' where id = '<UUID_ADMIN>';` dan pastikan tepat satu baris berubah. Lapangan database mulai kosong; buat data staging lewat `/admin`.
3. Untuk tiap integrasi, buat key acak di mesin tepercaya: `node -e "const c=require('node:crypto'); const k='bf_'+c.randomBytes(32).toString('hex'); console.log(k); console.log(c.createHash('sha256').update(k).digest('hex'))"`. Baris pertama adalah rahasia: kirim hanya melalui secret manager ke server integrasi. Baris kedua adalah hash: simpan melalui SQL Editor sebagai `insert into public.api_clients (project_name, api_key_hash) values ('<NAMA_PROJECT>', '<HASH_SHA256>');`. Revoke dengan mengubah `is_active` ke `false`; rotasi pada project yang sama dengan mengganti hash pada baris yang sama agar histori tetap terhubung. Jangan menyimpan output key mentah di log atau screenshot.
4. Di Vercel → project Beyond Futsal → Settings → Environment Variables, masukkan ketiga variabel dengan Supabase **staging** pada scope **Preview**. Redeploy Preview sesudah pengisian. Verifikasi `/admin`, health, katalog, dan akses booking pada URL Preview; atur akses Deployment Protection jika request staging juga memerlukan autentikasi Vercel. Preview tidak boleh memakai kredensial Supabase produksi. Setelah persetujuan, siapkan Supabase produksi dan migrasikan secara terpisah; masukkan nilai produksi pada scope **Production** lalu redeploy. Jangan menonaktifkan perlindungan deployment publik hanya untuk meloloskan smoke test.
5. Uji admin login/logout, percobaan akses dan simpan oleh nonadmin, lapangan aktif/nonaktif, key yang dicabut, isolasi dua integrasi/pelanggan, tarif lintas 17:00 dan waktu lokal WIB. Kirim dua request booking bertabrakan secara paralel untuk lapangan/tanggal yang sama dengan key staging; harapkan satu `201` dan satu `409`. Pastikan booking sukses dan seluruh slotnya ada, dan booking bersebelahan dapat dibuat. Jangan lakukan pengujian ini pada jadwal produksi.

**Teruji lokal:** lint, TypeScript, Next production build, dan smoke test HTTP tanpa variabel Supabase. Migrasi dan [tes SQL](c:/futsal-booking/supabase/tests/backend_foundation.sql) lulus pada PostgreSQL sementara (PGlite dengan `btree_gist` serta tabel/fungsi Auth minimal simulasi): harga, overlap, batas slot, client nonaktif, RLS, dan isolasi pelanggan. File SQL test melakukan rollback; jalankan hanya pada database uji kosong. Tidak ada kredensial sementara/palsu yang diperlukan untuk pengujian tersebut.

**Belum diverifikasi:** Supabase Auth/SSR nyata, Data API/RPC lewat Supabase, race lintas koneksi, dashboard dengan data nyata, dan deployment Vercel baru. Halaman pelanggan tetap memakai demo; booking produksi, pembayaran, dan sinkronisasi WhatsApp belum diaktifkan. Temuan historis terkait `p.txt` tetap perlu ditangani oleh pemilik repo sebelum publikasi jika isinya kredensial nyata.