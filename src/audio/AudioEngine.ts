class AudioEngine {
  public readonly element: HTMLAudioElement;

  constructor() {
    this.element = new Audio();
    this.element.preload = 'metadata';
  }
}

export const audioEngine = new AudioEngine();
