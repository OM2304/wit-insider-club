import "server-only";
import { neon } from "@neondatabase/serverless";
import { collections } from "./collections";
import { seed } from "./seed";
import { InputError } from "./validation";

const definitions = {
  posts: `id SERIAL PRIMARY KEY, title TEXT NOT NULL, genre TEXT NOT NULL CHECK (genre IN ('painting','singing','poetry')),
    artist_name TEXT NOT NULL, caption TEXT, media_url TEXT NOT NULL, media_type TEXT NOT NULL CHECK (media_type IN ('image','video','audio')),
    instagram_url TEXT, featured BOOLEAN NOT NULL DEFAULT true, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`,
  events: `id SERIAL PRIMARY KEY, title TEXT NOT NULL, event_date TEXT, summary TEXT, blog_content TEXT,
    cover_url TEXT, video_url TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`,
  members: `id SERIAL PRIMARY KEY, name TEXT NOT NULL, role TEXT, genre TEXT, bio TEXT, avatar_url TEXT,
    instagram_handle TEXT, portfolio_url TEXT, display_order INT NOT NULL DEFAULT 0`,
  reviews: `id SERIAL PRIMARY KEY, student_name TEXT NOT NULL, department TEXT, message TEXT NOT NULL,
    rating INT NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5), approved BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`,
  collabs: `id SERIAL PRIMARY KEY, page_name TEXT NOT NULL, instagram_handle TEXT, instagram_url TEXT, logo_url TEXT, category TEXT`,
};

const ordering = {
  posts: "created_at DESC, id DESC", events: "created_at DESC, id DESC",
  members: "display_order, id", reviews: "created_at DESC, id DESC", collabs: "id",
};

let initialization;

async function initialize() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required for club content.");
  const sql = neon(process.env.DATABASE_URL, { fetchOptions: { cache: "no-store" } });
  // All workers take the same transaction-scoped lock before checking the schema or seed data.
  const queries = [sql`SELECT pg_advisory_xact_lock(146442350, 1)`];
  for (const [table, definition] of Object.entries(definitions)) {
    queries.push(sql.query(`CREATE TABLE IF NOT EXISTS public.${table} (${definition})`));
    const sample = seed[table];
    const columns = Object.keys(sample[0]);
    // An empty table whose serial sequence has been used may have been cleared by an editor.
    queries.push(sql.query(`
      INSERT INTO public.${table} (${columns.join(", ")})
      SELECT ${columns.map((key) => "s." + key).join(", ")}
      FROM jsonb_populate_recordset(NULL::public.${table}, $1::jsonb) AS s
      WHERE NOT EXISTS (SELECT 1 FROM public.${table})
        AND (SELECT pg_sequence_last_value(pg_get_serial_sequence('public.${table}', 'id')::regclass)) IS NULL
    `, [JSON.stringify(sample)]));
  }
  await sql.transaction(queries);
  return sql;
}

export function ensureTables() {
  if (!initialization) {
    initialization = initialize().catch((error) => {
      initialization = undefined;
      throw error;
    });
  }
  return initialization;
}

function checkTable(name) {
  if (!Object.hasOwn(collections, name)) throw new InputError("Unknown collection.", 404);
}

function listQuery(sql, name) {
  checkTable(name);
  return sql.query(`SELECT * FROM public.${name} ORDER BY ${ordering[name]}`);
}

export async function listCollection(name) {
  return listQuery(await ensureTables(), name);
}

export async function homeContent() {
  const sql = await ensureTables();
  const [posts, events, members, reviews, collabs] = await sql.transaction([
    sql`SELECT * FROM public.posts WHERE featured IS TRUE ORDER BY created_at DESC, id DESC`,
    listQuery(sql, "events"), listQuery(sql, "members"),
    sql`SELECT id, student_name, department, message, rating FROM public.reviews
        WHERE approved IS TRUE ORDER BY created_at DESC, id DESC`,
    listQuery(sql, "collabs"),
  ], { readOnly: true });
  return { posts, events, members, reviews, collabs };
}

