"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { collections } from "../lib/collections";
import AdminEditor from "./AdminEditor";

const groups = Object.keys(collections);

function description(group, row) {
  switch (group) {
    case "posts": return [row.genre, row.artist_name, row.featured ? "Featured" : "Archive only"].join(" · ");
    case "events": return row.event_date + " · " + row.summary;
    case "members": return row.role + " · " + row.genre;
    case "reviews": return [row.department, row.rating + "/5", row.approved ? "Approved" : "Pending"].join(" · ");
    default: return row.category + " · @" + row.instagram_handle;
  }
}

export default function AdminDashboard({ data }) {
  const router = useRouter();
  const flight = useRef(false);
  const tabRefs = useRef({});
  const [group, setGroup] = useState("posts");
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, refresh] = useTransition();
  const busy = sending || refreshing;
  const config = collections[group];
  const rows = data[group];

  function selectTab(name) {
    setEditor(null); setDeleting(null); setFeedback(""); setGroup(name);
  }
  function navigateTabs(event, index) {
    const next = { ArrowRight: (index + 1) % groups.length, ArrowLeft: (index + groups.length - 1) % groups.length, Home: 0, End: groups.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectTab(groups[next]);
    tabRefs.current[groups[next]]?.focus();
  }
  async function mutate(method, id, body, success) {
    if (flight.current || refreshing) return;
    flight.current = true;
    setSending(true); setFeedback("");
    try {
      const path = "/api/admin/" + group + (id ? "/" + id : "");
      const response = await fetch(path, {
        method, headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      if (response.redirected || response.status === 401) { window.location.assign("/admin/login"); return; }
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save the change.");
      setEditor(null); setDeleting(null); setFeedback(success);
      refresh(() => router.refresh());
    } catch (error) {
      setFeedback(error instanceof TypeError ? "Could not reach the server. Please try again." : error.message);
    } finally {
      flight.current = false; setSending(false);
    }
  }

  return (
    <div>
      <nav className="cms-tabs" role="tablist" aria-label="Dashboard collections">
        {groups.map((name, index) => <button key={name} type="button" role="tab" id={`tab-${name}`}
          aria-controls="cms-panel" aria-selected={group === name} tabIndex={group === name ? 0 : -1}
          disabled={busy} ref={(el) => { tabRefs.current[name] = el; }}
          onKeyDown={(event) => navigateTabs(event, index)} onClick={() => selectTab(name)}>{collections[name].label}</button>)}
      </nav>
      <section id="cms-panel" role="tabpanel" aria-labelledby={`tab-${group}`} aria-busy={busy}>
        <div className="cms-heading"><h2>{config.label} <small>({rows.length})</small></h2>
          {group !== "reviews" && <button className="paper-action" type="button" disabled={busy}
            onClick={() => { setEditor({}); setDeleting(null); setFeedback(""); }}>New {config.singular}</button>}
        </div>
        <p className="cms-feedback" role="status">{feedback}</p>
        {editor && <AdminEditor key={group + (editor.id ?? "new")} group={group} entry={editor} busy={busy} onCancel={() => setEditor(null)}
          onSave={(draft) => mutate(editor.id ? "PATCH" : "POST", editor.id, draft, "Entry saved.")} />}
        {rows.length ? <ul className="cms-list">
          {rows.map((row, index) => <li key={row.id}>
            <div className="cms-entry-copy"><h3>{row[config.heading]}</h3><p>{description(group, row)}</p>
              {group === "reviews" && <blockquote>{row.message}</blockquote>}
            </div>
            <div className="admin-actions">
              {group === "members" && <>
                <button className="quiet-button" type="button" disabled={busy || index === 0} aria-label={`Move ${row.name} up`}
                  onClick={() => mutate("PATCH", row.id, { move: "up" }, "Member order updated.")}>↑ Up</button>
                <button className="quiet-button" type="button" disabled={busy || index === rows.length - 1} aria-label={`Move ${row.name} down`}
                  onClick={() => mutate("PATCH", row.id, { move: "down" }, "Member order updated.")}>↓ Down</button>
              </>}
              {group === "reviews" ? <button className="quiet-button" type="button" disabled={busy}
                onClick={() => mutate("PATCH", row.id, { approved: !row.approved }, row.approved ? "Review hidden." : "Review approved.")}>
                {row.approved ? "Hide" : "Approve"}</button>
                : <button className="quiet-button" type="button" disabled={busy}
                  onClick={() => { setEditor(row); setDeleting(null); setFeedback(""); }}>Edit</button>}
              <button className="quiet-button" type="button" disabled={busy}
                onClick={() => { setDeleting(row.id); setEditor(null); setFeedback(""); }}>Delete</button>
            </div>
            {deleting === row.id && <div className="delete-confirm">
              <p>Delete “{row[config.heading]}”?</p>
              <button type="button" className="red-action" disabled={busy} onClick={() => mutate("DELETE", row.id, undefined, "Entry deleted.")}>Delete entry</button>
              <button type="button" className="quiet-button" disabled={busy} onClick={() => setDeleting(null)}>Cancel</button>
            </div>}
          </li>)}
        </ul> : <p className="empty-message">No entries yet.</p>}
      </section>
    </div>
  );
}
