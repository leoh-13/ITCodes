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

// Get student info from session
$stmt = $mysqli->prepare('
    SELECT s.id, s.first_name, s.last_name, s.email
    FROM sessions se
    JOIN students s ON se.student_id = s.id
    WHERE se.id = ? AND (se.end_time IS NULL OR se.end_time > NOW())
');

$stmt->bind_param('i', $sessionId);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    echo json_encode([
        'success' => true,
        'student' => [
            'id' => $row['id'],
            'first_name' => $row['first_name'],
            'last_name' => $row['last_name'],
            'email' => $row['email']
        ]
    ]);
} else {
    echo json_encode(['success' => false, 'error' => 'Session not found or expired']);
}

$stmt->close();
$mysqli->close();
?>
