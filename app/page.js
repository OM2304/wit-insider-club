import { Suspense } from "react";
import { connection } from "next/server";
import Hero from "../components/Hero";
import Intro from "../components/Intro";
import WorkGallery from "../components/WorkGallery";
import EventStories from "../components/EventStories";
import ClubCommunity from "../components/ClubCommunity";
import { homeContent } from "../lib/db";

async function ClubSections() {
  await connection();
  let data;
  try {
    data = await homeContent();
  } catch {
    return <p className="empty-message" role="status">Club content is temporarily unavailable. <a href="/" className="text-action">Try again</a></p>;
  }
  return <>
    <WorkGallery posts={data.posts} />
    <EventStories events={data.events} />
    <ClubCommunity members={data.members} reviews={data.reviews} collabs={data.collabs} />
  </>;
}

export default function Home() {
  return (
    <main>
      <Hero />
      <Intro />
      <div className="club-library">
        <Suspense fallback={<p className="empty-message" role="status">Loading the club archive…</p>}>
          <ClubSections />
        </Suspense>
      </div>
    </main>
  );
}
