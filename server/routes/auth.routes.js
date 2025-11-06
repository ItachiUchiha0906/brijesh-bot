import express from 'express';
import { registerUser, loginUser } from '../controllers/auth.controller.js';
// Create a new router
const router = express.Router();

// Define the registration route
// When a POST request is made to /register, run the registerUser function
router.post('/register', registerUser);

// We will add the /login route here later
router.post('/login', loginUser);

export default router;