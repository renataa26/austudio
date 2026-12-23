export interface SpotifyNowState {
  trackName: string;
  artist: string;
  albumArt: string | null;
  progress: string;
  duration: string;
  liked: boolean;
  deviceName: string;
  playlistName: string;
}

export function demoSpotifyNow(): SpotifyNowState {
  return {
    trackName: 'Hujan Pertama',
    artist: 'Lumen Waves',
    albumArt: null,
    progress: '1:24',
    duration: '3:47',
    liked: true,
    deviceName: 'iPhone Kirana',
    playlistName: 'Senja di Halte',
  };
}
