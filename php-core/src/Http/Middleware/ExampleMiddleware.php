<?php

namespace App\Http\Middleware;

class ExampleMiddleware implements MiddlewareInterface
{
    public function handle(array $request, callable $next): array
    {
        // Simple middleware - just pass through for now
        return $next($request);
    }
}
