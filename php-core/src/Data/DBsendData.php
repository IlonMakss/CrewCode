<?php

namespace App\Data;

use PDO;
use PDOException;

class DBsendData
{
    private $db;

    public function __construct()
    {
        $this->db = DBconnect::getInstance()->getConnection();
    }

    public function getUserById($id)
    {
        $stmt = $this->db->prepare("SELECT * FROM users WHERE id = :id");
        $stmt->execute(['id' => $id]);
        return $stmt->fetch();
    }

    public function getUserByEmail($email)
    {
        $stmt = $this->db->prepare("SELECT * FROM users WHERE email = :email");
        $stmt->execute(['email' => $email]);
        return $stmt->fetch();
    }

    public function getAllUsers()
    {
        try {
            $stmt = $this->db->query("SELECT * FROM users ORDER BY id DESC");
            return $stmt->fetchAll();
        } catch (\PDOException $e) {
            error_log("Error getting all users: " . $e->getMessage());
            return [];
        }
    }

    public function getAdmins()
    {
        try {
            $stmt = $this->db->query("SELECT * FROM users WHERE role = 1 ORDER BY id DESC");
            return $stmt->fetchAll();
        } catch (\PDOException $e) {
            error_log("Error getting admins: " . $e->getMessage());
            return [];
        }
    }

    public function getRegularUsers()
    {
        try {
            $stmt = $this->db->query("SELECT * FROM users WHERE role = 0 ORDER BY id DESC");
            return $stmt->fetchAll();
        } catch (\PDOException $e) {
            error_log("Error getting regular users: " . $e->getMessage());
            return [];
        }
    }

    public function createUser($userData)
    {
        $sql = "INSERT INTO users (name, lastName, email, password, stacks, sity, imageUrl, gitUrl, Level, role, bio) 
                VALUES (:name, :lastName, :email, :password, :stacks, :sity, :imageUrl, :gitUrl, :Level, :role, :bio)";

        $stmt = $this->db->prepare($sql);
        return $stmt->execute($userData);
    }

    public function updateUser($id, $userData)
    {

        $userData = array_filter($userData, function ($value) {
            return $value !== null && $value !== '';
        });

        if (empty($userData)) {
            return false;
        }

        $fields = [];
        foreach ($userData as $key => $value) {
            $fields[] = "$key = :$key";
        }

        $sql = "UPDATE users SET " . implode(', ', $fields) . " WHERE id = :id";
        $userData['id'] = $id;

        $stmt = $this->db->prepare($sql);
        return $stmt->execute($userData);
    }

    public function updateUserAvatar($id, $imageUrl)
    {
        $stmt = $this->db->prepare("UPDATE users SET imageUrl = :imageUrl WHERE id = :id");
        return $stmt->execute(['id' => $id, 'imageUrl' => $imageUrl]);
    }

    public function updateUserRole($id, $role)
    {
        $stmt = $this->db->prepare("UPDATE users SET role = :role WHERE id = :id");
        return $stmt->execute(['id' => $id, 'role' => $role]);
    }

    public function deleteUser($id)
    {
        $stmt = $this->db->prepare("DELETE FROM users WHERE id = :id");
        return $stmt->execute(['id' => $id]);
    }

    public function getUsersCount()
    {
        try {
            $stmt = $this->db->query("SELECT COUNT(*) as count FROM users");
            $result = $stmt->fetch();
            return $result['count'] ?? 0;
        } catch (\PDOException $e) {
            error_log("Error counting users: " . $e->getMessage());
            return 0;
        }
    }

    public function getAdminsCount()
    {
        try {
            $stmt = $this->db->query("SELECT COUNT(*) as count FROM users WHERE role = 1");
            $result = $stmt->fetch();
            return $result['count'] ?? 0;
        } catch (\PDOException $e) {
            error_log("Error counting admins: " . $e->getMessage());
            return 0;
        }
    }
    //Projjects 
    public function getProjectById($projectID)
    {
        $stmt = $this->db->prepare("SELECT * FROM projects WHERE projectID = :projectID");
        $stmt->execute(['projectID' => $projectID]);
        return $stmt->fetch();
    }
    public function getAllProjects()
    {
        try {
            $stmt = $this->db->query("SELECT * FROM projects ORDER BY projectID DESC");
            return $stmt->fetchAll();
        } catch (\PDOException $e) {
            error_log("Error getting all users: " . $e->getMessage());
            return [];
        }
    }
    public function createProject($projectData)
    {
        $projectData['stacks'] = null;
        $sql = "INSERT INTO `projects` (name, ownerID, stacks, countOfUser, fullness)
            VALUES (:name, :ownerID, :stacks, :countOfUsers, :fullness)";
        $stmt = $this->db->prepare($sql);
        // Включаем сключения для отладки
        $this->db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        try {
            $stmt->execute($projectData);
            return true;
        } catch (PDOException $e) {
            echo "DB Error: " . $e->getMessage();
            return false;
        }
    }
    public function updateProject($projectID, $projectData)
    {

        $projectData = array_filter($projectData, function ($value) {
            return $value !== null && $value !== '';
        });

        if (empty($projectData)) {
            return false;
        }

        $fields = [];
        foreach ($projectData as $key => $value) {
            $fields[] = "$key = :$key";
        }

        $sql = "UPDATE projects SET " . implode(', ', $fields) . " WHERE projectID = :projectID";
        $projectData['projectID'] = $projectID;

        $stmt = $this->db->prepare($sql);
        return $stmt->execute($projectData);
    }
    public function deleteProject($projectID)
    {
        $stmt = $this->db->prepare("DELETE FROM projects WHERE projectID = :projectID");
        return $stmt->execute(['projectID' => $projectID]);
    }
}
