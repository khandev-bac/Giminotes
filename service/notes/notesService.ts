import apiClient, { extractPayload } from '../api/apiClient';

export const notesService = {
  async uploadAudio(audioUri: string, noteId?: string) {
    try {
      const formData = new FormData();
      
      formData.append('audio', {
        uri: audioUri,
        type: 'audio/m4a',
        name: 'recording.m4a',
      } as any);
      
      if (noteId) {
        formData.append('noteId', noteId);
      }

      const response = await apiClient.post('/notes/upload/audio', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return extractPayload(response);
    } catch (error) {
      console.error('Upload Audio Error:', error);
      throw error;
    }
  },

  async getNotes() {
    try {
      const response = await apiClient.get('/notes/');
      return extractPayload(response);
    } catch (error) {
      console.error('Get Notes Error:', error);
      throw error;
    }
  },

  async getNotesWithEntries() {
    try {
      const notes = await this.getNotes();
      if (!Array.isArray(notes)) return [];
      
      const notesWithEntries = await Promise.all(
        notes.map(async (note: any) => {
          try {
            const fullNote = await this.getNoteDetails(note.id);
            return fullNote;
          } catch {
            return { ...note, entries: [] };
          }
        })
      );
      
      return notesWithEntries;
    } catch (error) {
      console.error('Get Notes With Entries Error:', error);
      throw error;
    }
  },

  async getNoteDetails(noteId: string) {
    try {
      const response = await apiClient.get(`/notes/${noteId}`);
      return extractPayload(response);
    } catch (error) {
      console.error('Get Note Details Error:', error);
      throw error;
    }
  },

  async getNote(noteId: string) {
    try {
      const response = await apiClient.get(`/notes/${noteId}`);
      return extractPayload(response);
    } catch (error) {
      console.error('Get Note Error:', error);
      throw error;
    }
  },

  async createNote(audioUrl: string) {
    try {
      const response = await apiClient.post('/notes/', { audioUrl });
      return extractPayload(response);
    } catch (error) {
      console.error('Create Note Error:', error);
      throw error;
    }
  },

  async deleteNote(noteId: string) {
    try {
      const response = await apiClient.delete(`/notes/${noteId}`);
      return extractPayload(response);
    } catch (error) {
      console.error('Delete Note Error:', error);
      throw error;
    }
  },

  async updateNote(noteId: string, data: { title?: string; transcript?: string }) {
    try {
      const response = await apiClient.put(`/notes/${noteId}`, data);
      return extractPayload(response);
    } catch (error) {
      console.error('Update Note Error:', error);
      throw error;
    }
  },

  async editEntry(entryId: string, data: { title?: string; transcript?: string }) {
    try {
      const response = await apiClient.patch(`/notes/entry/${entryId}`, data);
      return extractPayload(response);
    } catch (error) {
      console.error('Edit Entry Error:', error);
      throw error;
    }
  },

  async deleteEntry(entryId: string) {
    try {
      const response = await apiClient.delete(`/notes/entry/${entryId}`);
      return extractPayload(response);
    } catch (error) {
      console.error('Delete Entry Error:', error);
      throw error;
    }
  }
};