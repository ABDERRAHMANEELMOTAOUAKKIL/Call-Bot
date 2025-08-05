import { getClients,getClientById,approveClient } from "../services/user.service.js";
import { pool } from '../config/connectDB.js';

export const getAllClients = async (req, res) => {
  try {
    const clients = await getClients();
    res.json(clients);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
};


export const getClientDetails = async (req, res) => {
  const { id } = req.params;
  try {
    const client = await getClientById(id);
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.json(client);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch client details' });
  }
};

export const approveClientById = async (req, res) => {
  try {
    const result = await approveClient(req, res); // passing req/res to the service
    return result;
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateClient = async (req, res) => {
  // Update client phone number
  try {
    const { id } = req.params;
    const { phone_number } = req.body;
    const result = await pool.query(
      'UPDATE users SET phone_number = $1 WHERE id = $2 RETURNING *',
      [phone_number, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update client' });
  }
};

// export const getCallHistory = async (req, res) => {
//   try {
//     const userId = req.user.id; 
//     const result = await pool.query(
//       'SELECT * FROM call_sessions WHERE user_id = $1 ORDER BY start_time DESC',
//       [userId]
//     );
//     res.json(result.rows);
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to fetch call history' });
//   }
// };

