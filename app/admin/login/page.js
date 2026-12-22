import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "../../../lib/auth";
import AdminLogin from "../../../components/AdminLogin";

export const metadata = { title: "Admin sign-in · WIT Insider Club", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return <main className="club-library login-page">
    <header className="library-nav">
      <Link href="/">WIT Insider Club</Link>
      <Link href="/">← Back to Home</Link>
    </header>
    <div className="login-panel"><h1>Admin <em>sign-in</em></h1><AdminLogin /></div>
  </main>;
}
