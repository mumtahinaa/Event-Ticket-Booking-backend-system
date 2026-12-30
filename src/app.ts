import express, { type Application } from "express";
import cors from "cors";
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";
import { errorHandler, notFoundRoute } from "./middleware/error.middleware";

const app: Application = express();

var corsOptions = {
  origin: ["http://localhost:4000"],
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);

app.use("/api/v1/bookings", bookingRoute);
app.get("/", (req, res) => {
  res.send("this route origin");
});

app.use(notFoundRoute);
app.use(errorHandler);

export default app;
