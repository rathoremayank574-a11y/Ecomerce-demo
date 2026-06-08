import dotenv from 'dotenv';
dotenv.config();
import app from './src/app.js';
import { connectDB } from './src/config/db.js';

const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(port, () => console.log(`Server Started on ${port}`));
  })
  .catch((error) => {
    console.error('MongoDB Connection Failed');
    console.error(error.message);
    process.exit(1);
  });
