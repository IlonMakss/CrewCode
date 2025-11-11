<?php

namespace App;

use App\Controllers\GetUserInformationController;
use App\Controllers\StatsController;
use App\Controllers\AuthController;
use App\Controllers\ProfileController;
use App\Http\Middleware\CorsMiddleware;
use App\Controllers\ProjectController;

class Router
{
    private $routes = [];

    public function __construct()
    {
        $this->initializeRoutes();
    }

    private function initializeRoutes()
    {
        $this->routes = [
            'GET' => [
                '/api/v1/user/(\d+)' => [GetUserInformationController::class, 'getUserInformation'],
                '/api/v1/users' => [GetUserInformationController::class, 'getListOfUsers'],
                '/api/v1/admin/users' => [GetUserInformationController::class, 'getAllUsersForAdmin'],
                '/api/v1/admin/stats' => [StatsController::class, 'getStats'],
                '/api/v1/auth/me' => [AuthController::class, 'getCurrentUser'],
                '/api/v1/projects/(\d+)' => [ProjectController::class, 'getProjectInformation'],
                '/api/v1/projects' => [ProjectController::class, 'getListOfProjects']
            ],
            'POST' => [
                '/api/v1/auth/register' => [AuthController::class, 'register'],
                '/api/v1/auth/login' => [AuthController::class, 'login'],
                '/api/v1/user/(\d+)/avatar' => [ProfileController::class, 'uploadAvatar'],
                '/api/v1/projects' => [ProjectController::class, 'createProject'],
            ],
            'PUT' => [
                '/api/v1/user/(\d+)' => [ProfileController::class, 'updateProfile'],
                '/api/v1/admin/users/(\d+)/role' => [GetUserInformationController::class, 'updateUserRole'],
                '/api/v1/projects/(\d+)' => [ProjectController::class, 'updateProject']
            ],
            'DELETE' => [
                '/api/v1/admin/users/(\d+)' => [GetUserInformationController::class, 'deleteUser'],
                '/api/v1/projects/(\d+)' => [ProjectController::class, 'deleteProject']
            ]
        ];
    }

    public function handle(array $request): array
    {
        $middleware = new CorsMiddleware();

        return $middleware->handle($request, function ($request) {
            $method = $request['method'];
            $path = $request['path'];

            error_log("Request: $method $path");

            if (isset($this->routes[$method])) {
                foreach ($this->routes[$method] as $route => $handler) {
                    $pattern = "#^" . $route . "$#";
                    if (preg_match($pattern, $path, $matches)) {
                        array_shift($matches);

                        $controller = new $handler[0]();
                        $action = $handler[1];

                        $requestData = [];
                        if (in_array($method, ['POST', 'PUT'])) {
                            $requestData = $this->parseRequestBody($request);
                        }

                        if (!empty($_FILES)) {
                            $requestData['files'] = $_FILES;
                        }

                        $params = array_merge($matches, [$requestData]);

                        error_log("Routing to " . get_class($controller) . "::$action");
                        return call_user_func_array([$controller, $action], $params);
                    }
                }
            }

            error_log("No route found for $method $path");
            return [
                'status' => 404,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode(['error' => 'Route not found', 'path' => $path, 'method' => $method])
            ];
        });
    }

    private function parseRequestBody(array $request): array
    {
        $contentType = $request['headers']['content-type'] ?? $request['headers']['Content-Type'] ?? '';

        if (strpos($contentType, 'application/json') !== false) {
            return json_decode($request['body'] ?? '{}', true) ?? [];
        }

        return [];
    }
}
