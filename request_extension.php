<?php
header('Content-Type: application/json');

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    echo json_encode(['success' => false, 'error' => 'Database connection failed']);
    exit;
}
$mysqli->set_charset('utf8mb4');

$sessionId = $_POST['session_id'] ?? '';
$additionalMinutes = intval($_POST['additional_minutes'] ?? 0);

if (empty($sessionId) || $additionalMinutes <= 0) {
    echo json_encode(['success' => false, 'error' => 'Invalid session or minutes']);
    exit;
}

// Get session info
$stmt = $mysqli->prepare('
    SELECT se.id, se.student_id, se.computer_id, se.room, se.start_time, se.end_time,
           s.first_name, s.last_name
    FROM sessions se
    JOIN students s ON se.student_id = s.id
    WHERE se.id = ? AND (se.end_time IS NULL OR se.end_time > NOW())
');

$stmt->bind_param('i', $sessionId);
$stmt->execute();
$result = $stmt->get_result();

if ($session = $result->fetch_assoc()) {
    // Create extension request
    $stmt2 = $mysqli->prepare('
        INSERT INTO extension_requests (session_id, student_id, computer_id, room, additional_minutes, status, created_at)
        VALUES (?, ?, ?, ?, ?, "pending", NOW())
    ');
    
    $stmt2->bind_param('iissi', 
        $session['id'], 
        $session['student_id'], 
        $session['computer_id'], 
        $session['room'], 
        $additionalMinutes
    );
    
    if ($stmt2->execute()) {
        echo json_encode(['success' => true, 'message' => 'Extension request submitted']);
    } else {
        echo json_encode(['success' => false, 'error' => 'Failed to create request']);
    }
    $stmt2->close();
} else {
    echo json_encode(['success' => false, 'error' => 'Session not found or expired']);
}

$stmt->close();
$mysqli->close();
?>
