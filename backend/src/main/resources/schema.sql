CREATE DATABASE IF NOT EXISTS game_mail DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE game_mail;

CREATE TABLE IF NOT EXISTS mails (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    sender VARCHAR(100) NOT NULL,
    attachment_json JSON,
    expire_time DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_global TINYINT(1) NOT NULL DEFAULT 1,
    INDEX idx_global_expire (is_global, expire_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS user_mails (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    mail_id BIGINT NOT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    is_claimed TINYINT(1) NOT NULL DEFAULT 0,
    read_at DATETIME,
    claimed_at DATETIME,
    UNIQUE KEY uk_user_mail (user_id, mail_id),
    INDEX idx_user_id (user_id),
    INDEX idx_mail_id (mail_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
