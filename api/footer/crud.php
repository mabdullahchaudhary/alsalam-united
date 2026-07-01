<?php
declare(strict_types=1);
require_once '../../config.php';
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

try {
    $data = json_decode(file_get_contents("php://input"), true);
    $action = $data['action'] ?? '';

    $platform = htmlspecialchars(strip_tags($data['platform'] ?? ''));
    $url = filter_var($data['url'] ?? '', FILTER_SANITIZE_URL);

    if ($action === 'add') {
        $stmt = $pdo->prepare("INSERT INTO social_links (platform, url) VALUES (?, ?)");
        $stmt->execute([$platform, $url]);
    } elseif ($action === 'edit') {
        $stmt = $pdo->prepare("UPDATE social_links SET platform=?, url=? WHERE id=?");
        $stmt->execute([$platform, $url, $data['id']]);
    } elseif ($action === 'delete') {
        $pdo->prepare("DELETE FROM social_links WHERE id=?")->execute([$data['id']]);
    }

    echo json_encode(["status" => "success"]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>