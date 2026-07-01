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
    if (!$data) exit;

    $action = $data['action'] ?? '';
    $type = $data['type'] === 'products' ? 'products' : 'services';

    // Drop legacy columns just in case get_all wasn't fired
    try { $pdo->exec("ALTER TABLE {$type} DROP COLUMN title;"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE {$type} DROP COLUMN description;"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE {$type} DROP COLUMN long_description;"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE {$type} DROP COLUMN specs;"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE {$type} DROP COLUMN features;"); } catch(Exception $e) {}

    if ($action === 'delete') {
        $pdo->prepare("DELETE FROM {$type} WHERE id = ?")->execute([$data['id']]);
        echo json_encode(["status" => "success"]);
        exit;
    }

    $title_en = htmlspecialchars(strip_tags($data['title_en'] ?? 'Untitled'));
    $title_ar = htmlspecialchars(strip_tags($data['title_ar'] ?? 'بدون عنوان'));
    $desc_en = htmlspecialchars(strip_tags($data['description_en'] ?? 'N/A'));
    $desc_ar = htmlspecialchars(strip_tags($data['description_ar'] ?? 'N/A'));
    $longDesc_en = $data['long_description_en'] ?? ''; 
    $longDesc_ar = $data['long_description_ar'] ?? ''; 
    $img = filter_var($data['image_path'] ?? '', FILTER_SANITIZE_URL);
    $icon = htmlspecialchars(strip_tags($data['icon_name'] ?? 'Package'));
    
    $list_en_Data = json_encode($data['list_en'] ?? []);
    $list_ar_Data = json_encode($data['list_ar'] ?? []);
    
    $galleryArray = isset($data['gallery_images']) && is_array($data['gallery_images']) ? array_slice($data['gallery_images'], 0, 7) : [];
    $galleryJson = json_encode($galleryArray);

    if ($action === 'add') {
        // Generate unique slug
        $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $title_en))) . '-' . time();
        $stmt = $pdo->prepare("INSERT INTO {$type} (slug, title_en, title_ar, description_en, description_ar, long_description_en, long_description_ar, image_path, icon_name, list_en, list_ar, gallery_images) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$slug, $title_en, $title_ar, $desc_en, $desc_ar, $longDesc_en, $longDesc_ar, $img, $icon, $list_en_Data, $list_ar_Data, $galleryJson]);
        echo json_encode(["status" => "success"]);
    } elseif ($action === 'update') {
        $stmt = $pdo->prepare("UPDATE {$type} SET title_en=?, title_ar=?, description_en=?, description_ar=?, long_description_en=?, long_description_ar=?, image_path=?, icon_name=?, list_en=?, list_ar=?, gallery_images=? WHERE id=?");
        $stmt->execute([$title_en, $title_ar, $desc_en, $desc_ar, $longDesc_en, $longDesc_ar, $img, $icon, $list_en_Data, $list_ar_Data, $galleryJson, $data['id']]);
        echo json_encode(["status" => "success"]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>