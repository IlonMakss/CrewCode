<?php

namespace App\Controllers;

use App\Services\ProjectService;
use App\Data\DBsendData;

class ProjectController
{
  private $db;
  private $baseUrl;

  public function __construct()
  {
    $this->baseUrl = $this->getBaseUrl();
    $this->db = new DBsendData();
  }

  private function getBaseUrl()
  {
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost:8082';

    if ($host === 'interactive-kuban.online') {
      return 'http://interactive-kuban.online';
    }

    return 'https://localhost:8082';
  }



  public function getProjectInformation(int $projectID)
  {
    $response = $this->db->getProjectById($projectID);
    if ($response != null) {
      if (!empty($response['imageUrl']) && strpos($response['imageUrl'], 'http') !== 0) {
        $response['imageUrl'] = $this->baseUrl . $response['imageUrl'];
      }

      return [
        'status' => 200,
        'headers' => ['Content-Type' => 'application/json'],
        'body' => json_encode($response)
      ];
    } else {
      return [
        'status' => 404,
        'headers' => ['Content-Type' => 'application/json'],
        'body' => json_encode(['error' => 'project not found']),
      ];
    }
  }

  public function getListOfProjects()
  {
    $projects = $this->db->getAllProjects();
    if (!empty($projects)) {
      foreach ($projects as &$project) {
        if (!empty($project['imageUrl']) && strpos($project['imageUrl'], 'http') !== 0) {
          $project['imageUrl'] = $this->baseUrl . $project['imageUrl'];
        }
      }


      return [
        'status' => 200,
        'headers' => ['Content-Type' => 'application/json'],
        'body' => json_encode($projects)
      ];
    } else {
      return [
        'status' => 404,
        'headers' => ['Content-Type' => 'application/json'],
        'body' => json_encode(['error' => 'Projects not found'])
      ];
    }
  }

  public function createProject(array $projectData)
  {

    $result = $this->db->createProject($projectData);
    if ($result) {
      return [
        'status' => 201,
        'headers' => ['Content-Type' => 'application/json'],
        'body' => json_encode(['message' => 'project created successfully'])
      ];
    } else {
      return [
        'status' => 400,
        'headers' => ['Content-Type' => 'application/json'],
        'body' => json_encode(['error' => 'Failed to create project'])
      ];
    }
  }
  public function updateProject($id, $requestData)
  {
    try {
      error_log("Updating project for $id: " . json_encode($requestData));

      $project = $this->db->getProjectById($id);
      if (!$project) {
        return [
          'status' => 404,
          'headers' => ['Content-Type' => 'application/json'],
          'body' => json_encode(['error' => 'Project not found'])
        ];
      }

      $updateData = [];

      if (isset($requestData['name'])) {
        $updateData['name'] = $requestData['name'];
      }
      if (isset($requestData['fullness'])) {
        $updateData['fullness'] = $requestData['fullness'];
      }
      //TODO: add another fields

      $result = $this->db->updateProject($id, $updateData);

      if ($result) {
        $updatedProject = $this->db->getProjectById($id);
        unset($updatedProject['password']);

        if (!empty($updatedProject['imageUrl']) && strpos($updatedProject['imageUrl'], 'http') === 0) {
          $parsedUrl = parse_url($updatedProject['imageUrl']);
          $updatedProject['imageUrl'] = $parsedUrl['path'] ?? $updatedProject['imageUrl'];
        }

        if (!empty($updatedProject['imageUrl']) && strpos($updatedProject['imageUrl'], 'http') !== 0) {
          $updatedProject['imageUrl'] = $this->baseUrl . $updatedProject['imageUrl'];
        }

        return [
          'status' => 200,
          'headers' => ['Content-Type' => 'application/json'],
          'body' => json_encode([
            'message' => 'Project updated successfully',
            'project' => $updatedProject
          ])
        ];
      } else {
        return [
          'status' => 400,
          'headers' => ['Content-Type' => 'application/json'],
          'body' => json_encode(['error' => 'Error when updating project'])
        ];
      }
    } catch (\Exception $e) {
      error_log('Update project error: ' . $e->getMessage());
      return [
        'status' => 500,
        'headers' => ['Content-Type' => 'application/json'],
        'body' => json_encode(['error' => 'Internal server error: ' . $e->getMessage()])
      ];
    }
  }
  public function deleteProject(int $id)
  {
    $result = $this->db->deleteProject($id);
    if ($result) {
      return [
        'status' => 200,
        'headers' => ['Content-Type' => 'application/json'],
        'body' => json_encode(['message' => 'Project deleted successfully'])
      ];
    } else {
      return [
        'status' => 400,
        'headers' => ['Content-Type' => 'application/json'],
        'body' => json_encode(['error' => 'Failed to delete project'])
      ];
    }
  }
}
