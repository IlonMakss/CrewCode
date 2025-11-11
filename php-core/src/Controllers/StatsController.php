<?php

namespace App\Controllers;

use App\Data\DBsendData;

class StatsController
{
    public function getStats()
    {
        try {
            error_log("StatsController::getStats called");

            $db = new DBsendData();

            $totalUsers = $db->getUsersCount();
            $totalAdmins = $db->getAdminsCount();

            $stats = [
                'total_users' => $totalUsers,
                'total_admins' => $totalAdmins,
                'total_regular_users' => $totalUsers - $totalAdmins,
                'status' => 'success',
                'timestamp' => date('Y-m-d H:i:s')
            ];

            error_log("Stats calculated: " . json_encode($stats));

            return [
                'status' => 200,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode($stats)
            ];
        } catch (\Exception $e) {
            error_log("Error in StatsController: " . $e->getMessage());


            $fallbackStats = [
                'total_users' => 2,
                'total_admins' => 1,
                'total_regular_users' => 1,
                'status' => 'fallback',
                'message' => 'Using fallback data',
                'error' => $e->getMessage()
            ];

            return [
                'status' => 200,
                'headers' => ['Content-Type' => 'application/json'],
                'body' => json_encode($fallbackStats)
            ];
        }
    }
}
