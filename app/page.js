import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import SiteHeader from "../components/SiteHeader";
import Hero from "../components/Hero";
import Intro from "../components/Intro";
import WorkGallery from "../components/WorkGallery";
import EventStories from "../components/EventStories";
import ClubCommunity from "../components/ClubCommunity";
import SiteFooter from "../components/SiteFooter";
import { homeContent } from "../lib/db";

async function ClubSections() {
  await connection();
  let data;
  try {
    data = await homeContent();
  } catch {
    return (
      <div className="sheet-inner">
        <p className="empty-message" role="status">
          Club content is temporarily unavailable. <Link href="/" className="text-action">Try again</Link>
        </p>
      </div>
    );
  }
  return <>
    <WorkGallery posts={data.posts} />
    <EventStories events={data.events} />
    <ClubCommunity members={data.members} reviews={data.reviews} collabs={data.collabs} />
  </>;
}

export default function Home() {
  return (
    <>
      <SiteHeader variant="home" />
      <main>
        <Hero />
        <Intro />
        <div className="club-broadsheet">
          <Suspense fallback={<div className="sheet-inner"><p className="empty-message" role="status">Loading the club archive…</p></div>}>
            <ClubSections />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
