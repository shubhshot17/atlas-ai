import app from "./app.js";
import mongoose from "mongoose";
import { mongoUri, port } from "./config/env.js";

async function start() {
  const server = app.listen(port, "0.0.0.0", () => {
    console.log(`AtlasAI API listening on port ${port}`);
  });

  mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
      console.log("AtlasAI connected to MongoDB");
    })
    .catch(() => {
      console.warn("MongoDB unavailable; AtlasAI will use temporary in-memory trip storage.");
    });

  return server;
}

start();
