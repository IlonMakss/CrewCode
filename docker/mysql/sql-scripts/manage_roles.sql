-- SQL скрипт для управления ролями пользователей в существующей БД

USE crewcode;

-- 1. Проверяем наличие и состояние колонки role
SELECT 
    COLUMN_NAME, 
    DATA_TYPE, 
    COLUMN_DEFAULT,
    COLUMN_COMMENT
FROM information_schema.COLUMNS 
WHERE TABLE_SCHEMA = 'crewcode' 
AND TABLE_NAME = 'users' 
AND COLUMN_NAME = 'role';

-- 2. Показываем текущих пользователей и их роли
SELECT 
    id,
    name,
    lastName,
    email,
    CASE 
        WHEN role = 1 THEN 'Admin'
        WHEN role = 0 THEN ' User'
        ELSE ' Unknown'
    END as role_status,
    role as role_code
FROM users 
ORDER BY role DESC, id ASC;

-- 3. SQL команды для изменения ролей:

-- Сделать пользователя администратором (замените ID на нужный)
-- UPDATE users SET role = 1 WHERE id = YOUR_USER_ID;

-- UPDATE users SET role = 0 WHERE id = YOUR_USER_ID;

-- Создать нового администратора
-- INSERT INTO users (name, lastName, email, password, role) 
-- VALUES ('New', 'Admin', 'newadmin@example.com', 'hashed_password', 1);

-- 4. Статистика по ролям
SELECT 
    CASE 
        WHEN role = 1 THEN 'Administrators'
        WHEN role = 0 THEN 'Regular Users'
        ELSE 'Unknown'
    END as user_type,
    COUNT(*) as count,
    ROUND((COUNT(*) / (SELECT COUNT(*) FROM users)) * 100, 1) as percentage
FROM users 
GROUP BY role;
