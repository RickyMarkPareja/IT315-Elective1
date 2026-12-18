// SERVICE DESK - MongoDB (service_requests, activity_logs)
import { randomUUID } from 'node:crypto';
import { mongoDb } from '../db/connections.js';
import { DEMO_USER, handle, HttpError } from './helpers.js';

const STATUSES = ['open', 'in_progress', 'resolved'];
const toApi = ({ _id, ...doc }) => ({ id: _id, ...doc });
const requests = async () => (await mongoDb()).collection('service_requests');
const logs = async () => (await mongoDb()).collection('activity_logs');

async function findRequest(id) {
  const doc = await (await requests()).findOne({ _id: id });
  if (!doc) throw new HttpError(404, 'NOT_FOUND', 'Service request not found.');
  return doc;
}

const log = async (requestId, action, oldStatus, newStatus) => (await logs()).insertOne(
  { requestId, actorId: DEMO_USER.id, action, oldStatus, newStatus, timestamp: new Date() });

export function serviceDeskRoutes(router) {
  router.get('/service-requests', handle(async (req) => {
    const filter = {};
    for (const field of ['status', 'priority', 'category']) {
      if (req.query[field]) filter[field] = String(req.query[field]);
    }
    return (await (await requests()).find(filter).sort({ createdAt: -1 }).toArray()).map(toApi);
  }));

  router.get('/service-requests/:id', handle(async (req) => {
    const doc = await findRequest(req.params.id);
    const activityHistory = await (await logs()).find({ requestId: doc._id }).sort({ timestamp: 1 }).toArray();
    return { ...toApi(doc), activityHistory };
  }));

  router.post('/service-requests', handle(async (req) => {
    const { title, description, category, priority, relatedRoomId } = req.body;
    if (!title || !description || !category || !priority) {
      throw new HttpError(400, 'INVALID_INPUT', 'Title, description, category and priority are required.');
    }
    const doc = {
      _id: randomUUID(), title, description, category, priority, relatedRoomId,
      status: 'open', requesterId: DEMO_USER.id, requester: DEMO_USER.name,
      comments: [], createdAt: new Date(), updatedAt: new Date(),
    };
    await (await requests()).insertOne(doc);
    await log(doc._id, 'Request created', null, 'open');
    return toApi(doc);
  }, 201));

  router.post('/service-requests/:id/comments', handle(async (req) => {
    await findRequest(req.params.id);
    if (!req.body.body) throw new HttpError(400, 'INVALID_INPUT', 'Comment text is required.');
    const comment = { id: randomUUID(), authorName: DEMO_USER.name, body: req.body.body, createdAt: new Date() };
    await (await requests()).updateOne({ _id: req.params.id }, { $push: { comments: comment }, $set: { updatedAt: new Date() } });
    return comment;
  }, 201));

  router.patch('/service-requests/:id/status', handle(async (req) => {
    const { status } = req.body;
    if (!STATUSES.includes(status)) throw new HttpError(422, 'INVALID_STATUS', 'Unknown status.');
    const old = await findRequest(req.params.id);
    await (await requests()).updateOne({ _id: old._id }, { $set: { status, updatedAt: new Date() } });
    await log(old._id, 'Status changed', old.status, status);
    return toApi(await findRequest(old._id));
  }));
}




/* ajdhsbkdnadknd aaaaaaaaaaaaaaaaa

// SERVICE DESK - MongoDB (service_requests, activity_logs)
import { randomUUID } from 'node:crypto';
import { mongoDb } from '../db/connections.js';
import { DEMO_USER, handle, HttpError } from './helpers.js';


const STATUSES = ['open', 'in_progress', 'resolved'];
const toApi = ({ _id, ...doc }) => ({ id: _id, ...doc });
const requests = async () => (await mongoDb()).collection('service_requests');
const logs = async () => (await mongoDb()).collection('activity_logs');


async function findRequest(id) {
  const doc = await (await requests()).findOne({ _id: id });
  if (!doc) throw new HttpError(404, 'NOT_FOUND', 'Service request not found.');
  return doc;
}


const log = async (requestId, action, oldStatus, newStatus) => (await logs()).insertOne(
  { requestId, actorId: DEMO_USER.id, action, oldStatus, newStatus, timestamp: new Date() });

export function serviceDeskRoutes(router) {
  router.get('/service-requests', handle(async (req) => {
    const filter = {};
    for (const field of ['status', 'priority', 'category']) {
      if (req.query[field]) filter[field] = String(req.query[field]);
    }
    return (await (await requests()).find(filter).sort({ createdAt: -1 }).toArray()).map(toApi);
  }));

  router.get('/service-requests/:id', handle(async (req) => {
    const doc = await findRequest(req.params.id);
    const activityHistory = await (await logs()).find({ requestId: doc._id }).sort({ timestamp: 1 }).toArray();
    return { ...toApi(doc), activityHistory };
  }));

  router.post('/service-requests', handle(async (req) => {
    const { title, description, category, priority, relatedRoomId } = req.body;
    if (!title || !description || !category || !priority) {
      throw new HttpError(400, 'INVALID_INPUT', 'Title, description, category and priority are required.');
    }
    const doc = {
      _id: randomUUID(), title, description, category, priority, relatedRoomId,
      status: 'open', requesterId: DEMO_USER.id, requester: DEMO_USER.name,
      comments: [], createdAt: new Date(), updatedAt: new Date(),
    };
    await (await requests()).insertOne(doc);
    await log(doc._id, 'Request created', null, 'open');
    return toApi(doc);
  }, 201));

  router.post('/service-requests/:id/comments', handle(async (req) => {
    await findRequest(req.params.id);
    if (!req.body.body) throw new HttpError(400, 'INVALID_INPUT', 'Comment text is required.');
    const comment = { id: randomUUID(), authorName: DEMO_USER.name, body: req.body.body, createdAt: new Date() };
    await (await requests()).updateOne({ _id: req.params.id }, { $push: { comments: comment }, $set: { updatedAt: new Date() } });
    return comment;
  }, 201));

  router.patch('/service-requests/:id/status', handle(async (req) => {
    const { status } = req.body;
    if (!STATUSES.includes(status)) throw new HttpError(422, 'INVALID_STATUS', 'Unknown status.');
    const old = await findRequest(req.params.id);
    await (await requests()).updateOne({ _id: old._id }, { $set: { status, updatedAt: new Date() } });
    await log(old._id, 'Status changed', old.status, status);
    return toApi(await findRequest(old._id));
  }));
}

*/