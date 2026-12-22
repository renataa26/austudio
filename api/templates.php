<?php
// CRUD template creator + katalog publik + detail.
declare(strict_types=1);
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

function template_row(array $r): array {
    return [
        'id' => (int)$r['id'],
        'creator_id' => (int)$r['creator_id'],
        'creator_name' => $r['creator_name'] ?? null,
        'name' => $r['name'],
        'category' => $r['category'],
        'description' => $r['description'],
        'canvas_w' => (int)$r['canvas_w'],
        'canvas_h' => (int)$r['canvas_h'],
        'slots' => json_decode($r['slots_json'], true) ?: [],
        'frame_path' => $r['frame_path'] ?: null,
        'thumb_path' => $r['thumb_path'] ?: null,
        'layout' => $r['layout'],
        'status' => $r['status'],
        'use_count' => (int)$r['use_count'],
        'created_at' => $r['created_at'],
        'updated_at' => $r['updated_at'],
    ];
}

const SELECT_TPL =
    'SELECT t.*, c.display_name AS creator_name, c.username AS creator_username
     FROM templates t JOIN creators c ON c.id = t.creator_id';

switch ($action) {
    // ---- Katalog publik: search, filter kategori, sorting ----
    case 'list': {
        $q = trim((string)($_GET['q'] ?? ''));
        $cat = trim((string)($_GET['category'] ?? ''));
        $sort = (string)($_GET['sort'] ?? 'new');
        $sql = SELECT_TPL . " WHERE t.status = 'public'";
        $args = [];
        if ($q !== '') { $sql .= ' AND (t.name LIKE ? OR c.display_name LIKE ?)'; $args[] = "%$q%"; $args[] = "%$q%"; }
        if ($cat !== '') { $sql .= ' AND t.category = ?'; $args[] = $cat; }
        $sql .= match ($sort) {
            'popular' => ' ORDER BY t.use_count DESC, t.id DESC',
            'oldest' => ' ORDER BY t.id ASC',
            default => ' ORDER BY t.id DESC',
        };
        $st = db()->prepare($sql);
        $st->execute($args);
        json_out(['ok' => true, 'templates' => array_map('template_row', $st->fetchAll())]);
    }

    case 'detail': {
        $id = (int)($_GET['id'] ?? 0);
        $st = db()->prepare(SELECT_TPL . ' WHERE t.id = ?');
        $st->execute([$id]);
        $row = $st->fetch();
        if (!$row) fail('Template tidak ditemukan.', 404);
        $c = current_creator();
        if ($row['status'] !== 'public' && (!$c || (int)$row['creator_id'] !== (int)$c['id'])) {
            fail('Template ini belum dipublikasikan.', 403);
        }
        json_out(['ok' => true, 'template' => template_row($row)]);
    }

    // ---- Kategori tersedia ----
    case 'categories':
        json_out(['ok' => true, 'categories' => CATEGORIES]);

    // ---- Milik creator (termasuk draft & private) ----
    case 'mine': {
        $c = require_creator();
        $st = db()->prepare(SELECT_TPL . ' WHERE t.creator_id = ? ORDER BY t.id DESC');
        $st->execute([$c['id']]);
        json_out(['ok' => true, 'templates' => array_map('template_row', $st->fetchAll())]);
    }

    // ---- Buat template baru ----
    case 'create': {
        if ($method !== 'POST') fail('Metode harus POST.', 405);
        $c = require_creator();
        $b = json_body();
        $name = trim((string)($b['name'] ?? ''));
        if (mb_strlen($name) < 2 || mb_strlen($name) > 100) fail('Nama template 2-100 karakter.');
        $category = (string)($b['category'] ?? 'Cute Pastel');
        if (!in_array($category, CATEGORIES, true)) fail('Kategori tidak valid.');
        $layout = (string)($b['layout'] ?? 'strip');
        if (!in_array($layout, ['strip', 'grid', 'collage'], true)) fail('Layout tidak valid.');
        $cw = (int)($b['canvas_w'] ?? 600);
        $ch = (int)($b['canvas_h'] ?? 1800);
        if ($cw < 100 || $cw > 4000 || $ch < 100 || $ch > 8000) fail('Ukuran canvas tidak valid (100-4000 x 100-8000).');
        $slots = normalize_slots($b['slots'] ?? []);
        $framePath = isset($b['frame']) && is_string($b['frame']) && $b['frame'] !== ''
            ? save_data_url($b['frame'], 'frames', 'frame') : '';
        $thumbPath = isset($b['thumb']) && is_string($b['thumb']) && $b['thumb'] !== ''
            ? save_data_url($b['thumb'], 'frames', 'thumb') : '';
        $status = in_array($b['status'] ?? 'draft', ['draft', 'public', 'private'], true) ? $b['status'] : 'draft';
        if ($status !== 'draft' && !$framePath) fail('Frame PNG diperlukan untuk publish.');

        $st = db()->prepare(
            'INSERT INTO templates (creator_id, name, category, description, canvas_w, canvas_h, slots_json, frame_path, thumb_path, layout, status)
             VALUES (?,?,?,?,?,?,?,?,?,?,?)'
        );
        $st->execute([
            $c['id'], $name, $category,
            mb_substr(trim((string)($b['description'] ?? '')), 0, 300),
            $cw, $ch, json_encode($slots), $framePath, $thumbPath, $layout, $status,
        ]);
        $id = (int)db()->lastInsertId();
        $st = db()->prepare(SELECT_TPL . ' WHERE t.id = ?');
        $st->execute([$id]);
        json_out(['ok' => true, 'template' => template_row($st->fetch())], 201);
    }

    // ---- Update / publish / unpublish / hapus (milik sendiri) ----
    case 'update': {
        if ($method !== 'POST') fail('Metode harus POST.', 405);
        $c = require_creator();
        $id = (int)($_GET['id'] ?? 0);
        $st = db()->prepare('SELECT * FROM templates WHERE id = ? AND creator_id = ?');
        $st->execute([$id, $c['id']]);
        $row = $st->fetch();
        if (!$row) fail('Template tidak ditemukan atau bukan milik Anda.', 404);
        $b = json_body();

        $name = array_key_exists('name', $b) ? trim((string)$b['name']) : $row['name'];
        if (mb_strlen($name) < 2 || mb_strlen($name) > 100) fail('Nama template 2-100 karakter.');
        $category = $b['category'] ?? $row['category'];
        if (!in_array($category, CATEGORIES, true)) fail('Kategori tidak valid.');
        $layout = $b['layout'] ?? $row['layout'];
        if (!in_array($layout, ['strip', 'grid', 'collage'], true)) fail('Layout tidak valid.');
        $cw = (int)($b['canvas_w'] ?? $row['canvas_w']);
        $ch = (int)($b['canvas_h'] ?? $row['canvas_h']);
        if ($cw < 100 || $cw > 4000 || $ch < 100 || $ch > 8000) fail('Ukuran canvas tidak valid.');
        $slots = array_key_exists('slots', $b) ? normalize_slots($b['slots']) : (json_decode($row['slots_json'], true) ?: []);
        $description = array_key_exists('description', $b)
            ? mb_substr(trim((string)$b['description']), 0, 300) : $row['description'];

        $framePath = $row['frame_path'];
        if (!empty($b['frame']) && is_string($b['frame'])) {
            if ($row['frame_path'] && is_file(DATA_DIR . '/' . $row['frame_path'])) { @unlink(DATA_DIR . '/' . $row['frame_path']); }
            $framePath = save_data_url($b['frame'], 'frames', 'frame');
        }
        $thumbPath = $row['thumb_path'];
        if (!empty($b['thumb']) && is_string($b['thumb'])) {
            if ($row['thumb_path'] && is_file(DATA_DIR . '/' . $row['thumb_path'])) { @unlink(DATA_DIR . '/' . $row['thumb_path']); }
            $thumbPath = save_data_url($b['thumb'], 'frames', 'thumb');
        }
        $status = $row['status'];
        if (isset($b['status']) && in_array($b['status'], ['draft', 'public', 'private'], true)) {
            $status = $b['status'];
            if ($status !== 'draft' && !$framePath) fail('Frame PNG diperlukan untuk publish.');
        }

        $st = db()->prepare(
            'UPDATE templates SET name=?, category=?, description=?, canvas_w=?, canvas_h=?, slots_json=?, frame_path=?, thumb_path=?, layout=?, status=? WHERE id=?'
        );
        $st->execute([$name, $category, $description, $cw, $ch, json_encode($slots), $framePath, $thumbPath, $layout, $status, $id]);
        $st = db()->prepare(SELECT_TPL . ' WHERE t.id = ?');
        $st->execute([$id]);
        json_out(['ok' => true, 'template' => template_row($st->fetch())]);
    }

    case 'delete': {
        $c = require_creator();
        $id = (int)($_GET['id'] ?? 0);
        $st = db()->prepare('SELECT * FROM templates WHERE id = ? AND creator_id = ?');
        $st->execute([$id, $c['id']]);
        $row = $st->fetch();
        if (!$row) fail('Template tidak ditemukan atau bukan milik Anda.', 404);
        foreach (['frame_path', 'thumb_path'] as $k) {
            if ($row[$k] && is_file(DATA_DIR . '/' . $row[$k])) { @unlink(DATA_DIR . '/' . $row[$k]); }
        }
        $st = db()->prepare('DELETE FROM templates WHERE id = ?');
        $st->execute([$id]);
        json_out(['ok' => true]);
    }

    default:
        fail('Aksi tidak dikenal.', 404);
}
