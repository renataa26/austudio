<?php
// Fake App Studio: simulasi layar aplikasi iOS (WhatsApp, IG, TikTok, Telegram, iMessage).
// Semua data fiktif, bisa diatur lewat panel editor di sebelah kanan.
declare(strict_types=1);
require_once __DIR__ . '/../includes/ui.php';
?>
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Fake App Studio — Simulasi iOS</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="public/assets/css/styles.css">
<style>
/* ====== Fake App Studio (khusus halaman ini) ====== */
.fas-wrap { display: grid; grid-template-columns: auto 1fr; gap: 32px; max-width: 1100px; margin: 24px auto 60px; padding: 0 20px; align-items: start; }
.fas-panel { background: #fff; border: 1px solid #ffe1ec; border-radius: 22px; box-shadow: 0 2px 14px -8px rgba(219,53,116,.25); padding: 20px; }
.fas-panel h2 { font-size: 15px; font-weight: 800; color: #2b1a24; margin: 0 0 4px; }
.fas-panel .sub { font-size: 11.5px; color: #8f7a87; margin: 0 0 14px; }
.fas-field { margin-bottom: 12px; }
.fas-field label { display: block; font-size: 11px; font-weight: 700; color: #8f7a87; margin-bottom: 4px; letter-spacing: .02em; }
.fas-field input[type="text"], .fas-field input[type="number"], .fas-field select { width: 100%; border: 1.5px solid #ffe1ec; border-radius: 10px; padding: 8px 10px; font: 600 12.5px/1.4 'Nunito', sans-serif; color: #2b1a24; background: #fffafc; outline: none; }
.fas-field input:focus, .fas-field select:focus { border-color: #ffb3cc; box-shadow: 0 0 0 3px rgba(245,88,144,.12); }
.fas-row { display: flex; gap: 10px; }
.fas-row > * { flex: 1; }
.fas-toggle { display: flex; align-items: center; justify-content: space-between; padding: 7px 0; font-size: 12.5px; font-weight: 700; color: #5c4452; }
.fas-toggle input { accent-color: #f55890; width: 16px; height: 16px; }
.fas-note { margin-top: 14px; font-size: 10.5px; line-height: 1.6; color: #8f7a87; border-top: 1px solid #ffe1ec; padding-top: 10px; }

/* label simulasi */
.fas-badge { display: inline-flex; align-items: center; gap: 6px; background: #fff; border: 1px solid #ffe1ec; color: #db3574; font: 800 10px/1 'Nunito', sans-serif; letter-spacing: .14em; text-transform: uppercase; padding: 6px 12px; border-radius: 999px; margin-bottom: 14px; }
.fas-badge::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: #f55890; }

/* ====== Layar iPhone ====== */
.ios-phone { position: relative; width: 397px; border-radius: 56px; background: linear-gradient(150deg, rgba(255,255,255,.32), rgba(255,255,255,.06) 30%, rgba(30,24,34,.25) 65%, rgba(255,255,255,.22)), #17121a; box-shadow: 0 0 0 2px rgba(255,255,255,.45), 0 0 0 10px rgba(23,18,26,.92), 0 0 0 11px rgba(255,255,255,.28), 0 0 0 13px rgba(12,9,13,.95), 0 34px 80px -20px rgba(43,26,36,.55); padding: 11px; margin: 0 auto; }
.ios-screen { position: relative; width: 375px; height: 812px; border-radius: 44px; overflow: hidden; background: #000; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
.ios-island { position: absolute; top: 11px; left: 50%; transform: translateX(-50%); width: 114px; height: 33px; border-radius: 20px; background: #000; z-index: 60; }
.ios-island::after { content: ''; position: absolute; right: 11px; top: 50%; transform: translateY(-50%); width: 9px; height: 9px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #26304a, #0b0d12 70%); }
.ios-home { position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); width: 135px; height: 5px; border-radius: 3px; background: rgba(255,255,255,.9); z-index: 60; transition: background .2s; }
.ios-home.dark-ind { background: rgba(0,0,0,.75); }

/* status bar */
.ios-status { position: absolute; top: 0; left: 0; right: 0; height: 54px; display: flex; align-items: flex-end; justify-content: space-between; padding: 0 30px 10px; z-index: 55; font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif; color: #fff; transition: color .2s; }
.ios-status.dark-text { color: #111; }
.ios-status .st-time { font-size: 16px; font-weight: 600; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.ios-status .st-icons { display: flex; align-items: center; gap: 6px; }
.ios-status .st-op { font-size: 11px; font-weight: 600; letter-spacing: -.01em; }
.ios-status svg { display: block; }
.ios-app { position: absolute; inset: 0; display: none; flex-direction: column; }
.ios-app.active { display: flex; }

/* ====== WhatsApp iOS ====== */
.wa-head { background: #fff; border-bottom: 1px solid #e5e5ea; padding-top: 54px; }
.wa-head-row { display: flex; align-items: center; gap: 10px; padding: 6px 12px 8px; font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif; }
.wa-back { color: #007aff; font-size: 22px; line-height: 1; }
.wa-ava { width: 36px; height: 36px; border-radius: 50%; background: #e5e5ea; color: #8e8e93; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; overflow: hidden; flex: none; }
.wa-ava img { width: 100%; height: 100%; object-fit: cover; }
.wa-head-name { flex: 1; min-width: 0; }
.wa-head-name b { display: block; font-size: 13.5px; color: #111; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wa-head-name span { display: block; font-size: 10.5px; color: #8e8e93; }
.wa-acts { display: flex; gap: 14px; color: #007aff; }
.wa-acts svg { display: block; }
.wa-body { flex: 1; overflow-y: auto; background: #efe7dd; padding: 10px 12px; display: flex; flex-direction: column; gap: 5px; }
.wa-day { align-self: center; background: #fdf4c5; color: #54656f; font-size: 9.5px; font-weight: 700; padding: 3px 8px; border-radius: 6px; }
.wa-msg { max-width: 78%; padding: 7px 11px; font: 400 13px/1.35 -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif; border-radius: 16px; box-shadow: 0 1px 1px rgba(0,0,0,.08); position: relative; }
.wa-msg.me { align-self: flex-end; background: #dcedc8; color: #111; border-bottom-right-radius: 4px; }
.wa-msg.them { align-self: flex-start; background: #fff; color: #111; border-bottom-left-radius: 4px; }
.wa-msg .meta { float: right; margin: 4px 0 -2px 8px; font-size: 9.5px; color: #8e8e93; display: inline-flex; gap: 3px; align-items: center; }
.wa-msg.me .meta { color: #667781; }
.wa-msg .meta .ticks { color: #53bdeb; letter-spacing: -1px; }
.wa-input { display: flex; align-items: center; gap: 8px; background: #f2f2f2; padding: 6px 8px 6px; }
.wa-plus { flex: none; color: #25d366; display: flex; align-items: center; justify-content: center; }
.wa-input .pill { flex: 1; display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #d9d9de; border-radius: 999px; padding: 8px 12px; }
.wa-input .pill .wa-ph { flex: 1; font: 400 16px/1.2 -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif; color: #8e8e93; }
.wa-ic { flex: none; }
.wa-send { width: 34px; height: 34px; border-radius: 50%; background: #25d366; color: #fff; display: flex; align-items: center; justify-content: center; flex: none; }
.wa-bottom-space { background: #f2f2f2; height: 24px; }

/* ====== Instagram iOS ====== */
.ig-head { background: #fff; border-bottom: 1px solid #e5e5ea; padding-top: 54px; display: flex; align-items: center; justify-content: space-between; padding-left: 14px; padding-right: 14px; padding-bottom: 8px; }
.ig-logo { font: 700 20px/1 'Poppins', sans-serif; color: #111; letter-spacing: -.03em; }
.ig-acts { display: flex; gap: 16px; color: #111; }
.ig-stories { display: flex; gap: 12px; padding: 10px 12px; background: #fff; border-bottom: 1px solid #e5e5ea; overflow: hidden; }
.ig-story { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 9.5px; color: #444; width: 58px; flex: none; }
.ig-ring { width: 56px; height: 56px; border-radius: 50%; padding: 2.5px; background: linear-gradient(45deg, #feda75, #d62976, #962fbf); }
.ig-ring > div { width: 100%; height: 100%; border-radius: 50%; background: #e5e5ea; display: flex; align-items: center; justify-content: center; color: #8e8e93; font-weight: 700; border: 2.5px solid #fff; }
.ig-feed { flex: 1; overflow-y: auto; background: #fff; }
.ig-post-head { display: flex; align-items: center; gap: 9px; padding: 8px 12px; }
.ig-post-ava { width: 32px; height: 32px; border-radius: 50%; padding: 2px; background: linear-gradient(45deg, #feda75, #d62976, #962fbf); }
.ig-post-ava > div { width: 100%; height: 100%; border-radius: 50%; background: #e5e5ea; border: 2px solid #fff; display: flex; align-items: center; justify-content: center; color: #8e8e93; font-size: 11px; font-weight: 700; }
.ig-post-user { font-size: 12px; font-weight: 700; color: #111; }
.ig-post-img { height: 300px; background: linear-gradient(145deg, #ffd3e2, #ffb3cc 40%, #f55890); position: relative; }
.ig-post-img span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,.9); font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
.ig-post-acts { display: flex; gap: 15px; padding: 9px 12px 0; color: #111; }
.ig-post-acts .save { margin-left: auto; }
.ig-likes { padding: 6px 12px 0; font-size: 12px; font-weight: 700; color: #111; }
.ig-cap { padding: 3px 12px 8px; font-size: 12px; color: #111; line-height: 1.4; }
.ig-cap b { font-weight: 700; }
.ig-nav { display: flex; justify-content: space-around; align-items: center; border-top: 1px solid #e5e5ea; background: #fff; padding: 8px 10px 26px; color: #111; }

/* ====== TikTok iOS ====== */
.tt-body { position: relative; flex: 1; overflow: hidden; background: linear-gradient(145deg, #ffd3e2, #ffb3cc 40%, #f55890); }
.tt-body::after { content: ''; position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,.4), transparent 30%, transparent 55%, rgba(0,0,0,.7)); }
.tt-top { position: absolute; top: 60px; left: 0; right: 0; display: flex; justify-content: center; gap: 18px; z-index: 5; color: rgba(255,255,255,.65); font-size: 14px; font-weight: 700; }
.tt-top .on { color: #fff; border-bottom: 2px solid #fff; padding-bottom: 2px; }
.tt-cap { position: absolute; left: 14px; bottom: 96px; z-index: 5; color: #fff; max-width: 250px; text-shadow: 0 1px 3px rgba(0,0,0,.4); }
.tt-cap b { display: block; font-size: 15px; margin-bottom: 4px; }
.tt-cap span { font-size: 12.5px; line-height: 1.4; display: block; }
.tt-cap .sound { display: flex; align-items: center; gap: 6px; font-size: 11.5px; margin-top: 7px; opacity: .95; }
.tt-rail { position: absolute; right: 10px; bottom: 100px; z-index: 5; display: flex; flex-direction: column; align-items: center; gap: 16px; color: #fff; }
.tt-rail .ico { display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 10.5px; font-weight: 700; text-shadow: 0 1px 2px rgba(0,0,0,.4); }
.tt-ava { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, #ffb3cc, #f55890); border: 2px solid #fff; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; position: relative; }
.tt-ava::after { content: '+'; position: absolute; bottom: -7px; left: 50%; transform: translateX(-50%); width: 18px; height: 18px; border-radius: 50%; background: #fe2c55; color: #fff; font-size: 13px; display: flex; align-items: center; justify-content: center; }
.tt-nav { position: relative; z-index: 6; display: flex; justify-content: space-around; align-items: center; background: rgba(0,0,0,.88); padding: 8px 8px 26px; color: rgba(255,255,255,.75); font-size: 9.5px; }
.tt-nav .n { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.tt-nav .on { color: #fff; }
.tt-plus { width: 40px; height: 28px; border-radius: 8px; background: #fff; position: relative; display: flex; align-items: center; justify-content: center; color: #000; font-weight: 900; font-size: 18px; }
.tt-plus::before, .tt-plus::after { content: ''; position: absolute; inset: 0; border-radius: 8px; z-index: -1; }
.tt-plus::before { background: #25f4ee; transform: translate(-3px, -2px); }
.tt-plus::after { background: #fe2c55; transform: translate(3px, 2px); }

/* ====== Telegram iOS ====== */
.tg-head { background: #fff; border-bottom: 1px solid #e5e5ea; padding-top: 54px; }
.tg-head-row { display: flex; align-items: center; gap: 10px; padding: 6px 12px 8px; }
.tg-ava { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #37aee2, #1e96c8); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; flex: none; }
.tg-head-name { flex: 1; min-width: 0; }
.tg-head-name b { display: block; font-size: 13.5px; color: #111; }
.tg-head-name span { font-size: 10.5px; color: #8e8e93; }
.tg-acts { display: flex; gap: 14px; color: #007aff; }
.tg-body { flex: 1; overflow-y: auto; background: #c8e0f0; padding: 10px 12px; display: flex; flex-direction: column; gap: 5px; }
.tg-msg { max-width: 78%; padding: 7px 11px; font: 400 13px/1.35 -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif; border-radius: 14px; box-shadow: 0 1px 1px rgba(0,0,0,.08); }
.tg-msg.me { align-self: flex-end; background: #effdde; color: #111; border-bottom-right-radius: 4px; }
.tg-msg.them { align-self: flex-start; background: #fff; color: #111; border-bottom-left-radius: 4px; }
.tg-msg .meta { float: right; margin: 4px 0 -2px 8px; font-size: 9.5px; color: #8e8e93; }
.tg-msg.me .meta .ticks { color: #4fae4e; }
.tg-input { display: flex; align-items: center; gap: 8px; background: #c8e0f0; padding: 6px 8px 6px; }
.tg-input .pill { flex: 1; display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #e5e5ea; border-radius: 999px; padding: 8px 12px; font-size: 12.5px; color: #8e8e93; }
.tg-send { width: 34px; height: 34px; border-radius: 50%; background: #007aff; color: #fff; display: flex; align-items: center; justify-content: center; flex: none; }
.tg-bottom-space { background: #c8e0f0; height: 22px; }

/* ====== iMessage iOS ====== */
.im-head { background: rgba(255,255,255,.92); backdrop-filter: blur(10px); border-bottom: 1px solid #e5e5ea; padding-top: 54px; text-align: center; }
.im-ava { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #34c759, #0a84ff); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; }
.im-head b { display: block; font-size: 12px; color: #111; margin-top: 3px; }
.im-head .chev { color: #007aff; font-size: 10px; }
.im-body { flex: 1; overflow-y: auto; background: #fff; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; }
.im-day { align-self: center; font-size: 10px; color: #8e8e93; font-weight: 600; margin-bottom: 6px; }
.im-msg { max-width: 75%; padding: 8px 13px; font: 400 14px/1.3 -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif; border-radius: 18px; }
.im-msg.me { align-self: flex-end; background: #0a84ff; color: #fff; border-bottom-right-radius: 4px; }
.im-msg.them { align-self: flex-start; background: #e9e9eb; color: #111; border-bottom-left-radius: 4px; }
.im-msg .meta { display: block; text-align: right; font-size: 9px; margin-top: 2px; opacity: .6; }
.im-input { display: flex; align-items: center; gap: 8px; background: #fff; border-top: 1px solid #e5e5ea; padding: 8px 10px 26px; }
.im-input .pill { flex: 1; display: flex; align-items: center; border: 1px solid #d1d1d6; border-radius: 999px; padding: 7px 12px; font-size: 12.5px; color: #8e8e93; }
.im-send { width: 28px; height: 28px; border-radius: 50%; background: #d1d1d6; color: #fff; display: flex; align-items: center; justify-content: center; flex: none; }
.im-send.on { background: #0a84ff; }
.im-send svg { display: block; }

@media (max-width: 900px) { .fas-wrap { grid-template-columns: 1fr; } }
</style>
</head>
<body class="page-fakeapp">
<?php bubble_field(); ?>
<?php site_header('home'); ?>

<main class="fas-wrap">
  <!-- kolom preview -->
  <div>
    <div class="fas-badge">Simulasi</div>
    <div class="ios-phone">
      <div class="ios-screen" id="fasScreen">
        <div class="ios-island"></div>

        <!-- status bar -->
        <div class="ios-status" id="fasStatus">
          <span class="st-time" id="fasClock">09:41</span>
          <span class="st-icons">
            <span class="st-op" id="fasOperator">XL Axiata</span>
            <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="0.8"/><rect x="5" y="5.5" width="3" height="6.5" rx="0.8"/><rect x="10" y="3" width="3" height="9" rx="0.8"/><rect x="15" y="0.5" width="3" height="11.5" rx="0.8" opacity=".35"/></svg>
            <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor" aria-hidden="true"><path d="M8.5 1.2c3 0 5.8 1.2 7.9 3.2l-1.5 1.5A9 9 0 0 0 8.5 3.4a9 9 0 0 0-6.4 2.5L.6 4.4A11.2 11.2 0 0 1 8.5 1.2Z"/><path d="M8.5 5.2c1.9 0 3.7.8 5 2l-1.5 1.5a5.1 5.1 0 0 0-7 0L3.5 7.2a7.1 7.1 0 0 1 5-2Z"/><path d="M8.5 9.2c.8 0 1.5.3 2.1.9l-2.1 2-2.1-2c.6-.6 1.3-.9 2.1-.9Z"/></svg>
            <svg width="26" height="13" viewBox="0 0 26 13" fill="none" aria-hidden="true"><rect x="0.5" y="0.5" width="21" height="12" rx="3.5" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="16" height="9" rx="2" fill="currentColor"/><path d="M23.5 4.5v4a2.2 2.2 0 0 0 0-4Z" fill="currentColor" opacity=".45"/></svg>
            <span id="fasBattPct" style="font-size:10px;font-weight:600">76</span>
          </span>
        </div>

        <!-- WhatsApp -->
        <div class="ios-app active" data-app="wa">
          <div class="wa-head">
            <div class="wa-head-row">
              <span class="wa-back">‹</span>
              <div class="wa-ava" id="fasWaAva">A</div>
              <div class="wa-head-name"><b id="fasWaName">Aaron</b><span id="fasWaStatus">online</span></div>
              <div class="wa-acts">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6.5" width="12.5" height="11" rx="2.5"/><path d="m15.5 10.5 5-2.8v8.6l-5-2.8" stroke-linejoin="round"/></svg>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 3.2c.5-.5 1.3-.4 1.7.1l2 2.6c.4.5.3 1.2-.1 1.6L8.9 8.8a12.6 12.6 0 0 0 6.3 6.3l1.3-1.3c.4-.4 1.1-.5 1.6-.1l2.6 2c.5.4.6 1.2.1 1.7l-1.5 1.5c-.6.6-1.5.9-2.3.6-2.4-.8-4.8-2.3-6.9-4.4S6.6 10.6 5.8 8.2c-.3-.8 0-1.7.6-2.3l1.5-1.5Z"/></svg>
              </div>
            </div>
          </div>
          <div class="wa-body" id="fasWaBody"></div>
          <div class="wa-input">
            <div class="wa-plus"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8" stroke-linecap="round"/></svg></div>
            <div class="pill">
              <span class="wa-ph">Ketik pesan</span>
              <svg class="wa-ic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8e8e93" stroke-width="1.5"><rect x="3" y="5" width="18" height="15" rx="4"/><circle cx="12" cy="12.5" r="3.5"/><circle cx="17.2" cy="8.2" r="1" fill="#8e8e93" stroke="none"/></svg>
            </div>
            <svg class="wa-ic" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#8e8e93" stroke-width="1.5"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21m-3.5 0h7" stroke-linecap="round"/></svg>
            <div class="wa-send"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M3 11 20.5 3.5c.6-.3 1.2.3 1 1L18 20.6c-.2.7-1 .8-1.4.3l-4.3-5.4-5.1 3.4c-.6.4-1.4 0-1.3-.7L6.5 12 3 11.4c-.5-.1-.5-.3 0-.4Z"/></svg></div>
          </div>
          <div class="wa-bottom-space"></div>
        </div>

        <!-- Instagram -->
        <div class="ios-app" data-app="ig">
          <div class="ig-head">
            <span class="ig-logo">Instagram</span>
            <div class="ig-acts">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 9.5a6 6 0 0 1 12 0c0 4 1.2 5.4 2 6.2H4c.8-.8 2-2.2 2-6.2Z" stroke-linejoin="round"/><path d="M10 19a2.2 2.2 0 0 0 4 0" stroke-linecap="round"/></svg>
            </div>
          </div>
          <div class="ig-stories" id="fasIgStories"></div>
          <div class="ig-feed">
            <div class="ig-post-head">
              <div class="ig-post-ava"><div id="fasIgAva">K</div></div>
              <div><div class="ig-post-user" id="fasIgUser">kirana.au</div></div>
            </div>
            <div class="ig-post-img"><span>Preview Foto</span></div>
            <div class="ig-post-acts">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20.3S3.5 15 3.5 9.3A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.5 3.3c0 5.7-8.5 11-8.5 11Z" stroke-linejoin="round"/></svg>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5.5h16v11H9l-5 4v-15Z" stroke-linejoin="round"/></svg>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 3 10.5 13.5M21 3l-7 18-3.5-7.5L3 10l18-7Z" stroke-linejoin="round"/></svg>
              <svg class="save" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3.5h12c.6 0 1 .4 1 1v16l-7-4.4-7 4.4v-16c0-.6.4-1 1-1Z" stroke-linejoin="round"/></svg>
            </div>
            <div class="ig-likes" id="fasIgLikes">12.4K suka</div>
            <div class="ig-cap"><b id="fasIgCapUser">kirana.au</b> <span id="fasIgCaption">hujan pertama bulan ini. ada yang ingat halte itu? #au #aaronxkirana</span></div>
          </div>
          <div class="ig-nav">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M3 10.5 12 3l9 7.5V21h-6v-6h-6v6H3V10.5Z"/></svg>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5" stroke-linecap="round"/></svg>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="m10 8.5 6 3.5-6 3.5v-7Z" fill="currentColor" stroke="none"/></svg>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </div>
        </div>

        <!-- TikTok -->
        <div class="ios-app" data-app="tt">
          <div class="tt-body">
            <div class="tt-top"><span>Following</span><span class="on">Untuk Kamu</span></div>
            <div class="tt-cap">
              <b id="fasTtUser">@au.aurora</b>
              <span id="fasTtCaption">Chapter 3 · Pulang. Aaron akhirnya percaya kalau dia nggak harus selalu kuat. #au #aaronxkirana</span>
              <div class="sound"><svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M9 18.5a3 3 0 1 1-2-2.83V5l12-2v11.5a3 3 0 1 1-2-2.83V7.4L9 9.4v9.1Z"/></svg> <span id="fasTtSound">original sound - au.aurora</span></div>
            </div>
            <div class="tt-rail">
              <div class="ico"><div class="tt-ava">A</div></div>
              <div class="ico"><svg width="30" height="30" viewBox="0 0 24 24" fill="#fe2c55"><path d="M12 20.3S3.5 15 3.5 9.3A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.5 3.3c0 5.7-8.5 11-8.5 11Z"/></svg><span id="fasTtLikes">21.7K</span></div>
              <div class="ico"><svg width="28" height="28" viewBox="0 0 24 24" fill="#fff"><path d="M4 5.5h16v11H9l-5 4v-15Z"/></svg><span id="fasTtComments">1.4K</span></div>
              <div class="ico"><svg width="27" height="27" viewBox="0 0 24 24" fill="#fff"><path d="M21 3 10.5 13.5M21 3l-7 18-3.5-7.5L3 10l18-7Z"/></svg><span id="fasTtShares">982</span></div>
            </div>
          </div>
          <div class="tt-nav">
            <div class="n on"><svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M3 10.5 12 3l9 7.5V21h-6v-6h-6v6H3V10.5Z"/></svg>Beranda</div>
            <div class="n"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5" stroke-linecap="round"/></svg>Cari</div>
            <div class="n"><div class="tt-plus"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.6"><path d="M12 5v14M5 12h14" stroke-linecap="round"/></svg></div></div>
            <div class="n"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 9.5a6 6 0 0 1 12 0c0 4 1.2 5.4 2 6.2H4c.8-.8 2-2.2 2-6.2Z" stroke-linejoin="round"/><path d="M10 19a2.2 2.2 0 0 0 4 0" stroke-linecap="round"/></svg>Kotak Masuk</div>
            <div class="n"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6" stroke-linecap="round"/></svg>Profil</div>
          </div>
        </div>

        <!-- Telegram -->
        <div class="ios-app" data-app="tg">
          <div class="tg-head">
            <div class="tg-head-row">
              <span class="wa-back" style="color:#007aff">‹</span>
              <div class="tg-ava" id="fasTgAva">A</div>
              <div class="tg-head-name"><b id="fasTgName">Aaron</b><span id="fasTgStatus">terakhir dilihat 5 menit lalu</span></div>
              <div class="tg-acts">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6.5" width="12.5" height="11" rx="2.5"/><path d="m15.5 10.5 5-2.8v8.6l-5-2.8" stroke-linejoin="round"/></svg>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 3.2c.5-.5 1.3-.4 1.7.1l2 2.6c.4.5.3 1.2-.1 1.6L8.9 8.8a12.6 12.6 0 0 0 6.3 6.3l1.3-1.3c.4-.4 1.1-.5 1.6-.1l2.6 2c.5.4.6 1.2.1 1.7l-1.5 1.5c-.6.6-1.5.9-2.3.6-2.4-.8-4.8-2.3-6.9-4.4S6.6 10.6 5.8 8.2c-.3-.8 0-1.7.6-2.3l1.5-1.5Z"/></svg>
              </div>
            </div>
          </div>
          <div class="tg-body" id="fasTgBody"></div>
          <div class="tg-input">
            <div class="pill">
              <svg class="wa-ic" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#8e8e93" stroke-width="1.5"><path d="M21.4 11.05 12.5 20a5.5 5.5 0 0 1-7.78-7.78l8.49-8.49a3.67 3.67 0 0 1 5.18 5.18l-8.48 8.49a1.83 1.83 0 0 1-2.6-2.6l7.79-7.78" stroke-linecap="round" stroke-linejoin="round"/></svg>
              <span class="wa-ph">Ketik Pesan</span>
              <svg class="wa-ic" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#8e8e93" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c.9 1 2.1 1.5 3.5 1.5s2.6-.5 3.5-1.5" stroke-linecap="round"/><circle cx="9" cy="10" r="1" fill="#8e8e93" stroke="none"/><circle cx="15" cy="10" r="1" fill="#8e8e93" stroke="none"/></svg>
              <svg class="wa-ic" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#8e8e93" stroke-width="1.5"><path d="M4 7.5h13v9H7l-3 3v-12Z" stroke-linejoin="round"/><path d="M17 10h3v9l-3-3" stroke-linejoin="round"/></svg>
            </div>
            <div class="tg-send"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M3 11 20.5 3.5c.6-.3 1.2.3 1 1L18 20.6c-.2.7-1 .8-1.4.3l-4.3-5.4-5.1 3.4c-.6.4-1.4 0-1.3-.7L6.5 12 3 11.4c-.5-.1-.5-.3 0-.4Z"/></svg></div>
          </div>
          <div class="tg-bottom-space"></div>
        </div>

        <!-- iMessage -->
        <div class="ios-app" data-app="im">
          <div class="im-head">
            <div class="im-ava" id="fasImAva">A</div>
            <b id="fasImName">Aaron</b>
            <span class="chev">›</span>
          </div>
          <div class="im-body" id="fasImBody"></div>
          <div class="im-input">
            <div class="pill">iMessage</div>
            <div class="im-send" id="fasImSend"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 19V5m0 0-6 6m6-6 6 6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
          </div>
        </div>

        <div class="ios-home" id="fasHome"></div>
      </div>
    </div>
  </div>

  <!-- kolom editor -->
  <div class="fas-panel">
    <h2>Editor Simulasi</h2>
    <p class="sub">Semua data di bawah hanya contoh fiktif untuk mockup. Tidak ada koneksi ke aplikasi asli.</p>

    <div class="fas-field">
      <label for="fasApp">Aplikasi</label>
      <select id="fasApp">
        <option value="wa">WhatsApp</option>
        <option value="ig">Instagram</option>
        <option value="tt">TikTok</option>
        <option value="tg">Telegram</option>
        <option value="im">iMessage</option>
      </select>
    </div>

    <div class="fas-field">
      <label for="fasTheme">Tema</label>
      <select id="fasTheme">
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </div>

    <div class="fas-row">
      <div class="fas-field">
        <label for="fasClockInput">Jam</label>
        <input type="text" id="fasClockInput" value="09:41" maxlength="5">
      </div>
      <div class="fas-field">
        <label for="fasBatt">Baterai (%)</label>
        <input type="number" id="fasBatt" value="76" min="1" max="100">
      </div>
    </div>

    <div class="fas-field">
      <label for="fasOpInput">Operator</label>
      <input type="text" id="fasOpInput" value="XL Axiata" maxlength="14">
    </div>

    <div class="fas-field">
      <label for="fasNameInput">Nama Kontak / Profil</label>
      <input type="text" id="fasNameInput" value="Aaron" maxlength="30">
    </div>

    <label class="fas-toggle"><span>Tampilkan Dynamic Island</span><input type="checkbox" id="fasShowIsland" checked></label>
    <label class="fas-toggle"><span>Tampilkan Status Bar</span><input type="checkbox" id="fasShowStatus" checked></label>
    <label class="fas-toggle"><span>Tampilkan Home Indicator</span><input type="checkbox" id="fasShowHome" checked></label>

    <p class="fas-note">Tip: jam iPhone khas biasanya <b>09:41</b>. Semua teks di layar bisa kamu ganti dari panel ini, dan hasilnya langsung tampil di preview. Gunakan hanya untuk konten kreatif/fiksi.</p>
  </div>
</main>

<script>
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var screen = $('fasScreen');

  var state = {
    app: 'wa',
    theme: 'light',
    clock: '09:41',
    battery: 76,
    operator: 'XL Axiata',
    name: 'Aaron',
    showIsland: true,
    showStatus: true,
    showHome: true
  };

  var waMsgs = [
    { from: 'them', text: 'kamu udah pulang?', time: '21:02' },
    { from: 'me', text: 'udah, baru mandi. kenapa?', time: '21:04', read: true },
    { from: 'them', text: 'nggak papa, cuma mau mastiin kamu udah di rumah aja', time: '21:05' },
    { from: 'me', text: 'hmm kamu kenapa sih hari ini? biasanya nggak kayak gini', time: '21:07', read: true },
    { from: 'them', text: 'nggak apa-apa. besok aku jemput jam 7 ya', time: '21:09' }
  ];
  var tgMsgs = [
    { from: 'them', text: 'kamu udah pulang?', time: '21:02' },
    { from: 'me', text: 'udah, baru mandi. kenapa?', time: '21:04', read: true },
    { from: 'them', text: 'nggak papa, cuma mau mastiin kamu udah di rumah aja', time: '21:05' },
    { from: 'me', text: 'hmm kamu kenapa sih hari ini? biasanya nggak kayak gini', time: '21:07', read: true }
  ];
  var imMsgs = [
    { from: 'them', text: 'kamu udah pulang?', time: '21:02' },
    { from: 'me', text: 'udah, baru mandi. kenapa?', time: '21:04' },
    { from: 'them', text: 'nggak papa, cuma mau mastiin kamu udah di rumah aja', time: '21:05' },
    { from: 'me', text: 'hmm kamu kenapa sih hari ini? biasanya nggak kayak gini', time: '21:07' }
  ];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderStatus() {
    $('fasClock').textContent = state.clock;
    $('fasBattPct').textContent = state.battery;
    $('fasOperator').textContent = state.operator;
    // status bar text: putih di app gelap (TikTok), hitam di app terang
    var darkApp = state.app === 'tt';
    $('fasStatus').classList.toggle('dark-text', !darkApp && state.theme === 'light');
    $('fasStatus').style.display = state.showStatus ? '' : 'none';
    var island = document.querySelector('.ios-island');
    if (island) island.style.display = state.showIsland ? '' : 'none';
    // home indicator: hitam di layar terang, putih di layar gelap
    var home = $('fasHome');
    home.style.display = state.showHome ? '' : 'none';
    home.classList.toggle('dark-ind', !darkApp && state.theme === 'light');
  }

  function renderWa() {
    var body = $('fasWaBody');
    var html = '<div class="wa-day">Hari ini</div>';
    waMsgs.forEach(function (m) {
      html += '<div class="wa-msg ' + (m.from === 'me' ? 'me' : 'them') + '">' + esc(m.text) +
        '<span class="meta">' + esc(m.time) + (m.from === 'me' ? ' <span class="ticks">✓✓</span>' : '') + '</span></div>';
    });
    body.innerHTML = html;
    $('fasWaName').textContent = state.name;
    $('fasWaAva').textContent = (state.name || '?').charAt(0).toUpperCase();
  }

  function renderTg() {
    var body = $('fasTgBody');
    var html = '';
    tgMsgs.forEach(function (m) {
      html += '<div class="tg-msg ' + (m.from === 'me' ? 'me' : 'them') + '">' + esc(m.text) +
        '<span class="meta">' + esc(m.time) + (m.from === 'me' ? ' <span class="ticks">✓✓</span>' : '') + '</span></div>';
    });
    body.innerHTML = html;
    $('fasTgName').textContent = state.name;
    $('fasTgAva').textContent = (state.name || '?').charAt(0).toUpperCase();
  }

  function renderIm() {
    var body = $('fasImBody');
    var html = '<div class="im-day">Hari ini</div>';
    imMsgs.forEach(function (m) {
      html += '<div class="im-msg ' + (m.from === 'me' ? 'me' : 'them') + '">' + esc(m.text) +
        '<span class="meta">' + esc(m.time) + '</span></div>';
    });
    body.innerHTML = html;
    $('fasImName').textContent = state.name;
    $('fasImAva').textContent = (state.name || '?').charAt(0).toUpperCase();
  }

  function renderIg() {
    $('fasIgUser').textContent = state.name.toLowerCase().replace(/\s+/g, '.') + '.au';
    $('fasIgCapUser').textContent = state.name.toLowerCase().replace(/\s+/g, '.') + '.au';
    $('fasIgAva').textContent = (state.name || '?').charAt(0).toUpperCase();
  }

  function renderTt() {
    $('fasTtUser').textContent = '@' + state.name.toLowerCase().replace(/\s+/g, '.');
  }

  function renderAll() { renderStatus(); renderWa(); renderTg(); renderIm(); renderIg(); renderTt(); }

  function switchApp(app) {
    state.app = app;
    document.querySelectorAll('.ios-app').forEach(function (el) {
      el.classList.toggle('active', el.getAttribute('data-app') === app);
    });
    // status bar text color per app background
    var darkApps = ['tt'];
    var lightHeaderApps = ['wa', 'ig', 'tg', 'im'];
    if (darkApps.indexOf(app) !== -1) {
      $('fasStatus').classList.remove('dark-text');
    } else if (lightHeaderApps.indexOf(app) !== -1) {
      $('fasStatus').classList.toggle('dark-text', state.theme === 'light');
    }
    renderStatus();
  }

  $('fasApp').addEventListener('change', function (e) { switchApp(e.target.value); });
  $('fasTheme').addEventListener('change', function (e) {
    state.theme = e.target.value;
    if (state.app === 'wa' || state.app === 'tg' || state.app === 'im') {
      document.querySelector('.ios-app[data-app="' + state.app + '"]').style.background = state.theme === 'dark' ? '#000' : '';
    }
    renderStatus();
  });
  $('fasClockInput').addEventListener('input', function (e) { state.clock = e.target.value || '09:41'; renderStatus(); });
  $('fasBatt').addEventListener('input', function (e) { state.battery = Math.max(1, Math.min(100, parseInt(e.target.value, 10) || 76)); renderStatus(); });
  $('fasOpInput').addEventListener('input', function (e) { state.operator = e.target.value; renderStatus(); });
  $('fasNameInput').addEventListener('input', function (e) { state.name = e.target.value; renderAll(); });
  $('fasShowIsland').addEventListener('change', function (e) { state.showIsland = e.target.checked; renderStatus(); });
  $('fasShowStatus').addEventListener('change', function (e) { state.showStatus = e.target.checked; renderStatus(); });
  $('fasShowHome').addEventListener('change', function (e) { state.showHome = e.target.checked; renderStatus(); });

  renderAll();
})();
</script>
<?php site_footer(); ?>
