import localFont from "next/font/local";
import "@fontsource-variable/dm-sans";
import "@fontsource/dm-serif-text/latin-400-italic.css";
import "@fontsource/space-mono/latin-700.css";
import "./globals.css";
import "./club.css";
import "./redesign.css";

const display = localFont({
  src: "./fonts/insider-display.woff",
  variable: "--font-insider",
  weight: "900",
  display: "block",
  adjustFontFallback: false,
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

let metadataBase;
try {
  metadataBase = new URL(siteUrl);
} catch {
  metadataBase = new URL("http://localhost:3000");
}

export const metadata = {
  metadataBase,
  title: "WIT Insider Club",
  description:
    "Show your side beyond the ID card. Art, spoken word, and the unofficial side of student culture at WIT.",
  openGraph: {
    title: "WIT Insider Club",
    description:
      "Show your side beyond the ID card. Art, spoken word, and the unofficial side of student culture at WIT.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "WIT Insider Club",
    description:
      "Show your side beyond the ID card. Art, spoken word, and the unofficial side of student culture at WIT.",
  },
};

export const viewport = { themeColor: "#e21616" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={display.variable}>
      <body>
        <div className="scroll-ink-bar" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
