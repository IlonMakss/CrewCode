<?php

namespace App\Controllers;

use App\Services\UserService;

require_once __DIR__ . '/../../vendor/autoload.php';

class UserController
{
  private function setHeaders(array $responseFromService)
  {
    if ($responseFromService['error'] == null) {
      return [
        'status' => 200,
        'headers' => ['Content-Type' => 'application/json'],
        'body' => json_encode($responseFromService),
      ];
    } else {
      return [
        'status' => 404,
        'headers' => ['Content-Type' => 'application/json'],
        'body' => json_encode($responseFromService),
      ];
    }
  }
  public function getUserInformationById(int $id)
  {
    $response = (new UserService)->getUserInformation_ServiceAction($id);
    return $this->setHeaders($response);
  }

  public function getListOfUsers()
  {
    $response = (new UserService)->getUserinformation_ServiceAction();
    return $this->setHeaders($response);
  }

  public function getUsersByStacks($arrayOfStacks, $operator) {
    $response = (new UserService)->getUserByStacks_ServiceAction($arrayOfStacks, $operator);
    return $this->setHeaders($response);
  }

  public function createUser(array $userData)
  {
    $response = (new UserService)->createUser_ServiceAction($userData);
    return $this->setHeaders($response);
  }

  public function updateUserById(int $id, array $userData)
  {
    $response = (new UserService)->updateUserById_ServiceAction($id, $userData);
    return $this->setHeaders($response);
  }
}
