export interface SpotifyState {
  trackName: string;
  artist: string;
  album: string;
  albumArt: string | null;
  progress: string;
  duration: string;
  liked: boolean;
  queueNext: string;
}

export function demoSpotify(): SpotifyState {
  return {
    trackName: 'Hujan Pertama',
    artist: 'Lumen Waves',
    album: 'Senja di Halte',
    albumArt: null,
    progress: '1:24',
    duration: '3:47',
    liked: true,
    queueNext: 'Pulang - Aurora',
  };
}
