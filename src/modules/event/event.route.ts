import { Router } from "express";
import { eventContoller } from "./event.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";

const route = Router();

route.post("/", auth(USER_ROLE.organizer), eventContoller.createEvent);

export const eventRoute = route;
