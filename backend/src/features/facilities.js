// FACILITIES - PostgreSQL (campuses, buildings, rooms)
import { query } from '../db/connections.js';
import { handle, HttpError } from './helpers.js';

const ROOMS = `
  SELECT r.id, r.name, r.capacity, r.status,
         b.id AS "buildingId", b.name AS building,
         c.id AS "campusId", c.name AS campus
  FROM rooms r
  JOIN buildings b ON b.id = r.building_id
  JOIN campuses c ON c.id = b.campus_id`;

async function findRoom(id) {
  const { rows } = await query(`${ROOMS} WHERE r.id = $1`, [id]);
  if (!rows[0]) throw new HttpError(404, 'NOT_FOUND', 'Room not found.');
  return rows[0];
}

function checkRoom({ name, capacity }) {
  if (!name?.trim() || !Number.isInteger(capacity) || capacity < 1) {
    throw new HttpError(422, 'INVALID_ROOM', 'A name and a capacity of at least 1 are required.');
  }
}

async function checkBuilding(buildingId, campusId) {
  const { rows } = await query('SELECT 1 FROM buildings WHERE id = $1 AND campus_id = $2', [buildingId, campusId]);
  if (!rows[0]) throw new HttpError(422, 'INVALID_BUILDING', 'That building ID does not belong to the selected campus.');
}

export function facilityRoutes(router) {
  router.get('/campuses', handle(async () => (await query(`
    SELECT c.id, c.name, c.location,
           COALESCE(json_agg(json_build_object('id', b.id, 'name', b.name) ORDER BY b.name) FILTER (WHERE b.id IS NOT NULL), '[]') AS buildings
    FROM campuses c LEFT JOIN buildings b ON b.campus_id = c.id
    GROUP BY c.id ORDER BY c.name`)).rows));
  router.get('/rooms', handle(async () => (await query(`${ROOMS} ORDER BY r.name`)).rows));
  router.get('/rooms/:id', handle((req) => findRoom(req.params.id)));

  router.post('/rooms', handle(async (req) => {
    const { buildingId, campusId, name, capacity, status = 'available' } = req.body;
    checkRoom(req.body);
    await checkBuilding(buildingId, campusId);
    const { rows } = await query(
      'INSERT INTO rooms (building_id, name, capacity, status) VALUES ($1, $2, $3, $4) RETURNING id',
      [buildingId, name, capacity, status]);
    return findRoom(rows[0].id);
  }, 201));

  router.patch('/rooms/:id', handle(async (req) => {
    const room = { ...(await findRoom(req.params.id)), ...req.body };
    checkRoom(room);
    await checkBuilding(room.buildingId, room.campusId);
    await query('UPDATE rooms SET building_id = $1, name = $2, capacity = $3, status = $4 WHERE id = $5',
      [room.buildingId, room.name, room.capacity, room.status, req.params.id]);
    return findRoom(req.params.id);
  }));
}





/* hurhurhur dont mind this, same shet but modified
// FACILITIES - PostgreSQL (campuses, buildings, rooms)
import { query } from '../db/connections.js';
import { handle, HttpError } from './helpers.js';


const ROOMS = `
  SELECT r.id, r.name, r.capacity, r.status,
         b.id AS "buildingId", b.name AS building,
         c.id AS "campusId", c.name AS campus
  FROM rooms r
  JOIN buildings b ON b.id = r.building_id
  JOIN campuses c ON c.id = b.campus_id`;

async function findRoom(id) {
  const { rows } = await query(`${ROOMS} WHERE r.id = $1`, [id]);
  if (!rows[0]) throw new HttpError(404, 'NOT_FOUND', 'Room not found.');
  return rows[0];
}


function checkRoom({ name, capacity }) {
  if (!name?.trim() || !Number.isInteger(capacity) || capacity < 1) {
    throw new HttpError(422, 'INVALID_ROOM', 'A name and a capacity of at least 1 are required.');
  }
}


async function checkBuilding(buildingId, campusId) {
  const { rows } = await query('SELECT 1 FROM buildings WHERE id = $1 AND campus_id = $2', [buildingId, campusId]);
  if (!rows[0]) throw new HttpError(422, 'INVALID_BUILDING', 'That building ID does not belong to the selected campus.');
}


export function facilityRoutes(router) {
  router.get('/campuses', handle(async () => (await query('SELECT id, name, location FROM campuses ORDER BY name')).rows));
  router.get('/rooms', handle(async () => (await query(`${ROOMS} ORDER BY r.name`)).rows));
  router.get('/rooms/:id', handle((req) => findRoom(req.params.id)));

  router.post('/rooms', handle(async (req) => {
    const { buildingId, campusId, name, capacity, status = 'available' } = req.body;
    checkRoom(req.body);
    await checkBuilding(buildingId, campusId);
    const { rows } = await query(
      'INSERT INTO rooms (building_id, name, capacity, status) VALUES ($1, $2, $3, $4) RETURNING id',
      [buildingId, name, capacity, status]);
    return findRoom(rows[0].id);
  }, 201));

  router.patch('/rooms/:id', handle(async (req) => {
    const room = { ...(await findRoom(req.params.id)), ...req.body };
    checkRoom(room);
    await checkBuilding(room.buildingId, room.campusId);
    await query('UPDATE rooms SET building_id = $1, name = $2, capacity = $3, status = $4 WHERE id = $5',
      [room.buildingId, room.name, room.capacity, room.status, req.params.id]);
    return findRoom(req.params.id);
  }));
}
*/