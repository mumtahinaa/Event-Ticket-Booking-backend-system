import { pool } from "../../config/db";
import { IEvent, IEventUpdate } from "./event.interface";

const validateEvent = (body: any) => {
  const { title, description, category, date, location, total_seats, price } =
    body || {};

  const errors: { field: string; message: string }[] = [];

  if (typeof title !== "string" || title.trim().length === 0) {
    errors.push({ field: "title", message: "Title is required" });
  }

  if (typeof description !== "string" || description.trim().length === 0) {
    errors.push({ field: "description", message: "Description is required" });
  }

  if (typeof category !== "string" || category.trim().length === 0) {
    errors.push({ field: "category", message: "Category is required" });
  }

  if (
    typeof date !== "string" ||
    date.trim().length === 0 ||
    Number.isNaN(Date.parse(date))
  ) {
    errors.push({ field: "date", message: "A valid date is required" });
  }

  if (typeof location !== "string" || location.trim().length === 0) {
    errors.push({ field: "location", message: "Location is required" });
  }

  if (total_seats === undefined || total_seats === null) {
    errors.push({
      field: "total_seats",
      message: "Total seats is required",
    });
  } else if (
    typeof total_seats !== "number" ||
    !Number.isInteger(total_seats) ||
    total_seats <= 0
  ) {
    errors.push({
      field: "total_seats",
      message: "Total seats must be a positive integer",
    });
  }

  if (price === undefined || price === null) {
    errors.push({
      field: "price",
      message: "Price is required",
    });
  } else if (
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    errors.push({
      field: "price",
      message: "Price must be a number of 0 or greater",
    });
  }

  if (errors.length > 0) {
    const err: any = new Error("Validation Error");
    err.errors = errors;
    return err;
  }
};

const validateUpdateEvent = (body: any) => {
  const { title, description, category, date, location, total_seats, price } =
    body || {};
  const errors: { field: string; message: string }[] = [];

  if (
    title !== undefined &&
    (typeof title !== "string" || title.trim().length === 0)
  ) {
    errors.push({
      field: "title",
      message: "Title must be a non-empty string",
    });
  }

  if (
    description !== undefined &&
    (typeof description !== "string" || description.trim().length === 0)
  ) {
    errors.push({
      field: "description",
      message: "Description must be a non-empty string",
    });
  }

  if (
    category !== undefined &&
    (typeof category !== "string" || category.trim().length === 0)
  ) {
    errors.push({
      field: "category",
      message: "Category must be a non-empty string",
    });
  }

  if (
    date !== undefined &&
    (typeof date !== "string" ||
      date.trim().length === 0 ||
      Number.isNaN(Date.parse(date)))
  ) {
    errors.push({ field: "date", message: "Date must be a valid date" });
  }

  if (
    location !== undefined &&
    (typeof location !== "string" || location.trim().length === 0)
  ) {
    errors.push({
      field: "location",
      message: "Location must be a non-empty string",
    });
  }

  if (
    total_seats !== undefined &&
    (typeof total_seats !== "number" ||
      !Number.isInteger(total_seats) ||
      total_seats <= 0)
  ) {
    errors.push({
      field: "total_seats",
      message: "Total seats must be a positive number",
    });
  }

  if (
    price !== undefined &&
    (typeof price !== "number" || !Number.isFinite(price) || price < 0)
  ) {
    errors.push({
      field: "price",
      message: "Price must be a positive number",
    });
  }

  if (errors.length > 0) {
    const err: any = new Error("Validation Error");
    err.errors = errors;
    return err;
  }
};

const hasConfirmedBookings = async (eventId: number) => {
  const result = await pool.query(
    `SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
    [eventId],
  );
  return result.rows.length > 0;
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
    UPDATE events
    SET available_seats=$1, updated_at=NOW()
    WHERE id=$2
    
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
  validateUpdateEvent,
  getEventList,
  getSingleEventList,
  updateEventData,
  deleteEventFromDB,
  updateEventAvailableSeats,
  hasConfirmedBookings,
};
