import { CLUB_INSTAGRAM } from "./media";

const media = "/media/";
const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=80`;

export const seed = {
  posts: [
    {
      title: "Monsoon on the landing", genre: "painting", artist_name: "Aarya Kulkarni",
      caption: "A two-colour study of the stairwell just after rain. The last patch of sunlight held on to the wall longer than anyone expected.",
      media_url: media + "monsoon.webp", media_type: "image", instagram_url: CLUB_INSTAGRAM, featured: true,
    },
    {
      title: "After the bell", genre: "singing", artist_name: "Mihir Deshpande",
      caption: "A short demo of a wordless melody over a steady drone, written for the last few minutes of an evening rehearsal.",
      media_url: media + "after-the-bell.wav", media_type: "audio", instagram_url: CLUB_INSTAGRAM, featured: true,
    },
    {
      title: "पायऱ्यांवरचा पाऊस", genre: "poetry", artist_name: "Isha Patil",
      caption: "घंटा थांबली.\nपायऱ्यांवर अजूनही\nपावसाचा तास चालू आहे.\n\nA Marathi notebook poem about the rain carrying on with class after the bell.",
      media_url: media + "rain-notebook.webp", media_type: "image", instagram_url: CLUB_INSTAGRAM, featured: true,
    },
    {
      title: "Window seat", genre: "poetry", artist_name: "Neel Shah",
      caption: "The bus leaves. / A square of light / keeps my seat. An English micro-poem, set in motion for Open Notebook Night.",
      media_url: media + "window-seat.webm", media_type: "video", instagram_url: CLUB_INSTAGRAM, featured: false,
    },
    {
      title: "Terrace at five", genre: "painting", artist_name: "Aarya Kulkarni",
      caption: "A second print from the rooftop sketchbook, built out of water tanks, terraces, and one long evening shadow.",
      media_url: media + "terrace.webp", media_type: "image", instagram_url: CLUB_INSTAGRAM, featured: false,
    },
  ],
  events: [
    {
      title: "Open Notebook Night", event_date: "21 November 2026",
      summary: "Marathi verses, English micro-poems, and a screen borrowed from the next classroom.",
      blog_content: "The first reader brought a page folded into quarters. By the third reading, people were passing whole notebooks down the row. Isha read her rain poem in Marathi twice, once for the room and once for the friend recording it.\n\nAfter the break, Neel projected Window seat. Each line arrived on its own beat. We closed the evening by swapping one unfinished line with the person sitting next to us.",
      cover_url: photo("photo-1516280440614-37939bbacd81"), video_url: media + "window-seat.webm",
    },
    {
      title: "The courtyard sketch exchange", event_date: "7 November 2026",
      summary: "One courtyard, a table of shared pencils, and ten minutes with someone else’s sketchbook.",
      blog_content: "Everyone picked a view they walked past every day. There were tea glasses, stair rails, and a bicycle with its front wheel turned almost sideways. At the ten-minute mark we traded books.\n\nThe page each person took home held two different ways of looking at the same corner of campus.",
      cover_url: photo("photo-1513364776144-60967b0f800f"), video_url: "",
    },
  ],
  members: [
    ["Aarya Kulkarni", "Printmaker", "Painting", "Collects the shapes cast by stairwells and turns afternoon shadows into two-colour prints.", "ak"],
    ["Isha Patil", "Poet & open-mic host", "Marathi poetry", "Writes in the margins between lectures and hosts readings where a first draft is welcome.", "ip"],
    ["Mihir Deshpande", "Vocalist", "Singing", "Builds quiet melodies around a drone and brings half-finished songs to courtyard rehearsals.", "md"],
    ["Neel Shah", "Poet & motion editor", "English poetry", "Cuts short poems into moving type and keeps a running list of things overheard on the bus.", "ns"],
  ].map(([name, role, genre, bio, initials], i) => ({
    name, role, genre, bio, avatar_url: media + initials + ".webp", instagram_handle: "wit_insider_club",
    portfolio_url: "/archive?q=" + encodeURIComponent(name), display_order: i + 1,
  })),
  reviews: [
    { student_name: "Sample student", department: "Computer Engineering", message: "Hearing the Marathi poem twice made all the difference. I caught a line on the second reading that I had missed the first time.", rating: 5, approved: true },
    { student_name: "Sample contributor", department: "Mechanical Engineering", message: "The ten-minute sketch swap got me drawing before I had time to worry about the result.", rating: 4, approved: true },
  ],
  collabs: [
    { page_name: "Courtyard Sketch Circle", instagram_handle: "wit.sketchcircle.sample", instagram_url: "https://www.instagram.com/wit.sketchcircle.sample/", logo_url: media + "sketch-circle.webp", category: "Visual arts" },
    { page_name: "The Listening Room", instagram_handle: "wit.listeningroom.sample", instagram_url: "https://www.instagram.com/wit.listeningroom.sample/", logo_url: media + "listening-room.webp", category: "Music & spoken word" },
  ],
};
