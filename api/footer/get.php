<?php
declare(strict_types=1);
require_once '../../config.php';
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

try {
    // Auto-create table
    $pdo->exec("CREATE TABLE IF NOT EXISTS social_links (
        id INT AUTO_INCREMENT PRIMARY KEY, 
        platform VARCHAR(50) NOT NULL, 
        url VARCHAR(255) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

    // Insert defaults if empty (Facebook & Instagram only as requested)
    if ($pdo->query("SELECT COUNT(*) FROM social_links")->fetchColumn() == 0) {
        $defaults = [
            ['Facebook', 'https://facebook.com'],
            ['Instagram', 'https://instagram.com']
        ];
        $stmt = $pdo->prepare("INSERT INTO social_links (platform, url) VALUES (?, ?)");
        foreach($defaults as $d) $stmt->execute($d);
    }

    $links = $pdo->query("SELECT * FROM social_links ORDER BY id ASC")->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(["social_links" => $links]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>