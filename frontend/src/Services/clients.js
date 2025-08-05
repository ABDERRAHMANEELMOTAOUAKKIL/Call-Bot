import apiClient from "./apiClient";    

const clientsService = {
    // Get all clients
    getClients: async () => {
        try {
        const response = await apiClient.get('/v1/users/clients');
        return response.data;
        } catch (error) {
        throw error.response?.data || error.message;
        }
    },
    
    // Get a single client by ID
    getClientById: async (clientId) => {
        try {
        const token = localStorage.getItem('token');
        const response = await apiClient.get(`/v1/users/clients/${clientId}`, {
            headers: {
            Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
        } catch (error) {
        throw error.response?.data || error.message;
        }
    },

        approveClient: async (id, isApproved = true) => {
        try {
            const res = await apiClient.put(`/v1/users/clients/${id}/approve`, {
            is_approved: isApproved,
            });
            return res.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
        },
        
        //get dashboard stats
        getDashboardStats: async () => {
        try {
            const response = await apiClient.get('/v1/users/dashboard/stats');
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },    
        // Get call history for a client
        // Update client phone number
        updateClientPhone: async (clientId, phoneNumber) => {
            try {
            const response = await apiClient.put(`/v1/users/update-clients/${clientId}`, { phone_number: phoneNumber });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    getCallHistory: async (id) => {
        try {
          const response = await apiClient.get(`/v1/calls/user/${id}`);
          console.log('Full API response:', response); // For debugging
          
          if (!response.data?.success || !Array.isArray(response.data.data)) {
            throw new Error('Invalid call history data');
          }
          
          // Sort by start_time in descending order
          const sortedData = [...response.data.data].sort((a, b) => 
            new Date(b.start_time) - new Date(a.start_time)
          );
          return sortedData;
        } catch (error) {
          console.error('API Error:', error);
          throw error.response?.data || error.message;
        }
      },
        
    };

export default clientsService;