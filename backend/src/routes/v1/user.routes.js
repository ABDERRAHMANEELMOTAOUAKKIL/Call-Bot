import { Router } from 'express';
import { getAllClients,getClientDetails,approveClientById, updateClient } from '../../controllers/user.controller.js';
import { getDashboardStats } from '../../controllers/dashboard.controller.js';
import { auth, authorize } from '../../middleware/auth.js';

const router = Router();
 
router.get('/clients', auth, authorize(['admin']), getAllClients);
router.get('/clients/:id', getClientDetails);
router.put('/update-clients/:id', updateClient); // Update
router.put('/clients/:id/approve', auth, authorize(['admin']), approveClientById);
//dashboard stats
router.get('/dashboard/stats', auth, authorize(['admin']), getDashboardStats);


export default router;