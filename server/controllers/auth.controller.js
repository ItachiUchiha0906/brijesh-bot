import User from '../models/User.model.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

// Helper function to create a token
const createToken = (id) => {
  // 'id' is the payload. 
  // 'process.env.JWT_SECRET' is your private key.
  // 'expiresIn' makes the token expire, forcing a re-login.
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '3d', // Token is valid for 3 days
  });
};

// --- REGISTER A NEW USER ---
export const registerUser = async (req, res) => {
  // 1. Get username, email, and password from the request body
  const { username, email, password } = req.body;

  try {
    // 2. Check if the user already exists
    const userExists = await User.findOne({ $or: [{ email }, { username }] });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // 3. Create a new user (this will trigger our 'pre-save' hook)
    const user = new User({
      username,
      email,
      password,
    });

    // 4. Save the user to the database
    const savedUser = await user.save();

    // 5. Create a token for the new user
    const token = createToken(savedUser._id);

    // 6. Send a success response with the token
    res.status(201).json({
      message: 'User registered successfully!',
      token,
      user: {
        id: savedUser._id,
        username: savedUser.username,
        email: savedUser.email,
      },
    });
  } catch (error) {
    // 7. Handle errors
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// --- LOGIN A USER ---
// vvv 2. ADD THIS NEW FUNCTION vvv
export const loginUser = async (req, res) => {
  // 1. Get email and password from the request
  const { email, password } = req.body;

  try {
    // 2. Find the user by their email
    const user = await User.findOne({ email });

    if (!user) {
      // If no user, send a generic "invalid credentials" message
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // 3. Compare the provided password with the hashed password in the DB
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      // If passwords don't match, send the same generic message
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // **Note:** We send "Invalid credentials" for both a bad email AND
    // a bad password. This is a security best practice, so we don't
    // tell attackers "that email was correct."

    // 4. If everything is good, create a token
    const token = createToken(user._id);

    // 5. Send the success response
    res.status(200).json({
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });

  } catch (error) {
    // 6. Handle server errors
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};