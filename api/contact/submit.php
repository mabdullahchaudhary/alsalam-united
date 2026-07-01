<?php
declare(strict_types=1);
require_once '../../config.php';

// Allow specific origins if needed, here config.php already has CORS headers
header("Content-Type: application/json; charset=UTF-8");

try {
    // 1. AUTO CREATE CONTACT MESSAGES TABLE WITH UNICODE SUPPORT
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS contact_messages (
            id INT AUTO_INCREMENT PRIMARY KEY,
            full_name VARCHAR(150) NOT NULL,
            email VARCHAR(150) NOT NULL,
            phone VARCHAR(50) DEFAULT NULL,
            subject VARCHAR(200) NOT NULL,
            message TEXT NOT NULL,
            status ENUM('unread', 'read', 'replied') DEFAULT 'unread',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");

    // 2. HANDLE POST REQUEST
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $data = json_decode(file_get_contents("php://input"), true);
        
        // Basic Validation
        if (empty($data['fullName']) || empty($data['email']) || empty($data['message'])) {
            http_response_code(400);
            echo json_encode(["error" => "Name, Email, and Message are required fields."]);
            exit();
        }

        // Sanitize Input (Supporting Arabic and special characters)
        $fullName = htmlspecialchars(strip_tags($data['fullName']));
        $email = filter_var($data['email'], FILTER_SANITIZE_EMAIL);
        $phone = htmlspecialchars(strip_tags($data['phone'] ?? ''));
        $subject = htmlspecialchars(strip_tags($data['subject'] ?? 'General Inquiry'));
        $message = htmlspecialchars(strip_tags($data['message']));

        // Insert into Database
        $stmt = $pdo->prepare("INSERT INTO contact_messages (full_name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)");
        
        if ($stmt->execute([$fullName, $email, $phone, $subject, $message])) {
            http_response_code(200);
            echo json_encode(["status" => "success", "message" => "Your message has been securely transmitted to our desk."]);
        } else {
            http_response_code(500);
            echo json_encode(["error" => "Failed to save message. Please try again."]);
        }
    } else {
        http_response_code(405);
        echo json_encode(["error" => "Only POST method is allowed"]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "System Error: " . $e->getMessage()]);
}
?>