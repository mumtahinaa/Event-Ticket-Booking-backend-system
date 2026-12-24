import express from "express";
import cors from "cors";
const app = express();

var corsOptions = {
  origin: ["http://localhost:4000"],
  optionsSuccessStatus: 200, // some legacy browsers (IE11, various SmartTVs) choke on 204
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send();
});

export default app;
