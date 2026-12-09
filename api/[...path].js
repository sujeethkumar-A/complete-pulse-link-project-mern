const { app, validateEnvironment } = require("../index");
const { connectDB } = require("../db/db");

let initialization;

module.exports = async function handler(req, res) {
  try {
    if (!initialization) {
      initialization = (async () => {
        validateEnvironment();
        await connectDB();
      })().catch((error) => {
        initialization = undefined;
        throw error;
      });
    }

    await initialization;
  } catch (error) {
    console.error("API initialization failed:", error.message);
    res.status(500).json({ message: "API initialization failed" });
    return;
  }

  return app(req, res);
};
