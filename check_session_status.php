<?php
header('Content-Type: application/json; charset=utf-8');

$sessionId = intval($_GET['session_id'] ?? 0);
if ($sessionId <= 0) {
    echo json_encode(['status' => 'invalid']);
    exit;
}

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['status' => 'error']);
    exit;
}
$mysqli->set_charset('utf8mb4');

$stmt = $mysqli->prepare('SELECT end_time FROM sessions WHERE id = ? LIMIT 1');
$stmt->bind_param('i', $sessionId);
$stmt->execute();
$res = $stmt->get_result();
if ($res->num_rows === 0) {
    echo json_encode(['status' => 'not_found']);
    $stmt->close();
    $mysqli->close();
    exit;
}
$row = $res->fetch_assoc();
$stmt->close();

// Check if session is still active using proper DateTime comparison
$now = new DateTime();
$endTime = new DateTime($row['end_time']);

// Debug logging
error_log("Session $sessionId: Current time: " . $now->format('Y-m-d H:i:s') . ", End time: " . $endTime->format('Y-m-d H:i:s') . ", Is active: " . ($endTime > $now ? 'YES' : 'NO'));

if (is_null($row['end_time']) || $endTime > $now) {
    echo json_encode(['status' => 'active']);
} else {
    echo json_encode(['status' => 'ended']);
}

$mysqli->close();
?>


