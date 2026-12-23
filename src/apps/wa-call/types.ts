export interface WaCallState {
  contactName: string;
  contactAvatar: string | null;
  status: 'incoming' | 'ringing' | 'calling' | 'connected' | 'ended';
  callType: 'voice' | 'video';
  duration: string;
  encryptionNote: string;
}

export function demoWaCall(): WaCallState {
  return {
    contactName: 'Aaron',
    contactAvatar: null,
    status: 'ringing',
    callType: 'voice',
    duration: '00:42',
    encryptionNote: 'Panggilan ini dienkripsi end-to-end',
  };
}
