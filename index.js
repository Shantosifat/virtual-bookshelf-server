const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("Welcome to my Book Store");
});

app.listen(port, () => {
  console.log(`Server listening at port ${port}`);
});