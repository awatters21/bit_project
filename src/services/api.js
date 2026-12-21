async function request(url, options = {}) {
  const response = await fetch(url, { credentials: 'same-origin', ...options });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

export const getRandomActivity = () => request('/api/activities/random');
export const completeActivity = (activityId, completionKey) => request('/api/activity-completions', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ activityId, completionKey })
});
export const getActivityHistory = () => request('/api/activity-completions');
export const getSavedPlaces = () => request('/api/saved');
export const getSavedIds = () => request('/api/saved/ids');
export const toggleSavedPlace = (placeId) => request('/api/saved/toggle', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ placeId, listId: 'default' })
});
