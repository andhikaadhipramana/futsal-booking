# Beyond Futsal

Website Next.js untuk Beyond Futsal di Ploso, Jombang, Jawa Timur.

## Menjalankan proyek

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Struktur

- `app/` — pintu masuk halaman dan API yang dikenali Next.js.
- `frontend/` — komponen UI, tampilan admin, konten publik, dan alur pelanggan demo.
- `backend/` — implementasi REST API, otorisasi admin, booking, dan akses Supabase server.
- `shared/supabase/` — konfigurasi Supabase publik yang dipakai browser dan server.
- `public/` — foto dan logo; `supabase/` — migrasi dan tes SQL.

Alur pelanggan di website masih simulasi. REST API `/api/v1` menyediakan jalur booking persisten, dan `/admin` memakai Supabase Auth bila dikonfigurasi. Pembayaran belum tersedia. Panduan konfigurasi ada di [dokumentasi proyek](./DOKUMENTASI_PROJECT_FUTSAL.md).

Untuk mencoba akun pelanggan, buka `/login` dan pilih **Masuk dengan akun demo**. Halaman `/akun` menampilkan profil contoh dan tombol keluar. Status demo disimpan di tab browser, tanpa kredensial atau backend.

Alur pemesanan demo tidak memerlukan login: pilih slot di `/jadwal`, tinjau di `/checkout`, lalu konfirmasi untuk melihat kode di `/pesanan`. Draft dan riwayat hanya disimpan di tab yang sama; tidak ada reservasi atau pembayaran sungguhan.
