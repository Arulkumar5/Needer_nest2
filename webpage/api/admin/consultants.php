<?php
/**
 * NEEDERS NEST - Admin Consultant & Booking Management API (Admin Role Required)
 * GET  /api/admin/consultants.php
 * POST /api/admin/consultants.php
 */
declare(strict_types=1);

require_once __DIR__ . '/../../includes/helpers.php';
require_once __DIR__ . '/../../includes/session.php';
require_once __DIR__ . '/../../includes/db.php';
require_once __DIR__ . '/../../includes/upload.php';
require_once __DIR__ . '/../../includes/consultants_schema.php';

require_role('admin');
$pdo = get_db();
ensure_consultants_schema($pdo);

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
    try {
        $categories = $pdo->query('SELECT id, slug, category_name, description, status FROM consultant_categories ORDER BY id ASC')->fetchAll();

        $consultants = $pdo->query(
            'SELECT c.*, cat.slug AS category_slug, cat.category_name
             FROM consultants c
             INNER JOIN consultant_categories cat ON cat.id = c.category_id
             ORDER BY c.id DESC'
        )->fetchAll();

        $availability = $pdo->query(
            'SELECT a.*, c.full_name AS consultant_name
             FROM consultant_availability a
             INNER JOIN consultants c ON c.id = a.consultant_id
             ORDER BY a.available_date ASC, a.start_time ASC'
        )->fetchAll();

        $bookings = $pdo->query(
            'SELECT b.*, c.full_name AS consultant_name, cat.slug AS category_slug, cat.category_name
             FROM consultation_bookings b
             INNER JOIN consultants c ON c.id = b.consultant_id
             INNER JOIN consultant_categories cat ON cat.id = c.category_id
             ORDER BY b.id DESC'
        )->fetchAll();

        $questions = $pdo->query(
            'SELECT q.*, c.full_name AS consultant_name
             FROM consultant_questions q
             LEFT JOIN consultants c ON c.id = q.consultant_id
             ORDER BY q.id DESC'
        )->fetchAll();

        $reviews = $pdo->query(
            'SELECT r.*, c.full_name AS consultant_name
             FROM consultant_reviews r
             INNER JOIN consultants c ON c.id = r.consultant_id
             ORDER BY r.id DESC'
        )->fetchAll();

        json_response([
            'ok'           => true,
            'categories'   => $categories,
            'consultants'  => $consultants,
            'availability' => $availability,
            'bookings'     => $bookings,
            'questions'    => $questions,
            'reviews'      => $reviews,
        ]);
    } catch (Throwable $e) {
        $msg = APP_ENV === 'local' ? $e->getMessage() : 'Failed to load consultant management data.';
        json_response(['ok' => false, 'error' => $msg], 500);
    }
}

$data = require_post_with_csrf();
$action = clean_str($data['action'] ?? '', 40);

