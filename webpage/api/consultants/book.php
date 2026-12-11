<?php
/**
 * NEEDERS NEST - Consultation Booking API
 * POST /api/consultants/book.php
 */
declare(strict_types=1);

require_once __DIR__ . '/../../includes/helpers.php';
require_once __DIR__ . '/../../includes/session.php';
require_once __DIR__ . '/../../includes/db.php';
require_once __DIR__ . '/../../includes/consultants_schema.php';

$data = require_post_with_csrf();

$consultantId     = (int) ($data['consultant_id'] ?? 0);
$availabilityId   = (int) ($data['availability_id'] ?? 0);
$consultationType = clean_str($data['consultation_type'] ?? '', 120);
$studentName      = clean_str($data['student_name'] ?? '', 140);
$contactNumber    = clean_str($data['contact_number'] ?? '', 30);
$email            = clean_str($data['email'] ?? '', 190);
$bookingDate      = clean_str($data['booking_date'] ?? '', 20);
$consultationMode = clean_str($data['consultation_mode'] ?? 'Online', 20);
$requirement      = clean_str($data['requirement'] ?? '', 2000);

if ($consultantId <= 0 || $availabilityId <= 0) {
    json_response(['ok' => false, 'error' => 'Please select a consultant and an available time slot.'], 422);
}
if ($consultationType === '' || $studentName === '' || $contactNumber === '' || $email === '' || $bookingDate === '' || $requirement === '') {
    json_response(['ok' => false, 'error' => 'Please fill in all required booking fields.'], 422);
}
if (!validate_email($email)) {
    json_response(['ok' => false, 'error' => 'Please enter a valid email address.'], 422);
}
if (!preg_match('/^[0-9+\-\s()]{7,20}$/', $contactNumber)) {
    json_response(['ok' => false, 'error' => 'Please enter a valid contact number.'], 422);
}
if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $bookingDate) || $bookingDate < date('Y-m-d')) {
    json_response(['ok' => false, 'error' => 'Please select a valid upcoming date.'], 422);
}
if (!in_array($consultationMode, ['Online', 'Offline'], true)) {
    $consultationMode = 'Online';
}

$user = current_user();
$studentId = $user ? (int) $user['id'] : null;

try {
    $pdo = get_db();
    ensure_consultants_schema($pdo);
    $pdo->beginTransaction();

    // Verify consultant is published
    $cStmt = $pdo->prepare("SELECT id, full_name, consultation_modes FROM consultants WHERE id = ? AND status = 'published' LIMIT 1");
    $cStmt->execute([$consultantId]);
    $consultant = $cStmt->fetch();
    if (!$consultant) {
        $pdo->rollBack();
        json_response(['ok' => false, 'error' => 'Selected consultant is not available.'], 404);
    }

    // Lock and validate availability slot
    $sStmt = $pdo->prepare(
        "SELECT id, available_date, start_time, end_time, slot_status
         FROM consultant_availability
         WHERE id = ? AND consultant_id = ?
         FOR UPDATE"
    );
    $sStmt->execute([$availabilityId, $consultantId]);
    $slot = $sStmt->fetch();

    if (!$slot || $slot['available_date'] !== $bookingDate || $slot['slot_status'] !== 'available') {
        $pdo->rollBack();
        json_response(['ok' => false, 'error' => 'This time slot is no longer available. Please choose another slot.'], 409);
    }

    $bookingTime = date('h:i A', strtotime($slot['start_time'])) . ' - ' . date('h:i A', strtotime($slot['end_time']));

    // Double-booking guard on active bookings
    $dupStmt = $pdo->prepare(
        "SELECT id FROM consultation_bookings
         WHERE consultant_id = ? AND booking_date = ? AND booking_time = ? AND booking_status IN ('Pending', 'Confirmed')
         LIMIT 1"
    );
    $dupStmt->execute([$consultantId, $bookingDate, $bookingTime]);
    if ($dupStmt->fetch()) {
        $pdo->rollBack();
        json_response(['ok' => false, 'error' => 'This time slot has already been booked.'], 409);
    }

    $bookingRef = 'NN-CON-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));

    $ins = $pdo->prepare(
        "INSERT INTO consultation_bookings
         (booking_reference, student_id, consultant_id, availability_id, consultation_type, student_name, contact_number, email, booking_date, booking_time, consultation_mode, requirement, booking_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')"
    );
    $ins->execute([
        $bookingRef,
        $studentId,
        $consultantId,
        $availabilityId,
        $consultationType,
        $studentName,
        $contactNumber,
        $email,
        $bookingDate,
        $bookingTime,
        $consultationMode,
        $requirement,
    ]);

    $updSlot = $pdo->prepare("UPDATE consultant_availability SET slot_status = 'booked' WHERE id = ?");
    $updSlot->execute([$availabilityId]);

    $pdo->commit();

    json_response([
        'ok'                => true,
        'booking_reference' => $bookingRef,
        'booking_id'        => (int) $pdo->lastInsertId(),
        'message'           => 'Consultation booked successfully!',
    ], 201);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $msg = APP_ENV === 'local' ? $e->getMessage() : 'Failed to create consultation booking.';
    json_response(['ok' => false, 'error' => $msg], 500);
}
