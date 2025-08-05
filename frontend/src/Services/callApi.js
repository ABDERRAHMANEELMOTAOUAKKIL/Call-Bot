import apiClient from './apiClient';

const callService = {
  // Initiate a call through Twilio
  initiateCall: async (userId, phoneNumber) => {
    try {
      const response = await apiClient.post('/v1/calls/initiate', {
        userId,
        phoneNumber
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get call session details
  getCallSession: async (sessionId) => {
    try {
      const response = await apiClient.get(`/v1/calls/sessions/${sessionId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get user's call history
  getUserCallSessions: async (userId, limit = 50, offset = 0) => {
    try {
      const response = await apiClient.get(`/v1/calls/user/${userId}?limit=${limit}&offset=${offset}`);
      
      if (!response.data?.success || !Array.isArray(response.data.data)) {
        throw new Error('Invalid call history data');
      }
      
      // Sort by start_time in descending order
      const sortedData = [...response.data.data].sort((a, b) => 
        new Date(b.start_time) - new Date(a.start_time)
      );
      
      return {
        ...response.data,
        data: sortedData
      };
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
    // Get call status directly from Twilio
    getTwilioCallStatus: async (twilioCallSid) => {
        try {
        const response = await apiClient.get(`/v1/calls/twilio-status/${twilioCallSid}`);
        return response.data;
        } catch (error) {
        throw error.response?.data || error.message;
        }
    },
  
};

export default callService;