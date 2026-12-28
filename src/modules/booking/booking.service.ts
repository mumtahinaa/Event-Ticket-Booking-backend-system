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
export const bookingService = {
  insertEventBooking,
};
