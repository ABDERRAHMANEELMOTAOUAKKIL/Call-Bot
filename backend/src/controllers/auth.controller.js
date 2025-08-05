import { 
  loginService,
  signupService, 
  forgotPasswordService,
  resetPasswordService,
  verifyResetTokenService,
  resetPasswordAuthenticatedService
} from '../services/auth.service.js';

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginService(email, password);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const signup = async (req, res) => {
  try {
    const { email, password, full_name } = req.body;
    const result = await signupService(email, password, full_name);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};


export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const result = await forgotPasswordService(email);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { oldPassword,newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: 'All password fields are required' });
    }
    if (newPassword !== confirmPassword) {
      throw new Error('Passwords do not match');
    }

    const result = await resetPasswordService(token,oldPassword, newPassword);
    res.json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Verify reset token controller (optional)
export const verifyResetToken = async (req, res) => {
    try {
        const { resetToken } = req.params;
        const result = await verifyResetTokenService(resetToken);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie('token'); // Clear the cookie
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to log out' });
  }
}

export const resetPasswordAuthenticated = async (req, res) => {
  try {
    const userId = req.user.id; // Nécessite un middleware d'auth
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match' });
    }

    const result = await resetPasswordAuthenticatedService(userId, oldPassword, newPassword);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};