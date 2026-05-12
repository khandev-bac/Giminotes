import apiClient, { extractPayload } from '../api/apiClient';

export const searchService = {
  async search(query: string) {
    try {
      const response = await apiClient.get('/search/', {
        params: { query },
      });
      return extractPayload(response);
    } catch (error) {
      console.error('Search Error:', error);
      throw error;
    }
  }
};
