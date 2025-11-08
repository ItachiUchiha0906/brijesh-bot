import React, { useState } from 'react';
import axios from 'axios';
import './App.css';
import ChatWindow from './components/ChatWindow';

function App() {
  // --- State for the form ---
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // --- State for the user ---
  const [user, setUser] = useState(null); // Will hold user info after login
  const [error, setError] = useState(null); // Will hold any login errors

  // --- Form Submit Handler ---
  const handleLogin = async (e) => {
    e.preventDefault(); // Stop the browser from refreshing
    setError(null); // Clear previous errors

    try {
      // 1. Send the login request
      // We use '/api/auth/login' because of the "proxy" we set up!
      const response = await axios.post('/api/auth/login', {
        email,
        password,
      });

      // 2. We got a good response!
      console.log('Login successful!', response.data);

      // 3. Store the token and user data
      localStorage.setItem('token', response.data.token); // Save token
      setUser(response.data.user); // Save user info

    } catch (err) {
      // 4. Handle errors
      console.error('Login error', err.response?.data);
      if (err.response && err.response.data.message) {
        setError(err.response.data.message); // e.g., "Invalid credentials"
      } else {
        setError('An unknown error occurred.');
      }
    }
  };

  // --- Show a simple welcome if logged in ---
  if (user) {
    return (
      <div className="App">
        {/* We removed the welcome message and put the ChatWindow here */}
        <ChatWindow />
      </div>
    );
  }

  // --- Show the login form if not logged in ---
  return (
    <div className="App">
      <form onSubmit={handleLogin}>
        <h2>Login</h2>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error && <p className="error">{error}</p>}
        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default App;