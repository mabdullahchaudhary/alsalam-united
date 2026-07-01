<?php
declare(strict_types=1);
require_once '../../config.php';
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

try {
    $pdo->exec("CREATE TABLE IF NOT EXISTS about_core (id INT AUTO_INCREMENT PRIMARY KEY, image_path VARCHAR(255) NOT NULL, experience_years_en VARCHAR(50) NOT NULL, experience_years_ar VARCHAR(50) NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");
    $pdo->exec("CREATE TABLE IF NOT EXISTS about_features (id INT AUTO_INCREMENT PRIMARY KEY, title_en VARCHAR(100) NOT NULL, title_ar VARCHAR(100) NOT NULL, description_en TEXT NOT NULL, description_ar TEXT NOT NULL, icon_name VARCHAR(50) NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

    try { $pdo->exec("ALTER TABLE about_core ADD COLUMN experience_years_en VARCHAR(50) NOT NULL AFTER image_path;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE about_core ADD COLUMN experience_years_ar VARCHAR(50) NOT NULL AFTER experience_years_en;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE about_features ADD COLUMN title_en VARCHAR(100) NOT NULL AFTER id;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE about_features ADD COLUMN title_ar VARCHAR(100) NOT NULL AFTER title_en;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE about_features ADD COLUMN description_en TEXT NOT NULL AFTER title_ar;"); } catch(PDOException $e) {}
    try { $pdo->exec("ALTER TABLE about_features ADD COLUMN description_ar TEXT NOT NULL AFTER description_en;"); } catch(PDOException $e) {}

    if ($pdo->query("SELECT COUNT(*) FROM about_core")->fetchColumn() == 0) {
        $pdo->prepare("INSERT INTO about_core (image_path, experience_years_en, experience_years_ar) VALUES (?, ?, ?)")->execute(['https://images.unsplash.com/photo-1541888086425-d81bb19240f5?q=80&w=800&auto=format&fit=crop', '10+', '١٠+']);
        $feats = [['Compliance First', 'الامتثال أولاً', 'Strict adherence to ISO standards.', 'الالتزام الصارم بمعايير الأيزو.', 'ShieldCheck'], ['Strategic Scale', 'النطاق الاستراتيجي', 'Managing large-scale logistics.', 'إدارة اللوجستيات واسعة النطاق.', 'Target'], ['Reliable Growth', 'نمو موثوق', 'Decade-long experience.', 'خبرة تمتد لعقد من الزمان.', 'TrendUp'], ['Client-Centric', 'التركيز على العميل', 'Bespoke solutions customized.', 'حلول مخصصة مصممة خصيصًا.', 'Handshake']];
        $stmtF = $pdo->prepare("INSERT INTO about_features (title_en, title_ar, description_en, description_ar, icon_name) VALUES (?, ?, ?, ?, ?)");
        foreach($feats as $f) $stmtF->execute($f);
    }

    echo json_encode([
        "core" => $pdo->query("SELECT * FROM about_core LIMIT 1")->fetch(PDO::FETCH_ASSOC),
        "features" => $pdo->query("SELECT * FROM about_features ORDER BY id ASC")->fetchAll(PDO::FETCH_ASSOC)
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>