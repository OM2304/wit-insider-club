"use client";

import { useState } from "react";

export default function ReviewForm() {
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const review = Object.fromEntries(new FormData(form));
    setSending(true);
    setFeedback("");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(review),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save your review.");
      form.reset();
      setFeedback("Review received. The club will read it before it appears here.");
    } catch (error) {
      setFeedback(error instanceof TypeError ? "Could not reach the club. Try again." : error.message);
    } finally {
      setSending(false);
    }
  }
  return (
    <form className="review-form panel-form" onSubmit={submit}>
      <h3>Submit a Review</h3>
      <fieldset disabled={sending}>
        <div className="field-pair">
          <label>Your name<input name="student_name" required maxLength={100} autoComplete="name" /></label>
          <label>Department<input name="department" required maxLength={120} /></label>
        </div>
        <label>Your review<textarea name="message" rows={4} maxLength={1800} required /></label>
        <label>Rating<select name="rating" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}</select></label>
        <button className="paper-action" type="submit">{sending ? "Submitting…" : "Submit review"}</button>
      </fieldset>
      <p className="form-status" aria-live="polite">{feedback}</p>
    </form>
  );
}
