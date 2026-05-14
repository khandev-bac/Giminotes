import apiClient, { extractPayload } from '../api/apiClient';

export const creationService = {
  async generateContent(noteId: string, transcript: string, type: string) {
    try {
      const response = await apiClient.post(`/creations/${noteId}/create`, {
        transcript,
        type,
      });
      return extractPayload(response);
    } catch (error) {
      console.error('Generate Content Error:', error);
      throw error;
    }
  },

  async customPrompt(noteId: string, transcript: string, customPrompt: string) {
    try {
      const response = await apiClient.post(`/creations/${noteId}/custom-prompt`, {
        transcript,
        customPrompt,
      });
      return extractPayload(response);
    } catch (error) {
      console.error('Custom Prompt Error:', error);
      throw error;
    }
  },

  async askAI(noteId: string, noteContent: string, highlightedText: string, userQuestion: string) {
    try {
      const response = await apiClient.post(`/creations/${noteId}/ask-ai`, {
        noteContent,
        highlightedText,
        userQuestion,
      });
      return extractPayload(response);
    } catch (error) {
      console.error('Ask AI Error:', error);
      throw error;
    }
  },

  async getCreationsByNoteId(noteId: string) {
    try {
      const response = await apiClient.get(`/creations/${noteId}/creations`);
      return extractPayload(response);
    } catch (error) {
      console.error('Get Creations Error:', error);
      throw error;
    }
  }
};
