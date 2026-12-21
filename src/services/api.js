async function request(url, options = {}) {
  const response = await fetch(url, { credentials: 'same-origin', ...options });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.rerollsRemaining = payload.rerollsRemaining;
    error.rerollsResetAt = payload.rerollsResetAt;
    throw error;
  }
  return payload;
}

export const getRandomActivity = (reroll = false) => request(`/api/activities/random${reroll ? '?reroll=1' : ''}`);
export const getRerollStatus = async () => {
  const status = await request('/api/activities/rerolls');
  return { remaining: status.rerollsRemaining, resetsAt: status.rerollsResetAt };
};
export const completeActivity = (activityId, completionKey) => request('/api/activity-completions', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ activityId, completionKey })
});
export const getActivityHistory = () => request('/api/activity-completions');
export const getSavedPlaces = () => request('/api/saved');
export const getSavedIds = () => request('/api/saved/ids');
export const toggleSavedPlace = (placeId) => request('/api/saved/toggle', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ placeId, listId: 'default' })
});
