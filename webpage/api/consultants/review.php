<?php
/**
 * NEEDERS NEST - Verified Consultant Review Submission API
 * POST /api/consultants/review.php
 */
declare(strict_types=1);

require_once __DIR__ . '/../../includes/helpers.php';
require_once __DIR__ . '/../../includes/session.php';
require_once __DIR__ . '/../../includes/db.php';
require_once __DIR__ . '/../../includes/consultants_schema.php';

$data = require_post_with_csrf();
$user = require_login();

$bookingId  = (int) ($data['booking_id'] ?? 0);
$rating     = (int) ($data['rating'] ?? 0);
$reviewText = clean_str($data['review_text'] ?? '', 1500);

if ($bookingId <= 0 || $rating < 1 || $rating > 5 || $reviewText === '') {
    json_response(['ok' => false, 'error' => 'Valid booking, rating (1-5), and review text are required.'], 422);
}

try {
    $pdo = get_db();
    ensure_consultants_schema($pdo);

    $bStmt = $pdo->prepare(
        "SELECT id, consultant_id, student_id, student_name, email, booking_status
         FROM consultation_bookings
         WHERE id = ?
         LIMIT 1"
    );
    $bStmt->execute([$bookingId]);
    $booking = $bStmt->fetch();

    if (!$booking) {
        json_response(['ok' => false, 'error' => 'Booking not found.'], 404);
    }
    $ownsBooking = ((int) $booking['student_id'] === (int) $user['id']) ||
                   ($booking['student_id'] === null && strcasecmp((string) $booking['email'], (string) $user['email']) === 0);
    if (!$ownsBooking) {
        json_response(['ok' => false, 'error' => 'Unauthorized access to this booking.'], 403);
    }
    if ($booking['booking_status'] !== 'Completed') {
        json_response(['ok' => false, 'error' => 'Reviews can only be submitted after a completed consultation.'], 422);
    }

    $ins = $pdo->prepare(
        "INSERT INTO consultant_reviews (consultant_id, booking_id, student_id, student_name, rating, review_text, status)
         VALUES (?, ?, ?, ?, ?, ?, 'pending')"
    );
    $ins->execute([
        (int) $booking['consultant_id'],
        $bookingId,
        (int) $user['id'],
        $user['full_name'] ?: $booking['student_name'],
        $rating,
        $reviewText,
    ]);

    json_response([
        'ok'      => true,
        'message' => 'Thank you! Your review has been submitted for moderation.',
    ], 201);
} catch (PDOException $e) {
    if ((int) $e->getCode() === 23000) {
        json_response(['ok' => false, 'error' => 'You have already submitted a review for this consultation.'], 409);
    }
    json_response(['ok' => false, 'error' => 'Failed to submit review.'], 500);
}
