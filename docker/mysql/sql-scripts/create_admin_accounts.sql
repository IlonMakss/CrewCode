-- SQL запросы для создания администраторских аккаунтов

-- 1. Создание основного администратора
INSERT INTO users (name, lastName, email, password, stacks, sity, imageUrl, gitUrl, Level, role) 
VALUES (
    'Main', 
    'Administrator', 
    'admin@crewcode.com', 
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password
    '["PHP", "JavaScript", "MySQL", "Docker"]', 
    'Moscow', 
    '/images/admin.jpg', 
    'https://github.com/crewcode-admin', 
    5, 
    1
);

-- 2. Создание супер-администратора
INSERT INTO users (name, lastName, email, password, stacks, sity, imageUrl, gitUrl, Level, role) 
VALUES (
    'Super', 
    'Admin', 
    'superadmin@crewcode.com', 
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password
    '["Full Stack", "DevOps", "Security"]', 
    'Moscow', 
    '/images/superadmin.jpg', 
    'https://github.com/superadmin', 
    5, 
    1
);

-- 3. Создание тестового пользователя (не админ)
INSERT INTO users (name, lastName, email, password, stacks, sity, imageUrl, gitUrl, Level, role) 
VALUES (
    'Test', 
    'User', 
    'test@crewcode.com', 
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password
    '["React", "Node.js"]', 
    'Saint Petersburg', 
    '/images/testuser.jpg', 
    'https://github.com/testuser', 
    3, 
    0
);

-- 4. Проверка созданных пользователей
SELECT id, name, lastName, email, role FROM users ORDER BY id DESC;

-- 5. Подсчет администраторов
SELECT COUNT(*) as admin_count FROM users WHERE role = 1;

-- 6. Обновление обычного пользователя до администратора
UPDATE users SET role = 1 WHERE email = 'test@crewcode.com';

-- DELETE FROM users WHERE email = 'test@crewcode.com';
