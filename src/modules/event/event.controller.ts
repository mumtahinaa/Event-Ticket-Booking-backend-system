import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service";
import { AppError } from "../../utils/AppError";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const organizer_id = req.user?.id;

    const validationError = await eventService.validateEvent(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: validationError.errors,
      });
    }

    const result = await eventService.eventIntoDb({
      ...req.body,
      organizer_id,
    });

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

const getEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await eventService.getEventList(req.query);
    return res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

const getSingleEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const eventId = Number(id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      throw new AppError("Invalid id", 400);
    }

    const result = await eventService.getSingleEventList(eventId);

    if (result.rowCount === 0) {
      throw new AppError("Event not found", 404);
    }

    return res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      throw new AppError("Invalid id", 400);
    }

    if (!Object.keys(req.body).length) {
      throw new AppError("At least one is required", 400);
    }

    const validationError = eventService.validateUpdateEvent(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: validationError.errors,
      });
    }

    const event = await eventService.getSingleEventList(eventId);

    if (event.rowCount === 0) {
      throw new AppError("Event not found", 404);
    }

    if (
      req.user?.role !== "organizer" ||
      event.rows[0].organizer_id !== req.user?.id
    ) {
      throw new AppError("You are not authorized to update this event", 403);
    }

    const { total_seats, available_seats } = event.rows[0];
    const seat_sold = total_seats - available_seats;

    if (req.body.total_seats && req.body.total_seats < seat_sold) {
      throw new AppError("Total seats below tickets sold", 400);
    }

    const result = await eventService.updateEventData(eventId, req.body);

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      throw new AppError("Invalid id", 400);
    }

    const event = await eventService.getSingleEventList(eventId);

    if (event.rowCount === 0) {
      throw new AppError("Event not found", 404);
    }

    if (event.rows[0].organizer_id !== req.user?.id) {
      throw new AppError("You are not authorized to delete this event", 403);
    }

    const hasConfirmed = await eventService.hasConfirmedBookings(eventId);

    if (hasConfirmed) {
      throw new AppError("Cannot delete event with confirmed bookings", 400);
    }

    await eventService.deleteEventFromDB(eventId);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const eventContoller = {
  createEvent,
  getEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
