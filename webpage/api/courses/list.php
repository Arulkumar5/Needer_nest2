<?php
/**
 * NEEDERS NEST - Courses List & Category Filtering API
 * GET /api/courses/list.php?cat=school|college|adults|all&type=free|paid|all&level=...&q=...
 */
declare(strict_types=1);

require_once __DIR__ . '/../../includes/helpers.php';
require_once __DIR__ . '/../../includes/session.php';
require_once __DIR__ . '/../../includes/db.php';

$cat   = clean_str($_GET['cat'] ?? 'all', 20);
$type  = clean_str($_GET['type'] ?? 'all', 10);
$level = clean_str($_GET['level'] ?? 'all', 20);
$q     = clean_str($_GET['q'] ?? '', 120);
$user  = current_user();
$isAdmin = $user && ($user['role'] ?? '') === 'admin';
$includeUnavailable = $isAdmin && !empty($_GET['include_unavailable']);

try {
    $pdo = get_db();

    $where  = [];
    $params = [];

    if (!$includeUnavailable) {
        $where[] = 'c.is_available = 1';
    }

    if (in_array($cat, ['school', 'adults'], true)) {
        $where[] = 'EXISTS (SELECT 1 FROM course_categories cc_f WHERE cc_f.course_id = c.id AND cc_f.category_slug = ?)';
        $params[] = $cat;
    } else {
        $where[] = "EXISTS (SELECT 1 FROM course_categories cc_f WHERE cc_f.course_id = c.id AND cc_f.category_slug IN ('school', 'adults'))";
    }

    if (in_array($type, ['free', 'paid'], true)) {
        $where[] = 'c.course_type = ?';
        $params[] = $type;
    }

    if (in_array($level, ['Beginner', 'Intermediate', 'Advanced'], true)) {
        $where[] = 'c.level = ?';
        $params[] = $level;
    }

    if ($q !== '') {
        $like = '%' . $q . '%';
        $where[] = '(c.title LIKE ? OR c.topic LIKE ? OR c.short_description LIKE ?)';
        $params[] = $like;
        $params[] = $like;
        $params[] = $like;
    }

    $whereSql = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

    $sql = "
        SELECT
            c.id,
            c.slug,
            c.title,
            c.topic,
            c.level,
            c.course_type,
            c.price,
            c.old_price,
            c.duration,
            c.badge_label,
            c.image_url,
            c.short_description,
            c.is_available,
            GROUP_CONCAT(cc.category_slug ORDER BY FIELD(cc.category_slug, 'school', 'college', 'adults')) AS categories_csv
        FROM courses c
        LEFT JOIN course_categories cc ON cc.course_id = c.id
        $whereSql
        GROUP BY c.id
        ORDER BY c.id ASC
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    $courses = array_map(static function (array $r): array {
        $cats = $r['categories_csv'] ? explode(',', $r['categories_csv']) : [];
        $courseType = $r['course_type'] ?? '';
        $isFree = $courseType === 'free';
        $isPaid = $courseType === 'paid';
        $priceNum = (float) $r['price'];
        $oldPriceNum = $r['old_price'] !== null ? (float) $r['old_price'] : null;

        return [
            'id'        => (int) $r['id'],
            'detailId'  => (int) $r['id'],
            'slug'      => $r['slug'],
            'title'     => $r['title'],
            'topic'     => $r['topic'],
            'audience'  => $cats,
            'level'     => $r['level'] ?? '',
            'type'      => $courseType,
            'price'     => $isFree ? 'FREE' : ($isPaid ? ('₹' . number_format($priceNum, 0)) : ''),
            'priceNum'  => $priceNum,
            'oldPrice'  => $oldPriceNum ? ('₹' . number_format($oldPriceNum, 0)) : '',
            'duration'  => $r['duration'] ?? '',
            'badge'     => $r['badge_label'] ?: ($isFree ? 'Free' : ($isPaid ? 'Paid' : '')),
            'badgeClass'=> $isFree ? ($r['badge_label'] === 'Popular' ? 'badge-popular' : 'badge-free') : ($isPaid ? 'badge-paid' : ''),
            'image'     => $r['image_url'] ?: '',
            'desc'      => $r['short_description'] ?? '',
            'available' => (bool) $r['is_available'],
        ];
    }, $rows);

    json_response([
        'ok'      => true,
        'count'   => count($courses),
        'courses' => $courses,
    ]);
} catch (Throwable $e) {
    $msg = APP_ENV === 'local' ? $e->getMessage() : 'Failed to load courses.';
    json_response(['ok' => false, 'error' => $msg], 500);
}
