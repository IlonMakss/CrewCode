<?php

namespace App\Controllers;

use App\Data\DBsendData;

class ProfileController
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

    public function updateProfile($id, $requestData)
    {
        try {
            error_log("Updating profile for user $id: " . json_encode($requestData));

            $db = new DBsendData();

            $user = $db->getUserById($id);
            if (!$user) {
                return [
                    'status' => 404,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Пользователь не найден'])
                ];
            }

            $updateData = [];

            if (isset($requestData['name'])) {
                $updateData['name'] = $requestData['name'];
            }
            if (isset($requestData['sity'])) {
                $updateData['sity'] = $requestData['sity'];
            }
            if (isset($requestData['gitUrl'])) {
                $updateData['gitUrl'] = $requestData['gitUrl'];
            }
            if (isset($requestData['Level'])) {
                $updateData['Level'] = $requestData['Level'];
            }
            if (isset($requestData['bio'])) {
                $updateData['bio'] = $requestData['bio'];
            }
            if (isset($requestData['email'])) {

                $existingUser = $db->getUserByEmail($requestData['email']);
                if ($existingUser && $existingUser['id'] != $id) {
                    return [
                        'status' => 400,
                        'headers' => ['Content-Type' => 'application/json'],
                        'body' => json_encode(['error' => 'Email уже используется другим пользователем'])
                    ];
                }
                $updateData['email'] = $requestData['email'];
            }

            $result = $db->updateUser($id, $updateData);

            if ($result) {

                $updatedUser = $db->getUserById($id);
                unset($updatedUser['password']);


                if (!empty($updatedUser['imageUrl']) && strpos($updatedUser['imageUrl'], 'http') === 0) {
                    $parsedUrl = parse_url($updatedUser['imageUrl']);
                    $updatedUser['imageUrl'] = $parsedUrl['path'] ?? $updatedUser['imageUrl'];
                }

                if (!empty($updatedUser['imageUrl']) && strpos($updatedUser['imageUrl'], 'http') !== 0) {
                    $updatedUser['imageUrl'] = $this->baseUrl . $updatedUser['imageUrl'];
                }

                return [
                    'status' => 200,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode([
                        'message' => 'Профиль успешно обновлен',
                        'user' => $updatedUser
                    ])
                ];
            } else {
                return [
                    'status' => 400,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Ошибка при обновлении профиля'])
                ];
            }
        } catch (\Exception $e) {
            error_log("Update profile error: " . $e->getMessage());
            return [
                'status' => 500,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['error' => 'Внутренняя ошибка сервера: ' . $e->getMessage()])
            ];
        }
    }

    public function uploadAvatar($id, $requestData)
    {
        ob_start();
        
        try {
            error_log("=== AVATAR UPLOAD START ===");
            error_log("Uploading avatar for user $id");

            if (!isset($_FILES['avatar'])) {
                error_log("No avatar file in FILES");
                ob_end_clean();
                return [
                    'status' => 400,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Файл не загружен'])
                ];
            }

            $avatarFile = $_FILES['avatar'];

            if ($avatarFile['error'] !== UPLOAD_ERR_OK) {
                $errorMessage = $this->getUploadErrorMessage($avatarFile['error']);
                error_log("Upload error: " . $errorMessage);
                ob_end_clean();
                return [
                    'status' => 400,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => $errorMessage])
                ];
            }

            error_log("File uploaded successfully: " . $avatarFile['name'] . " (" . $avatarFile['size'] . " bytes)");

            $allowedTypes = [
                'image/jpeg' => 'jpg',
                'image/png' => 'png',
                'image/gif' => 'gif',
                'image/webp' => 'webp'
            ];

            $fileInfo = finfo_open(FILEINFO_MIME_TYPE);
            $mimeType = finfo_file($fileInfo, $avatarFile['tmp_name']);
            finfo_close($fileInfo);

            error_log("Detected MIME type: " . $mimeType);

            if (!array_key_exists($mimeType, $allowedTypes)) {
                error_log("Invalid MIME type: " . $mimeType);
                ob_end_clean();
                return [
                    'status' => 400,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Недопустимый тип файла. Разрешены: JPEG, PNG, GIF, WebP'])
                ];
            }

            $maxSize = $mimeType === 'image/gif' ? 20 * 1024 * 1024 : 4 * 1024 * 1024;
            if ($avatarFile['size'] > $maxSize) {
                $maxSizeMB = $maxSize / (1024 * 1024);
                error_log("File too large: " . $avatarFile['size'] . " bytes, max: " . $maxSize . " bytes");
                ob_end_clean();
                return [
                    'status' => 400,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => "Размер файла не должен превышать {$maxSizeMB}MB"])
                ];
            }

            $uploadDir = '/mnt/mydata/CrewCode.ru/frontend/FrontendSite/uploads/avatars/';
            error_log("Upload directory path: " . $uploadDir);
            
            if (!is_dir($uploadDir)) {
                error_log("Directory does not exist, attempting to create: " . $uploadDir);
                if (!mkdir($uploadDir, 0777, true)) {
                    $error = error_get_last();
                    error_log("Failed to create upload directory: " . $uploadDir);
                    error_log("Error: " . ($error ? $error['message'] : 'Unknown error'));
                    
                    ob_end_clean();
                    return [
                        'status' => 500,
                        'headers' => ['Content-Type' => 'application/json'],
                        'body' => json_encode(['error' => 'Ошибка создания директории для загрузки: ' . ($error ? $error['message'] : 'Unknown error')])
                    ];
                } else {
                    error_log("Directory created successfully: " . $uploadDir);
                    chmod($uploadDir, 0777);
                }
            }

            if (!is_writable($uploadDir)) {
                $perms = substr(sprintf('%o', fileperms($uploadDir)), -4);
                error_log("Upload directory is not writable: " . $uploadDir . " (perms: " . $perms . ")");
                
                if (!chmod($uploadDir, 0777)) {
                    ob_end_clean();
                    return [
                        'status' => 500,
                        'headers' => ['Content-Type' => 'application/json'],
                        'body' => json_encode(['error' => 'Директория для загрузки недоступна для записи. Права: ' . $perms])
                    ];
                }
                error_log("Permissions fixed, directory is now writable");
            }

            $fileExtension = $allowedTypes[$mimeType];
            $fileName = 'avatar_' . $id . '_' . time() . '.' . $fileExtension;
            $filePath = $uploadDir . $fileName;

            error_log("Moving file to: " . $filePath);

            $moveResult = @move_uploaded_file($avatarFile['tmp_name'], $filePath);
            
            if ($moveResult) {
                if (!file_exists($filePath) || filesize($filePath) === 0) {
                    error_log("File not saved properly");
                    ob_end_clean();
                    return [
                        'status' => 500,
                        'headers' => ['Content-Type' => 'application/json'],
                        'body' => json_encode(['error' => 'Ошибка при сохранении файла'])
                    ];
                }

                error_log("File saved successfully: " . $filePath . " (" . filesize($filePath) . " bytes)");

                $relativePath = '/uploads/avatars/' . $fileName;

                $db = new DBsendData();
                $result = $db->updateUserAvatar($id, $relativePath);

                if ($result) {
                    error_log("Avatar successfully updated in database for user $id");
                    error_log("=== AVATAR UPLOAD SUCCESS ===");
                    
                    ob_end_clean();
                    
                    return [
                        'status' => 200,
                        'headers' => ['Content-Type' => 'application/json'],
                        'body' => json_encode([
                            'message' => 'Аватар успешно загружен',
                            'imageUrl' => $relativePath
                        ])
                    ];
                } else {
                    @unlink($filePath);
                    error_log("Database update failed, deleted file");
                    ob_end_clean();
                    return [
                        'status' => 500,
                        'headers' => ['Content-Type' => 'application/json'],
                        'body' => json_encode(['error' => 'Ошибка при сохранении аватара в БД'])
                    ];
                }
            } else {
                $error = error_get_last();
                error_log("Failed to move uploaded file: " . $avatarFile['tmp_name'] . " to " . $filePath);
                error_log("Error: " . ($error ? $error['message'] : 'Unknown error'));
                error_log("Directory permissions: " . substr(sprintf('%o', fileperms($uploadDir)), -4));
                error_log("Is directory writable: " . (is_writable($uploadDir) ? 'yes' : 'no'));
                error_log("File exists: " . (file_exists($avatarFile['tmp_name']) ? 'yes' : 'no'));
                
                ob_end_clean();
                return [
                    'status' => 500,
                    'headers' => ['Content-Type' => 'application/json'],
                    'body' => json_encode(['error' => 'Ошибка при загрузке файла на сервер: ' . ($error ? $error['message'] : 'Unknown error')])
                ];
            }
        } catch (\Exception $e) {
            error_log("Upload avatar error: " . $e->getMessage());
            error_log("Stack trace: " . $e->getTraceAsString());
            error_log("=== AVATAR UPLOAD ERROR ===");
            ob_end_clean();
            return [
                'status' => 500,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['error' => 'Внутренняя ошибка сервера: ' . $e->getMessage()])
            ];
        }
    }

    private function getUploadErrorMessage($errorCode)
    {
        switch ($errorCode) {
            case UPLOAD_ERR_INI_SIZE:
                return 'Размер файла превышает лимит сервера';
            case UPLOAD_ERR_FORM_SIZE:
                return 'Размер файла превышает лимит формы';
            case UPLOAD_ERR_PARTIAL:
                return 'Файл был загружен только частично';
            case UPLOAD_ERR_NO_FILE:
                return 'Файл не был загружен';
            case UPLOAD_ERR_NO_TMP_DIR:
                return 'Отсутствует временная папка';
            case UPLOAD_ERR_CANT_WRITE:
                return 'Не удалось записать файл на диск';
            case UPLOAD_ERR_EXTENSION:
                return 'Расширение PHP остановило загрузку файла';
            default:
                return 'Неизвестная ошибка загрузки';
        }
    }
}
