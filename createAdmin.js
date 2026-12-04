require("dotenv").config();

const bcrypt = require("bcryptjs");
const User = require("./models/user");
const connectDB = require("./db/db");

const createAdmin = async () => {
  try {
    await connectDB();

    // Check whether Admin already exists
    const existingAdmin = await User.findOne({
      role: "ADMIN"
    });

    if (existingAdmin) {
      console.log("Admin already exists");
      process.exit(0);
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    // Create Admin
    const admin = new User({
      name: "PulseLink Admin",
      email: "admin@gmail.com",
      password: hashedPassword,
      role: "ADMIN"
    });

    await admin.save();

    console.log("Admin created successfully");

    process.exit(0);
  } catch (error) {
    console.log(error.message);
    process.exit(1);
  }
};

createAdmin();