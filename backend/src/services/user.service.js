import { pool } from '../config/connectDB.js';

export const getClients = async () => {
  const result = await pool.query(
    'SELECT id, full_name, email, phone_number, role, is_approved, created_at FROM users WHERE role = $1',
    ['client']
  );
  return result.rows;
};


export const getClientById = async (id) => {
  const result = await pool.query('SELECT id, full_name, email, phone_number, role, is_approved, created_at FROM users WHERE id = $1', [id]);
  return result.rows[0];
};

// export const approveClient = async (id) => {
//   const result = await pool.query(
//     'UPDATE users SET is_approved = TRUE, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
//     [id]
//   );
//   return result.rows[0];
// };


// export const approveClient = async (req, res) => {
//   const { id } = req.params;
//   const { is_approved } = req.body;

//   try {
//     const result = await pool.query(
//       'UPDATE users SET is_approved = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, full_name, email, phone_number, role, is_approved, created_at',
//       [is_approved, id]
//     );
//     if (result.rows.length === 0) {
//       return res.status(404).json({ error: 'Client not found' });
//     }
//     res.json(result.rows[0]);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Failed to update client status' });
//   }
// };

export const approveClient = async (req, res) => {
  const { id } = req.params; // ❗ make sure req.params is defined
  const { is_approved } = req.body;

  if (!id) {
    return res.status(400).json({ error: 'Client ID is required in the URL' });
  }

  try {
    const result = await pool.query(
      'UPDATE users SET is_approved = $1 WHERE id = $2 RETURNING *',
      [is_approved, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

//dashboard stats
