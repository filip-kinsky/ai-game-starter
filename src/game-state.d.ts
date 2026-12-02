export {};

declare global {
  interface Window {
    __AI_GAME_STATE__?: () => { x: number; y: number };
  }
}
