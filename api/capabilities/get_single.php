<?php
declare(strict_types=1);
require_once '../../config.php';
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

if (!isset($_GET['type']) || !isset($_GET['slug'])) {
    http_response_code(400);
    echo json_encode(["error" => "Missing parameters"]);
    exit;
}

$type = $_GET['type'] === 'products' ? 'products' : 'services';
$slug = $_GET['slug'];

try {
    if (is_numeric($slug)) {
        $stmt = $pdo->prepare("SELECT * FROM {$type} WHERE id = ? LIMIT 1");
    } else {
        $stmt = $pdo->prepare("SELECT * FROM {$type} WHERE slug = ? LIMIT 1");
    }
    $stmt->execute([$slug]);
    $data = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($data) {
        $data['list_en'] = json_decode($data['list_en'] ?? '[]', true) ?: [];
        $data['list_ar'] = json_decode($data['list_ar'] ?? '[]', true) ?: [];
        $data['gallery_images'] = json_decode($data['gallery_images'] ?? '[]', true) ?: [];
        echo json_encode($data);
    } else {
        http_response_code(404);
        echo json_encode(["error" => "Item not found"]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>