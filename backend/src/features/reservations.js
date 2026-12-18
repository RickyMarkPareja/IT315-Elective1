// RESERVATIONS - PostgreSQL. The database itself blocks double booking (see setup.sql).
import { query } from '../db/connections.js';
import { DEMO_USER, handle, HttpError } from './helpers.js';

const RESERVATIONS = `
  SELECT v.id, v.room_id AS "roomId", r.name AS "roomName",
         to_char(v.reservation_date, 'YYYY-MM-DD') AS "reservationDate",
         v.time_slot AS "timeSlot", v.status, u.name AS "userName"
  FROM reservations v
  JOIN rooms r ON r.id = v.room_id
  JOIN users u ON u.id = v.user_id`;

const findOne = async (where, params) => (await query(`${RESERVATIONS} WHERE ${where}`, params)).rows[0];

export function reservationRoutes(router) {
  router.get('/reservations', handle(async () =>
    (await query(`${RESERVATIONS} ORDER BY v.created_at DESC`)).rows));

  router.post('/reservations', handle(async (req) => {
    const { roomId, reservationDate, timeSlot } = req.body;
    const key = req.get('Idempotency-Key');
    if (!key || !roomId || !reservationDate || !timeSlot) {
      throw new HttpError(400, 'INVALID_INPUT', 'Room, date, time slot and Idempotency-Key are required.');
    }

    // Idempotency: the same request sent twice returns the first result, not a second booking.
    const replay = async () => {
      const saved = await findOne('v.user_id = $1 AND v.idempotency_key = $2', [DEMO_USER.id, key]);
      if (saved && (saved.roomId !== roomId || saved.reservationDate !== reservationDate || saved.timeSlot !== timeSlot)) {
        throw new HttpError(422, 'KEY_REUSED', 'This Idempotency-Key was used for a different reservation.');
      }
      return saved;
    };
    const earlier = await replay();
    if (earlier) return earlier;

    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date());
    if (reservationDate < today) throw new HttpError(422, 'PAST_DATE', 'You cannot reserve a room for a date that has already passed.');

    const room = (await query('SELECT status FROM rooms WHERE id = $1', [roomId])).rows[0];
    if (room?.status !== 'available') throw new HttpError(422, 'ROOM_UNAVAILABLE', 'This room is not available.');

    try {
      const { rows } = await query(
        `INSERT INTO reservations (room_id, user_id, reservation_date, time_slot, idempotency_key)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [roomId, DEMO_USER.id, reservationDate, timeSlot, key]);
      return findOne('v.id = $1', [rows[0].id]);
    } catch (error) {
      if (error.code !== '23505') throw error; // 23505 = unique rule broken
      const saved = await replay();
      if (saved) return saved;
      throw new HttpError(409, 'RESERVATION_CONFLICT', 'The room is already reserved for this date and time slot.');
    }
  }, 201));

  router.patch('/reservations/:id/cancel', handle(async (req) => {
    const { rowCount } = await query(
      "UPDATE reservations SET status = 'cancelled' WHERE id = $1 AND status = 'active'", [req.params.id]);
    const reservation = await findOne('v.id = $1', [req.params.id]);
    if (!reservation) throw new HttpError(404, 'NOT_FOUND', 'Reservation not found.');
    if (!rowCount) throw new HttpError(409, 'ALREADY_CANCELLED', 'This reservation is already cancelled.');
    return reservation;
  }));
}




/* dont mind dis grrrr

// RESERVATIONS - PostgreSQL. The database itself blocks double booking (see setup.sql).
import { query } from '../db/connections.js';
import { DEMO_USER, handle, HttpError } from './helpers.js';


const RESERVATIONS = `
  SELECT v.id, v.room_id AS "roomId", r.name AS "roomName",
         to_char(v.reservation_date, 'YYYY-MM-DD') AS "reservationDate",
         v.time_slot AS "timeSlot", v.status, u.name AS "userName"
  FROM reservations v
  JOIN rooms r ON r.id = v.room_id
  JOIN users u ON u.id = v.user_id`;

const findOne = async (where, params) => (await query(`${RESERVATIONS} WHERE ${where}`, params)).rows[0];


export function reservationRoutes(router) {
  router.get('/reservations', handle(async () =>
    (await query(`${RESERVATIONS} ORDER BY v.created_at DESC`)).rows));

  router.post('/reservations', handle(async (req) => {
    const { roomId, reservationDate, timeSlot } = req.body;
    const key = req.get('Idempotency-Key');
    if (!key || !roomId || !reservationDate || !timeSlot) {
      throw new HttpError(400, 'INVALID_INPUT', 'Room, date, time slot and Idempotency-Key are required.');
    }

    
    // Idempotency: the same request sent twice returns the first result, not a second booking.
    const replay = async () => {
      const saved = await findOne('v.user_id = $1 AND v.idempotency_key = $2', [DEMO_USER.id, key]);
      if (saved && (saved.roomId !== roomId || saved.reservationDate !== reservationDate || saved.timeSlot !== timeSlot)) {
        throw new HttpError(422, 'KEY_REUSED', 'This Idempotency-Key was used for a different reservation.');
      }
      return saved;
    };
    const earlier = await replay();
    if (earlier) return earlier;

    const room = (await query('SELECT status FROM rooms WHERE id = $1', [roomId])).rows[0];
    if (room?.status !== 'available') throw new HttpError(422, 'ROOM_UNAVAILABLE', 'This room is not available.');

    try {
      const { rows } = await query(
        `INSERT INTO reservations (room_id, user_id, reservation_date, time_slot, idempotency_key)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [roomId, DEMO_USER.id, reservationDate, timeSlot, key]);
      return findOne('v.id = $1', [rows[0].id]);
    } catch (error) {
      if (error.code !== '23505') throw error; // 23505 = unique rule broken
      const saved = await replay();
      if (saved) return saved;
      throw new HttpError(409, 'RESERVATION_CONFLICT', 'The room is already reserved for this date and time slot.');
    }
  }, 201));


  router.patch('/reservations/:id/cancel', handle(async (req) => {
    const { rowCount } = await query(
      "UPDATE reservations SET status = 'cancelled' WHERE id = $1 AND status = 'active'", [req.params.id]);
    const reservation = await findOne('v.id = $1', [req.params.id]);
    if (!reservation) throw new HttpError(404, 'NOT_FOUND', 'Reservation not found.');
    if (!rowCount) throw new HttpError(409, 'ALREADY_CANCELLED', 'This reservation is already cancelled.');
    return reservation;
  }));
}

*/