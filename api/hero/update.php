<?php
declare(strict_types=1);
require_once '../../config.php';
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

try {
    $data = json_decode(file_get_contents("php://input"), true);

    if (isset($data['type']) && $data['type'] === 'stat') {
        $stmt = $pdo->prepare("UPDATE hero_stats SET stat_value = ?, stat_suffix_en = ?, stat_suffix_ar = ?, stat_label_en = ?, stat_label_ar = ?, icon_name = ? WHERE id = ?");
        if ($stmt->execute([
            (int)$data['stat_value'], 
            htmlspecialchars(strip_tags($data['stat_suffix_en'] ?? '')), 
            htmlspecialchars(strip_tags($data['stat_suffix_ar'] ?? '')), 
            htmlspecialchars(strip_tags($data['stat_label_en'])), 
            htmlspecialchars(strip_tags($data['stat_label_ar'])), 
            htmlspecialchars(strip_tags($data['icon_name'])), 
            (int)$data['id']
        ])) {
            echo json_encode(["status" => "success"]);
        } else {
            http_response_code(500);
            echo json_encode(["error" => "Stat update failed"]);
        }
    } else {
        $stmt = $pdo->prepare("UPDATE hero_slides SET title_text_en = ?, title_text_ar = ?, image_path = ?, link_url = ?, icon_name = ? WHERE id = ?");
        if ($stmt->execute([
            htmlspecialchars(strip_tags($data['title_text_en'])), 
            htmlspecialchars(strip_tags($data['title_text_ar'])), 
            filter_var($data['image_path'], FILTER_SANITIZE_URL), 
            htmlspecialchars(strip_tags($data['link_url'] ?? '')), // Added link_url processing
            htmlspecialchars(strip_tags($data['icon_name'])), 
            (int)$data['id']
        ])) {
            echo json_encode(["status" => "success"]);
        } else {
            http_response_code(500);
            echo json_encode(["error" => "Slide update failed"]);
        }
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>