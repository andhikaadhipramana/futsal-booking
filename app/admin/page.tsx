import { Suspense } from "react";
import { getAdminDashboardData, type AdminSearchParams } from "@/backend/admin/dashboard";
import { AdminView } from "@/frontend/screens/admin/admin-view";

async function AdminContent({ searchParams }: { searchParams: AdminSearchParams }) {
  const dashboard = await getAdminDashboardData(searchParams);
  return <AdminView {...dashboard} />;
}

export default function AdminPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <main className="mx-auto grid max-w-6xl gap-4 p-4">
      <h1 className="text-2xl font-bold">Area admin</h1>
      <Suspense fallback={<p>Memuat area admin…</p>}><AdminContent searchParams={searchParams} /></Suspense>
    </main>
  );
}