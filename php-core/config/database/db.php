<?php

return [
    'host' => getenv('MYSQL_HOST') ?: 'project-mysql',
    'port' => getenv('MYSQL_PORT') ?: 3306,
    'dbname' => getenv('MYSQL_DATABASE') ?: 'crewcode',
    'charset' => 'utf8mb4',
    'username' => getenv('MYSQL_USER') ?: 'crewcode_user',
    'password' => getenv('MYSQL_PASSWORD') ?: 'NGI4Wniew294'
];
