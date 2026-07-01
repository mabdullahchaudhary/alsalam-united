<?php
declare(strict_types=1);
require_once '../../config.php';
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

try {
    // 1. Setup Bilingual Testimonials Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS testimonials (
        id INT AUTO_INCREMENT PRIMARY KEY, 
        name_en VARCHAR(100) NOT NULL, 
        name_ar VARCHAR(100) NOT NULL, 
        role_en VARCHAR(150) NOT NULL, 
        role_ar VARCHAR(150) NOT NULL, 
        text_en TEXT NOT NULL, 
        text_ar TEXT NOT NULL, 
        rating INT NOT NULL DEFAULT 5, 
        image_path VARCHAR(255) NULL, 
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

    // 2. Safe ALTER TABLE commands in case table already exists
    try { $pdo->exec("ALTER TABLE testimonials ADD COLUMN name_en VARCHAR(100) NOT NULL AFTER id"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE testimonials ADD COLUMN name_ar VARCHAR(100) NOT NULL AFTER name_en"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE testimonials ADD COLUMN role_en VARCHAR(150) NOT NULL AFTER name_ar"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE testimonials ADD COLUMN role_ar VARCHAR(150) NOT NULL AFTER role_en"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE testimonials ADD COLUMN text_en TEXT NOT NULL AFTER role_ar"); } catch(Exception $e) {}
    try { $pdo->exec("ALTER TABLE testimonials ADD COLUMN text_ar TEXT NOT NULL AFTER text_en"); } catch(Exception $e) {}

    // 3. Insert defaults if empty
    if ($pdo->query("SELECT COUNT(*) FROM testimonials")->fetchColumn() == 0) {
        $defaults = [
            ['Ahmed Raza', 'أحمد رضا', 'Project Director, Urban Grid', 'مدير المشروع', 'Point International delivered our structural materials 2 weeks ahead of schedule. Their wholesale logistics network is unmatched in the industry.', 'قامت شركة بوينت إنترناشيونال بتسليم المواد الهيكلية قبل أسبوعين من الموعد المحدد. شبكتهم اللوجستية لا مثيل لها.', 5, 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&auto=format&fit=crop'],
            ['Tariq Mahmood', 'طارق محمود', 'CEO, Construct Corp', 'الرئيس التنفيذي', 'The quality of their Sandwich Panels and PEB warehouse structures is enterprise-grade. A truly reliable engineering and supply partner.', 'جودة الألواح العازلة وهياكل المستودعات الخاصة بهم على مستوى المؤسسات. شريك هندسي موثوق به حقًا.', 4, 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop'],
            ['Sarah Ali', 'سارة علي', 'Procurement Head, Al-Salam Group', 'رئيسة المشتريات', 'From blueprint consultation to final handover, their workflow is completely transparent. Highly recommended for large-scale developments.', 'من استشارة المخطط إلى التسليم النهائي، سير عملهم شفاف تمامًا. يوصى به بشدة للتطورات واسعة النطاق.', 5, 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop']
        ];
        $stmt = $pdo->prepare("INSERT INTO testimonials (name_en, name_ar, role_en, role_ar, text_en, text_ar, rating, image_path) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        foreach($defaults as $d) $stmt->execute($d);
    }

    $testimonials = $pdo->query("SELECT * FROM testimonials ORDER BY id DESC")->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($testimonials);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>