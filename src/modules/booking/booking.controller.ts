import type { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service";
import { eventService } from "../event/event.service";
import { AppError } from "../../utils/AppError";

const bookEventTicket = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const currentDate = new Date();
    const attendee_id = req.user?.id;

    const validationError = bookingService.validateBooking(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: validationError.errors,
      });
    }

    const event = await eventService.getSingleEventList(req.body.event_id);
    const eventData = event.rows[0];

    if (event.rowCount === 0) {
      throw new AppError("Event not found", 404);
    }

    if (attendee_id === eventData.organizer_id) {
      throw new AppError("Organizer cannot book their own events", 403);
    }

    if (currentDate > eventData.date) {
      throw new AppError("Event already passed", 400);
    }

    if (req.body.tickets_booked > eventData.available_seats) {
      throw new AppError("Insufficient seats.", 400);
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
  } catch (error) {
    next(error);
  }
};

const getTicketBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await bookingService.getBookingsFromDb(req.user?.id);

    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const bookingsId = Number(id);

    if (!Number.isInteger(bookingsId) || bookingsId <= 0) {
      throw new AppError("Invalid id", 400);
    }

    const curDate = new Date();
    const bookingData = await bookingService.getSingleBookingById(bookingsId);

    if (bookingData.rowCount === 0) {
      throw new AppError("Booking not found", 404);
    }

    if (bookingData.rows[0].attendee_id !== req.user?.id) {
      throw new AppError("Bookings belongs to another user", 403);
    }

    if (bookingData.rows[0].status === "cancelled") {
      throw new AppError("Booking already cancelled", 409);
    }

    const book = await bookingService.getBookingsByBookingId(bookingsId);

    if (new Date(book.rows[0].event.date) < curDate) {
      throw new AppError("A booking cannot be cancelled after the event has started", 400);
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
  } catch (error) {
    next(error);
  }
};

export const bookController = {
  bookEventTicket,
  getTicketBookings,
  cancelBookings,
};
