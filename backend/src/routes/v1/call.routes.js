import { Router } from 'express';
import callController from '../../controllers/call.controller.js'

const router = Router();

// Call management routes
router.post('/initiate', callController.initiateCall.bind(callController));
router.get('/sessions/:sessionId', callController.getCallSession.bind(callController));
router.get('/user/:userId', callController.getUserCallSessions.bind(callController));

router.get('/twilio-status/:twilioCallSid', callController.getTwilioCallStatus.bind(callController));
router.get('/sync-status/:sessionId', callController.syncCallStatus.bind(callController));
// Twilio webhook routes
router.post('/webhooks/voice', callController.handleVoiceWebhook.bind(callController));
router.post('/webhooks/status', callController.handleStatusWebhook.bind(callController));

export default router;