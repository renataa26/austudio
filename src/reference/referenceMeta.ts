import type { GeneratorMeta } from '../generators';

const entries: [string, string, string][] = [
 ['bereal-camera','BeReal Camera','BeReal'],['bca-balance','BCA Mobile','BCA'],
 ['discord-profile','Discord Profile','Discord'],['google-search','Google Search','Google'],
 ['im-liquid','iMessage Liquid Glass','iMessage'],['ig-dm-story','Instagram DM Story','Instagram'],
 ['ig-instant','Instagram Instant','Instagram'],['ig-blocked','Instagram Blocked','Instagram'],
 ['ig-followers','Instagram Followers','Instagram'],['ig-following','Instagram Following','Instagram'],
 ['ig-location','Instagram Location','Instagram'],['ig-repost','Instagram Repost','Instagram'],
 ['ig-vote','Instagram Vote','Instagram'],['ig-story-viewers','Instagram Story Viewers','Instagram'],
 ['ios-gallery','iOS Gallery','iOS'],['ios-camera','iOS Camera','iOS'],
 ['ios-lock','iOS Lock Screen','iOS'],['ios-notifications','iOS Notifications','iOS'],
 ['ios-home','iOS Home Screen','iOS'],['spotify-playlist','Spotify Playlist','Spotify'],
 ['tg-profile','Telegram Profile','Telegram'],['tt-dm','TikTok DM','TikTok'],
 ['tt-streak','TikTok Streak','TikTok'],['tt-activity','TikTok Activity','TikTok'],
 ['tt-repost','TikTok Repost','TikTok'],['tt-search','TikTok Search','TikTok'],
 ['tt-story','TikTok Story','TikTok'],['ios-contact','iOS Contact','iOS'],
 ['facetime','FaceTime Call','FaceTime'],['wa-ios','WhatsApp iOS','WhatsApp'],
 ['wa-contact','WhatsApp Contact','WhatsApp'],['x-profile-ios','X Profile iOS','X (Twitter)'],
 ['x-image-reply','X Image Reply','X (Twitter)']
];
export const REFERENCE_META: GeneratorMeta[] = entries.map(([id,name,app]) => ({
 id, name, app, desc: 'Mockup ' + name + ' untuk cerita AU.', emoji: '', color: 'from-pink-400 to-rose-500'
}));
export const referenceIds = new Set(REFERENCE_META.map(x => x.id));
