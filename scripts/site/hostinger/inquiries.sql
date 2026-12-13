-- Table for website inquiries (api/inquiry.php writes here once ~/hurfi-private/db-config.php exists).
-- Run once:  ssh hurfi 'mysql u809401661_hurfi' < scripts/site/hostinger/inquiries.sql
CREATE TABLE IF NOT EXISTS inquiries (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME NOT NULL,
  name VARCHAR(300) NOT NULL,
  email VARCHAR(300) NOT NULL,
  company VARCHAR(300) NOT NULL DEFAULT '',
  service VARCHAR(300) NOT NULL DEFAULT '',
  budget VARCHAR(300) NOT NULL DEFAULT '',
  language VARCHAR(300) NOT NULL DEFAULT '',
  contact_method VARCHAR(300) NOT NULL DEFAULT '',
  whatsapp VARCHAR(300) NOT NULL DEFAULT '',
  wechat VARCHAR(300) NOT NULL DEFAULT '',
  details TEXT NOT NULL,
  page VARCHAR(300) NOT NULL DEFAULT '',
  form_name VARCHAR(100) NOT NULL DEFAULT '',
  ip_hash CHAR(16) NOT NULL DEFAULT '',
  user_agent VARCHAR(200) NOT NULL DEFAULT '',
  mailed TINYINT(1) NOT NULL DEFAULT 0,
  KEY created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
