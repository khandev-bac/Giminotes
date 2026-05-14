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

  async editEntry(
    entryId: string,
    data: { title?: string; transcript?: string }
  ) {
    try {
      // ✅ CRITICAL DEBUG: Inspect the exact payload before sending
      console.log('[EditEntry] Raw input:', data);
      console.log('[EditEntry] Input type:', typeof data);
      console.log('[EditEntry] Input keys:', Object.keys(data));

      // ✅ Ensure we have a clean payload object
      const cleanPayload: { title?: string; transcript?: string } = {};

      // Only add fields that exist and have content
      if (data.title !== undefined && data.title !== null) {
        const titleStr = String(data.title).trim();
        if (titleStr.length > 0) {
          cleanPayload.title = titleStr;
          console.log('[EditEntry] Added title:', titleStr.substring(0, 50) + '...');
        }
      }

      if (data.transcript !== undefined && data.transcript !== null) {
        const transcriptStr = String(data.transcript).trim();
        if (transcriptStr.length > 0) {
          cleanPayload.transcript = transcriptStr;
          console.log('[EditEntry] Added transcript:', transcriptStr.substring(0, 50) + '...');
        }
      }

      console.log('[EditEntry] Final payload keys:', Object.keys(cleanPayload));
      console.log('[EditEntry] Final payload:', JSON.stringify(cleanPayload));
      console.log('[EditEntry] entryId:', entryId);

      // Guard: Ensure at least one field
      if (Object.keys(cleanPayload).length === 0) {
        throw new Error('No valid fields in payload. Both title and transcript are empty.');
      }

      // Make the API call with ONLY the clean payload
      const response = await apiClient.patch(
        `/notes/entry/${entryId}`,
        cleanPayload  // ✅ Use clean payload, not original data
      );

      const result = extractPayload(response);

      console.log('[EditEntry] Success! Response:', result);

      return result;
    } catch (error: any) {
      console.error('[EditEntry] Full error object:', error);
      console.error('[EditEntry] Response data:', error?.response?.data);
      console.error('[EditEntry] Error message:', error?.message);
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
  },

  async addEntry(noteId: string, audioUri: string) {
    try {
      const formData = new FormData();
      formData.append('audio', {
        uri: audioUri,
        type: 'audio/m4a',
        name: 'recording.m4a',
      } as any);

      const response = await apiClient.post(`/notes/${noteId}/entries`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return extractPayload(response);
    } catch (error) {
      console.error('Add Entry Error:', error);
      throw error;
    }
  }
};