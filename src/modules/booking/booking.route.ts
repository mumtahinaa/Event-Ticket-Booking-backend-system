import { Router } from "express";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";
import { bookController } from "./booking.controller";

const route = Router();

route.post(
  "/",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookController.bookEventTicket,
);
route.get(
  "/",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookController.getTicketBookings,
);

export const bookingRoute = route;
