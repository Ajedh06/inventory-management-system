
require("dotenv").config();

const bcrypt = require("bcryptjs");
const readline = require("readline");
const pool = require("./config/db");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function createAdmin() {
  try {
    const name = (await ask("Enter admin full name: ")).trim();
    const username = (await ask("Enter admin username: "))
      .trim()
      .toLowerCase();
    const password = await ask("Enter admin password: ");

    if (!name || !username || password.length < 8) {
      throw new Error(
        "Name and username are required. Password must have at least 8 characters."
      );
    }

    const [existing] = await pool.query(
      "SELECT id FROM users WHERE username = ?",
      [username]
    );

    if (existing.length > 0) {
      throw new Error("This username is already registered.");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await pool.query(
      `INSERT INTO users
       (full_name, username, password_hash, role, is_active)
       VALUES (?, ?, ?, 'admin', 1)`,
      [name, username, hashedPassword]
    );

    console.log("\nAdmin account created successfully!");
    console.log("Username:", username);
    console.log("Role: admin");

  } catch (error) {
    console.error("\nError:", error.message);
  } finally {
    rl.close();
    await pool.end();
  }
}

createAdmin();
