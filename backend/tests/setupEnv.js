const dotenv = require("dotenv");

process.env.NODE_ENV = "test";
dotenv.config({ quiet: true });

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "test-jwt-secret-key";
}
