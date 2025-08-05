import { pool } from '../config/connectDB.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import transporter from '../utils/mailer.js';


export const loginService = async (email, password) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }

  const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  
  if (userResult.rows.length === 0) {
    throw new Error('User not found');
  }

  const user = userResult.rows[0];
  const isValidPassword = await bcrypt.compare(password, user.password_hash);

  if (!isValidPassword) {
    throw new Error('Invalid password');
  }

  // Remove password_hash from user object before sending
  const { password_hash, ...userWithoutPassword } = user;

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  return { user: userWithoutPassword, token };
};

// Function to handle user signup
// This function checks if the email is already registered, hashes the password, and stores the user in the database
export const signupService = async (email, password, full_name) => {
  const existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  if (existingUser.rows.length > 0) {
    throw new Error('Email already registered');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    'INSERT INTO users (email, password_hash, full_name) VALUES ($1, $2, $3) RETURNING *',
    [email, passwordHash, full_name]
  );

  const user = result.rows[0];
  const { password_hash, ...userWithoutPassword } = user;

  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

  return { user: userWithoutPassword, token };
};

// Forgot password service - generate reset token
export const forgotPasswordService = async (email) => {
    const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (userResult.rows.length === 0) {
        throw new Error('User not found');
    }

    const user = userResult.rows[0];

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 900000); // 15 min from now

    // Hash the reset token before storing
    const hashedResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Store reset token in database
    await pool.query(
        'UPDATE users SET password_reset_token = $1, password_reset_expires = $2 WHERE id = $3',
        [hashedResetToken, resetTokenExpiry, user.id]
    );

    const resetLink = `${process.env.FRONTEND_URL}/v1/auth/reset-password/${resetToken}`;

       // Envoie l'e-mail via Mailtrap
    await transporter.sendMail({
        from: '"Support" <support@mail.com>',
        to: user.email,
        subject: 'Password Reset',
        html: `<p>Hello ${user.full_name || ''},<br>
        Click <a href="${resetLink}">here</a> to reset your password.<br>
        If you did not request this, please ignore this email.</p>`
    });



    // Return the unhashed token (this should be sent via email)
    return {
        // resetToken,
        // email: user.email,
        message: 'Password reset token generated successfully'
    };
};

// Reset password service
export const resetPasswordService = async (resetToken, newPassword) => {
    if (!resetToken || !newPassword) {
        throw new Error('Reset token and new password are required');
    }

    // Validate password strength
    if (newPassword.length < 6) {
        throw new Error('Password must be at least 6 characters long');
    }

    // Hash the provided reset token
    const hashedResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Find user with valid reset token
    const userResult = await pool.query(
        'SELECT * FROM users WHERE password_reset_token = $1 AND password_reset_expires > NOW()',
        [hashedResetToken]
    );

    if (userResult.rows.length === 0) {
        throw new Error('Invalid or expired reset token');
    }

    const user = userResult.rows[0];

    // Hash new password
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(newPassword, saltRounds);

    // Update password and clear reset token fields
    await pool.query(
        'UPDATE users SET password_hash = $1, password_reset_token = NULL, password_reset_expires = NULL WHERE id = $2',
        [password_hash, user.id]
    );

    return { message: 'Password reset successfully' };
};

// Verify reset token service (optional - to check if token is valid before showing reset form)
export const verifyResetTokenService = async (resetToken) => {
    if (!resetToken) {
        throw new Error('Reset token is required');
    }

    const hashedResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    const userResult = await pool.query(
        'SELECT email FROM users WHERE password_reset_token = $1 AND password_reset_expires > NOW()',
        [hashedResetToken]
    );

    if (userResult.rows.length === 0) {
        throw new Error('Invalid or expired reset token');
    }

    return { 
        valid: true, 
        email: userResult.rows[0].email,
        message: 'Reset token is valid' 
    };
};


//resrtPasswordServicefor authenticated user
export const resetPasswordAuthenticatedService = async (userId, oldPassword, newPassword) => {
    if (!userId || !oldPassword || !newPassword) {
        throw new Error('All fields are required');
    }

    // Récupère l'utilisateur
    const userResult = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
    if (userResult.rows.length === 0) {
        throw new Error('User not found');
    }
    const user = userResult.rows[0];

    // Vérifie l'ancien mot de passe
    const isValidPassword = await bcrypt.compare(oldPassword, user.password_hash);
    if (!isValidPassword) {
        throw new Error('Old password is incorrect');
    }

    // Vérifie la force du nouveau mot de passe
    if (newPassword.length < 6) {
        throw new Error('Password must be at least 6 characters long');
    }

    // Hash le nouveau mot de passe
    const password_hash = await bcrypt.hash(newPassword, 12);

    // Mets à jour le mot de passe
    await pool.query(
        'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
        [password_hash, userId]
    );

    return { message: 'Password updated successfully' };
};
