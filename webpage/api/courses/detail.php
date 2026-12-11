<?php
/**
 * NEEDERS NEST - Single Course Details API
 * GET /api/courses/detail.php?id=1
 */
declare(strict_types=1);

require_once __DIR__ . '/../../includes/helpers.php';
require_once __DIR__ . '/../../includes/session.php';
require_once __DIR__ . '/../../includes/db.php';

$id = (int) ($_GET['id'] ?? 0);
if ($id <= 0) {
    json_response(['ok' => false, 'error' => 'Invalid course ID.'], 422);
}

try {
    $pdo = get_db();
    $stmt = $pdo->prepare(
        "SELECT c.*, GROUP_CONCAT(cc.category_slug) AS categories_csv
         FROM courses c
         LEFT JOIN course_categories cc ON cc.course_id = c.id
         WHERE c.id = ?
         GROUP BY c.id
         LIMIT 1"
    );
    $stmt->execute([$id]);
    $row = $stmt->fetch();

    if (!$row) {
        json_response(['ok' => false, 'error' => 'Course not found.'], 404);
    }

    $enrolled = false;
    $user = current_user();
    if ($user) {
        $eStmt = $pdo->prepare('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ? LIMIT 1');
        $eStmt->execute([(int) $user['id'], $id]);
        $enrolled = (bool) $eStmt->fetch();
    }

    $courseType = $row['course_type'] ?? '';
    $isFree = $courseType === 'free';
    $isPaid = $courseType === 'paid';
    json_response([
        'ok' => true,
        'course' => [
            'id'        => (int) $row['id'],
            'title'     => $row['title'],
            'topic'     => $row['topic'],
            'level'     => $row['level'] ?? '',
            'type'      => $courseType,
            'price'     => $isFree ? 'FREE' : ($isPaid ? ('₹' . number_format((float) $row['price'], 0)) : ''),
            'oldPrice'  => $row['old_price'] ? ('₹' . number_format((float) $row['old_price'], 0)) : '',
            'duration'  => $row['duration'] ?? '',
            'image'     => $row['image_url'] ?? '',
            'desc'      => $row['short_description'] ?? '',
            'audience'  => $row['categories_csv'] ? explode(',', $row['categories_csv']) : [],
            'available' => (bool) $row['is_available'],
            'enrolled'  => $enrolled,
        ],
    ]);
} catch (Throwable $e) {
    json_response(['ok' => false, 'error' => 'Failed to fetch course details.'], 500);
}
