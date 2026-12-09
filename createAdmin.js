require("dotenv").config();

const bcrypt = require("bcryptjs");
const User = require("./models/user");
const { connectDB } = require("./db/db");

const createAdmin = async () => {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required");
    }

    await connectDB();

    // Check whether Admin already exists
    const existingAdmin = await User.findFirstAdmin();

    if (existingAdmin) {
      console.log("Admin already exists");
      process.exit(0);
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

    // Create Admin
    await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: hashedPassword,
      role: "ADMIN"
    });

    console.log("Admin created successfully");

    process.exit(0);
  } catch (error) {
    console.log(error.message);
    process.exit(1);
  }
};

createAdmin();