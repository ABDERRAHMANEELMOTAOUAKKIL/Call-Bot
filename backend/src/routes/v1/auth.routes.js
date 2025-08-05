import { Router } from 'express';
import {  
  login, 
  signup,
  forgotPassword,
  resetPassword,
  verifyResetToken,
  logout,
  resetPasswordAuthenticated
  
} from '../../controllers/auth.controller.js';
import { auth } from '../../middleware/auth.js';
//import { protect } from '../../middleware/auth.middleware.js';
 
const router = Router();
 
router.post('/login', login);
router.post('/signup', signup);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.get('/verify-reset-token/:resetToken', verifyResetToken);
router.post('/logout', logout);
router.post('/reset-password', auth, resetPasswordAuthenticated);


export default router;