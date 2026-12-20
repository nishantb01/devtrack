require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/auth"));
app.use("/api/workspaces", require("./routes/workspaces"));
app.use("/api/workspaces/:wid/projects", require("./routes/projects"));
app.use("/api/workspaces/:wid/tasks", require("./routes/tasks"));
app.use("/api/workspaces/:wid/dashboard", require("./routes/dashboard"));

// One place that turns errors into JSON responses
app.use((err, req, res, next) => {
  if (err.name === "CastError") return res.status(404).json({ message: "Not found" });
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`API running on port ${PORT}`)))
  .catch((err) => {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  });
