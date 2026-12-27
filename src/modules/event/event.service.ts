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

export const eventService = {
  eventIntoDb,
  validateEvent,
};