export async function dashboardContent() {
  const sql = await ensureTables();
  const names = Object.keys(collections);
  const lists = await sql.transaction(names.map((name) => listQuery(sql, name)), { readOnly: true });
  return Object.fromEntries(names.map((name, index) => [name, lists[index]]));
}

export async function submitReview({ student_name, department, message, rating }) {
  const sql = await ensureTables();
  await sql`INSERT INTO public.reviews (student_name, department, message, rating, approved)
            VALUES (${student_name}, ${department}, ${message}, ${rating}, false)`;
}

export async function saveRecord(name, values, id) {
  checkTable(name);
  const fields = Object.keys(values);
  const allowed = collections[name].fields.map((field) => field.name);
  if (!fields.length || fields.some((key) => !allowed.includes(key))) throw new InputError("Unknown fields.");
  const sql = await ensureTables();
  const params = fields.map((key) => values[key]);
  const slots = fields.map((_, index) => "$" + (index + 1));
  if (id !== undefined) {
    const assignments = fields.map((key, i) => key + " = " + slots[i]).join(", ");
    const [updated] = await sql.query(
      `UPDATE public.${name} SET ${assignments} WHERE id = $${params.length + 1} RETURNING id`, [...params, id]
    );
    if (!updated) throw new InputError("This entry no longer exists.", 404);
    return updated;
  }
  if (name === "members") {
    const [, [created]] = await sql.transaction([
      sql`LOCK TABLE public.members IN SHARE ROW EXCLUSIVE MODE`,
      sql.query(`INSERT INTO public.members (${fields.join(", ")}, display_order)
                 SELECT ${slots.join(", ")}, COALESCE(MAX(display_order), 0) + 1 FROM public.members RETURNING id`, params),
    ]);
    return created;
  }
  const [created] = await sql.query(
    `INSERT INTO public.${name} (${fields.join(", ")}) VALUES (${slots.join(", ")}) RETURNING id`, params
  );
  return created;
}

export async function removeRecord(name, id) {
  checkTable(name);
  const sql = await ensureTables();
  const rows = await sql.query(`DELETE FROM public.${name} WHERE id = $1 RETURNING id`, [id]);
  if (!rows.length) throw new InputError("This entry no longer exists.", 404);
}

export async function moveMember(id, direction) {
  if (!["up", "down"].includes(direction)) throw new InputError("Choose up or down.");
  const sql = await ensureTables();
  const [, moved] = await sql.transaction([
    sql`LOCK TABLE public.members IN SHARE ROW EXCLUSIVE MODE`,
    sql`WITH ranked AS (
          SELECT id, (row_number() OVER (ORDER BY display_order, id))::int AS pos FROM public.members
        ), pair AS (
          SELECT a.id AS moving, b.id AS neighbor, a.pos AS old_pos, b.pos AS new_pos
          FROM ranked a JOIN ranked b ON b.pos = a.pos + ${direction === "up" ? -1 : 1}::int WHERE a.id = ${id}
        )
        UPDATE public.members m SET display_order = CASE
          WHEN r.id = p.moving THEN p.new_pos WHEN r.id = p.neighbor THEN p.old_pos ELSE r.pos END
        FROM ranked r CROSS JOIN pair p WHERE m.id = r.id RETURNING m.id`,
  ]);
  if (!moved.length) throw new InputError("This member is already at the edge of the list or has been removed.", 409);
}
export async function listApprovedReviews() {
  const sql = await ensureTables();
  return sql`SELECT id, student_name, department, message, rating FROM public.reviews
             WHERE approved IS TRUE ORDER BY created_at DESC, id DESC`;
}

export async function getEventById(id) {
  const sql = await ensureTables();
  const [event] = await sql`SELECT * FROM public.events WHERE id = ${id}`;
  return event ?? null;
}
