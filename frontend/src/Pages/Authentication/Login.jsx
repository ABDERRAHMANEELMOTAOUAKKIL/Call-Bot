import  { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import '../../styles/Login.css';


export default function Login({ setNotification}) {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const response = await authService.login(formData);
      // Store token and user data
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
 
      if (response.user.role === 'admin') {
      navigate('/dashboard');
     } else if (response.user.role === 'client') {
      navigate('/calls');
     } 
    else {
      navigate('/'); // Redirect to home or a default page
    }
    if(typeof setNotification === 'function') {
      setNotification({ message: 'You logged in successfully!', type: 'success' });
    }

    } catch (err) {
      setError(err.message || 'Failed to login');

    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h2>Welcome Back</h2>
          <p className="subtitle">Sign in to continue</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="name@company.com"
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <div className="password-header">
              <label>Password</label>
            </div>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="form-input"
              required
            />
          </div>

          <button type="submit" className="primary-button">
            Sign In
          </button>
          <a href="/forgot-password">
            <button type="button" className="text-button">Forgot Password?</button>
          </a>
        </form>

        <div className="footer">
          <p>Don't have an account? 
            <a href="/register">
              <button type="button" className="text-button">Sign up</button>
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}