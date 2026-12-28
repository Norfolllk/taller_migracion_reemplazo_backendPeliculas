import express from "express";
import cors from "cors";
import router from "./routes/auth.js";

const app = express();
const PORT = 3000;

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type"],
    credentials: true,
  })
);
app.use(express.json());

app.use("/api/auth", router);

app.listen(PORT, () => {
  console.log("Servidor levantado en el puerto: ", PORT);
});