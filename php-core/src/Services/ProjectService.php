<?php

namespace App\Services;

require_once __DIR__ . '/../../vendor/autoload.php';

use Data\DBsendData;

class ProjectService
{
  private DBsendData $DB;
  private array $data;

  public function __construct()
  {
    $this->DB = new DBsendData('crewcode');
    $this->data = [
      'Tables' => 'projects',
      'Query' => [
        'stacks' => '',
      ],
      'Action' => 'get',
      'Request' => [
        'projectID' => 0
      ]
    ];
  }

  public function getProjectById_ServiceAction(int $projectID = 0)
  {
    $this->data['Action'] = 'get';
    $this->data['Request'] = ['projectID' => $projectID];
    $result['DB_response'] = $this->DB->handleRequest($this->data);
    if ($result['DB_response'] !== "Id not found") {
      $result['error'] = null;
      return $result;
    } else {
      if ($projectID === 0) {
        $result['error'] = 'Projects not found';
        return $result;
      } else {
        $result['error'] = 'Project not found';
        return $result;
      }
    }
  }

  public function createProject_ServiceAction(array $projectData)
  {
    $this->data['Action'] = 'create';
    $this->data['Request'] = $projectData;

    $DB = new DBsendData('crewcode');
    $result = $DB->handleRequest($this->data);
    if ($result === true) {
      $result = ['error' => null];
    } else {
      $result = ['error' => 'could not create project'];
    }
    return $result;
  }

  public function updateProjectById_ServiceAction(int $projectID, array $projectData)
  {
    $this->data['Action'] = 'update';
    $projectData['projectID'] = $projectID;
    $this->data['Request'] = $projectData;
    $DB = new DBsendData('crewcode');
    $result = $DB->handleRequest($this->data);
    if ($result === true) {
      $result = ['error' => null];
    } else {
      $result = ['error' => 'Project not found'];
    }
    return $result;
  }

  public function deleteProjectById_ServiceAction(int $projectID)
  {
    $this->data['Action'] = 'delete';
    $this->data['Request'] = ['projectID' => $projectID];
    $DB = new DBsendData('crewcode');
    $result = $DB->handleRequest($this->data);
    if ($result === true) {
      $result = ['error' => null];
    } else {
      $result = ['error' => 'Project not found'];
    }
    return $result;
  }
}
