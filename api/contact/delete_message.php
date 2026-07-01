<?php
declare(strict_types=1);
require_once '../../config.php';
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Only POST method is allowed"]);
    exit();
}

try {
    $data = json_decode(file_get_contents("php://input"), true);

    if (empty($data['id'])) {
        http_response_code(400);
        echo json_encode(["error" => "Message ID is required"]);
        exit();
    }

    $id = (int)$data['id'];

    $stmt = $pdo->prepare("DELETE FROM contact_messages WHERE id = ?");
    if ($stmt->execute([$id])) {
        http_response_code(200);
        echo json_encode(["status" => "success", "message" => "Message deleted successfully"]);
    } else {
        http_response_code(500);
        echo json_encode(["error" => "Failed to delete message"]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database Error: " . $e->getMessage()]);
}