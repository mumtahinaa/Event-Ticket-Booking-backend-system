import { Router } from "express";
import { eventContoller } from "./event.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";

const route = Router();

route.post("/", auth(USER_ROLE.organizer), eventContoller.createEvent);
route.get("/", eventContoller.getEvents);
route.get("/:id", eventContoller.getSingleEvent);
route.patch("/:id", auth(USER_ROLE.organizer), eventContoller.updateEvent);
route.delete("/:id", auth(USER_ROLE.organizer), eventContoller.deleteEvent);

export const eventRoute = route;
