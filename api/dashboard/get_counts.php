<?php
declare(strict_types=1);
require_once '../../config.php';
header("Content-Type: application/json; charset=UTF-8");

try {
    $pCount = (int)$pdo->query("SELECT COUNT(*) FROM products")->fetchColumn();
    $sCount = (int)$pdo->query("SELECT COUNT(*) FROM services")->fetchColumn();
    $vCount = (int)$pdo->query("SELECT COUNT(*) FROM showcase_videos")->fetchColumn();

    echo json_encode([
        "products" => $pCount,
        "services" => $sCount,
        "videos" => $vCount
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}