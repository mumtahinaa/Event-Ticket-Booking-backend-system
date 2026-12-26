import { Router } from "express";
import { eventContoller } from "./event.controller";

const route = Router();

route.post("/", eventContoller.createEvent);

export const eventRoute = route;
