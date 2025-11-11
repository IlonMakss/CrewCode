-- Основной скрипт инициализации базы данных CrewCode
CREATE DATABASE IF NOT EXISTS crewcode CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Создание пользователя (уже создается через переменные окружения, но на всякий случай)
CREATE USER IF NOT EXISTS 'crewcode_user'@'%' IDENTIFIED BY 'NGI4Wniew294';
GRANT ALL PRIVILEGES ON crewcode.* TO 'crewcode_user'@'%';
FLUSH PRIVILEGES;

-- Использование базы данных
USE crewcode;

-- Создание таблицы users
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `lastName` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `email` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `password` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `stacks` json DEFAULT NULL,
  `sity` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `imageUrl` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `gitUrl` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Level` int DEFAULT NULL,
  `role` int DEFAULT '0' COMMENT '0 - user, 1 - admin',
  `bio` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='table of users';

-- Вставка тестовых данных
INSERT IGNORE INTO `users` (`id`, `name`, `lastName`, `email`, `password`, `stacks`, `sity`, `imageUrl`, `gitUrl`, `Level`, `role`, `bio`) VALUES
(1, 'Elon', 'Musk', 'elon@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '[\"PHP\", \"JavaScript\", \"Docker\"]', 'Moscow', '/images/elon.jpg', 'https://github.com/elon', 5, 1, 'Основатель SpaceX и Tesla. Увлечен технологиями и исследованием космоса.'),
(2, 'John', 'Doe', 'john@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '[\"React\", \"Node.js\"]', 'Saint Petersburg', '/images/john.jpg', 'https://github.com/john', 3, 0, 'Full-stack разработчик с 3-летним опытом. Специализируюсь на React и Node.js.'),
(3, 'Anna', 'Smith', 'anna@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '[\"Vue\", \"Python\"]', 'Kazan', '/images/anna.jpg', 'https://github.com/anna', 4, 0, 'Frontend разработчик с любовью к Vue.js и чистом коду.'),
(4, 'Mike', 'Johnson', 'mike@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '[\"Angular\", \"Java\"]', 'Novosibirsk', '/images/mike.jpg', 'https://github.com/mike', 2, 0, 'Java разработчик, увлекаюсь микросервисной архитектурой.'),
(5, 'Admin', 'User', 'admin@crewcode.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '[\"Full Stack\"]', 'Moscow', '/images/admin.jpg', 'https://github.com/crewcode', 5, 1, 'Администратор платформы CrewCode. Помогаю развивать сообщество разработчиков.'),
(6, 'Super', 'Admin', 'superadmin@crewcode.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '[\"PHP\", \"JavaScript\", \"MySQL\", \"Docker\"]', 'Moscow', '/images/superadmin.jpg', 'https://github.com/superadmin', 5, 1, 'Супер администратор системы. Отвечаю за техническую часть платформы.');

USE crewcode;
CREATE TABLE IF NOT EXISTS `projects` (
  `projectID` int NOT NULL AUTO_INCREMENT,
  `ownerID` int NOT NULL,
  `name` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(128) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fullness` int NOT NULL DEFAULT '0',
  `countOfUser` int NOT NULL DEFAULT '0',
  `idOfUsers` json DEFAULT NULL,
  `stacks` json NOT NULL,
  `projectImageUrl` varchar(128) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `budget` int DEFAULT NULL,
  PRIMARY KEY (`projectID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='table of users';

INSERT INTO `projects` (`projectID`, `ownerID`, `name`, `description`, `fullness`, `countOfUser`, `stacks`, `projectImageUrl`, `budget`) VALUES
(1, 2, 'somebody', 'aoesintdain', 5, 1, '[]', NULL, NULL),
(2, 2, 'somebody', 'aoesintdain', 5, 1, '[]', NULL, NULL),
(3, 2, 'somebody', 'aoesintdain', 5, 1, '[]', NULL, NULL),
(4, 2, 'somebody', 'aoesintdain', 5, 1, '[]', NULL, NULL),
(5, 2, 'somebody', 'aoesintdain', 5, 1, '[]', NULL, NULL),
(6, 2, 'somebody', 'aoesintdain', 5, 1, '[]', NULL, NULL),
(7, 2, 'somebody', 'aoesintdain', 5, 1, '[]', NULL, NULL);