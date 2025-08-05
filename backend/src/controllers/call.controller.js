import callService from '../services/call.service.js'

class CallController {
  // POST /api/v1/calls/initiate
  async initiateCall(req, res) {
    try {
      const { userId, phoneNumber } = req.body;
      // Validation
      if (!userId || !phoneNumber) {
        return res.status(400).json({
          success: false,
          error: 'userId and phoneNumber are required'
        });
      }
      // Format phone number
      const formattedPhone = callService.formatPhoneNumber(phoneNumber);
     
      const result = await callService.initiateCall(userId, formattedPhone);
     
      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error('Error in initiateCall controller:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  // GET /api/v1/calls/sessions/:sessionId
  async getCallSession(req, res) {
    try {
      const { sessionId } = req.params;
      if (!sessionId) {
        return res.status(400).json({
          success: false,
          error: 'Session ID is required'
        });
      }
      const result = await callService.getCallSession(sessionId);
     
      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error) {
      console.error('Error in getCallSession controller:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  // GET /api/v1/calls/user/:userId
  async getUserCallSessions(req, res) {
    try {
      const { userId } = req.params;
      const { limit = 50, offset = 0 } = req.query;
      if (!userId) {
        return res.status(400).json({
          success: false,
          error: 'User ID is required'
        });
      }
      const result = await callService.getUserCallSessions(
        parseInt(userId),
        parseInt(limit),
        parseInt(offset)
      );
     
      res.status(200).json(result);
    } catch (error) {
      console.error('Error in getUserCallSessions controller:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  // POST /api/v1/calls/webhooks/voice - Twilio voice webhook
  handleVoiceWebhook(req, res) {
    try {
      console.log('Voice webhook received:', req.body);
     
      const twiml = callService.generateVoiceTwiML();
     
      res.type('text/xml');
      res.send(twiml);
    } catch (error) {
      console.error('Error in voice webhook:', error);
      res.status(500).type('text/xml').send('<Response><Hangup/></Response>');
    }
  }

  // POST /api/v1/calls/webhooks/status - Twilio status webhook
  async handleStatusWebhook(req, res) {
    try {
      const { CallSid, CallStatus, CallDuration } = req.body;
      const { sessionId } = req.query;
      console.log('Status webhook received:', {
        callSid: CallSid,
        status: CallStatus,
        duration: CallDuration,
        sessionId
      });
      if (sessionId) {
        const duration = CallDuration ? parseInt(CallDuration) : null;
        await callService.updateCallSession(sessionId, CallStatus, duration);
      }
      res.status(200).json({ success: true });
    } catch (error) {
      console.error('Error in status webhook:', error);
      res.status(500).json({
        success: false,
        error: 'Error processing status webhook'
      });
    }
  }
  async getTwilioCallStatus(req, res) {
  try {
    const { twilioCallSid } = req.params;
    
    if (!twilioCallSid) {
      return res.status(400).json({
        success: false,
        error: 'Twilio Call SID is required'
      });
    }

    const result = await callService.getTwilioCallStatus(twilioCallSid);
    
    if (result.success) {
      res.status(200).json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    console.error('Error in getTwilioCallStatus controller:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}

// GET /api/v1/calls/sync-status/:sessionId
async syncCallStatus(req, res) {
  try {
    const { sessionId } = req.params;
    
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        error: 'Session ID is required'
      });
    }

    const result = await callService.syncCallStatusWithTwilio(sessionId);
    
    if (result.success) {
      res.status(200).json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    console.error('Error in syncCallStatus controller:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}
}

// Create an instance and export it
const callController = new CallController();
export default callController;