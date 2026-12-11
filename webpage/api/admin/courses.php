<?php
/**
 * NEEDERS NEST - Admin Course Management API (Admin Role Required)
 * POST /api/admin/courses.php
 */
declare(strict_types=1);

require_once __DIR__ . '/../../includes/helpers.php';
require_once __DIR__ . '/../../includes/session.php';
require_once __DIR__ . '/../../includes/db.php';

$data = require_post_with_csrf();
require_role('admin');

$action = clean_str($data['action'] ?? 'save', 30);

try {
    $pdo = get_db();

    if ($action === 'toggle_availability') {
        $id = (int) ($data['id'] ?? 0);
        if ($id <= 0) {
            json_response(['ok' => false, 'error' => 'Invalid course ID.'], 422);
        }
        $stmt = $pdo->prepare('UPDATE courses SET is_available = IF(is_available = 1, 0, 1) WHERE id = ?');
        $stmt->execute([$id]);
        json_response(['ok' => true, 'message' => 'Course availability updated.']);
    }

    if ($action === 'delete') {
        $id = (int) ($data['id'] ?? 0);
        if ($id <= 0) {
            json_response(['ok' => false, 'error' => 'Invalid course ID.'], 422);
        }
        $stmt = $pdo->prepare('DELETE FROM courses WHERE id = ?');
        $stmt->execute([$id]);
        json_response(['ok' => true, 'message' => 'Course deleted.']);
    }

    // Add or Edit Course
    $id          = (int) ($data['id'] ?? 0);
    $title       = clean_str($data['title'] ?? '', 160);
    $topic       = clean_str($data['topic'] ?? 'General', 80);
    $level       = clean_str($data['level'] ?? '', 20);
    $type        = clean_str($data['type'] ?? '', 10);
    $priceRaw    = preg_replace('/[^0-9.]/', '', (string) ($data['price'] ?? '0'));
    $price       = $type === 'paid' ? (float) ($priceRaw ?: 0) : 0.00;
    $duration    = clean_str($data['duration'] ?? '', 60);
    $desc        = clean_str($data['desc'] ?? '', 1000);
    $isAvailable = !isset($data['available']) || $data['available'] === true || $data['available'] === 'true' || $data['available'] === 1 ? 1 : 0;
    $audience    = is_array($data['audience'] ?? null) ? $data['audience'] : [];
    $validAud    = array_values(array_intersect($audience, ['school', 'adults', 'college']));

    if ($title === '') {
        json_response(['ok' => false, 'error' => 'Course title is required.'], 422);
    }
    if (empty($validAud)) {
        json_response(['ok' => false, 'error' => 'Assign at least one category (School Students or Adults).'], 422);
    }
    if (!in_array($level, ['Beginner', 'Intermediate', 'Advanced'], true)) {
        $level = null;
    }
    if (!in_array($type, ['free', 'paid'], true)) {
        $type = null;
    }

    $pdo->beginTransaction();

    if ($id > 0) {
        $upd = $pdo->prepare(
            'UPDATE courses
             SET title = ?, topic = ?, level = ?, course_type = ?, price = ?, duration = ?, short_description = ?, is_available = ?
             WHERE id = ?'
        );
        $upd->execute([$title, $topic !== '' ? $topic : 'General', $level, $type, $price, $duration !== '' ? $duration : null, $desc !== '' ? $desc : null, $isAvailable, $id]);
        $courseId = $id;
    } else {
        $slugBase = strtolower(trim(preg_replace('/[^a-zA-Z0-9]+/', '-', $title), '-')) ?: 'course';
        $slug = $slugBase . '-' . substr(bin2hex(random_bytes(3)), 0, 5);
        $badgeLabel = $type === 'free' ? 'Free' : ($type === 'paid' ? 'Paid' : null);
        $ins = $pdo->prepare(
            'INSERT INTO courses (slug, title, topic, level, course_type, price, duration, badge_label, short_description, is_available)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $ins->execute([
            $slug,
            $title,
            $topic !== '' ? $topic : 'General',
            $level,
            $type,
            $price,
            $duration !== '' ? $duration : null,
            $badgeLabel,
            $desc !== '' ? $desc : null,
            $isAvailable,
        ]);
        $courseId = (int) $pdo->lastInsertId();
    }

    // Sync course_categories
    $delCat = $pdo->prepare('DELETE FROM course_categories WHERE course_id = ?');
    $delCat->execute([$courseId]);
    $insCat = $pdo->prepare('INSERT INTO course_categories (course_id, category_slug) VALUES (?, ?)');
    foreach ($validAud as $catSlug) {
        $insCat->execute([$courseId, $catSlug]);
    }

    $pdo->commit();
    json_response(['ok' => true, 'course_id' => $courseId, 'message' => 'Course saved successfully!']);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $msg = APP_ENV === 'local' ? $e->getMessage() : 'Failed to save course.';
    json_response(['ok' => false, 'error' => $msg], 500);
}
