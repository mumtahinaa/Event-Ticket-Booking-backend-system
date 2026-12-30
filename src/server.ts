import app from "./app";
import { initDb, pool } from "./config/db";
import config from "./config/env";

const main = async () => {
  try {
    const time = await pool.query("SELECT NOW()");
    console.log("Database connected successfully on", time.rows[0].now);
    await initDb();

    app.listen(config.port, () => {
      console.log(`Server listening on PORT :${config.port}`);
    });
  } catch (error) {
    console.error("Failed to connect server", error);
  }
};

main();
