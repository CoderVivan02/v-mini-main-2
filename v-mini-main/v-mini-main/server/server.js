require("dns").setServers(["8.8.8.8", "8.8.4.4"]); // Force Google DNS to bypass router DNS blocking Atlas SRV
const dotenv = require("dotenv");
const app = require("./app");
const connectDB = require("./config/db");

dotenv.config();

const PORT = process.env.PORT || 5000;

// ✅ Add routes BEFORE starting server
app.get('/favicon.ico', (req, res) => res.status(204).end());

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();