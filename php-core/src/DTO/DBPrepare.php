<?php

require_once __DIR__ . '/../vendor/autoload.php';

use Data\DBsendData;

$DB = new DBsendData('crewcode');

$data = [
    'Tables' => 'users',
    'Action' => 'update',

    'Action' => 'get',
    'Request' => [
        "UserID" => 2,
        "name" => "Ivnjasas",
        "lastName" => "c",
        "email" => "Maxe@com",
        "password" => "1",
        "stacks" => "php, js",
        "sity" => "crut",
        "imageUrl" => "crut",
        "gitUrl" => "crut",
        "Level" => 4,
    ]
];

$result = $DB->handleRequest($data);
dd($result);
echo json_encode($result, JSON_PRETTY_PRINT);