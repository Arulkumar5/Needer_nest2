<?php
/**
 * NEEDERS NEST - Ask a Consultant API
 * POST /api/consultants/ask.php
 */
declare(strict_types=1);

require_once __DIR__ . '/../../includes/helpers.php';
require_once __DIR__ . '/../../includes/session.php';
require_once __DIR__ . '/../../includes/db.php';
require_once __DIR__ . '/../../includes/consultants_schema.php';

$data = require_post_with_csrf();

$consultantId = (int) ($data['consultant_id'] ?? 0) ?: null;
$studentName  = clean_str($data['student_name'] ?? '', 140);
$email        = clean_str($data['email'] ?? '', 190);
$question     = clean_str($data['question'] ?? '', 2000);

if ($studentName === '' || $email === '' || $question === '') {
    json_response(['ok' => false, 'error' => 'Name, email, and question are required.'], 422);
}
if (!validate_email($email)) {
    json_response(['ok' => false, 'error' => 'Please enter a valid email address.'], 422);
}

$user = current_user();
$studentId = $user ? (int) $user['id'] : null;

try {
    $pdo = get_db();
    ensure_consultants_schema($pdo);

    $stmt = $pdo->prepare(
        "INSERT INTO consultant_questions (consultant_id, student_id, student_name, email, question, status)
         VALUES (?, ?, ?, ?, ?, 'pending')"
    );
    $stmt->execute([$consultantId, $studentId, $studentName, $email, $question]);

    json_response([
        'ok'      => true,
        'message' => 'Your question has been submitted to our consultant team.',
    ], 201);
} catch (Throwable $e) {
    $msg = APP_ENV === 'local' ? $e->getMessage() : 'Failed to submit question.';
    json_response(['ok' => false, 'error' => $msg], 500);
}
