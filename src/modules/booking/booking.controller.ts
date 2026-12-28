import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import { eventService } from "../event/event.service";

const bookEventTicket = async (req: Request, res: Response) => {
  try {
    const currentDate = new Date();
    const attendee_id = req.user?.id;

    const event = await eventService.getSingleEventList(req.body.event_id);
    const eventData = event.rows[0];

    if (event.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (attendee_id === eventData.organizer_id) {
      return res.status(403).json({
        success: false,
        message: "Organizer cannot book their own events",
      });
    }

    if (currentDate > eventData.date) {
      return res.status(404).json({
        success: false,
        message: "Event already passed",
      });
    }

    if (req.body.tickets_booked > eventData.available_seats) {
      return res.status(400).json({
        success: false,
        message: "Insufficient seats.",
      });
    }

    const event_price = eventData.price;
    const availableSeats = eventData.available_seats - req.body.tickets_booked;

    await eventService.updateEventAvailableSeats(
      req.body.event_id,
      availableSeats,
    );

    const result = await bookingService.insertEventBooking({
      ...req.body,
      attendee_id,
      event_price,
    });

    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    return res.status(error?.statusCode || 500).json({
      success: false,
      message: error?.message || "Internal Server Error",
      error: error,
    });
  }
};

const getTicketBookings = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.getBookingsFromDb(req.user?.id);

    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result.rows[0] ?? [],
    });
  } catch (error: any) {
    return res.status(error?.statusCode || 500).json({
      success: false,
      message: error?.message || "Internal Server Error",
      error: error,
    });
  }
};

const cancelBookings = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const bookingsId = Number(id);

    if (!Number.isInteger(bookingsId) || bookingsId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid id",
      });
    }

    const curDate = new Date();
    const bookingData = await bookingService.getSingleBookingById(bookingsId);

    if (bookingData.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (bookingData.rows[0].attendee_id !== req.user?.id) {
      return res.status(403).json({
        success: false,
        message: "Bookings belongs to another user",
      });
    }

    if (bookingData.rows[0].status === "cancelled") {
      return res.status(409).json({
        success: false,
        message: "Booking already cancelled",
      });
    }

    const book = await bookingService.getBookingsByBookingId(bookingsId);

    if (new Date(book.rows[0].event.date) < curDate) {
      return res.status(400).json({
        success: false,
        message: " A booking cannot be cancelled after the event has started ",
      });
    }

    const newAvailableSeats =
      book.rows[0].event.available_seats + book.rows[0].tickets_booked;

    await eventService.updateEventAvailableSeats(
      book.rows[0].event.id,
      newAvailableSeats,
    );

    const result = await bookingService.updateBookingStatus(
      bookingData.rows[0].id,
      "cancelled",
    );

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    return res.status(error?.statusCode || 500).json({
      success: false,
      message: error?.message || "Internal Server Error",
      error: error,
    });
  }
};

export const bookController = {
  bookEventTicket,
  getTicketBookings,
  cancelBookings,
};
