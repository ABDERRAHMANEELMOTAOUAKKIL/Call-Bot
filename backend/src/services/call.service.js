import { client, twilioPhoneNumber } from'../config/twilio.js';
import { pool } from '../config/connectDB.js';
import  VoiceResponse  from 'twilio'; 
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });

class CallService {
  // Initiate outbound call and log to database
  async initiateCall(userId, phoneNumber) {
    let callSessionId = null;
    
    try {
      // Validate phone number
      if (!this.isValidPhoneNumber(phoneNumber)) {
        throw new Error('Invalid phone number format');
      }

      // Insert initial call session record
      const insertQuery = `
        INSERT INTO call_sessions (user_id, phone_number_called, start_time, call_status)
        VALUES ($1, $2, NOW(), 'initiated')
        RETURNING id
      `;
      
      const result = await pool.query(insertQuery, [userId, phoneNumber]);
      callSessionId = result.rows[0].id;

      // Create Twilio call
      const call = await client.calls.create({
        to: phoneNumber,
        from: twilioPhoneNumber,
        url: `${process.env.BASE_URL}/api/calls/webhooks/voice`,
        statusCallback: `${process.env.BASE_URL}/api/calls/webhooks/status?sessionId=${callSessionId}`,
        statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed', 'failed', 'busy', 'no-answer'],
        timeout: 30,
        record: true
      });

      // Update call session with Twilio SID
      const updateQuery = `
        UPDATE call_sessions 
        SET twilio_call_sid = $1, call_status = $2
        WHERE id = $3
      `;
      
      await pool.query(updateQuery, [call.sid, call.status, callSessionId]);

      return {
        success: true,
        callSessionId,
        twilioCallSid: call.sid,
        status: call.status,
        message: 'Call initiated successfully'
      };

    } catch (error) {
      console.error('Error initiating call:', error);
      
      // Update call session with error status if record was created
      if (callSessionId) {
        try {
          await pool.query(
            'UPDATE call_sessions SET call_status = $1 WHERE id = $2',
            ['failed', callSessionId]
          );
        } catch (dbError) {
          console.error('Error updating call session with failure:', dbError);
        }
      }

      return {
        success: false,
        error: error.message || 'Failed to initiate call'
      };
    }
  }

  // Update call session status and timing
  async updateCallSession(sessionId, status, duration = null) {
    try {
      let query, params;

      if (status === 'completed' || status === 'failed' || status === 'no-answer' || status === 'busy') {
        // Call ended - update end time and duration
        query = `
          UPDATE call_sessions 
          SET call_status = $1, end_time = NOW(), duration_seconds = $2
          WHERE id = $3
        `;
        params = [status, duration, sessionId];
      } else {
        // Call status update only
        query = `
          UPDATE call_sessions 
          SET call_status = $1
          WHERE id = $2
        `;
        params = [status, sessionId];
      }

      await pool.query(query, params);
      
      return {
        success: true,
        message: `Call session ${sessionId} updated with status: ${status}`
      };

    } catch (error) {
      console.error('Error updating call session:', error);
      return {
        success: false,
        error: 'Failed to update call session'
      };
    }
  }

  // Get call session by ID
  async getCallSession(sessionId) {
    try {
      const query = `
        SELECT cs.*, u.full_name, u.email 
        FROM call_sessions cs
        LEFT JOIN users u ON cs.user_id = u.id
        WHERE cs.id = $1
      `;
      
      const result = await pool.query(query, [sessionId]);
      
      if (result.rows.length === 0) {
        return { success: false, error: 'Call session not found' };
      }

      return {
        success: true,
        data: result.rows[0]
      };

    } catch (error) {
      console.error('Error fetching call session:', error);
      return {
        success: false,
        error: 'Failed to fetch call session'
      };
    }
  }

  // Get call sessions for a user
  async getUserCallSessions(userId, limit = 50, offset = 0) {
    try {
      const query = `
        SELECT * FROM call_sessions 
        WHERE user_id = $1 
        ORDER BY created_at DESC 
        LIMIT $2 OFFSET $3
      `;
      
      const result = await pool.query(query, [userId, limit, offset]);
      
      return {
        success: true,
        data: result.rows,
        total: result.rowCount
      };

    } catch (error) {
      console.error('Error fetching user call sessions:', error);
      return {
        success: false,
        error: 'Failed to fetch call sessions'
      };
    }
  }

  // Generate TwiML for voice webhook (connects to your AI agent)
  generateVoiceTwiML() {
    const twiml = new VoiceResponse();
    
    // You can customize this based on your AI agent requirements
    twiml.say({
      voice: 'alice',
      language: 'en-US'
    }, 'Hello! Please hold while we connect you to our AI assistant.');

    // Connect to your AI agent endpoint
    twiml.redirect(`${process.env.BASE_URL}/ai/voice-handler`);

    return twiml.toString();
  }

  // Validate phone number format
  isValidPhoneNumber(phoneNumber) {
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    return phoneRegex.test(phoneNumber.replace(/\s|-|\(|\)/g, ''));
  }

  // Format phone number for storage
  formatPhoneNumber(phoneNumber) {
    // Remove all non-digit characters except +
    let formatted = phoneNumber.replace(/[^\d+]/g, '');
    
    // Add + if not present and number doesn't start with it
    if (!formatted.startsWith('+')) {
      formatted = '+' + formatted;
    }
    
    return formatted;
  }

 async getTwilioCallStatus(twilioCallSid, userId, phoneNumberCalled) {
  try {
    // Get call details directly from Twilio
    const call = await client.calls(twilioCallSid).fetch();
    
    // Prepare the call data for database storage
    const callData = {
      sid: call.sid,
      status: call.status,
      direction: call.direction,
      from: call.from,
      to: call.to,
      startTime: call.startTime,
      endTime: call.endTime,
      duration: call.duration,
      price: call.price,
      priceUnit: call.priceUnit
    };

    // Calculate duration in seconds if available
    const durationSeconds = call.duration ? parseInt(call.duration) : null;

    // Store the call information in the database
    await pool.query(
      `UPDATE call_sessions 
       SET 
         end_time = $1,
         duration_seconds = $2,
         call_status = $3
       WHERE twilio_call_sid = $4
       RETURNING *`,
      [
        call.endTime,
        durationSeconds,
        call.status,
        call.sid
      ]
    );

    return {
      success: true,
      data: callData
    };
  } catch (error) {
    console.error('Error fetching and storing call status:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch and store call status'
    };
  }
}

// Alternative: Get call status and update database
async syncCallStatusWithTwilio(callSessionId) {
  try {
    // Get call session from database
    const sessionResult = await this.getCallSession(callSessionId);
    if (!sessionResult.success) {
      return sessionResult;
    }

    const session = sessionResult.data;
    if (!session.twilio_call_sid) {
      return {
        success: false,
        error: 'No Twilio call SID found for this session'
      };
    }

    // Get latest status from Twilio
    const twilioResult = await this.getTwilioCallStatus(session.twilio_call_sid);
    if (!twilioResult.success) {
      return twilioResult;
    }

    const twilioCall = twilioResult.data;

    // Update database with Twilio status
    const updateResult = await this.updateCallSession(
      callSessionId, 
      twilioCall.status, 
      twilioCall.duration
    );

    return {
      success: true,
      data: {
        ...session,
        call_status: twilioCall.status,
        duration_seconds: twilioCall.duration,
        twilio_data: twilioCall
      }
    };

    } catch (error) {
      console.error('Error syncing call status with Twilio:', error);
      return {
        success: false,
        error: 'Failed to sync call status with Twilio'
      };
    }
  }
}

const callService = new CallService();
export default callService; 