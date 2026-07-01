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
        CREATE TABLE IF NOT EXISTS case_studies (
            id INT AUTO_INCREMENT PRIMARY KEY,
            slug VARCHAR(100) UNIQUE NOT NULL,
            title VARCHAR(150) NOT NULL,
            category VARCHAR(50) NOT NULL,
            read_time VARCHAR(20) NOT NULL,
            excerpt TEXT NOT NULL,
            content LONGTEXT NULL,
            image_path VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 2. INSERT DEFAULT DATA IF EMPTY
    if ($pdo->query("SELECT COUNT(*) FROM case_studies")->fetchColumn() == 0) {
        $seedData = [
            ['kuwait-heavy-oil-logistics', 'Optimizing Logistics for Kuwait Heavy Oil Development', 'Supply Chain', '5 Min Read', 'How we deployed a massive fleet to streamline the transport of structural materials across challenging desert terrains.', '', 'https://images.unsplash.com/photo-1586528116311-b8c040167cb8?q=80&w=600&auto=format&fit=crop'],
            ['subiya-power-station-scaffolding', 'Precision Scaffolding at Subiya Power Station', 'Engineering', '7 Min Read', 'Executing a complex scaffolding and dismantling operation with zero downtime at one of Kuwait’s critical power grids.', '', 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600&auto=format&fit=crop'],
            ['wholesale-sandwich-panels', 'Scaling Wholesale Supply of Premium Sandwich Panels', 'Wholesale', '4 Min Read', 'A case study on meeting the aggressive timelines of commercial builders through our robust wholesale inventory network.', '', 'https://images.unsplash.com/photo-1541888086425-d81bb19240f5?q=80&w=600&auto=format&fit=crop']
        ];
        
        $stmt = $pdo->prepare("INSERT INTO case_studies (slug, title, category, read_time, excerpt, content, image_path) VALUES (?, ?, ?, ?, ?, ?, ?)");
        foreach ($seedData as $study) {
            $stmt->execute($study);
        }
    }

    // 3. HANDLE GET REQUEST
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $studies = $pdo->query("SELECT * FROM case_studies ORDER BY id DESC")->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($studies);
        exit;
    }

    // 4. HANDLE POST (ADD/UPDATE/DELETE)
    $data = json_decode(file_get_contents("php://input"), true);
    if (!$data) exit;

    $action = $data['action'] ?? '';

    if ($action === 'delete') {
        $pdo->prepare("DELETE FROM case_studies WHERE id = ?")->execute([$data['id']]);
        echo json_encode(["status" => "success"]);
        exit;
    }

    $title = htmlspecialchars(strip_tags($data['title']));
    $category = htmlspecialchars(strip_tags($data['category']));
    $readTime = htmlspecialchars(strip_tags($data['read_time']));
    $excerpt = htmlspecialchars(strip_tags($data['excerpt']));
    $content = $data['content'] ?? ''; // HTML allowed for full blog view
    $image = filter_var($data['image_path'], FILTER_SANITIZE_URL);

    if ($action === 'add') {
        $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $title)));
        $stmt = $pdo->prepare("INSERT INTO case_studies (slug, title, category, read_time, excerpt, content, image_path) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$slug, $title, $category, $readTime, $excerpt, $content, $image]);
        echo json_encode(["status" => "success"]);
    } elseif ($action === 'update') {
        $stmt = $pdo->prepare("UPDATE case_studies SET title=?, category=?, read_time=?, excerpt=?, content=?, image_path=? WHERE id=?");
        $stmt->execute([$title, $category, $readTime, $excerpt, $content, $image, $data['id']]);
        echo json_encode(["status" => "success"]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}