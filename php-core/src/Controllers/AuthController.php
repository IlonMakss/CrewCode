<?php

namespace App\Controllers;

use App\Data\DBsendData;

class AuthController
{
    private $baseUrl = 'http://localhost:8082';

    public function register(array $requestData)
    {
        try {
            error_log("Register request: " . json_encode($requestData));

            $requiredFields = ['name', 'email', 'password'];
            foreach ($requiredFields as $field) {
                if (empty($requestData[$field])) {
                    return [
                        'status' => 400,
                        'headers' => ['Content-Type' => 'application/json'],
                        'body' => json_encode(['error' => "Поле {$field} обязательно для заполнения"])
                    ];
                }
            }

            if (!filter_var($requestData['email'], FILTER_VALIDATE_EMAIL)) {
                return [
                    'status' => 400,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Некорректный формат email'])
                ];
            }

            if (strlen($requestData['password']) < 6) {
                return [
                    'status' => 400,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Пароль должен содержать минимум 6 символов'])
                ];
            }

            $db = new DBsendData();
            $existingUser = $db->getUserByEmail($requestData['email']);
            if ($existingUser) {
                return [
                    'status' => 400,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Пользователь с таким email уже существует'])
                ];
            }

            $userData = [
                'name' => $requestData['name'],
                'lastName' => $requestData['lastName'] ?? null,
                'email' => $requestData['email'],
                'password' => password_hash($requestData['password'], PASSWORD_DEFAULT),
                'stacks' => null,
                'sity' => $requestData['city'] ?? null,
                'imageUrl' => null,
                'gitUrl' => $requestData['github'] ?? null,
                'Level' => 1,
                'role' => 0,
                'bio' => $requestData['bio'] ?? null
            ];

            $result = $db->createUser($userData);

            if ($result) {
                $user = $db->getUserByEmail($requestData['email']);

                if (!$user) {
                    return [
                        'status' => 500,
                        'headers' => ['Content-Type' => 'application/json'],
                        'body' => json_encode(['error' => 'Ошибка при создании пользователя'])
                    ];
                }

                unset($user['password']);

                if (!empty($user['imageUrl']) && strpos($user['imageUrl'], 'http') !== 0) {
                    $user['imageUrl'] = $this->baseUrl . $user['imageUrl'];
                }

                return [
                    'status' => 201,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode([
                        'message' => 'Пользователь успешно зарегистрирован',
                        'user' => $user,
                        'token' => $this->generateToken($user['id'])
                    ])
                ];
            } else {
                return [
                    'status' => 500,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Ошибка при создании пользователя'])
                ];
            }
        } catch (\Exception $e) {
            error_log("Register error: " . $e->getMessage());
            return [
                'status' => 500,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['error' => 'Внутренняя ошибка сервера: ' . $e->getMessage()])
            ];
        }
    }

    public function login(array $requestData)
    {
        try {
            error_log("Login request: " . json_encode($requestData));

            if (empty($requestData['email']) || empty($requestData['password'])) {
                return [
                    'status' => 400,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Email и пароль обязательны для заполнения'])
                ];
            }

            $db = new DBsendData();
            $user = $db->getUserByEmail($requestData['email']);

            if (!$user) {
                return [
                    'status' => 401,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Пользователь с таким email не найден'])
                ];
            }

            if (!password_verify($requestData['password'], $user['password'])) {
                return [
                    'status' => 401,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Неверный пароль'])
                ];
            }

            unset($user['password']);

            if (!empty($user['imageUrl']) && strpos($user['imageUrl'], 'http') !== 0) {
                $user['imageUrl'] = $this->baseUrl . $user['imageUrl'];
            }

            return [
                'status' => 200,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode([
                    'message' => 'Вход выполнен успешно',
                    'user' => $user,
                    'token' => $this->generateToken($user['id'])
                ])
            ];
        } catch (\Exception $e) {
            error_log("Login error: " . $e->getMessage());
            return [
                'status' => 500,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['error' => 'Внутренняя ошибка сервера: ' . $e->getMessage()])
            ];
        }
    }

    public function getCurrentUser()
    {
        try {
            $userId = $this->getUserIdFromToken();

            if (!$userId) {
                return [
                    'status' => 401,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Не авторизован'])
                ];
            }

            $db = new DBsendData();
            $user = $db->getUserById($userId);

            if (!$user) {
                return [
                    'status' => 404,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Пользователь не найден'])
                ];
            }

            unset($user['password']);

            if (!empty($user['imageUrl']) && strpos($user['imageUrl'], 'http') !== 0) {
                $user['imageUrl'] = $this->baseUrl . $user['imageUrl'];
            }

            return [
                'status' => 200,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['user' => $user])
            ];
        } catch (\Exception $e) {
            error_log("GetCurrentUser error: " . $e->getMessage());
            return [
                'status' => 500,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['error' => 'Внутренняя ошибка сервера: ' . $e->getMessage()])
            ];
        }
    }

    private function generateToken($userId)
    {
        return base64_encode($userId . ':' . time() . ':' . bin2hex(random_bytes(16)));
    }

    private function getUserIdFromToken()
    {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';

        if (preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            $token = $matches[1];
            $parts = explode(':', base64_decode($token));
            return $parts[0] ?? null;
        }

        return null;
    }
}
