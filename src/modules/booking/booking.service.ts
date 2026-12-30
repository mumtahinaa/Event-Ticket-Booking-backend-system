import { pool } from "../../config/db";

const validateBooking = (body: any) => {
  const { event_id, tickets_booked } = body || {};
  const errors: { field: string; message: string }[] = [];

  if (event_id === undefined || event_id === null) {
    errors.push({
      field: "event_id",
      message: "Event ID is required",
    });
  } else if (
    typeof event_id !== "number" ||
    !Number.isInteger(event_id) ||
    event_id <= 0
  ) {
    errors.push({
      field: "event_id",
      message: "Event ID must be a positive integer",
    });
  }

  if (tickets_booked === undefined || tickets_booked === null) {
    errors.push({
      field: "tickets_booked",
      message: "Tickets booked is required",
    });
  } else if (
    typeof tickets_booked !== "number" ||
    !Number.isInteger(tickets_booked) ||
    tickets_booked <= 0
  ) {
    errors.push({
      field: "tickets_booked",
      message: "Tickets booked must be greater than zero",
    });
  }

  if (errors.length > 0) {
    const err: any = new Error("Validation Error");
    err.errors = errors;
    return err;
  }
};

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
      ORDER BY bookings.created_at DESC
    `,
    [userId],
  );
};

const getBookingsByBookingId = async (bookingsId: number) => {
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
    [bookingsId],
  );
};

const getSingleBookingById = async (bookingsId: number) => {
  return await pool.query(
    `
      SELECT * 
      FROM bookings
      WHERE id=$1
    `,
    [bookingsId],
  );
};

const updateBookingStatus = async (bookingId: number, status: string) => {
  return await pool.query(
    `
    UPDATE bookings
    SET status=$1, updated_at=NOW()
    WHERE id=$2
    RETURNING *
    `,
    [status, bookingId],
  );
};

export const bookingService = {
  validateBooking,
  insertEventBooking,
  getBookingsFromDb,
  getBookingsByBookingId,
  getSingleBookingById,
  updateBookingStatus,
};
