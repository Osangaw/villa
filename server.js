import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import connectDB from "./src/DB/database.js";
import router from "./src/routes/index.js";

dotenv.config();

const app = express();

app.use(cors({ origin: "*" }));
app.use(bodyParser.json());
app.use("/api", router);

const startServer = async () => {
  const PORT = process.env.PORT;
  connectDB();
  try {
    app.listen(PORT, () => {
      console.log(`VILLA is running on port: ${PORT}`);
    });
  } catch (error) {
    console.log(error);
  }
};

startServer();
app.get("/", (req, res) => {
  res.send("API IS RUNNING");
});
