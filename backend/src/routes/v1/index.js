import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import callRoutes from './call.routes.js';

const router = Router();

// Documentation des routes disponibles
router.get('/', (req, res) => {
  res.json({
    message: 'API v1',
    endpoints: {
      auth: '/api/v1/auth',
      users: '/api/v1/users',
      statistics: '/api/v1/statistics'
    }
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes); 
router.use('/calls', callRoutes); 



export default router;  