<?php
header('Content-Type: application/json; charset=utf-8');

$sessionId = intval($_GET['session_id'] ?? 0);
if ($sessionId <= 0) {
    echo json_encode(['success' => false, 'error' => 'invalid_session']);
    exit;
}

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'db']);
    exit;
}
$mysqli->set_charset('utf8mb4');

$stmt = $mysqli->prepare('SELECT start_time, end_time, computer_id, room FROM sessions WHERE id = ? LIMIT 1');
$stmt->bind_param('i', $sessionId);
$stmt->execute();
$res = $stmt->get_result();

if ($res->num_rows === 0) {
    echo json_encode(['success' => false, 'error' => 'session_not_found']);
    $stmt->close();
    $mysqli->close();
    exit;
}

$session = $res->fetch_assoc();
$stmt->close();

// Calculate duration in minutes
$startTime = new DateTime($session['start_time']);
$endTime = new DateTime($session['end_time']);
$durationMinutes = $startTime->diff($endTime)->i + ($startTime->diff($endTime)->h * 60) + ($startTime->diff($endTime)->days * 24 * 60);

echo json_encode([
    'success' => true,
    'start_time' => $session['start_time'],
    'end_time' => $session['end_time'],
    'duration_minutes' => $durationMinutes,
    'computer_id' => $session['computer_id'],
    'room' => $session['room']
]);

$mysqli->close();
?>
