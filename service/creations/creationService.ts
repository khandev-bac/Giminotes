import apiClient, { extractPayload } from "../api/apiClient";
import { tokenService } from "../auth/tokenService";

export const creationService = {
  async generateContent(noteId: string, transcript: string, type: string) {
    try {
      const response = await apiClient.post(`/creations/${noteId}/create`, {
        transcript,
        type,
      });
      return extractPayload(response);
    } catch (error) {
      console.error("Generate Content Error:", error);
      throw error;
    }
  },

  async customPrompt(noteId: string, transcript: string, customPrompt: string) {
    try {
      const response = await apiClient.post(
        `/creations/${noteId}/custom-prompt`,
        {
          transcript,
          customPrompt,
        },
      );
      return extractPayload(response);
    } catch (error) {
      console.error("Custom Prompt Error:", error);
      throw error;
    }
  },

  async askAI(
    noteId: string,
    noteContent: string,
    highlightedText: string,
    userQuestion: string,
  ) {
    try {
      const token = await tokenService.getAccessToken();
      const baseUrl = apiClient.defaults.baseURL || "";

      const response = await fetch(`${baseUrl}/creations/${noteId}/ask-ai`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({
          noteContent,
          highlightedText,
          userQuestion,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      // React Native doesn't fully support streaming, so read entire response
      const text = await response.text();

      // Parse SSE format: "data: {...}\n\n"
      let fullResponse = "";
      const lines = text.split("\n");

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              fullResponse += data.content;
            }
          } catch (e) {}
        }
      }

      return { answer: fullResponse.trim() };
    } catch (error) {
      console.error("Ask AI Error:", error);
      throw error;
    }
  },

  async getCreationsByNoteId(noteId: string) {
    try {
      const response = await apiClient.get(`/creations/${noteId}/creations`);
      return extractPayload(response);
    } catch (error) {
      console.error("Get Creations Error:", error);
      throw error;
    }
  },
};
