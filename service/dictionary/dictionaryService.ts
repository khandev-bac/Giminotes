import apiClient from '../api/apiClient';

export const dictionaryService = {
  async listWords() {
    try {
      const response = await apiClient.get('/dictionary/');
      return response.data;
    } catch (error) {
      console.error('List Words Error:', error);
      throw error;
    }
  },

  async addWord(word: string) {
    try {
      const response = await apiClient.post('/dictionary/', { word });
      return response.data;
    } catch (error) {
      console.error('Add Word Error:', error);
      throw error;
    }
  },

  async deleteWord(wordId: string) {
    try {
      const response = await apiClient.delete(`/dictionary/${wordId}`);
      return response.data;
    } catch (error) {
      console.error('Delete Word Error:', error);
      throw error;
    }
  }
};
