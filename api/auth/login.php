<?php
declare(strict_types=1);
require_once '../../config.php';
header("Content-Type: application/json; charset=UTF-8");

try {
    // 1. AUTO CREATE ADMIN TABLE (Secure Structure)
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

    // 2. CREATE DEFAULT ADMIN IF EMPTY
    $stmt = $pdo->query("SELECT COUNT(*) FROM admin_users");
    if ($stmt->fetchColumn() == 0) {
        $defaultEmail = 'admin@alsalamunited.com';
        // Password ko strongly encrypt kar ke save kar rahe hain
        $defaultPassword = password_hash('123456', PASSWORD_BCRYPT);
        
        $insert = $pdo->prepare("INSERT INTO admin_users (email, password_hash) VALUES (?, ?)");
        $insert->execute([$defaultEmail, $defaultPassword]);
    }

    // 3. HANDLE LOGIN REQUEST
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (empty($data['email']) || empty($data['password'])) {
            http_response_code(400);
            echo json_encode(["error" => "Email and password are required"]);
            exit();
        }

        $email = filter_var($data['email'], FILTER_SANITIZE_EMAIL);
        $password = $data['password'];

        // Find user by email
        $stmt = $pdo->prepare("SELECT id, password_hash FROM admin_users WHERE email = ? LIMIT 1");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        // Verify encrypted password
        if ($user && password_verify($password, $user['password_hash'])) {
            // Generate a secure token (64 characters)
            $token = bin2hex(random_bytes(32));
            $expiry = date('Y-m-d H:i:s', strtotime('+24 hours')); // Token valid for 24 hours

            $update = $pdo->prepare("UPDATE admin_users SET auth_token = ?, token_expiry = ? WHERE id = ?");
            $update->execute([$token, $expiry, $user['id']]);

            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "token" => $token,
                "message" => "Authentication successful"
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["error" => "Invalid email or password"]);
        }
    } else {
        http_response_code(405);
        echo json_encode(["error" => "Only POST method is allowed"]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Auth Module Error: " . $e->getMessage()]);
}