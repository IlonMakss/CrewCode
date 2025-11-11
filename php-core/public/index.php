<?php
// Try to load autoload, if not exists - load manually
$autoloadPath = __DIR__ . "/../vendor/autoload.php";
if (file_exists($autoloadPath)) {
    require_once $autoloadPath;
} else {
    // Manual class loading
    require_once __DIR__ . "/../src/Http/Middleware/MiddlewareInterface.php";
    require_once __DIR__ . "/../src/Http/Middleware/ExampleMiddleware.php";
    require_once __DIR__ . "/../src/Http/Middleware/CorsMiddleware.php";
    require_once __DIR__ . "/../src/Controllers/GetUserInformationController.php";
    require_once __DIR__ . "/../src/Controllers/StatsController.php";
    require_once __DIR__ . "/../src/Controllers/AuthController.php";
    require_once __DIR__ . "/../src/Controllers/ProfileController.php";
    require_once __DIR__ . "/../src/Services/UserService.php";
    require_once __DIR__ . "/../src/Data/DBconnect.php";
    require_once __DIR__ . "/../src/Data/DBsendData.php";
    require_once __DIR__ . "/../src/Router.php";
}

use App\Http\Middleware\ExampleMiddleware;
use App\Http\Middleware\CorsMiddleware;
use App\Router;

// Build request array from PHP globals
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = parse_url($_SERVER["REQUEST_URI"] ?? "/", PHP_URL_PATH);
$headers = function_exists("getallheaders") ? getallheaders() : [];
$body = file_get_contents("php://input");

$request = [
    "method" => $method,
    "path" => $path,
    "headers" => $headers,
    "body" => $body,
    "query" => $_GET,
    "server" => $_SERVER,
];

// Create router instance
$router = new Router();

// Define final handler that uses the router
$finalHandler = function (array $request) use ($router): array {
    return $router->handle($request);
};

// Build middleware pipeline - CORS first!
$middleware = [
    new CorsMiddleware(),
    new ExampleMiddleware()
];

// Compose middleware into a single callable
$pipeline = array_reduce(
    array_reverse($middleware),
    function ($next, $middleware) {
        return function ($request) use ($middleware, $next) {
            return $middleware->handle($request, $next);
        };
    },
    $finalHandler
);

// Execute the pipeline
$response = $pipeline($request);
http_response_code($response["status"] ?? 200);
if (!empty($response["headers"]) && is_array($response["headers"])) {
    foreach ($response["headers"] as $k => $v) {
        header(sprintf("%s: %s", $k, $v));
    }
}
echo $response["body"] ?? "";
