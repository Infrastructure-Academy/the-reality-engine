/**
 * While a recorded hall story is playing, other voice lines wait.
 * This flag does not speak. Hall voice is the recording.
 */

let recordedStoryActive = false;

export function storytellerOwnsSpeech(): boolean {
  return recordedStoryActive;
}

export function setStorytellerOwnsSpeech(active: boolean) {
  recordedStoryActive = active;
}
