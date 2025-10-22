<?php
header('Content-Type: application/json');

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    echo json_encode(['success' => false, 'error' => 'Database connection failed']);
    exit;
}
$mysqli->set_charset('utf8mb4');

$sessionId = $_POST['session_id'] ?? '';

if (empty($sessionId)) {
    echo json_encode(['success' => false, 'error' => 'Session ID required']);
    exit;
}

// Get student ID from session
$stmt = $mysqli->prepare('
    SELECT student_id FROM sessions 
    WHERE id = ? AND (end_time IS NULL OR end_time > NOW())
');
$stmt->bind_param('i', $sessionId);
$stmt->execute();
$result = $stmt->get_result();
$session = $result->fetch_assoc();
$stmt->close();

if (!$session) {
    echo json_encode(['success' => false, 'error' => 'Session not found or expired']);
    exit;
}

// Delete only PAST sessions for this student (not the current active session)
$stmt2 = $mysqli->prepare('
    DELETE FROM sessions 
    WHERE student_id = ? 
    AND id != ?
    AND (end_time IS NOT NULL AND end_time < NOW())
');
$stmt2->bind_param('ii', $session['student_id'], $sessionId);
$stmt2->execute();
$stmt2->close();

echo json_encode(['success' => true, 'message' => 'History cleared successfully']);

$mysqli->close();
?>
