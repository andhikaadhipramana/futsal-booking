import { Suspense } from "react";
import { connection } from "next/server";
import { Button } from "@/frontend/components/ui/button";
import { formatRupiah } from "@/frontend/lib/utils";
import { getAdminAccess } from "@/backend/admin/access";
import { bookingFields, courtFields } from "@/backend/bookings/service";
import { saveCourt, signInAdmin, signOutAdmin } from "@/backend/admin/actions";

const notices = {
  login: "Tidak dapat masuk. Periksa kredensial dan izin admin.",
  unavailable: "Backend admin sementara tidak tersedia.",
  denied: "Akun ini tidak memiliki izin admin.",
  invalid: "Data lapangan tidak valid. Gunakan jam bulat WIB dan tarif rupiah yang valid.",
  duplicate: "Nama lapangan sudah digunakan.",
  saved: "Data lapangan tersimpan.",
};

const fieldClass = "rounded-md border border-slate-300 bg-white px-3 py-2";

type CourtFormData = {
  id: string; name: string; description: string; price_normal: number; price_peak: number;
  opening_time: string; closing_time: string; is_active: boolean;
};

function CourtForm({ court }: { court?: CourtFormData }) {
  return (
    <form action={saveCourt} className="grid gap-3 rounded-lg border bg-white p-4 sm:grid-cols-2">
      {court && <input type="hidden" name="id" value={court.id} />}
      <label className="grid gap-1">Nama<input className={fieldClass} name="name" defaultValue={court?.name} maxLength={100} required /></label>
      <label className="grid gap-1">Deskripsi<textarea className={fieldClass} name="description" defaultValue={court?.description} maxLength={1000} /></label>
      <label className="grid gap-1">Tarif normal (Rp/jam)<input className={fieldClass} name="price_normal" type="number" min="1" max="100000000" defaultValue={court?.price_normal} required /></label>
      <label className="grid gap-1">Tarif ramai (Rp/jam)<input className={fieldClass} name="price_peak" type="number" min="1" max="100000000" defaultValue={court?.price_peak} required /></label>
      <label className="grid gap-1">Buka (WIB, jam bulat)<input className={fieldClass} name="opening_time" type="time" step="3600" defaultValue={court?.opening_time.slice(0, 5) ?? "10:00"} required /></label>
      <label className="grid gap-1">Tutup (WIB, jam bulat)<input className={fieldClass} name="closing_time" type="time" step="3600" defaultValue={court?.closing_time.slice(0, 5) ?? "23:00"} required /></label>
      <label className="flex items-center gap-2"><input name="is_active" type="checkbox" defaultChecked={court?.is_active ?? true} /> Aktif</label>
      <Button type="submit">{court ? "Simpan perubahan" : "Tambah lapangan"}</Button>
    </form>
  );
}

type SearchParams = Promise<{ notice?: string | string[] }>;

async function AdminContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const access = await getAdminAccess();
  if (access === "unavailable") return <p>Backend admin belum dikonfigurasi atau sedang tidak tersedia.</p>;
  const { notice } = await searchParams;
  const message = typeof notice === "string" && Object.hasOwn(notices, notice) ? notices[notice as keyof typeof notices] : null;
  if (access === "anonymous") return (
    <form action={signInAdmin} className="grid max-w-sm gap-3 rounded-lg border bg-white p-4">
      {message && <p role="status">{message}</p>}
      <label className="grid gap-1">Email admin<input className={fieldClass} type="email" name="email" autoComplete="username" maxLength={320} required /></label>
      <label className="grid gap-1">Kata sandi<input className={fieldClass} type="password" name="password" autoComplete="current-password" maxLength={1024} required /></label>
      <Button type="submit">Masuk admin</Button>
    </form>
  );
  if (access === "forbidden") return <><p>Akun ini tidak memiliki izin admin.</p><form action={signOutAdmin}><Button type="submit">Keluar</Button></form></>;

  const [courts, bookings] = await Promise.all([
    access.supabase.from("courts").select(courtFields).order("name"),
    access.supabase.from("bookings").select(bookingFields).order("created_at", { ascending: false }).limit(20),
  ]);

  return (
    <div className="grid gap-5">
      <form action={signOutAdmin}><Button type="submit" variant="outline">Keluar admin</Button></form>
      {message && <p role="status">{message}</p>}
      <section className="grid gap-3">
        <h2 className="text-xl font-semibold">Lapangan database</h2>
        <p>Perubahan berlaku untuk REST API, bukan untuk katalog demo pelanggan.</p>
        {courts.error ? <p>Lapangan tidak dapat dimuat.</p> : (
          <>
            <CourtForm />
            {courts.data.map((court) => <details key={court.id}><summary className="cursor-pointer py-2">{court.name} ({court.is_active ? "aktif" : "nonaktif"})</summary><CourtForm court={court} /></details>)}
          </>
        )}
      </section>
      <section className="grid gap-3">
        <h2 className="text-xl font-semibold">20 booking terbaru</h2>
        {bookings.error ? <p>Booking tidak dapat dimuat.</p> : bookings.data.length === 0 ? <p>Belum ada booking.</p> : (
          <ul className="divide-y rounded-lg border bg-white">
            {bookings.data.map((booking) => (
              <li key={booking.id} className="break-words p-3">
                <strong>{booking.booking_code}</strong> · {courts.data?.find((court) => court.id === booking.court_id)?.name ?? booking.court_id} · {booking.booking_date} · {booking.start_time.slice(0, 5)}–{booking.end_time.slice(0, 5)} WIB · {formatRupiah(booking.total_price)} · {booking.status}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto grid max-w-6xl gap-4 p-4">
      <h1 className="text-2xl font-bold">Area admin</h1>
      <Suspense fallback={<p>Memuat area admin…</p>}><AdminContent searchParams={searchParams} /></Suspense>
    </main>
  );
}
