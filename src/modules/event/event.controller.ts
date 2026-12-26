import type { Request, Response } from "express";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response) => {
  try {
    const organizer_id = req.user?.id;
    const result = await eventService.eventIntoDb({
      ...req.body,
      organizer_id,
    });

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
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
};
