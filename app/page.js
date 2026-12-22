import SiteHeader from "../components/SiteHeader";
import Hero from "../components/Hero";
import Intro from "../components/Intro";
import SiteFooter from "../components/SiteFooter";

export const metadata = {
  title: "WIT Insider Club",
  description: "Show your side beyond the ID card — student art, poetry, music, and campus culture at WIT.",
};

export default function HomePage() {
  return (
    <>
      <SiteHeader variant="home" />
      <main id="main-content">
        <Hero />
        <Intro />
      </main>
      <SiteFooter />
    </>
  );
}
