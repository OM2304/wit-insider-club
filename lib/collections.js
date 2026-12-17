import { GENRES, MEDIA_TYPES } from "./media";

export const reviewFields = [
  { name: "student_name", label: "Student name", required: true, max: 100 },
  { name: "department", label: "Department", required: true, max: 120 },
  { name: "message", label: "Review", type: "textarea", required: true, max: 1800 },
  { name: "rating", label: "Rating", type: "rating", initial: 5 },
];

export const collections = {
  posts: {
    label: "Posts & Archive", singular: "post", heading: "title",
    fields: [
      { name: "title", label: "Title", required: true },
      { name: "genre", label: "Genre", type: "select", options: GENRES, initial: "painting" },
      { name: "artist_name", label: "Artist name", required: true },
      { name: "caption", label: "Caption", type: "textarea", max: 5000 },
      { name: "media_url", label: "Media", type: "upload", accept: "media", required: true },
      { name: "media_type", label: "Media type", type: "select", options: MEDIA_TYPES, initial: "image" },
      { name: "instagram_url", label: "Instagram post URL", type: "instagram", required: true },
      { name: "featured", label: "Featured on home page", type: "checkbox", initial: true },
    ],
  },
  events: {
    label: "Events & Blogs", singular: "event", heading: "title",
    fields: [
      { name: "title", label: "Event title", required: true },
      { name: "event_date", label: "Event date", required: true, max: 100 },
      { name: "summary", label: "Summary", type: "textarea", required: true, max: 900 },
      { name: "blog_content", label: "Full blog recap", type: "textarea", required: true, max: 40000 },
      { name: "cover_url", label: "Cover image", type: "upload", accept: "image" },
      { name: "video_url", label: "Video file, YouTube or Vimeo URL", type: "url" },
    ],
  },
  members: {
    label: "Members", singular: "member", heading: "name",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "role", label: "Role", required: true },
      { name: "genre", label: "Genre", required: true },
      { name: "bio", label: "Bio", type: "textarea", max: 2000 },
      { name: "avatar_url", label: "Avatar", type: "upload", accept: "image" },
      { name: "instagram_handle", label: "Instagram handle", type: "handle" },
      { name: "portfolio_url", label: "Portfolio URL", type: "url" },
    ],
  },
  reviews: {
    label: "Reviews Moderation", singular: "review", heading: "student_name",
    fields: [{ name: "approved", label: "Approved", type: "checkbox" }],
  },
  collabs: {
    label: "Collabs", singular: "collab", heading: "page_name",
    fields: [
      { name: "page_name", label: "Page name", required: true },
      { name: "instagram_handle", label: "Instagram handle", type: "handle", required: true },
      { name: "instagram_url", label: "Instagram page URL", type: "instagram", required: true },
      { name: "logo_url", label: "Logo", type: "upload", accept: "image" },
      { name: "category", label: "Category", required: true },
    ],
  },
};
