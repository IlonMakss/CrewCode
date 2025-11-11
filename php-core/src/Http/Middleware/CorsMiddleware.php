<?php

namespace App\Http\Middleware;

class CorsMiddleware implements MiddlewareInterface
{
    public function handle(array $request, callable $next): array
    {
        $origin = $this->getAllowedOrigin($request);

        // Handle preflight OPTIONS request
        if ($request['method'] === 'OPTIONS') {
            return [
                'status' => 204,
                'headers' => [
                    'Access-Control-Allow-Origin' => $origin,
                    'Access-Control-Allow-Methods' => 'GET, POST, PUT, DELETE, OPTIONS, PATCH',
                    'Access-Control-Allow-Headers' => 'Content-Type, Authorization, X-Requested-With, X-CSRF-TOKEN, Accept, Origin, Cache-Control',
                    'Access-Control-Allow-Credentials' => 'true',
                    'Access-Control-Max-Age' => '86400',
                    'Content-Length' => '0',
                    'Content-Type' => 'text/plain'
                ],
                'body' => ''
            ];
        }

        // Process the request
        $response = $next($request);

        // Ensure headers array exists
        if (!isset($response['headers'])) {
            $response['headers'] = [];
        }

        // Set CORS headers
        $response['headers']['Access-Control-Allow-Origin'] = $origin;
        $response['headers']['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS, PATCH';
        $response['headers']['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, X-CSRF-TOKEN, Accept, Origin, Cache-Control';
        $response['headers']['Access-Control-Allow-Credentials'] = 'true';
        $response['headers']['Vary'] = 'Origin';

        return $response;
    }

    private function getAllowedOrigin(array $request): string
    {
        $allowedOrigins = [
            'http://interactive-kuban.online',
            'https://interactive-kuban.online',
            'http://localhost:8083',
            'http://127.0.0.1:8083'
        ];

        $origin = $request['headers']['Origin'] ?? $request['headers']['origin'] ?? '';

        if (in_array($origin, $allowedOrigins)) {
            return $origin;
        }


        return $allowedOrigins[0];
    }
}
