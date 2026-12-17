"use client";

import { useEffect, useRef, useState } from "react";
import { collections } from "../lib/collections";
import CloudinaryUpload from "./CloudinaryUpload";

export default function AdminEditor({ group, entry, busy, onSave, onCancel }) {
  const { singular, fields } = collections[group];
  const heading = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [draft, setDraft] = useState(() => Object.fromEntries(
    fields.map((field) => [field.name, entry[field.name] ?? field.initial ?? ""])
  ));
  useEffect(() => { heading.current?.focus(); }, []);
  function change(name, value) { setDraft((record) => ({ ...record, [name]: value })); }

  return (
    <form className="admin-editor panel-form" onSubmit={(event) => {
      event.preventDefault();
      if (!uploading && !busy) onSave(draft);
    }}>
      <h3 ref={heading} tabIndex={-1}>{entry.id ? "Edit" : "New"} {singular}</h3>
      <fieldset disabled={busy}>
        <div className="editor-fields">
          {fields.map((field) => {
            const { name, label, type, required } = field;
            if (type === "upload") return <CloudinaryUpload key={name} field={field} value={draft[name]} onUploading={setUploading}
              onChange={(url, kind) => setDraft((record) => ({
                ...record, [name]: url, ...(group === "posts" && kind ? { media_type: kind } : {}),
              }))} />;
            if (type === "checkbox") return <label key={name} className="checkbox-field">
              <input name={name} type="checkbox" checked={draft[name]} onChange={(event) => change(name, event.target.checked)} />{label}
            </label>;
            return <label key={name} className={type === "textarea" ? "wide-field" : undefined}>{label}
              {type === "select" ? <select name={name} value={draft[name]} onChange={(event) => change(name, event.target.value)}>
                {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
              </select> : type === "textarea" ? <textarea name={name} value={draft[name]} required={required} maxLength={field.max}
                rows={name === "blog_content" ? 7 : 3} onChange={(event) => change(name, event.target.value)} />
                : <input name={name} value={draft[name]} required={required}
                  type={type === "instagram" ? "url" : "text"} inputMode={type === "url" || type === "instagram" ? "url" : undefined}
                  maxLength={field.max ?? (["url", "instagram"].includes(type) ? 4096 : 200)}
                  onChange={(event) => change(name, event.target.value)} />}
            </label>;
          })}
        </div>
        <div className="admin-actions">
          <button className="paper-action" type="submit" disabled={uploading}>{busy ? "Saving…" : "Save " + singular}</button>
          <button className="quiet-button" type="button" onClick={onCancel}>Cancel</button>
        </div>
      </fieldset>
    </form>
  );
}
