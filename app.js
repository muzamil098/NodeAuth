const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userRouter = require("./routes/userRoutes");
dotenv.config({ path: "./config.env" });

const app = express();
app.use(cors());

app.use(express.json());

const DB = process.env.DATABASE.replace("<PASSWORD>", process.env.PASSWORD);

mongoose.connect(DB).then(() => console.log("Connection Successful"));

app.use("/api/v1/users", userRouter);

app.listen(3000, () => {
  console.log("Listening on port 3000");
});
