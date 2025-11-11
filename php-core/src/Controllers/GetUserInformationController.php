<?php

namespace App\Controllers;

use App\Services\UserService;

class GetUserInformationController
{
    private $baseUrl;

    public function __construct()
    {
        $this->baseUrl = $this->getBaseUrl();
    }

    private function getBaseUrl()
    {
        $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http';
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost:8082';
        
        if ($host === 'interactive-kuban.online') {
            return 'http://interactive-kuban.online';
        }
        
        return 'http://localhost:8082';
    }

    public function getUserInformation(int $id)
    {
        $response = (new UserService())->getUserInformationService($id);
        if ($response != null) {
            if (!empty($response['imageUrl']) && strpos($response['imageUrl'], 'http') !== 0) {
                $response['imageUrl'] = $this->baseUrl . $response['imageUrl'];
            }

            return [
                'status' => 200,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode($response),
            ];
        } else {
            return [
                'status' => 404,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['error' => 'user not found']),
            ];
        }
    }

    public function getListOfUsers()
    {
        $response = (new UserService())->getListOfUsers();
        if ($response != null) {
            return [
                'status' => 200,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode($response)
            ];
        } else {
            return [
                'status' => 404,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['error' => 'users not found']),
            ];
        }
    }

    public function getAllUsersForAdmin()
    {
        $response = (new UserService())->getAllUsersForAdmin();
        return [
            'status' => 200,
            'headers' => ['Content-Type' => 'application/json'],
            'body' => json_encode($response)
        ];
    }

    public function getAdmins()
    {
        $response = (new UserService())->getAdmins();
        return [
            'status' => 200,
            'headers' => ['Content-Type' => 'application/json'],
            'body' => json_encode($response)
        ];
    }

    public function getStats()
    {
        $response = (new UserService())->getStatsService();
        return [
            'status' => 200,
            'headers' => ['Content-Type' => 'application/json'],
            'body' => json_encode($response)
        ];
    }

    public function createUser(array $userData)
    {
        $result = (new UserService())->createUserService($userData);
        if ($result) {
            return [
                'status' => 201,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['message' => 'User created successfully'])
            ];
        } else {
            return [
                'status' => 400,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['error' => 'Failed to create user'])
            ];
        }
    }

    public function updateUser(int $id, array $userData)
    {
        $result = (new UserService())->updateUserService($id, $userData);
        if ($result) {
            return [
                'status' => 200,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['message' => 'User updated successfully'])
            ];
        } else {
            return [
                'status' => 400,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['error' => 'Failed to update user'])
            ];
        }
    }

    public function updateUserRole(int $id, array $requestData)
    {
        if (!isset($requestData['role'])) {
            return [
                'status' => 400,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['error' => 'Role is required'])
            ];
        }

        $role = (int)$requestData['role'];
        $result = (new UserService())->updateUserRoleService($id, $role);

        if ($result) {
            return [
                'status' => 200,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['message' => 'User role updated successfully'])
            ];
        } else {
            return [
                'status' => 400,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['error' => 'Failed to update user role'])
            ];
        }
    }

    public function deleteUser(int $id)
    {
        $result = (new UserService())->deleteUserService($id);
        if ($result) {
            return [
                'status' => 200,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['message' => 'User deleted successfully'])
            ];
        } else {
            return [
                'status' => 400,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['error' => 'Failed to delete user'])
            ];
        }
    }
}
