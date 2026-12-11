<?php
/**
 * NEEDERS NEST - Student Consultations API (Logged-in Student Only)
 * GET  /api/student/consultations.php
 * POST /api/student/consultations.php (action=cancel)
 */
declare(strict_types=1);

require_once __DIR__ . '/../../includes/helpers.php';
require_once __DIR__ . '/../../includes/session.php';
require_once __DIR__ . '/../../includes/db.php';
require_once __DIR__ . '/../../includes/consultants_schema.php';

$user = require_login();

try {
    $pdo = get_db();
    ensure_consultants_schema($pdo);

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
        $data = require_post_with_csrf();
        $action = clean_str($data['action'] ?? '', 30);
        if ($action !== 'cancel') {
            json_response(['ok' => false, 'error' => 'Unsupported action.'], 400);
        }

        $bookingId = (int) ($data['booking_id'] ?? 0);
        if ($bookingId <= 0) {
            json_response(['ok' => false, 'error' => 'Invalid booking ID.'], 422);
        }

        $pdo->beginTransaction();
        $stmt = $pdo->prepare(
            "SELECT id, student_id, email, availability_id, booking_status
             FROM consultation_bookings
             WHERE id = ?
             FOR UPDATE"
        );
        $stmt->execute([$bookingId]);
        $booking = $stmt->fetch();

        if (!$booking) {
            $pdo->rollBack();
            json_response(['ok' => false, 'error' => 'Booking not found.'], 404);
        }

        $owns = ((int) $booking['student_id'] === (int) $user['id']) ||
                ($booking['student_id'] === null && strcasecmp((string) $booking['email'], (string) $user['email']) === 0);
        if (!$owns) {
            $pdo->rollBack();
            json_response(['ok' => false, 'error' => 'You can only cancel your own bookings.'], 403);
        }
        if (!in_array($booking['booking_status'], ['Pending', 'Confirmed'], true)) {
            $pdo->rollBack();
            json_response(['ok' => false, 'error' => 'This booking can no longer be cancelled.'], 422);
        }

        $upd = $pdo->prepare("UPDATE consultation_bookings SET booking_status = 'Cancelled' WHERE id = ?");
        $upd->execute([$bookingId]);

        if (!empty($booking['availability_id'])) {
            $free = $pdo->prepare("UPDATE consultant_availability SET slot_status = 'available' WHERE id = ?");
            $free->execute([(int) $booking['availability_id']]);
        }

        $pdo->commit();
        json_response(['ok' => true, 'message' => 'Consultation booking cancelled.']);
    }

    // GET: list student's own bookings
    $stmt = $pdo->prepare(
        "SELECT
            b.id,
            b.booking_reference,
            b.consultant_id,
            b.consultation_type,
            b.student_name,
            b.contact_number,
            b.email,
            b.booking_date,
            b.booking_time,
            b.consultation_mode,
            b.requirement,
            b.booking_status,
            b.created_at,
            c.full_name AS consultant_name,
            c.designation AS consultant_designation,
            c.profile_photo AS consultant_photo,
            c.meeting_link,
            cat.category_name,
            (SELECT COUNT(*) FROM consultant_reviews cr WHERE cr.booking_id = b.id) AS has_review
         FROM consultation_bookings b
         INNER JOIN consultants c ON c.id = b.consultant_id
         INNER JOIN consultant_categories cat ON cat.id = c.category_id
         WHERE b.student_id = ? OR (b.student_id IS NULL AND LOWER(b.email) = LOWER(?))
         ORDER BY b.booking_date DESC, b.id DESC"
    );
    $stmt->execute([(int) $user['id'], (string) $user['email']]);
    $rows = $stmt->fetchAll();

    $bookings = array_map(static function (array $r): array {
        $showLink = $r['booking_status'] === 'Confirmed' && $r['consultation_mode'] === 'Online' && !empty($r['meeting_link']);
        return [
            'id'                     => (int) $r['id'],
            'booking_reference'      => $r['booking_reference'],
            'consultant_id'          => (int) $r['consultant_id'],
            'consultant_name'        => $r['consultant_name'],
            'consultant_designation' => $r['consultant_designation'],
            'consultant_photo'       => $r['consultant_photo'] ?? '',
            'category_name'          => $r['category_name'],
            'consultation_type'      => $r['consultation_type'],
            'booking_date'           => $r['booking_date'],
            'booking_time'           => $r['booking_time'],
            'consultation_mode'      => $r['consultation_mode'],
            'requirement'            => $r['requirement'],
            'booking_status'         => $r['booking_status'],
            'meeting_link'           => $showLink ? $r['meeting_link'] : '',
            'has_review'             => ((int) $r['has_review']) > 0,
            'created_at'             => $r['created_at'],
        ];
    }, $rows);

    json_response(['ok' => true, 'bookings' => $bookings]);
} catch (Throwable $e) {
    $msg = APP_ENV === 'local' ? $e->getMessage() : 'Failed to load consultations.';
    json_response(['ok' => false, 'error' => $msg], 500);
}
