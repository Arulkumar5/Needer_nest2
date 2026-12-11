<?php
/**
 * NEEDERS NEST - Public Consultants List & Availability API
 * GET /api/consultants/list.php?category=education|career|all
 */
declare(strict_types=1);

require_once __DIR__ . '/../../includes/helpers.php';
require_once __DIR__ . '/../../includes/session.php';
require_once __DIR__ . '/../../includes/db.php';
require_once __DIR__ . '/../../includes/consultants_schema.php';

$category = clean_str($_GET['category'] ?? 'all', 30);

try {
    $pdo = get_db();
    ensure_consultants_schema($pdo);

    $categories = $pdo->query(
        "SELECT id, slug, category_name, description
         FROM consultant_categories
         WHERE status = 'active'
         ORDER BY id ASC"
    )->fetchAll();

    $where = ["c.status = 'published'", "cat.status = 'active'"];
    $params = [];
    if (in_array($category, ['education', 'career'], true)) {
        $where[] = 'cat.slug = ?';
        $params[] = $category;
    }

    $sql = "
        SELECT
            c.id,
            c.category_id,
            cat.slug AS category_slug,
            cat.category_name,
            c.full_name,
            c.designation,
            c.qualification,
            c.experience,
            c.specialization,
            c.languages,
            c.profile_photo,
            c.introduction,
            c.consultation_fee,
            c.free_initial_consultation,
            c.consultation_modes
        FROM consultants c
        INNER JOIN consultant_categories cat ON cat.id = c.category_id
        WHERE " . implode(' AND ', $where) . "
        ORDER BY c.id DESC
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    // Load upcoming available slots for all listed consultants
    $slotsByConsultant = [];
    $slotStmt = $pdo->query(
        "SELECT id, consultant_id, available_date, start_time, end_time, slot_status
         FROM consultant_availability
         WHERE slot_status = 'available' AND available_date >= CURDATE()
         ORDER BY available_date ASC, start_time ASC"
    );
    foreach ($slotStmt->fetchAll() as $s) {
        $cid = (int) $s['consultant_id'];
        $slotsByConsultant[$cid][] = [
            'id'             => (int) $s['id'],
            'available_date' => $s['available_date'],
            'start_time'     => substr($s['start_time'], 0, 5),
            'end_time'       => substr($s['end_time'], 0, 5),
            'label'          => date('h:i A', strtotime($s['start_time'])) . ' - ' . date('h:i A', strtotime($s['end_time'])),
        ];
    }

    // Load approved reviews
    $reviewsByConsultant = [];
    $revStmt = $pdo->query(
        "SELECT id, consultant_id, student_name, rating, review_text, created_at
         FROM consultant_reviews
         WHERE status = 'approved'
         ORDER BY id DESC"
    );
    foreach ($revStmt->fetchAll() as $r) {
        $cid = (int) $r['consultant_id'];
        $reviewsByConsultant[$cid][] = [
            'id'           => (int) $r['id'],
            'student_name' => $r['student_name'],
            'rating'       => (int) $r['rating'],
            'review_text'  => $r['review_text'],
            'created_at'   => $r['created_at'],
        ];
    }

    $consultants = array_map(static function (array $r) use ($slotsByConsultant, $reviewsByConsultant): array {
        $cid = (int) $r['id'];
        $reviews = $reviewsByConsultant[$cid] ?? [];
        $avgRating = null;
        if (count($reviews) > 0) {
            $sum = array_sum(array_column($reviews, 'rating'));
            $avgRating = round($sum / count($reviews), 1);
        }

        return [
            'id'                        => $cid,
            'category_id'               => (int) $r['category_id'],
            'category_slug'             => $r['category_slug'],
            'category_name'             => $r['category_name'],
            'full_name'                 => $r['full_name'],
            'designation'               => $r['designation'],
            'qualification'             => $r['qualification'] ?? '',
            'experience'                => $r['experience'] ?? '',
            'specialization'            => $r['specialization'] ?? '',
            'languages'                 => $r['languages'] ?? '',
            'profile_photo'             => $r['profile_photo'] ?? '',
            'introduction'              => $r['introduction'] ?? '',
            'consultation_fee'          => $r['consultation_fee'] ?? '',
            'free_initial_consultation' => (bool) $r['free_initial_consultation'],
            'consultation_modes'        => $r['consultation_modes'] ?: 'online,offline',
            'availability'              => $slotsByConsultant[$cid] ?? [],
            'reviews'                   => $reviews,
            'avg_rating'                => $avgRating,
            'review_count'              => count($reviews),
        ];
    }, $rows);

    json_response([
        'ok'          => true,
        'categories'  => $categories,
        'consultants' => $consultants,
    ]);
} catch (Throwable $e) {
    $msg = APP_ENV === 'local' ? $e->getMessage() : 'Failed to load consultants.';
    json_response(['ok' => false, 'error' => $msg], 500);
}
