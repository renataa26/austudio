-- ============================================================
-- Restrip — Database Schema (MySQL / MariaDB, XAMPP)
-- Import lewat phpMyAdmin atau: mysql -u root < database.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS restrip_studio
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE restrip_studio;

-- ------------------------------------------------------------
-- Creators: akun pembuat template
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS creators (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  email         VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  display_name  VARCHAR(80)  NOT NULL,
  bio           VARCHAR(500) NOT NULL DEFAULT '',
  avatar_color  VARCHAR(20)  NOT NULL DEFAULT '#F8C8DC',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Templates: frame PNG + definisi slot foto (JSON) + thumbnail
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS templates (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  creator_id    INT UNSIGNED NOT NULL,
  name          VARCHAR(100) NOT NULL,
  category      VARCHAR(60)  NOT NULL DEFAULT 'Cute Pastel',
  description   VARCHAR(300) NOT NULL DEFAULT '',
  canvas_w      INT UNSIGNED NOT NULL DEFAULT 600,
  canvas_h      INT UNSIGNED NOT NULL DEFAULT 1800,
  slots_json    TEXT         NOT NULL DEFAULT '[]',
  frame_path    VARCHAR(255) NOT NULL DEFAULT '',
  thumb_path    VARCHAR(255) NOT NULL DEFAULT '',
  layout        VARCHAR(20)  NOT NULL DEFAULT 'strip',
  status        ENUM('draft','public','private') NOT NULL DEFAULT 'draft',
  use_count     INT UNSIGNED NOT NULL DEFAULT 0,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (creator_id) REFERENCES creators(id) ON DELETE CASCADE,
  INDEX idx_tpl_status (status),
  INDEX idx_tpl_creator (creator_id),
  INDEX idx_tpl_cat (category),
  INDEX idx_tpl_use (use_count)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Template usage statistics: 1 baris per pemakaian template
-- (dipanggil saat photostrip di-download / sesi dimulai)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS template_usage (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  template_id INT UNSIGNED NOT NULL,
  used_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE CASCADE,
  INDEX idx_usage_tpl_date (template_id, used_at)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Data awal: creator demo
-- Login: rena / password123  (hash = password_verify)
-- ------------------------------------------------------------
INSERT INTO creators (username, email, password_hash, display_name, bio, avatar_color)
SELECT 'rena','rena@restrip.test',
       '$2y$10$lEEmPbUvIe1jQjNbyXVZee9C71ysyIWJd6EnEIY4b7ASib44CaGI.',
       'Renata','Pembuat template pastel. Semua frame digambar dengan cinta.',''
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM (SELECT 1 FROM creators WHERE username='rena') AS x);
