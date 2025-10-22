<?php
header('Content-Type: application/json');

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    echo json_encode(['success' => false, 'error' => 'Database connection failed']);
    exit;
}
$mysqli->set_charset('utf8mb4');

$sessionId = $_GET['session_id'] ?? '';

if (empty($sessionId)) {
    echo json_encode(['success' => false, 'error' => 'Session ID required']);
    exit;
}

// Get student's history from sessions
$stmt = $mysqli->prepare('
    SELECT se.computer_id, se.room, se.start_time, se.end_time,
           TIMESTAMPDIFF(MINUTE, se.start_time, COALESCE(se.end_time, NOW())) as duration_minutes
    FROM sessions se
    WHERE se.student_id = (
        SELECT student_id FROM sessions WHERE id = ? AND (end_time IS NULL OR end_time > NOW())
    )
    ORDER BY se.start_time DESC
    LIMIT 50
');

$stmt->bind_param('i', $sessionId);
$stmt->execute();
$result = $stmt->get_result();

$history = [];
while ($row = $result->fetch_assoc()) {
    $history[] = [
        'computer_id' => $row['computer_id'],
        'room' => $row['room'],
        'start_time' => $row['start_time'],
        'end_time' => $row['end_time'],
        'duration' => $row['duration_minutes'] . ' mins',
        'date' => date('Y-m-d', strtotime($row['start_time']))
    ];
}

echo json_encode(['success' => true, 'history' => $history]);

$stmt->close();
$mysqli->close();
?>
