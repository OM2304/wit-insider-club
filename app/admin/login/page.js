import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "../../../lib/auth";
import AdminLogin from "../../../components/AdminLogin";

export const metadata = { title: "Admin sign-in · WIT Insider Club", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="login-shell">
      <header className="login-nav">
        <div className="login-nav-inner">
          <Link href="/" className="nav-brand">
            WIT Insider <span>Club</span>
          </Link>
          <Link href="/" className="login-back-link">
            <span aria-hidden="true">←</span> Back to Home
          </Link>
        </div>
      </header>
      <main className="club-library login-page">
        <div className="login-panel">
          <h1>Admin <em>sign-in</em></h1>
          <AdminLogin />
        </div>
      </main>
    </div>
  );
}
