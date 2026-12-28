import { pool } from "../../config/db";
import { IEvent, IEventUpdate } from "./event.interface";

const validateEvent = (body: any): boolean => {
  const { title, description, category, date, location, total_seats, price } =
    body;

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof description !== "string" ||
    !description.trim() ||
    typeof category !== "string" ||
    !category.trim() ||
    typeof location !== "string" ||
    !location.trim() ||
    !date ||
    isNaN(Date.parse(date)) ||
    typeof total_seats !== "number" ||
    total_seats <= 0 ||
    typeof price !== "number" ||
    price < 0
  ) {
    return true;
  }

  return false;
};

const eventIntoDb = (payload: IEvent) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = payload;

  return pool.query(
    `
    	INSERT INTO events(title, description, category, date, location, total_seats, available_seats, price, organizer_id) 
		VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8) 
		RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ],
  );
};

const getEventList = async (query: any) => {
  const search = query?.search;

  if (search) {
    return await pool.query(
      `
        SELECT * FROM events
        WHERE title ILIKE $1 OR description ILIKE $1
        ORDER BY created_at DESC
      `,
      [`%${search}%`],
    );
  }

  return await pool.query(`SELECT * FROM events ORDER BY created_at DESC`);
};

const getSingleEventList = async (id: number) => {
  return await pool.query(
    `
        SELECT 
            events.id,
            events.title,
            events.description,
            events.category,
            events.date,
            events.location,
            events.total_seats,
            events.available_seats,
            events.price,
            events.organizer_id,
            json_build_object(
                'id', users.id,
                'name', users.name,
                'email', users.email
            ) AS organizer,
            events.created_at,
            events.updated_at
        FROM events
        JOIN users ON users.id = events.organizer_id
        WHERE events.id=$1
    `,
    [id],
  );
};

const updateEventData = async (id: number, payload: IEventUpdate) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  return await pool.query(
    `
      UPDATE events
      SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        available_seats = CASE
          WHEN $6 IS NOT NULL THEN $6 - (total_seats - available_seats)
          ELSE available_seats
        END,
        price = COALESCE($7, price),
        updated_at = NOW()
      WHERE id = $8
      RETURNING *
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      id,
    ],
  );
};

const updateEventAvailableSeats = async (
  eventId: number,
  availableSeats: number,
) => {
  return await pool.query(
    `
    UPDATE events SET available_seats=$1 WHERE   id=$2
    `,
    [availableSeats, eventId],
  );
};

const deleteEventFromDB = async (id: number) => {
  return await pool.query(
    `
        DELETE FROM events
        WHERE id=$1    
    `,
    [id],
  );
};

export const eventService = {
  eventIntoDb,
  validateEvent,
  getEventList,
  getSingleEventList,
  updateEventData,
  deleteEventFromDB,
  updateEventAvailableSeats,
};
