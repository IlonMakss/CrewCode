<?php

namespace App\Http\Middleware;

interface MiddlewareInterface
{
    public function handle(array $request, callable $next): array;
}
