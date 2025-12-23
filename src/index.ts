require("dotenv").config();
import express from "express";
import {
  caseSequelize,
  userSequelize,
  masterSequelize,
} from "./database/connection";
import routes from "./routes/report";
import bodyParser from "body-parser";

let app = express();

app.use(bodyParser.json());

app.use("/api/v1/report", routes);

app.listen(process.env.PORT, () => {
  console.log("Server started on port", process.env.PORT);
});

caseSequelize
  .sync()
  .then(() => {
    console.log("Connected to Case Database");
  })
  .catch((error: any) => {
    console.error("Erro while connecting with Case DB");
  });

userSequelize
  .sync()
  .then(() => {
    console.log("Connected to User Database");
  })
  .catch((error: any) => {
    console.error("Erro while connecting with User DB");
  });

masterSequelize
  .sync()
  .then(() => {
    console.log("Connected to Master Database");
  })
  .catch((error: any) => {
    console.error("Erro while connecting with Master DB");
  });
