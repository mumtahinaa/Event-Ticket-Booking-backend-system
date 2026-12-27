import type { Request, Response } from "express";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response) => {
  try {
    const organizer_id = req.user?.id;

    const validationError = await eventService.validateEvent(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: "Validation failure",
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
  } catch (error: any) {
    return res.status(error?.statusCode || 500).json({
      success: false,
      message: error?.message || "Internal Server Error",
      error: error,
    });
  }
};

const getEvents = async (req: Request, res: Response) => {
  try {
    const result = await eventService.getEventList(req.query);
    return res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result.rows,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Internal Server Error",
      error: error,
    });
  }
};

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const eventId = Number(id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid id",
      });
    }

    const result = await eventService.getSingleEventList(eventId);

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Internal Server Error",
      error: error,
    });
  }
};

const updateEvent = async (req: Request, res: Response) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid id",
      });
    }

    if (!Object.keys(req.body).length) {
      return res.status(400).json({
        success: false,
        message: "Empty body",
      });
    }

    const event = await eventService.getSingleEventList(eventId);

    if (event.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    const { total_seats, available_seats } = event.rows[0];
    const seat_sold = total_seats - available_seats;

    if (req.body?.total_seats && req.body.total_seats > seat_sold) {
      return res.status(400).json({
        success: false,
        message: "Total seats below tickets sold",
      });
    }

    const result = await eventService.updateEventData(eventId, req.body);

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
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

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid id",
      });
    }

    const event = await eventService.getSingleEventList(eventId);

    if (event.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    await eventService.deleteEventFromDB(eventId);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const eventContoller = {
  createEvent,
  getEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
