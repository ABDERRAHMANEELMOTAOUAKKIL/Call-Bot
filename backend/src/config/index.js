// backend/config/index.js
import dotenv from 'dotenv';
dotenv.config();

const config = {
  port: process.env.PORT || 5000,
  postgresUri: process.env.POSTGRES_URI,
};

export default config;
