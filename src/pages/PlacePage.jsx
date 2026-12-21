import React, { useEffect, useState } from 'react';
import { getSavedIds, toggleSavedPlace } from '../services/api.js';

export default function PlacePage({ onToggleSaved }) {
  const id = decodeURIComponent(window.location.pathname.split('/').filter(Boolean).at(-1) || '');
  const [place, setPlace] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [saved, setSaved] = useState(false);
  const [state, setState] = useState('loading');
  const [message, setMessage] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`/api/places/${encodeURIComponent(id)}`).then(async (response) => { if (!response.ok) throw new Error('This place could not be found.'); return response.json(); }),
      fetch(`/api/places/${encodeURIComponent(id)}/reviews`).then((response) => response.ok ? response.json() : []),
      getSavedIds().catch(() => [])
    ]).then(([data, placeReviews, savedIds]) => {
      if (!active) return;
      setPlace(data); setReviews(Array.isArray(placeReviews) ? placeReviews : []); setSaved(savedIds.includes(data._id)); setState('ready');
      fetch('/api/add-recently-viewed', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ activityId: data._id, title: data.name, location: data.location }) }).catch(() => {});
    }).catch((error) => { if (active) { setMessage(error.message); setState('error'); } });
    return () => { active = false; };
  }, [id]);

  async function submitReview(event) {
    event.preventDefault(); setReviewBusy(true); setMessage('');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = { rating: Number(form.get('rating')), comment: String(form.get('comment') || '').trim() };
    try {
      const response = await fetch(`/api/places/${encodeURIComponent(id)}/reviews`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(response.status === 401 ? 'Sign in to write a review.' : result.error || 'Review could not be posted.');
      setReviews((current) => [result, ...current]); formElement.reset(); setMessage('Your review was posted.');
    } catch (error) { setMessage(error.message); }
    finally { setReviewBusy(false); }
  }

  if (state === 'loading') return <main className="route-page"><p className="notice">Loading place details…</p></main>;
  if (state === 'error') return <main className="route-page"><div className="empty-state"><h1>We couldn’t load this place.</h1><p>{message}</p><a className="button button-dark" href="/discover">Back to Explore →</a></div></main>;
  const image = place.image ? (place.image.startsWith('http') ? place.image : `/${place.image.replace(/^\//, '')}`) : '/img/giants_causeway.jpg';
  return <main className="place-page"><section className="place-cover"><img src={image} alt=""/><div><span className="eyebrow">{place.category || 'EXPLORE NORTHERN IRELAND'}</span><h1>{place.name}</h1><p>{place.location}</p><button className="button button-light" type="button" onClick={async () => { try { const result = await (onToggleSaved ? onToggleSaved(String(place._id)) : toggleSavedPlace(String(place._id))); setSaved(result.saved); setMessage(result.saved ? 'Saved to your places.' : 'Removed from saved places.'); } catch (error) { setMessage(error.status === 401 ? 'Sign in to save this place.' : error.message); } }}>{saved ? '♥ Saved' : '♡ Save this place'}</button></div></section>
    <div className="place-detail-grid"><section className="place-detail-main"><span className="eyebrow dark">THE EXPERIENCE</span><h2>About this place</h2><p>{place.ext_description || place.description || 'Explore this Northern Ireland activity and make the day your own.'}</p><div className="place-facts">{[['Duration', place.duration], ['Difficulty', place.difficulty], ['Distance', place.distance], ['Suitable for', place.ageGroup]].filter((item) => item[1]).map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div></section><aside className="place-review-panel"><span className="eyebrow dark">COMMUNITY NOTES</span><h2>Reviews</h2><form onSubmit={submitReview} className="review-compose"><label>Rating<select name="rating" required defaultValue=""><option value="" disabled>Select rating</option>{[5,4,3,2,1].map((rating) => <option key={rating} value={rating}>{rating} out of 5</option>)}</select></label><label>Your review<textarea name="comment" rows="3" minLength="2" required placeholder="Share what someone should know…" /></label><button className="button button-dark" type="submit" disabled={reviewBusy}>{reviewBusy ? 'Posting…' : 'Post review'}</button></form>{message && <p role="status" className="review-message">{message}</p>}<div className="review-list">{reviews.length ? reviews.map((review) => <article key={review._id}><strong>{review.name}</strong><span>★ {review.rating}/5</span><p>{review.comment}</p></article>) : <p className="notice">No reviews yet. Be the first to share a note.</p>}</div></aside></div>
  </main>;
}
