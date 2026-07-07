<?php
declare(strict_types=1);
require_once '../../config.php';
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

try {
    // 1. Create Tables if they don't exist
    $pdo->exec("CREATE TABLE IF NOT EXISTS products (id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(100) UNIQUE NOT NULL, title_en VARCHAR(150) NOT NULL, title_ar VARCHAR(150) NOT NULL, description_en TEXT NOT NULL, description_ar TEXT NOT NULL, long_description_en LONGTEXT NULL, long_description_ar LONGTEXT NULL, image_path VARCHAR(255) NOT NULL, icon_name VARCHAR(50) NOT NULL, list_en JSON NOT NULL, list_ar JSON NOT NULL, gallery_images JSON NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

    // 2. Safe Column Alterations
    $tables = ['products'];
    foreach ($tables as $t) {
        try { $pdo->exec("ALTER TABLE {$t} ADD COLUMN title_en VARCHAR(150) NOT NULL AFTER slug;"); } catch(Exception $e) {}
        try { $pdo->exec("ALTER TABLE {$t} ADD COLUMN title_ar VARCHAR(150) NOT NULL AFTER title_en;"); } catch(Exception $e) {}
        try { $pdo->exec("ALTER TABLE {$t} ADD COLUMN description_en TEXT NOT NULL AFTER title_ar;"); } catch(Exception $e) {}
        try { $pdo->exec("ALTER TABLE {$t} ADD COLUMN description_ar TEXT NOT NULL AFTER description_en;"); } catch(Exception $e) {}
        try { $pdo->exec("ALTER TABLE {$t} ADD COLUMN long_description_en LONGTEXT NULL AFTER description_ar;"); } catch(Exception $e) {}
        try { $pdo->exec("ALTER TABLE {$t} ADD COLUMN long_description_ar LONGTEXT NULL AFTER long_description_en;"); } catch(Exception $e) {}
        try { $pdo->exec("ALTER TABLE {$t} ADD COLUMN list_en JSON NOT NULL AFTER icon_name;"); } catch(Exception $e) {}
        try { $pdo->exec("ALTER TABLE {$t} ADD COLUMN list_ar JSON NOT NULL AFTER list_en;"); } catch(Exception $e) {}
        try { $pdo->exec("ALTER TABLE {$t} ADD COLUMN gallery_images JSON NULL AFTER list_ar;"); } catch(Exception $e) {}

        // Safely drop old conflicting columns
        try { $pdo->exec("ALTER TABLE {$t} DROP COLUMN title;"); } catch(Exception $e) {}
        try { $pdo->exec("ALTER TABLE {$t} DROP COLUMN description;"); } catch(Exception $e) {}
        try { $pdo->exec("ALTER TABLE {$t} DROP COLUMN long_description;"); } catch(Exception $e) {}
        try { $pdo->exec("ALTER TABLE {$t} DROP COLUMN specs;"); } catch(Exception $e) {}
        try { $pdo->exec("ALTER TABLE {$t} DROP COLUMN features;"); } catch(Exception $e) {}
    }

    // 3. SEED DUMMY DATA FOR PRODUCTS (If Empty)
    if ($pdo->query("SELECT COUNT(*) FROM products")->fetchColumn() == 0) {
        $dummyProducts = [
            [
                'sandwich-panels-123', 'Premium Sandwich Panels', 'ألواح ساندوتش فاخرة', 
                'High-quality sandwich panels for industrial roofing and cladding.', 'ألواح ساندوتش عالية الجودة لتسقيف وتغليف المباني الصناعية.', 
                '<p>Alsalam United provides top-grade sandwich panels offering excellent thermal insulation and structural rigidity for mega projects.</p>', 
                '<p>توفر السلام المتحدة ألواح ساندوتش عالية الجودة توفر عزلًا حراريًا ممتازًا وصلابة هيكلية للمشاريع الضخمة.</p>', 
                'https://images.unsplash.com/photo-1518458028785-8fbcd101ebb9?q=80&w=800&auto=format&fit=crop', 'Wall', 
                json_encode(['Thermal Insulation', 'Fire Resistant', 'ISO Certified']), json_encode(['عزل حراري', 'مقاوم للحريق', 'معتمد من الأيزو']), 
                json_encode(['https://images.unsplash.com/photo-1518458028785-8fbcd101ebb9?q=80&w=800&auto=format&fit=crop'])
            ],
            [
                'cement-boards-123', 'Industrial Cement Boards', 'ألواح أسمنتية صناعية', 
                'Durable cement boards engineered for extreme weather conditions.', 'ألواح أسمنتية متينة مصممة لتحمل الظروف الجوية القاسية.', 
                '<p>Engineered for strength, our cement boards are the backbone of modern infrastructural development across the region.</p>', 
                '<p>صُممت ألواحنا الأسمنتية لتكون العمود الفقري لتطوير البنية التحتية الحديثة في جميع أنحاء المنطقة.</p>', 
                'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=800&auto=format&fit=crop', 'Cube', 
                json_encode(['Weather Proof', 'High Density', 'Load Bearing']), json_encode(['مقاوم للطقس', 'عالي الكثافة', 'قدرة تحمل عالية']), 
                json_encode(['https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=800&auto=format&fit=crop'])
            ]
        ];
        $stmt = $pdo->prepare("INSERT INTO products (slug, title_en, title_ar, description_en, description_ar, long_description_en, long_description_ar, image_path, icon_name, list_en, list_ar, gallery_images) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        foreach ($dummyProducts as $dp) $stmt->execute($dp);
    }


    // 5. Fetch Final Results
    $p = $pdo->query("SELECT * FROM products ORDER BY id DESC")->fetchAll(PDO::FETCH_ASSOC);
    
    foreach($p as &$i) {
        $i['list_en'] = json_decode($i['list_en'] ?? '[]', true) ?: [];
        $i['list_ar'] = json_decode($i['list_ar'] ?? '[]', true) ?: [];
        $i['gallery_images'] = json_decode($i['gallery_images'] ?? '[]', true) ?: [];
    }
    
    echo json_encode(["products" => $p]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>