import { connectDB } from './config/connectDB.js';
import { initTables } from './models/initTables.js';
import v1Router from './routes/v1/index.js';  
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

(async () => {
  try {
    await connectDB();
    await initTables();  
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
})();


app.use('/api/v1', v1Router);
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the API',
    version: '1.0.0'
  });
});