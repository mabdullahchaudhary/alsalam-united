<?php
declare(strict_types=1);
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$uploadDir = '../../uploads/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
    $fileName = time() . '_' . preg_replace("/[^a-zA-Z0-9.]/", "_", basename($_FILES['image']['name']));
    $destPath = $uploadDir . $fileName;

    if (move_uploaded_file($_FILES['image']['tmp_name'], $destPath)) {
        $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http";
        echo json_encode([
            "status" => "success", 
            "url" => $protocol . "://" . $_SERVER['HTTP_HOST'] . "/alsalam/uploads/" . $fileName
        ]);
    } else {
        http_response_code(500);
        echo json_encode(["error" => "Upload failed"]);
    }
} else {
    http_response_code(400);
    echo json_encode(["error" => "No file detected"]);
}
?>