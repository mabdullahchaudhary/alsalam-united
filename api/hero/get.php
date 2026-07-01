<?php
declare(strict_types=1);
require_once '../../config.php';
header("Content-Type: application/json; charset=UTF-8");

try {
    // 1. Setup Hero Slides Table (Bilingual + Link URL)
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS hero_slides (
            id INT AUTO_INCREMENT PRIMARY KEY,
            grid_spot INT NOT NULL UNIQUE,
            image_path VARCHAR(255) NOT NULL,
            link_url VARCHAR(255) NULL,
            title_text_en VARCHAR(100) NOT NULL,
            title_text_ar VARCHAR(100) NOT NULL,
            icon_name VARCHAR(50) NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");

    // 2. Setup Hero Stats Table (Bilingual)
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS hero_stats (
            id INT AUTO_INCREMENT PRIMARY KEY,
            stat_value INT NOT NULL,
            stat_suffix_en VARCHAR(10) NOT NULL,
            stat_suffix_ar VARCHAR(10) NOT NULL,
            stat_label_en VARCHAR(50) NOT NULL,
            stat_label_ar VARCHAR(50) NOT NULL,
            icon_name VARCHAR(50) NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");

    // Safely add new columns if table already existed before this update
    try { $pdo->exec("ALTER TABLE hero_slides ADD COLUMN link_url VARCHAR(255) NULL AFTER image_path"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE hero_slides ADD COLUMN title_text_en VARCHAR(100) NOT NULL AFTER link_url"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE hero_slides ADD COLUMN title_text_ar VARCHAR(100) NOT NULL AFTER title_text_en"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE hero_stats ADD COLUMN stat_suffix_en VARCHAR(10) NOT NULL AFTER stat_value"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE hero_stats ADD COLUMN stat_suffix_ar VARCHAR(10) NOT NULL AFTER stat_suffix_en"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE hero_stats ADD COLUMN stat_label_en VARCHAR(50) NOT NULL AFTER stat_suffix_ar"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE hero_stats ADD COLUMN stat_label_ar VARCHAR(50) NOT NULL AFTER stat_label_en"); } catch(Exception $e) {}

    // 3. Seed Default Data if Empty
    if ($pdo->query("SELECT COUNT(*) FROM hero_slides")->fetchColumn() == 0) {
        $defaultSlides = [
            [1, 'https://images.unsplash.com/photo-1590483736622-39da8caf3481?q=80&w=600&auto=format&fit=crop', '#', 'Machinery', 'الآلات', 'Crane'],
            [2, 'https://images.unsplash.com/photo-1586528116311-b8c040167cb8?q=80&w=600&auto=format&fit=crop', '#', 'Warehousing', 'التخزين', 'Warehouse'],
            [3, 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600&auto=format&fit=crop', '#', 'Site Planning', 'تخطيط الموقع', 'HardHat'],
            [4, 'https://images.unsplash.com/photo-1541888086425-d81bb19240f5?q=80&w=600&auto=format&fit=crop', '#', 'Structures', 'الهياكل', 'Buildings']
        ];
        $stmt = $pdo->prepare("INSERT INTO hero_slides (grid_spot, image_path, link_url, title_text_en, title_text_ar, icon_name) VALUES (?, ?, ?, ?, ?, ?)");
        foreach ($defaultSlides as $slide) $stmt->execute($slide);
    }

    if ($pdo->query("SELECT COUNT(*) FROM hero_stats")->fetchColumn() == 0) {
        $defaultStats = [
            [150, '+', '+', 'Projects', 'مشاريع', 'Buildings'],
            [100, '+', '+', 'Fleet Unit', 'وحدة أسطول', 'Truck'],
            [50, 'k+', 'ألف+', 'Qty Supp.', 'الكمية الموردة', 'ChartBar'],
            [30, '', '', 'Awards', 'جوائز', 'Trophy']
        ];
        $stmt = $pdo->prepare("INSERT INTO hero_stats (stat_value, stat_suffix_en, stat_suffix_ar, stat_label_en, stat_label_ar, icon_name) VALUES (?, ?, ?, ?, ?, ?)");
        foreach ($defaultStats as $stat) $stmt->execute($stat);
    }

    // 4. Fetch All Data
    $slides = $pdo->query("SELECT id, grid_spot, image_path, link_url, title_text_en, title_text_ar, icon_name FROM hero_slides ORDER BY grid_spot ASC LIMIT 4")->fetchAll(PDO::FETCH_ASSOC);
    $stats = $pdo->query("SELECT id, stat_value, stat_suffix_en, stat_suffix_ar, stat_label_en, stat_label_ar, icon_name FROM hero_stats ORDER BY id ASC LIMIT 4")->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(["slides" => $slides, "stats" => $stats]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>