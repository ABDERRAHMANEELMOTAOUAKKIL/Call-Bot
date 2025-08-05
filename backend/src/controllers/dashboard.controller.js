import { pool } from '../config/connectDB.js';

export const getDashboardStats = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'client') AS total_clients,
        (SELECT COUNT(*) FROM users WHERE role = 'client' AND is_approved = TRUE) AS approved_clients,
        (SELECT COUNT(*) FROM users WHERE role = 'client' AND is_approved = FALSE) AS not_approved_clients,
        (SELECT COUNT(*) FROM call_sessions) AS total_calls;
    `);

    res.json(result.rows[0]);
  } catch (err) {
    console.error('❌ Failed to fetch dashboard stats:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};
