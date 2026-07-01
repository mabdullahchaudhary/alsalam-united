<?php
declare(strict_types=1);
require_once '../../config.php';
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

try {
    // 1. Create Base Table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS projects_history (
            id INT AUTO_INCREMENT PRIMARY KEY,
            slug VARCHAR(150) UNIQUE NULL,
            client_name_en VARCHAR(255) NOT NULL,
            client_name_ar VARCHAR(255) NOT NULL,
            project_details_en TEXT NOT NULL,
            project_details_ar TEXT NOT NULL,
            long_description_en LONGTEXT NULL,
            long_description_ar LONGTEXT NULL,
            duration_en VARCHAR(100) NOT NULL,
            duration_ar VARCHAR(100) NOT NULL,
            image_path VARCHAR(255) NOT NULL,
            gallery_images JSON NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");

    // 2. AUTO-PATCH
    try { $pdo->exec("ALTER TABLE projects_history ADD COLUMN slug VARCHAR(150) UNIQUE NULL AFTER id;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE projects_history ADD COLUMN client_name_en VARCHAR(255) NOT NULL AFTER slug;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE projects_history ADD COLUMN client_name_ar VARCHAR(255) NOT NULL AFTER client_name_en;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE projects_history ADD COLUMN project_details_en TEXT NOT NULL AFTER client_name_ar;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE projects_history ADD COLUMN project_details_ar TEXT NOT NULL AFTER project_details_en;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE projects_history ADD COLUMN long_description_en LONGTEXT NULL AFTER project_details_ar;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE projects_history ADD COLUMN long_description_ar LONGTEXT NULL AFTER long_description_en;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE projects_history ADD COLUMN duration_en VARCHAR(100) NOT NULL AFTER long_description_ar;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE projects_history ADD COLUMN duration_ar VARCHAR(100) NOT NULL AFTER duration_en;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE projects_history ADD COLUMN gallery_images JSON NULL AFTER image_path;"); } catch(PDOException $e) {}

    // Safe Drop
    try { $pdo->exec("ALTER TABLE projects_history DROP COLUMN client_name;"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE projects_history DROP COLUMN project_details;"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE projects_history DROP COLUMN long_description;"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE projects_history DROP COLUMN duration;"); } catch(Exception $e) {}

    // 3. SEED DUMMY DATA (Only if empty)
    if ($pdo->query("SELECT COUNT(*) FROM projects_history")->fetchColumn() == 0) {
        $dummyProjects = [
            [
                'kuwait-national-petroleum', 'Kuwait National Petroleum (KNPC)', 'شركة البترول الوطنية الكويتية', 
                'Provided heavy machinery and 500+ sandwich panels for facility expansion.', 'توفير الآلات الثقيلة وأكثر من 500 لوح ساندوتش لتوسعة المنشأة.', 
                '<p>Alsalam United successfully partnered with KNPC to execute a massive supply chain operation under strict deadlines.</p>', 
                '<p>نجحت شركة السلام المتحدة في الشراكة مع KNPC لتنفيذ عملية ضخمة لسلسلة التوريد بموجب مواعيد نهائية صارمة.</p>', 
                'Q2 2023 - Q4 2023', 'الربع الثاني ٢٠٢٣ - الربع الرابع ٢٠٢٣', 
                'https://images.unsplash.com/photo-1541888086425-d81bb19240f5?q=80&w=800&auto=format&fit=crop', 
                json_encode(['https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=800&auto=format&fit=crop'])
            ],
            [
                'al-jahra-hospital', 'Al Jahra Hospital Logistics', 'لوجستيات مستشفى الجهراء', 
                'Executed cement board logistics and secure warehousing solutions.', 'تنفيذ لوجستيات الألواح الأسمنتية وحلول التخزين الآمنة.', 
                '<p>Ensured 100% compliance with ISO health safety standard delivery operations.</p>', 
                '<p>ضمان الامتثال بنسبة 100٪ لمعايير الأيزو لسلامة الصحة أثناء عمليات التوصيل.</p>', 
                'Jan 2024 - Present', 'يناير ٢٠٢٤ - الحاضر', 
                'https://images.unsplash.com/photo-1586528116311-b8c040167cb8?q=80&w=800&auto=format&fit=crop', 
                json_encode([])
            ],
            [
                'koc-field-cabins', 'KOC Field Cabins', 'كبائن ميدانية شركة نفط الكويت', 
                'Supplied and installed 50 portable site cabins for desert field operations.', 'توريد وتركيب 50 كابينة موقع محمولة للعمليات الميدانية الصحراوية.', 
                '<p>Rapid deployment of durable, weather-resistant cabins to support active drilling sites.</p>', 
                '<p>نشر سريع لكبائن متينة ومقاومة للطقس لدعم مواقع الحفر النشطة.</p>', 
                'Oct 2022 - Mar 2023', 'أكتوبر ٢٠٢٢ - مارس ٢٠٢٣', 
                'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=800&auto=format&fit=crop', 
                json_encode([])
            ]
        ];
        $stmt = $pdo->prepare("INSERT INTO projects_history (slug, client_name_en, client_name_ar, project_details_en, project_details_ar, long_description_en, long_description_ar, duration_en, duration_ar, image_path, gallery_images) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        foreach ($dummyProjects as $dp) $stmt->execute($dp);
    }

    // 4. Handle GET Request
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $stmt = $pdo->query("SELECT * FROM projects_history ORDER BY id DESC");
        $projects = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($projects as &$p) {
            $p['gallery_images'] = json_decode($p['gallery_images'] ?? '[]', true) ?: [];
        }
        echo json_encode(["status" => "success", "data" => $projects]);
        exit;
    }

    // 5. Handle POST Request (CRUD)
    $data = json_decode(file_get_contents("php://input"), true);
    if (!$data) exit;

    $action = $data['action'] ?? '';

    if ($action === 'delete') {
        $pdo->prepare("DELETE FROM projects_history WHERE id = ?")->execute([$data['id']]);
        echo json_encode(["status" => "success"]);
        exit;
    }

    $client_en = htmlspecialchars(strip_tags($data['client_name_en'] ?? 'Unknown Client'));
    $client_ar = htmlspecialchars(strip_tags($data['client_name_ar'] ?? 'عميل غير معروف'));
    $details_en = htmlspecialchars(strip_tags($data['project_details_en'] ?? 'N/A'));
    $details_ar = htmlspecialchars(strip_tags($data['project_details_ar'] ?? 'N/A'));
    $duration_en = htmlspecialchars(strip_tags($data['duration_en'] ?? 'N/A'));
    $duration_ar = htmlspecialchars(strip_tags($data['duration_ar'] ?? 'N/A'));
    $longDesc_en = $data['long_description_en'] ?? '';
    $longDesc_ar = $data['long_description_ar'] ?? '';
    $image = filter_var($data['image_path'] ?? '', FILTER_SANITIZE_URL);
    
    $galleryArray = isset($data['gallery_images']) && is_array($data['gallery_images']) ? array_slice($data['gallery_images'], 0, 7) : [];
    $galleryJson = json_encode($galleryArray);

    if ($action === 'add') {
        $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $client_en))) . '-' . time();
        $stmt = $pdo->prepare("INSERT INTO projects_history (slug, client_name_en, client_name_ar, project_details_en, project_details_ar, long_description_en, long_description_ar, duration_en, duration_ar, image_path, gallery_images) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$slug, $client_en, $client_ar, $details_en, $details_ar, $longDesc_en, $longDesc_ar, $duration_en, $duration_ar, $image, $galleryJson]);
        echo json_encode(["status" => "success"]);
    } elseif ($action === 'update') {
        $stmt = $pdo->prepare("UPDATE projects_history SET client_name_en=?, client_name_ar=?, project_details_en=?, project_details_ar=?, long_description_en=?, long_description_ar=?, duration_en=?, duration_ar=?, image_path=?, gallery_images=? WHERE id=?");
        $stmt->execute([$client_en, $client_ar, $details_en, $details_ar, $longDesc_en, $longDesc_ar, $duration_en, $duration_ar, $image, $galleryJson, $data['id']]);
        echo json_encode(["status" => "success"]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>