// service/audio/audioService.ts

import {
  createAudioPlayer,
} from "expo-audio";

let player:
  ReturnType<
    typeof createAudioPlayer
  > | null = null;

let playing =
  false;

// play
const playAudio =
  async (
    uri: string
  ) => {

    try {

      // stop old
      await stopAudio();

      // create
      player =
        await createAudioPlayer(
          uri
        );

      // play
      player.play();

      playing =
        true;

    } catch (
    error
    ) {

      console.log(
        "Play Audio Error:",
        error
      );

      playing =
        false;

      throw error;
    }
  };

// pause
const pauseAudio =
  async () => {

    try {

      if (!player) {
        return;
      }

      player.pause();

      playing =
        false;

    } catch (
    error
    ) {

      console.log(
        "Pause Audio Error:",
        error
      );
    }
  };

// resume
const resumeAudio =
  async () => {

    try {

      if (!player) {
        return;
      }

      player.play();

      playing =
        true;

    } catch (
    error
    ) {

      console.log(
        "Resume Audio Error:",
        error
      );
    }
  };

// stop
const stopAudio =
  async () => {

    try {

      if (!player) {
        return;
      }

      // stop safely
      player.pause();

      // reset
      player.seekTo(0);

      // cleanup
      player.remove();

      player =
        null;

      playing =
        false;

    } catch (
    error
    ) {

      console.log(
        "Stop Audio Error:",
        error
      );
    }
  };

// state
const isPlaying =
  () => {

    return playing;
  };

export const audioService = {
  playAudio,
  pauseAudio,
  resumeAudio,
  stopAudio,
  isPlaying,
};