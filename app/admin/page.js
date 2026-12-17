import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "../../lib/auth";
import { dashboardContent } from "../../lib/db";
import AdminDashboard from "../../components/AdminDashboard";

export const metadata = { title: "Club dashboard · WIT Insider Club", robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  let data;
  try {
    data = await dashboardContent();
  } catch {
    data = null;
  }
  return <main className="club-library admin-page">
    <header className="library-nav">
      <Link href="/">WIT Insider Club</Link>
      <div className="admin-actions"><Link href="/">View site →</Link>
        <form method="post" action="/api/auth/logout"><button className="quiet-button" type="submit">Sign out</button></form>
      </div>
    </header>
    <h1>Club <em>dashboard</em></h1>
    {data ? <AdminDashboard data={data} /> : <p className="empty-message" role="alert">The content database is unavailable. <a className="text-action" href="/admin">Try again</a></p>}
  </main>;
}
