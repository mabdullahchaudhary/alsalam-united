<?php
declare(strict_types=1);
require_once '../../config.php';
header("Content-Type: application/json; charset=UTF-8");

try {
    // Check if table exists, if not, return empty array to avoid crash
    $tableExists = $pdo->query("SHOW TABLES LIKE 'contact_messages'")->rowCount() > 0;
    
    if (!$tableExists) {
        echo json_encode(["status" => "success", "data" => []]);
        exit();
    }

    // Fetch all messages, newest first
    $stmt = $pdo->query("SELECT * FROM contact_messages ORDER BY created_at DESC");
    $messages = $stmt->fetchAll();
    
    http_response_code(200);
    echo json_encode(["status" => "success", "data" => $messages]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to fetch messages: " . $e->getMessage()]);
}