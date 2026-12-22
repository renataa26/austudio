<?php
// Statistik pemakaian template + ringkasan dashboard creator.
declare(strict_types=1);
require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? '';

switch ($action) {
    // ---- Dipanggil pengunjung saat mulai memakai template (tanpa login) ----
    case 'track': {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Metode harus POST.', 405);
        $b = json_body();
        $id = (int)($b['template_id'] ?? 0);
        $st = db()->prepare('SELECT id FROM templates WHERE id = ? AND status = "public"');
        $st->execute([$id]);
        if (!$st->fetch()) fail('Template tidak ditemukan.', 404);
        $st = db()->prepare('INSERT INTO template_usage (template_id) VALUES (?)');
        $st->execute([$id]);
        $st = db()->prepare('UPDATE templates SET use_count = use_count + 1 WHERE id = ?');
        $st->execute([$id]);
        json_out(['ok' => true]);
    }

    // ---- Statistik milik creator (per template + harian 14 hari) ----
    case 'mine': {
        $c = require_creator();

        $st = db()->prepare(
            'SELECT t.id, t.name, t.status, t.category, t.use_count, t.thumb_path, t.created_at,
                    (SELECT COUNT(*) FROM templates x WHERE x.creator_id = ?) AS total_templates,
                    (SELECT COUNT(*) FROM templates x WHERE x.creator_id = ? AND x.status = "public") AS public_count,
                    (SELECT COUNT(*) FROM templates x WHERE x.creator_id = ? AND x.status = "draft") AS draft_count,
                    (SELECT COALESCE(SUM(x.use_count),0) FROM templates x WHERE x.creator_id = ?) AS total_uses
             FROM templates t WHERE t.creator_id = ? ORDER BY t.use_count DESC, t.id DESC'
        );
        $st->execute([$c['id'], $c['id'], $c['id'], $c['id'], $c['id']]);
        $rows = $st->fetchAll();

        $summary = $rows ? [
            'total_templates' => (int)$rows[0]['total_templates'],
            'public_count'    => (int)$rows[0]['public_count'],
            'draft_count'     => (int)$rows[0]['draft_count'],
            'total_uses'      => (int)$rows[0]['total_uses'],
        ] : ['total_templates' => 0, 'public_count' => 0, 'draft_count' => 0, 'total_uses' => 0];

        // Tren 14 hari (semua template milik creator)
        $st = db()->prepare(
            'SELECT DATE(u.used_at) AS d, COUNT(*) AS n
             FROM template_usage u JOIN templates t ON t.id = u.template_id
             WHERE t.creator_id = ? AND u.used_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
             GROUP BY DATE(u.used_at)'
        );
        $st->execute([$c['id']]);
        $byDay = [];
        foreach ($st->fetchAll() as $r) { $byDay[$r['d']] = (int)$r['n']; }
        $daily = [];
        for ($i = 13; $i >= 0; $i--) {
            $day = date('Y-m-d', strtotime("-$i days"));
            $daily[] = ['date' => $day, 'count' => $byDay[$day] ?? 0];
        }

        // Mingguan 8 minggu
        $st = db()->prepare(
            'SELECT YEARWEEK(u.used_at, 1) AS yw, MIN(u.used_at) AS week_start, COUNT(*) AS n
             FROM template_usage u JOIN templates t ON t.id = u.template_id
             WHERE t.creator_id = ? AND u.used_at >= DATE_SUB(CURDATE(), INTERVAL 8 WEEK)
             GROUP BY YEARWEEK(u.used_at, 1) ORDER BY yw'
        );
        $st->execute([$c['id']]);
        $weekly = array_map(fn($r) => [
            'week' => date('Y-m-d', strtotime($r['week_start'])),
            'count' => (int)$r['n'],
        ], $st->fetchAll());

        $top = $rows ? [
            'id' => (int)$rows[0]['id'],
            'name' => $rows[0]['name'],
            'use_count' => (int)$rows[0]['use_count'],
            'thumb_path' => $rows[0]['thumb_path'],
        ] : null;

        json_out([
            'ok' => true,
            'summary' => $summary,
            'templates' => array_map(fn($r) => [
                'id' => (int)$r['id'],
                'name' => $r['name'],
                'status' => $r['status'],
                'category' => $r['category'],
                'use_count' => (int)$r['use_count'],
                'thumb_path' => $r['thumb_path'],
                'created_at' => $r['created_at'],
            ], $rows),
            'daily' => $daily,
            'weekly' => $weekly,
            'top' => $top,
        ]);
    }

    // ---- Statistik publik untuk landing page (angka global) ----
    case 'public': {
        $templates = (int)db()->query('SELECT COUNT(*) FROM templates WHERE status = "public"')->fetchColumn();
        $creators = (int)db()->query('SELECT COUNT(*) FROM creators')->fetchColumn();
        $uses = (int)db()->query('SELECT COALESCE(SUM(use_count),0) FROM templates')->fetchColumn();
        json_out(['ok' => true, 'stats' => [
            'templates' => $templates,
            'creators' => $creators,
            'uses' => $uses,
        ]]);
    }

    default:
        fail('Aksi tidak dikenal.', 404);
}
