<?php
declare(strict_types=1);
require_once '../../config.php';
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

try {
    // 1. AUTO CREATE TABLE
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS showcase_videos (
            id INT AUTO_INCREMENT PRIMARY KEY,
            youtube_id VARCHAR(50) NOT NULL,
            title VARCHAR(150) NOT NULL,
            category VARCHAR(50) NOT NULL,
            description TEXT NOT NULL,
            thumbnail_url VARCHAR(255) NOT NULL,
            display_order INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 2. INSERT DEFAULT DATA IF EMPTY
    if ($pdo->query("SELECT COUNT(*) FROM showcase_videos")->fetchColumn() == 0) {
        $defaultVideos = [
            ['IDTV52TcM0E', 'Execution Phase: Steel Structures', 'Cinematic Showcase', 'Experience the immersive journey and operation execution firsthand.', 'https://i.ytimg.com/vi/IDTV52TcM0E/maxresdefault.jpg', 1],
            ['rX5ZHYlBubI', 'Heavy Fleet Logistics & Transport', 'Supply Chain', 'Nationwide dispatch operations and structural material transport.', 'https://i.ytimg.com/vi/rX5ZHYlBubI/maxresdefault.jpg', 2],
            ['wS92V_78L5o', 'Warehouse Execution - Phase 1', 'Structural Build', 'Pre-engineered structural steel industrial warehouses assembly.', 'https://i.ytimg.com/vi/wS92V_78L5o/maxresdefault.jpg', 3]
        ];
        
        $stmt = $pdo->prepare("INSERT INTO showcase_videos (youtube_id, title, category, description, thumbnail_url, display_order) VALUES (?, ?, ?, ?, ?, ?)");
        foreach ($defaultVideos as $vid) {
            $stmt->execute($vid);
        }
    }

    // 3. HANDLE GET REQUEST
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $videos = $pdo->query("SELECT * FROM showcase_videos ORDER BY display_order ASC, id ASC")->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($videos);
        exit;
    }

    // 4. HANDLE UPDATE REQUEST
    $data = json_decode(file_get_contents("php://input"), true);
    if ($data && isset($data['id'])) {
        $stmt = $pdo->prepare("UPDATE showcase_videos SET youtube_id=?, title=?, category=?, description=?, thumbnail_url=? WHERE id=?");
        $stmt->execute([
            htmlspecialchars(strip_tags($data['youtube_id'])),
            htmlspecialchars(strip_tags($data['title'])),
            htmlspecialchars(strip_tags($data['category'])),
            htmlspecialchars(strip_tags($data['description'])),
            filter_var($data['thumbnail_url'], FILTER_SANITIZE_URL),
            $data['id']
        ]);
        echo json_encode(["status" => "success"]);
    } else {
        http_response_code(400);
        echo json_encode(["error" => "Invalid payload"]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}