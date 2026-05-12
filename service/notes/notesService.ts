import apiClient from '../api/apiClient';

export const notesService = {
  async uploadAudio(audioUri: string, noteId?: string) {
    const formData = new FormData();
    
    // @ts-ignore
    formData.append('audio', {
      uri: audioUri,
      type: 'audio/m4a', // Adjust based on your recording format
      name: 'recording.m4a',
    });

    if (noteId) {
      formData.append('noteId', noteId);
    }

    try {
      const response = await apiClient.post('/notes/upload/audio', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Upload Audio Error:', error);
      throw error;
    }
  },

  async listNotes() {
    try {
      const response = await apiClient.get('/notes/');
      return response.data;
    } catch (error) {
      console.error('List Notes Error:', error);
      throw error;
    }
  },

  async getNoteDetails(noteId: string) {
    try {
      const response = await apiClient.get(`/notes/${noteId}`);
      return response.data;
    } catch (error) {
      console.error('Get Note Details Error:', error);
      throw error;
    }
  },

  async deleteNote(noteId: string) {
    try {
      const response = await apiClient.delete(`/notes/${noteId}`);
      return response.data;
    } catch (error) {
      console.error('Delete Note Error:', error);
      throw error;
    }
  },

  async updateNote(noteId: string, data: { title?: string; transcript?: string }) {
    try {
      const response = await apiClient.put(`/notes/${noteId}`, data);
      return response.data;
    } catch (error) {
      console.error('Update Note Error:', error);
      throw error;
    }
  },

  async editEntry(entryId: string, data: { title?: string; transcript?: string }) {
    try {
      const response = await apiClient.patch(`/notes/entry/${entryId}`, data);
      return response.data;
    } catch (error) {
      console.error('Edit Entry Error:', error);
      throw error;
    }
  },

  async deleteEntry(entryId: string) {
    try {
      const response = await apiClient.delete(`/notes/entry/${entryId}`);
      return response.data;
    } catch (error) {
      console.error('Delete Entry Error:', error);
      throw error;
    }
  }
};
