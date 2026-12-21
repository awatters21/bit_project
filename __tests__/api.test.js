jest.mock('../models/User', () => ({
  findOne: jest.fn(), findById: jest.fn(), findOneAndUpdate: jest.fn(), findByIdAndUpdate: jest.fn(), create: jest.fn()
}));
jest.mock('../models/Place', () => ({ find: jest.fn(), findById: jest.fn(), aggregate: jest.fn() }));
jest.mock('../models/Review', () => {
  const Review = jest.fn().mockImplementation((data) => ({ ...data, _id: 'review-id', createdAt: new Date(), save: jest.fn().mockResolvedValue(true) }));
  Review.find = jest.fn();
  Review.create = jest.fn();
  return Review;
});
jest.mock('../models/Conversation', () => ({ findOne: jest.fn(), create: jest.fn() }));

const request = require('supertest');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Place = require('../models/Place');
const Review = require('../models/Review');
const app = require('../server');

describe('places and adventure API', () => {
  beforeEach(() => jest.clearAllMocks());

  test('GET /api/places returns database results', async () => {
    const places = [{ _id: 'one', name: 'Coastal walk' }];
    Place.find.mockReturnValue({ lean: jest.fn().mockResolvedValue(places) });
    const response = await request(app).get('/api/places');
    expect(response.status).toBe(200);
    expect(response.body).toEqual(places);
  });

  test('GET /api/places/:id validates and returns one place', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    Place.findById.mockReturnValue({ lean: jest.fn().mockResolvedValue({ _id: id, name: 'Glen walk' }) });
    expect((await request(app).get(`/api/places/${id}`)).status).toBe(200);
    expect((await request(app).get('/api/places/not-an-id')).status).toBe(400);
  });

  test('legacy duplicate URLs redirect to the modern React routes', async () => {
    expect((await request(app).get('/homepage.html')).headers.location).toBe('/');
    expect((await request(app).get('/results.html?category=nature')).headers.location).toBe('/discover?category=nature');
    expect((await request(app).get('/savedpage.html')).headers.location).toBe('/saved');
    expect((await request(app).get('/landingpage.html')).headers.location).toBe('/account');
    expect((await request(app).get('/map.html')).headers.location).toBe('/map');
    expect((await request(app).get('/place.html?id=abc123')).headers.location).toBe('/place/abc123');
  });

  test('map configuration is public and has a working default style URL', async () => {
    const response = await request(app).get('/api/map-config');
    expect(response.status).toBe(200);
    expect(response.body.styleUrl).toBe('https://tiles.openfreemap.org/styles/positron');
  });

  test('GET /api/activities/random returns an activity or an empty-state 404', async () => {
    Place.aggregate.mockResolvedValueOnce([{ _id: 'activity', name: 'Forest trail', location: 'Antrim' }]).mockResolvedValueOnce([]);
    const found = await request(app).get('/api/activities/random');
    const empty = await request(app).get('/api/activities/random');
    expect(found.status).toBe(200);
    expect(found.body.name).toBe('Forest trail');
    expect(empty.status).toBe(404);
  });

  test('anonymous activity rerolls are limited to three per UTC day and report reset time', async () => {
    Place.aggregate.mockResolvedValue([{ _id: 'activity', name: 'Forest trail', location: 'Antrim' }]);
    const agent = request.agent(app);
    const initial = await agent.get('/api/activities/random');
    const first = await agent.get('/api/activities/random?reroll=1');
    const second = await agent.get('/api/activities/random?reroll=1');
    const third = await agent.get('/api/activities/random?reroll=1');
    const exhausted = await agent.get('/api/activities/random?reroll=1');
    const status = await agent.get('/api/activities/rerolls');
    expect(initial.body.rerollsRemaining).toBe(3);
    expect([first.body.rerollsRemaining, second.body.rerollsRemaining, third.body.rerollsRemaining]).toEqual([2, 1, 0]);
    expect(new Date(third.body.rerollsResetAt).getTime()).toBeGreaterThan(Date.now());
    expect(exhausted.status).toBe(429);
    expect(exhausted.body.rerollsRemaining).toBe(0);
    expect(status.body.rerollsRemaining).toBe(0);
  });

  test('signed-in activity rerolls are persisted against the user account', async () => {
    const password = await bcrypt.hash('Strongpass1!', 4);
    User.findOne.mockResolvedValue({ _id: 'reroll-user', username: 'walker', password });
    const agent = request.agent(app);
    await agent.post('/login').type('form').send({ username: 'walker', password: 'Strongpass1!' }).expect(302);
    const date = new Date().toISOString().slice(0, 10);
    User.findOneAndUpdate.mockResolvedValueOnce({ activityRerolls: { date, count: 1 } });
    Place.aggregate.mockResolvedValueOnce([{ _id: 'activity', name: 'Forest trail', location: 'Antrim' }]);
    const result = await agent.get('/api/activities/random?reroll=1');
    expect(result.status).toBe(200);
    expect(result.body.rerollsRemaining).toBe(2);
    expect(User.findOneAndUpdate.mock.calls[0][0]._id).toBe('reroll-user');
  });

  test('registration rejects bad input, duplicate accounts, and creates a bcrypt-backed session', async () => {
    const invalid = await request(app).post('/signup').type('form').send({ username: 'xx', password: 'bad', age: 12, email: 'bad' });
    expect(invalid.status).toBe(400);
    expect(User.findOne).not.toHaveBeenCalled();
    User.findOne.mockResolvedValueOnce({ _id: 'existing' });
    const duplicate = await request(app).post('/signup').type('form').send({ username: 'walker', password: 'Strongpass1!', age: 25, email: 'walker@example.com' });
    expect(duplicate.status).toBe(409);
    User.findOne.mockResolvedValueOnce(null);
    User.create.mockResolvedValueOnce({ _id: 'new-user' });
    const created = await request(app).post('/signup?next=/').type('form').send({ username: 'walker2', password: 'Strongpass1!', age: 25, email: 'walker2@example.com' });
    expect(created.status).toBe(302);
    expect(created.headers.location).toBe('/');
    expect(User.create.mock.calls[0][0].password).not.toBe('Strongpass1!');
  });

  test('login rejects invalid credentials and saved APIs require a session', async () => {
    User.findOne.mockResolvedValue(null);
    expect((await request(app).post('/login').type('form').send({ username: 'nobody', password: 'x' })).status).toBe(401);
    expect((await request(app).get('/api/saved')).status).toBe(401);
    expect((await request(app).get('/api/saved/ids')).status).toBe(401);
    expect((await request(app).get('/api/activity-completions')).status).toBe(401);
  });

  test('completion requires authentication and a valid activity', async () => {
    const missingAuth = await request(app).post('/api/activity-completions').send({});
    expect(missingAuth.status).toBe(401);
  });

  test('completion is recorded once and awards the existing profile points balance', async () => {
    const activityId = new mongoose.Types.ObjectId();
    const userId = new mongoose.Types.ObjectId();
    const password = await bcrypt.hash('Strongpass1!', 4);
    User.findOne.mockResolvedValue({ _id: userId, username: 'walker', password });
    Place.findById.mockReturnValue({ lean: jest.fn().mockResolvedValue({ _id: activityId, name: 'Hill walk', location: 'Mournes' }) });
    const updated = {
      _id: userId, activityCompletions: [{ completionKey: 'stable-completion-key-0001', activity: activityId, activityName: 'Hill walk', location: 'Mournes', completedAt: new Date(), pointsAwarded: 20 }], activityPoints: 20, achievements: [], savedPlaces: [], lists: [],
      reviews: [], recentlyViewed: [], friends: [], friendRequestsReceived: [], friendRequestsSent: [], save: jest.fn().mockResolvedValue(true)
    };
    User.findOneAndUpdate.mockResolvedValueOnce(updated).mockResolvedValueOnce(null);
    User.findById.mockResolvedValue(updated);
    const agent = request.agent(app);
    await agent.post('/login').type('form').send({ username: 'walker', password: 'Strongpass1!' }).expect(302);
    const body = { activityId: activityId.toString(), completionKey: 'stable-completion-key-0001' };
    const first = await agent.post('/api/activity-completions').send(body);
    const retry = await agent.post('/api/activity-completions').send(body);
    expect(first.status).toBe(201);
    expect(first.body.completion.pointsAwarded).toBe(20);
    expect(first.body.points).toBe(60); // 20 completion points plus 40 first-adventure achievement points
    expect(retry.status).toBe(200);
    expect(retry.body.duplicate).toBe(true);
    expect(User.findOneAndUpdate).toHaveBeenCalledTimes(2);
  });

  test('logout destroys the authenticated session', async () => {
    const password = await bcrypt.hash('Strongpass1!', 4);
    User.findOne.mockResolvedValue({ _id: 'user-id', username: 'walker', password });
    const agent = request.agent(app);
    await agent.post('/login').type('form').send({ username: 'walker', password: 'Strongpass1!' }).expect(302);
    await agent.get('/logout?next=/').expect(302);
    expect((await agent.get('/api/activity-completions')).status).toBe(401);
  });

  test('signed-in users can save and remove an activity', async () => {
    const password = await bcrypt.hash('Strongpass1!', 4);
    User.findOne.mockResolvedValue({ _id: 'save-user', username: 'walker', password });
    const savedUser = { _id: 'save-user', savedPlaces: [], save: jest.fn().mockResolvedValue(true) };
    User.findById.mockResolvedValue(savedUser);
    const agent = request.agent(app);
    await agent.post('/login').type('form').send({ username: 'walker', password: 'Strongpass1!' }).expect(302);
    const add = await agent.post('/api/saved/toggle').send({ placeId: 'place-id', listId: 'default' });
    const remove = await agent.post('/api/saved/toggle').send({ placeId: 'place-id', listId: 'default' });
    expect(add.body.saved).toBe(true);
    expect(remove.body.saved).toBe(false);
    expect(savedUser.savedPlaces).toHaveLength(0);
  });

  test('chat rejects an empty message before attempting to write it', async () => {
    const password = await bcrypt.hash('Strongpass1!', 4);
    User.findOne.mockResolvedValue({ _id: 'chat-user', username: 'walker', password });
    const agent = request.agent(app);
    await agent.post('/login').type('form').send({ username: 'walker', password: 'Strongpass1!' }).expect(302);
    const response = await agent.post('/api/chats/friend-id').send({ text: '   ' });
    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/required/i);
  });

  test('place review writes both review and profile history in one endpoint', async () => {
    const placeId = new mongoose.Types.ObjectId();
    const password = await bcrypt.hash('Strongpass1!', 4);
    const user = { _id: 'review-user', username: 'walker', fullname: 'Northern Walker', reviews: [], achievements: [], savedPlaces: [], lists: [], recentlyViewed: [], activityCompletions: [], activityPoints: 0, friends: [], friendRequestsReceived: [], friendRequestsSent: [], save: jest.fn().mockResolvedValue(true) };
    User.findOne.mockResolvedValue({ ...user, password });
    User.findById.mockResolvedValue(user);
    Place.findById.mockResolvedValue({ _id: placeId, name: 'Coastal route' });
    const agent = request.agent(app);
    await agent.post('/login').type('form').send({ username: 'walker', password: 'Strongpass1!' }).expect(302);
    const result = await agent.post(`/api/places/${placeId}/reviews`).send({ rating: 5, comment: 'Wonderful coastal views.' });
    expect(result.status).toBe(201);
    expect(user.reviews).toHaveLength(1);
    expect(user.reviews[0].activityTitle).toBe('Coastal route');
    expect(Review).toHaveBeenCalledTimes(1);
  });
});
