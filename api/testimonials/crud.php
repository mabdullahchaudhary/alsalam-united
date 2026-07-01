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

    $name_en = htmlspecialchars(strip_tags($data['name_en'] ?? ''));
    $name_ar = htmlspecialchars(strip_tags($data['name_ar'] ?? ''));
    $role_en = htmlspecialchars(strip_tags($data['role_en'] ?? ''));
    $role_ar = htmlspecialchars(strip_tags($data['role_ar'] ?? ''));
    $text_en = htmlspecialchars(strip_tags($data['text_en'] ?? ''));
    $text_ar = htmlspecialchars(strip_tags($data['text_ar'] ?? ''));
    $rating = (int)($data['rating'] ?? 5);
    $image_path = isset($data['image_path']) ? filter_var($data['image_path'], FILTER_SANITIZE_URL) : '';

    if ($action === 'add') {
        $stmt = $pdo->prepare("INSERT INTO testimonials (name_en, name_ar, role_en, role_ar, text_en, text_ar, rating, image_path) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$name_en, $name_ar, $role_en, $role_ar, $text_en, $text_ar, $rating, $image_path]);
    } elseif ($action === 'edit') {
        $stmt = $pdo->prepare("UPDATE testimonials SET name_en=?, name_ar=?, role_en=?, role_ar=?, text_en=?, text_ar=?, rating=?, image_path=? WHERE id=?");
        $stmt->execute([$name_en, $name_ar, $role_en, $role_ar, $text_en, $text_ar, $rating, $image_path, $data['id']]);
    } elseif ($action === 'delete') {
        $pdo->prepare("DELETE FROM testimonials WHERE id=?")->execute([$data['id']]);
    }

    echo json_encode(["status" => "success"]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>