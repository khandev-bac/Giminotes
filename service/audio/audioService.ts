import { createAudioPlayer } from "expo-audio";

class AudioService {
  private static currentPlayer: ReturnType<typeof createAudioPlayer> | null = null;

  static async playAudio(uri: string): Promise<void> {
    try {
      // Stop current player if exists
      if (this.currentPlayer) {
        this.currentPlayer.pause();
        this.currentPlayer.remove();
      }

      // Create new player and play
      const player = await createAudioPlayer(uri);
      player.play();
      this.currentPlayer = player;
    } catch (error) {
      console.error("Audio play error:", error);
      throw error;
    }
  }

  static async pauseAudio(): Promise<void> {
    if (this.currentPlayer) {
      this.currentPlayer.pause();
    }
  }

  static async resumeAudio(): Promise<void> {
    if (this.currentPlayer) {
      this.currentPlayer.play();
    }
  }

  static async stopAudio(): Promise<void> {
    if (this.currentPlayer) {
      this.currentPlayer.pause();
      this.currentPlayer.remove();
      this.currentPlayer = null;
    }
  }
}

export const audioService = AudioService;