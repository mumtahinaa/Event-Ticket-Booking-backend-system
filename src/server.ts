import app from "./app";
import config from "./config/env";

const main = () => {
  try {
    app.listen(config.port, () => {
      console.log(`Server listening on PORT :${config.port}`);
    });
  } catch (error) {
    console.error("Failed to connect server", error);
  }
};

main();
