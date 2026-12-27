import { pool } from "../../config/db";
import { IEvent } from "./event.interface";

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

export const eventService = {
  eventIntoDb,
  validateEvent,
  getEventList,
};
