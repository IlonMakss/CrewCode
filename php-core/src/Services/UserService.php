<?php

namespace App\Services;

use App\Data\DBsendData;

class UserService
{
    private $db;
    private $baseUrl;

    public function __construct()
    {
        $this->db = new DBsendData();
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

    public function getUserInformationService(int $id)
    {
        if ($id % 2 == 0) {
            $user = $this->db->getUserById($id);
            if ($user) {
                if (!isset($user['role'])) {
                    $user['role'] = 0;
                }

                if (!empty($user['imageUrl']) && strpos($user['imageUrl'], 'http') !== 0) {
                    $user['imageUrl'] = $this->baseUrl . $user['imageUrl'];
                }
                return $user;
            }

            return ['id' => $id, 'name' => 'User ' . $id, 'email' => 'user' . $id . '@example.com', 'role' => 0];
        } else {
            $user = $this->db->getUserById($id);
            if ($user) {
                if (!isset($user['role'])) {
                    $user['role'] = 0;
                }

                if (!empty($user['imageUrl']) && strpos($user['imageUrl'], 'http') !== 0) {
                    $user['imageUrl'] = $this->baseUrl . $user['imageUrl'];
                }
                return $user;
            }
            return null;
        }
    }

    public function getListOfUsers()
    {
        if (rand(1, 10) <= 9) {
            $users = $this->db->getAllUsers();

            if (empty($users)) {
                $users = [];
                for ($i = 1; $i <= 9; $i++) {
                    $id = $i * 10;
                    $users[] = [
                        'id' => $id,
                        'name' => 'User ' . $id,
                        'email' => 'user' . $id . '@example.com',
                        'Level' => rand(1, 5),
                        'role' => 0
                    ];
                }
            } else {
                foreach ($users as &$user) {
                    if (!isset($user['role'])) {
                        $user['role'] = 0;
                    }

                    if (!empty($user['imageUrl']) && strpos($user['imageUrl'], 'http') !== 0) {
                        $user['imageUrl'] = $this->baseUrl . $user['imageUrl'];
                    }
                }
            }

            return $users;
        } else {
            $users = $this->db->getAllUsers();
            if (!empty($users)) {
                foreach ($users as &$user) {
                    if (!isset($user['role'])) {
                        $user['role'] = 0;
                    }

                    if (!empty($user['imageUrl']) && strpos($user['imageUrl'], 'http') !== 0) {
                        $user['imageUrl'] = $this->baseUrl . $user['imageUrl'];
                    }
                }
                return $users;
            }
            return null;
        }
    }

    public function getAllUsersForAdmin()
    {
        $users = $this->db->getAllUsers();

        foreach ($users as &$user) {
            if (!isset($user['role'])) {
                $user['role'] = 0;
            }

            if (!empty($user['imageUrl']) && strpos($user['imageUrl'], 'http') !== 0) {
                $user['imageUrl'] = $this->baseUrl . $user['imageUrl'];
            }
        }

        return $users;
    }

    public function getAdmins()
    {
        $admins = $this->db->getAdmins();

        foreach ($admins as &$admin) {
            if (!empty($admin['imageUrl']) && strpos($admin['imageUrl'], 'http') !== 0) {
                $admin['imageUrl'] = $this->baseUrl . $admin['imageUrl'];
            }
        }

        return $admins;
    }

    public function getRegularUsers()
    {
        $users = $this->db->getRegularUsers();

        foreach ($users as &$user) {
            if (!empty($user['imageUrl']) && strpos($user['imageUrl'], 'http') !== 0) {
                $user['imageUrl'] = $this->baseUrl . $user['imageUrl'];
            }
        }

        return $users;
    }

    public function createUserService(array $userData)
    {
        if (!isset($userData['role'])) {
            $userData['role'] = 0;
        }

        return $this->db->createUser($userData);
    }

    public function updateUserService(int $id, array $userData)
    {
        return $this->db->updateUser($id, $userData);
    }

    public function updateUserRoleService(int $id, int $role)
    {
        return $this->db->updateUserRole($id, $role);
    }

    public function deleteUserService(int $id)
    {
        return $this->db->deleteUser($id);
    }

    public function getStatsService()
    {
        try {
            $totalUsers = $this->db->getUsersCount();
            $totalAdmins = $this->db->getAdminsCount();

            return [
                'total_users' => $totalUsers,
                'total_admins' => $totalAdmins,
                'total_regular_users' => $totalUsers - $totalAdmins,
                'status' => 'success'
            ];
        } catch (\Exception $e) {
            return [
                'total_users' => 0,
                'total_admins' => 0,
                'total_regular_users' => 0,
                'status' => 'error',
                'message' => $e->getMessage()
            ];
        }
    }
}
