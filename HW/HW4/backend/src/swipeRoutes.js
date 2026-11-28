import { Router } from 'express';
import mongoose from 'mongoose';
import { ApiError } from './ApiError.js';
import { Profile, profileOrder } from './models/Profile.js';
import { Swipe, swipeKinds } from './models/Swipe.js';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isId = (value) => typeof value === 'string' && mongoose.isObjectIdOrHexString(value);

function readMutation(body, requiredFields) {
  const keys = ['expectedRevision', 'operationId', ...requiredFields];
  if (!body || typeof body !== 'object' || Array.isArray(body)
    || Object.keys(body).length !== keys.length || !keys.every((key) => Object.hasOwn(body, key))
    || !Number.isSafeInteger(body.expectedRevision) || body.expectedRevision < 0
    || body.expectedRevision === Number.MAX_SAFE_INTEGER
    || typeof body.operationId !== 'string' || !uuid.test(body.operationId)) {
    throw new ApiError(400, 'INVALID_PAYLOAD', 'Supply the required fields, a valid expectedRevision and a UUID operationId.');
  }
  return { expectedRevision: body.expectedRevision, operationId: body.operationId.toLowerCase() };
}

function snapshot(events) {
  const history = [];
  for (const { _id, profileId, kind } of events) {
    if (kind === 'UNDO') history.pop();
    else history.push({ id: String(_id), profileId: String(profileId), kind });
  }
  return { revision: events.at(-1)?.revision ?? 0, history };
}

function isReplay(events, mutation, matches) {
  const event = events.find(({ operationId }) => operationId === mutation.operationId);
  if (!event) return false;
  if (event.revision === mutation.expectedRevision + 1 && matches(event)) return true;
  throw new ApiError(409, 'OPERATION_ID_REUSED', 'This operationId belongs to a different request.');
}

function staleRevision() {
  return new ApiError(409, 'STALE_REVISION', 'The deck changed. Reload its history before retrying.');
}

export function createSwipeRoutes(deckId) {
  const router = Router();

  function readEvents() {
    return Swipe.find({ deckId }).sort({ revision: 1 }).lean();
  }

  async function append(res, status, mutation, matches, prepare) {
    const events = await readEvents();
    const current = snapshot(events);
    if (isReplay(events, mutation, matches)) return res.json(current);
    if (current.revision !== mutation.expectedRevision) throw staleRevision();

    const fields = await prepare(current.history, events);
    let event;
    try {
      // Each revision is a unique insert, so concurrent writes compete for one revision on standalone MongoDB.
      event = await Swipe.create({ deckId, revision: current.revision + 1, operationId: mutation.operationId, ...fields });
    } catch (error) {
      if (error.code !== 11000) throw error;
      const latest = await readEvents();
      if (isReplay(latest, mutation, matches)) return res.json(snapshot(latest));
      throw staleRevision();
    }
    return res.status(status).json(snapshot([...events, event]));
  }

  router.get('/profiles', async (_req, res) => {
    const profiles = await Profile.find().sort(profileOrder).select('name age bio imageUrl').lean();
    res.json(profiles.map(({ _id, name, age, bio, imageUrl }) => ({ id: String(_id), name, age, bio, imageUrl })));
  });

  router.get('/swipes', async (_req, res) => {
    res.json(snapshot(await readEvents()));
  });

  router.post('/swipe', async (req, res) => {
    const mutation = readMutation(req.body, ['profileId', 'kind']);
    const { kind, profileId } = req.body;
    if (!isId(profileId) || !swipeKinds.includes(kind)) {
      throw new ApiError(400, 'INVALID_SWIPE', 'Supply a valid profileId and a kind of PASS, LIKE, or SKIP.');
    }
    const id = profileId.toLowerCase();
    return append(res, 201, mutation, (event) => event.kind === kind && String(event.profileId) === id, async (history) => {
      const next = await Profile.findOne({ _id: { $nin: history.map((record) => record.profileId) } })
        .sort(profileOrder).select('_id').lean();
      if (String(next?._id) !== id) {
        if (!(await Profile.exists({ _id: id }))) throw new ApiError(404, 'PROFILE_NOT_FOUND', 'Profile not found.');
        throw new ApiError(409, 'NOT_NEXT_PROFILE', 'Only the next profile can be swiped.');
      }
      return { kind, profileId: id };
    });
  });

  router.post('/swipe/:id/undo', async (req, res) => {
    const mutation = readMutation(req.body, []);
    if (!isId(req.params.id)) throw new ApiError(400, 'INVALID_SWIPE_ID', 'Supply a valid swipe ID.');
    const id = req.params.id.toLowerCase();
    return append(res, 200, mutation, (event) => event.kind === 'UNDO' && String(event.undoOf) === id, (history, events) => {
      const latest = history.at(-1);
      if (latest?.id !== id) {
        if (!events.some((event) => event.kind !== 'UNDO' && String(event._id) === id)) {
          throw new ApiError(404, 'SWIPE_NOT_FOUND', 'Swipe not found.');
        }
        throw new ApiError(409, 'NOT_LATEST_SWIPE', 'Only the latest active swipe can be undone.');
      }
      return { kind: 'UNDO', profileId: latest.profileId, undoOf: id };
    });
  });

  return router;
}
