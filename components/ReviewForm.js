"use client";

import { useId, useRef, useState } from "react";

const RATINGS = [1, 2, 3, 4, 5];

export default function ReviewForm() {
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState(5);
  const [hovered, setHovered] = useState(0);
  const ratingLabelId = useId();
  const starRefs = useRef([]);

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const review = Object.fromEntries(new FormData(form));
    setSending(true);
    setFeedback("");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(review),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save your review.");
      form.reset();
      setRating(5);
      setHovered(0);
      setFeedback("Review submitted. It will appear here once approved by the club.");
    } catch (error) {
      setFeedback(error instanceof TypeError ? "Could not reach the club. Try again." : error.message);
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(event, index) {
    let nextIndex = null;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") nextIndex = (index + 1) % RATINGS.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") nextIndex = (index - 1 + RATINGS.length) % RATINGS.length;
    if (nextIndex === null) return;
    event.preventDefault();
    setRating(RATINGS[nextIndex]);
    starRefs.current[nextIndex]?.focus();
  }

  const activeLevel = hovered || rating;

  return (
    <form className="review-box panel-form" onSubmit={submit}>
      <h3>Write a review</h3>
      <fieldset disabled={sending}>
        <div className="field-pair">
          <label>
            Your name
            <input name="student_name" required maxLength={100} autoComplete="name" placeholder="Full name" />
          </label>
          <label>
            Department
            <input name="department" required maxLength={120} placeholder="e.g. CSE / Mech" />
          </label>
        </div>
        <label>
          Your review
          <textarea name="message" rows={4} maxLength={1800} required placeholder="What stood out from the last session?" />
        </label>
        <div className="rating-field">
          <span id={ratingLabelId} className="rating-label">Rating</span>
          <input type="hidden" name="rating" value={rating} />
          <div
            className="star-picker"
            role="radiogroup"
            aria-labelledby={ratingLabelId}
            onMouseLeave={() => setHovered(0)}
          >
            {RATINGS.map((n, index) => (
              <button
                key={n}
                ref={(el) => { starRefs.current[index] = el; }}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} out of 5 stars`}
                tabIndex={rating === n ? 0 : -1}
                className={`star-btn${n <= activeLevel ? " is-filled" : ""}`}
                onMouseEnter={() => setHovered(n)}
                onClick={() => setRating(n)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <span aria-hidden="true">★</span>
              </button>
            ))}
            <span className="star-value" aria-hidden="true">{rating} / 5</span>
          </div>
        </div>
        <button className="review-submit" type="submit">{sending ? "Submitting…" : "Submit review →"}</button>
      </fieldset>
      <p className="form-status" aria-live="polite">{feedback}</p>
    </form>
  );
}
