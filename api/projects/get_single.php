<?php
declare(strict_types=1);
require_once '../../config.php';
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$slug = $_GET['slug'] ?? '';

if (!$slug || $slug === 'undefined' || $slug === 'null') {
    http_response_code(400);
    echo json_encode(["error" => "Invalid or Missing Project Identifier"]);
    exit();
}

try {
    if (is_numeric($slug)) {
        $stmt = $pdo->prepare("SELECT * FROM projects_history WHERE id = ? LIMIT 1");
    } else {
        $stmt = $pdo->prepare("SELECT * FROM projects_history WHERE slug = ? LIMIT 1");
    }
    
    $stmt->execute([$slug]);
    $data = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($data) {
        $data['gallery_images'] = json_decode($data['gallery_images'] ?? '[]', true) ?: [];
        echo json_encode($data);
    } else {
        http_response_code(404);
        echo json_encode(["error" => "Project not found"]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>