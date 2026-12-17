"use client";

import { useId, useRef, useState } from "react";

const RATINGS = [1, 2, 3, 4, 5];

export default function ReviewForm() {
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState(5);
  const [hovered, setHovered] = useState(0);
  const ratingLabelId = useId();
  const markRefs = useRef([]);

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
      setRating(5);
      setHovered(0);
      setFeedback("Review received. The club will read it before it appears on the noticeboard.");
    } catch (error) {
      setFeedback(error instanceof TypeError ? "Could not reach the club. Try again." : error.message);
    } finally {
      setSending(false);
    }
  }

  function handleRatingKeyDown(event, index) {
    let nextIndex = null;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") nextIndex = (index + 1) % RATINGS.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") nextIndex = (index - 1 + RATINGS.length) % RATINGS.length;
    if (nextIndex === null) return;
    event.preventDefault();
    setRating(RATINGS[nextIndex]);
    markRefs.current[nextIndex]?.focus();
  }

  const activeLevel = hovered || rating;

  return (
    <form className="review-form dropbox-slip panel-form" onSubmit={submit}>
      <div className="dropbox-head">
        <span>DROP-BOX SLIP {"//"} PUBLIC WALL</span>
        <span>MODERATION QUEUE</span>
      </div>
      <h3>Submit a Review</h3>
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
          Your note
          <textarea name="message" rows={4} maxLength={1800} required placeholder="Write what stood out at the last session…" />
        </label>
        <div className="rating-field">
          <span id={ratingLabelId} className="rating-label">Ink tally rating</span>
          <input type="hidden" name="rating" value={rating} />
          <div
            className="rating-picker"
            role="radiogroup"
            aria-labelledby={ratingLabelId}
            onMouseLeave={() => setHovered(0)}
          >
            {RATINGS.map((n, index) => {
              const selected = rating === n;
              const filled = n <= activeLevel;
              return (
                <button
                  key={n}
                  ref={(el) => { markRefs.current[index] = el; }}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={`${n} out of 5`}
                  tabIndex={selected ? 0 : -1}
                  className={`rating-block${filled ? " is-filled" : ""}`}
                  onMouseEnter={() => setHovered(n)}
                  onClick={() => setRating(n)}
                  onKeyDown={(event) => handleRatingKeyDown(event, index)}
                >
                  <span className="rating-stroke" aria-hidden="true">/</span>
                </button>
              );
            })}
            <span className="rating-value" aria-hidden="true">{rating} / 5</span>
          </div>
        </div>
        <button className="dropbox-submit" type="submit">{sending ? "Filing slip…" : "Drop review slip →"}</button>
      </fieldset>
      <p className="form-status" aria-live="polite">{feedback}</p>
    </form>
  );
}
