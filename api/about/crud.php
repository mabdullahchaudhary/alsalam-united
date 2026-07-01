<?php
declare(strict_types=1);
require_once '../../config.php';
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        echo json_encode([
            "core" => $pdo->query("SELECT * FROM about_core LIMIT 1")->fetch(PDO::FETCH_ASSOC) ?: null,
            "features" => $pdo->query("SELECT * FROM about_features ORDER BY id ASC")->fetchAll(PDO::FETCH_ASSOC) ?: []
        ]);
        exit;
    }

    $data = json_decode(file_get_contents("php://input"), true);
    $action = $data['action'] ?? '';

    if ($action === 'update_core' || $action === 'edit_core') {
        $img = filter_var($data['image_path'], FILTER_SANITIZE_URL);
        $pdo->prepare("UPDATE about_core SET image_path=?, experience_years_en=?, experience_years_ar=? WHERE id=?")
            ->execute([$img, htmlspecialchars(strip_tags($data['experience_years_en'] ?? '')), htmlspecialchars(strip_tags($data['experience_years_ar'] ?? '')), $data['id']]);
    } elseif ($action === 'add_feature') {
        $pdo->prepare("INSERT INTO about_features (title_en, title_ar, description_en, description_ar, icon_name) VALUES (?, ?, ?, ?, ?)")
            ->execute([htmlspecialchars(strip_tags($data['title_en'] ?? '')), htmlspecialchars(strip_tags($data['title_ar'] ?? '')), htmlspecialchars(strip_tags($data['description_en'] ?? '')), htmlspecialchars(strip_tags($data['description_ar'] ?? '')), htmlspecialchars(strip_tags($data['icon_name'] ?? ''))]);
    } elseif ($action === 'edit_feature') {
        $pdo->prepare("UPDATE about_features SET title_en=?, title_ar=?, description_en=?, description_ar=?, icon_name=? WHERE id=?")
            ->execute([htmlspecialchars(strip_tags($data['title_en'] ?? '')), htmlspecialchars(strip_tags($data['title_ar'] ?? '')), htmlspecialchars(strip_tags($data['description_en'] ?? '')), htmlspecialchars(strip_tags($data['description_ar'] ?? '')), htmlspecialchars(strip_tags($data['icon_name'] ?? '')), $data['id']]);
    } elseif ($action === 'delete_feature') {
        $pdo->prepare("DELETE FROM about_features WHERE id=?")->execute([$data['id']]);
    }

    echo json_encode(["status" => "success"]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>