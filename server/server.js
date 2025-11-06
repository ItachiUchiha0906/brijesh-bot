import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import chatRoutes from './routes/chat.routes.js';
import { protect } from './middleware/auth.middleware.js';

// 1. Load environment variables
dotenv.config();

// 2. Connect to our database
connectDB();

// 3. Initialize our Express application
const app = express();

// --- 4. USE SIMPLE CORS ---
// The React proxy handles the cross-origin request
app.use(cors());
// -------------------------

// 5. Set up middleware
app.use(express.json()); 

// --- PUBLIC ROUTES ---
app.use('/api/auth', authRoutes);
app.get('/api/test', (req, res) => {
  res.json({ message: 'Hello from the API!' });
});

// --- PROTECTED ROUTES ---
app.get('/api/test/protected', protect, (req, res) => {
  res.json({ 
    message: 'Success! You are seeing a protected message.',
    user: req.user
  });
});

app.use('/api/chat', chatRoutes); // This is already protected inside chat.routes.js

// 6. Get the port from our .env file
const PORT = process.env.PORT || 5001;

// 7. Start the server!
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});