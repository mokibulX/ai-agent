import { AdminDashboard } from "@/components/admin-dashboard";
import { getDashboardData } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getDashboardData();
  return <AdminDashboard data={data} />;
}
