import axios from 'axios';

const API_BASE_URL = 'http://10.0.2.2:8080';

export const mailApi = {
  getInbox: async (userId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/mail/inbox`, {
        params: { userId }
      });
      return response.data;
    } catch (error) {
      console.error('Failed to get inbox:', error);
      throw error;
    }
  },

  markAsRead: async (userId, mailId) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/mail/read`, null, {
        params: { userId, mailId }
      });
      return response.data;
    } catch (error) {
      console.error('Failed to mark as read:', error);
      throw error;
    }
  },

  claimAttachment: async (userId, mailId) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/mail/claim`, null, {
        params: { userId, mailId }
      });
      return response.data;
    } catch (error) {
      console.error('Failed to claim attachment:', error);
      throw error;
    }
  }
};
