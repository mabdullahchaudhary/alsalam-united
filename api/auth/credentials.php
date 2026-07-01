<?php
declare(strict_types=1);
require_once '../../config.php';
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

try {
    // 1. AUTO CREATE ADMIN TABLE (Secure Structure) - Same as Login
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS admin_users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            email VARCHAR(100) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            auth_token VARCHAR(128) DEFAULT NULL,
            token_expiry DATETIME DEFAULT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 2. CREATE DEFAULT ADMIN IF EMPTY - Same as Login
    $stmt = $pdo->query("SELECT COUNT(*) FROM admin_users");
    if ($stmt->fetchColumn() == 0) {
        $defaultEmail = 'admin@point.com';
        $defaultPassword = password_hash('123456', PASSWORD_BCRYPT);
        
        $insert = $pdo->prepare("INSERT INTO admin_users (email, password_hash) VALUES (?, ?)");
        $insert->execute([$defaultEmail, $defaultPassword]);
    }

    // Handle GET Request: Fetch Current Email to show in React settings
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $admin = $pdo->query("SELECT email FROM admin_users ORDER BY id ASC LIMIT 1")->fetch(PDO::FETCH_ASSOC);
        echo json_encode(["email" => $admin['email'] ?? '']);
        exit;
    }

    // Handle POST Request: Update Credentials
    $data = json_decode(file_get_contents("php://input"), true);
    $current_password = $data['current_password'] ?? '';
    $new_email = filter_var($data['new_email'] ?? '', FILTER_SANITIZE_EMAIL);
    $new_password = $data['new_password'] ?? '';

    if (empty($current_password) || empty($new_email)) {
        echo json_encode(["error" => "Email and Current Password are required!"]);
        exit;
    }

    // Fetch the single admin record
    $stmt = $pdo->query("SELECT * FROM admin_users ORDER BY id ASC LIMIT 1");
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);

    // Verify Current Password securely
    if (!$admin || !password_verify($current_password, $admin['password_hash'])) {
        echo json_encode(["error" => "Incorrect current password!"]);
        exit;
    }

    // Update Logic
    if (!empty($new_password)) {
        // Update both email and password
        $hashed_password = password_hash($new_password, PASSWORD_BCRYPT);
        $pdo->prepare("UPDATE admin_users SET email = ?, password_hash = ? WHERE id = ?")->execute([$new_email, $hashed_password, $admin['id']]);
    } else {
        // Update only email
        $pdo->prepare("UPDATE admin_users SET email = ? WHERE id = ?")->execute([$new_email, $admin['id']]);
    }

    echo json_encode(["status" => "success", "message" => "Security Credentials Updated!"]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>