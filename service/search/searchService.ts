import apiClient from '../api/apiClient';

export const searchService = {
  async search(query: string) {
    try {
      const response = await apiClient.get('/search/', {
        params: { query },
      });
      return response.data;
    } catch (error) {
      console.error('Search Error:', error);
      throw error;
    }
  }
};
