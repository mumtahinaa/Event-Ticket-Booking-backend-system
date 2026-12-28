import { pool } from "../../config/db";

const insertEventBooking = async (payload: any) => {
  const { event_id, tickets_booked, attendee_id, event_price } = payload;

  return await pool.query(
    `
    INSERT INTO bookings(event_id, attendee_id, tickets_booked, total_price, status) VALUES ($1, $2, $3, $4, $5) RETURNING *
    `,
    [
      event_id,
      attendee_id,
      tickets_booked,
      tickets_booked * event_price,
      "confirmed",
    ],
  );
};

const getBookingsFromDb = async (userId: number) => {
  return await pool.query(
    `
      SELECT 
        bookings.id ,
        json_build_object (
          'id',events.id,
          'title',events.title,
          'date',events.date,
          'location',events.location
        ) AS event, 
        bookings.tickets_booked,
        bookings.total_price,
        bookings.status,
        bookings.created_at 
      FROM bookings
      JOIN events ON events.id = bookings.event_id
      WHERE bookings.attendee_id=$1
    `,
    [userId],
  );
};

const getBookingsByBookingId = async (params: any) => {
  const { id } = params;
  return await pool.query(
    `
      SELECT 
        bookings.id ,
        json_build_object (
          'id', events.id,
          'title', events.title,
          'date', events.date,
          'location', events.location,
          'available_seats', events.available_seats
        ) AS event, 
        bookings.tickets_booked,
        bookings.total_price,
        bookings.status,
        bookings.created_at 
      FROM bookings
      JOIN events ON events.id = bookings.event_id
      WHERE bookings.id=$1
    `,
    [id],
  );
};

const getSingleBookingById = async (params: any) => {
  const { id } = params;

  return await pool.query(
    `
      SELECT * 
      FROM bookings
      WHERE id=$1
    `,
    [id],
  );
};
const updateBookingStatus = async (bookingId: number, status: string) => {
  return await pool.query(
    `
     UPDATE bookings SET status=$1 WHERE id=$2 RETURNING *

    `,
    [status, bookingId],
  );
};

export const bookingService = {
  insertEventBooking,
  getBookingsFromDb,
  getBookingsByBookingId,
  getSingleBookingById,
  updateBookingStatus,
};