try {
    if ($action === 'save_consultant') {
        $id             = (int) ($data['id'] ?? 0);
        $categoryId     = (int) ($data['category_id'] ?? 0);
        $fullName       = clean_str($data['full_name'] ?? '', 160);
        $designation    = clean_str($data['designation'] ?? '', 160);
        $qualification  = clean_str($data['qualification'] ?? '', 200);
        $experience     = clean_str($data['experience'] ?? '', 120);
        $specialization = clean_str($data['specialization'] ?? '', 1000);
        $languages      = clean_str($data['languages'] ?? '', 200);
        $introduction   = clean_str($data['introduction'] ?? '', 2500);
        $fee            = clean_str($data['consultation_fee'] ?? '', 60);
        $freeInitial    = !empty($data['free_initial_consultation']) && $data['free_initial_consultation'] !== '0' && $data['free_initial_consultation'] !== 'false' ? 1 : 0;
        $modes          = clean_str($data['consultation_modes'] ?? 'online,offline', 30) ?: 'online,offline';
        $meetingLink    = clean_str($data['meeting_link'] ?? '', 255);
        $status         = ($data['status'] ?? 'published') === 'unpublished' ? 'unpublished' : 'published';

        if ($categoryId <= 0 || $fullName === '' || $designation === '') {
            json_response(['ok' => false, 'error' => 'Category, full name, and designation are required.'], 422);
        }

        $photoPath = null;
        if (!empty($_FILES['profile_photo']) && ($_FILES['profile_photo']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            $saved = validate_and_save_upload($_FILES['profile_photo'], 'consultants', 5242880);
            if (!$saved['ok']) {
                json_response(['ok' => false, 'error' => $saved['error']], 422);
            }
            $photoPath = $saved['path'];
        }

        if ($id > 0) {
            if ($photoPath !== null) {
                $stmt = $pdo->prepare(
                    'UPDATE consultants
                     SET category_id = ?, full_name = ?, designation = ?, qualification = ?, experience = ?, specialization = ?, languages = ?, profile_photo = ?, introduction = ?, consultation_fee = ?, free_initial_consultation = ?, consultation_modes = ?, meeting_link = ?, status = ?
                     WHERE id = ?'
                );
                $stmt->execute([
                    $categoryId, $fullName, $designation,
                    $qualification ?: null, $experience ?: null, $specialization ?: null, $languages ?: null,
                    $photoPath, $introduction ?: null, $fee ?: null, $freeInitial, $modes, $meetingLink ?: null, $status, $id,
                ]);
            } else {
                $stmt = $pdo->prepare(
                    'UPDATE consultants
                     SET category_id = ?, full_name = ?, designation = ?, qualification = ?, experience = ?, specialization = ?, languages = ?, introduction = ?, consultation_fee = ?, free_initial_consultation = ?, consultation_modes = ?, meeting_link = ?, status = ?
                     WHERE id = ?'
                );
                $stmt->execute([
                    $categoryId, $fullName, $designation,
                    $qualification ?: null, $experience ?: null, $specialization ?: null, $languages ?: null,
                    $introduction ?: null, $fee ?: null, $freeInitial, $modes, $meetingLink ?: null, $status, $id,
                ]);
            }
            json_response(['ok' => true, 'message' => 'Consultant updated successfully!']);
        } else {
            $stmt = $pdo->prepare(
                'INSERT INTO consultants
                 (category_id, full_name, designation, qualification, experience, specialization, languages, profile_photo, introduction, consultation_fee, free_initial_consultation, consultation_modes, meeting_link, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $categoryId, $fullName, $designation,
                $qualification ?: null, $experience ?: null, $specialization ?: null, $languages ?: null,
                $photoPath, $introduction ?: null, $fee ?: null, $freeInitial, $modes, $meetingLink ?: null, $status,
            ]);
            json_response(['ok' => true, 'id' => (int) $pdo->lastInsertId(), 'message' => 'Consultant added successfully!'], 201);
        }
    }

    if ($action === 'toggle_consultant_status') {
        $id = (int) ($data['id'] ?? 0);
        if ($id <= 0) {
            json_response(['ok' => false, 'error' => 'Invalid consultant ID.'], 422);
        }
        $pdo->prepare("UPDATE consultants SET status = IF(status = 'published', 'unpublished', 'published') WHERE id = ?")->execute([$id]);
        json_response(['ok' => true, 'message' => 'Consultant status updated.']);
    }

    if ($action === 'delete_consultant') {
        $id = (int) ($data['id'] ?? 0);
        if ($id <= 0) {
            json_response(['ok' => false, 'error' => 'Invalid consultant ID.'], 422);
        }
        $pdo->prepare('DELETE FROM consultants WHERE id = ?')->execute([$id]);
        json_response(['ok' => true, 'message' => 'Consultant deleted.']);
    }

    if ($action === 'add_slot') {
        $consultantId = (int) ($data['consultant_id'] ?? 0);
        $availDate    = clean_str($data['available_date'] ?? '', 20);
        $startTime    = clean_str($data['start_time'] ?? '', 10);
        $endTime      = clean_str($data['end_time'] ?? '', 10);

        if ($consultantId <= 0 || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $availDate) || $startTime === '' || $endTime === '') {
            json_response(['ok' => false, 'error' => 'Consultant, date, start time, and end time are required.'], 422);
        }
        if ($endTime <= $startTime) {
            json_response(['ok' => false, 'error' => 'End time must be after start time.'], 422);
        }
        $stmt = $pdo->prepare(
            "INSERT INTO consultant_availability (consultant_id, available_date, start_time, end_time, slot_status)
             VALUES (?, ?, ?, ?, 'available')"
        );
        $stmt->execute([$consultantId, $availDate, $startTime, $endTime]);
        json_response(['ok' => true, 'message' => 'Availability slot added!'], 201);
    }

    if ($action === 'delete_slot') {
        $id = (int) ($data['id'] ?? 0);
        if ($id <= 0) {
            json_response(['ok' => false, 'error' => 'Invalid slot ID.'], 422);
        }
        $pdo->prepare('DELETE FROM consultant_availability WHERE id = ?')->execute([$id]);
        json_response(['ok' => true, 'message' => 'Time slot removed.']);
    }

    if ($action === 'update_booking_status') {
        $bookingId = (int) ($data['id'] ?? 0);
        $newStatus = clean_str($data['booking_status'] ?? '', 20);
        if ($bookingId <= 0 || !in_array($newStatus, ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected'], true)) {
            json_response(['ok' => false, 'error' => 'Invalid booking ID or status.'], 422);
        }

        $pdo->beginTransaction();
        $bStmt = $pdo->prepare('SELECT id, availability_id FROM consultation_bookings WHERE id = ? FOR UPDATE');
        $bStmt->execute([$bookingId]);
        $b = $bStmt->fetch();
        if (!$b) {
            $pdo->rollBack();
            json_response(['ok' => false, 'error' => 'Booking not found.'], 404);
        }

        $pdo->prepare('UPDATE consultation_bookings SET booking_status = ? WHERE id = ?')->execute([$newStatus, $bookingId]);

        if (!empty($b['availability_id'])) {
            if (in_array($newStatus, ['Cancelled', 'Rejected'], true)) {
                $pdo->prepare("UPDATE consultant_availability SET slot_status = 'available' WHERE id = ?")->execute([(int) $b['availability_id']]);
            } elseif (in_array($newStatus, ['Pending', 'Confirmed'], true)) {
                $pdo->prepare("UPDATE consultant_availability SET slot_status = 'booked' WHERE id = ?")->execute([(int) $b['availability_id']]);
            }
        }
        $pdo->commit();
        json_response(['ok' => true, 'message' => "Booking marked as $newStatus."]);
    }

    if ($action === 'reply_question') {
        $qId   = (int) ($data['id'] ?? 0);
        $reply = clean_str($data['admin_reply'] ?? '', 2000);
        $st    = clean_str($data['status'] ?? 'answered', 20);
        if ($qId <= 0 || !in_array($st, ['pending', 'answered', 'archived'], true)) {
            json_response(['ok' => false, 'error' => 'Invalid question ID or status.'], 422);
        }
        $pdo->prepare('UPDATE consultant_questions SET admin_reply = ?, status = ? WHERE id = ?')->execute([$reply ?: null, $st, $qId]);
        json_response(['ok' => true, 'message' => 'Question updated.']);
    }

    if ($action === 'moderate_review') {
        $rId = (int) ($data['id'] ?? 0);
        $st  = clean_str($data['status'] ?? '', 20);
        if ($rId <= 0 || !in_array($st, ['approved', 'rejected', 'pending'], true)) {
            json_response(['ok' => false, 'error' => 'Invalid review ID or status.'], 422);
        }
        $pdo->prepare('UPDATE consultant_reviews SET status = ? WHERE id = ?')->execute([$st, $rId]);
        json_response(['ok' => true, 'message' => "Review marked as $st."]);
    }

    json_response(['ok' => false, 'error' => 'Unsupported action.'], 400);
} catch (PDOException $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if ((int) $e->getCode() === 23000) {
        json_response(['ok' => false, 'error' => 'Duplicate entry or constraint error.'], 409);
    }
    $msg = APP_ENV === 'local' ? $e->getMessage() : 'Operation failed.';
    json_response(['ok' => false, 'error' => $msg], 500);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $msg = APP_ENV === 'local' ? $e->getMessage() : 'Operation failed.';
    json_response(['ok' => false, 'error' => $msg], 500);
}
