require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 3001;

for (const name of ["MONGO_URL", "JWT_SECRET"]) {
  if (!process.env[name]) {
    console.error(`Missing ${name}. See .env.example`);
    process.exit(1);
  }
}

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    app.listen(PORT, () => console.log(`Server Port: ${PORT}`));
  })
  .catch((err) => {
    console.error(`${err} did not connect`);
    process.exit(1);
  });
