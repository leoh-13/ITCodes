<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'method']);
    exit;
}

$pcId = trim($_POST['pc_id'] ?? '');
$room = trim($_POST['room'] ?? '');
$duration = intval($_POST['duration'] ?? 0);

if ($pcId === '' || $room === '' || $duration < 1) {
    http_response_code(400);
    echo json_encode(['error' => 'missing']);
    exit;
}

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['error' => 'db']);
    exit;
}
$mysqli->set_charset('utf8mb4');

$mysqli->begin_transaction();
try {
    // Find active session on this computer
    $stmt = $mysqli->prepare('SELECT id FROM sessions WHERE computer_id = ? AND room = ? AND (end_time IS NULL OR end_time > NOW()) ORDER BY id DESC LIMIT 1');
    $stmt->bind_param('ss', $pcId, $room);
    $stmt->execute();
    $res = $stmt->get_result();
    
    if ($res->num_rows === 0) {
        throw new Exception('no_active_session');
    }
    
    $session = $res->fetch_assoc();
    $sessionId = $session['id'];
    $stmt->close();
    
    // Update session end time based on new duration
    $stmt2 = $mysqli->prepare('UPDATE sessions SET end_time = DATE_ADD(start_time, INTERVAL ? MINUTE) WHERE id = ?');
    $stmt2->bind_param('ii', $duration, $sessionId);
    $stmt2->execute();
    $stmt2->close();
    
    // Ensure computer status remains "In Use" and get the student ID
    $stmt3 = $mysqli->prepare('SELECT student_id FROM sessions WHERE id = ?');
    $stmt3->bind_param('i', $sessionId);
    $stmt3->execute();
    $studentRes = $stmt3->get_result();
    $studentData = $studentRes->fetch_assoc();
    $stmt3->close();
    
    if ($studentData) {
        $stmt4 = $mysqli->prepare('UPDATE computers SET status = "In Use", current_user_id = ? WHERE id = ? AND room = ?');
        $stmt4->bind_param('iss', $studentData['student_id'], $pcId, $room);
        $stmt4->execute();
        $stmt4->close();
    }
    
    $mysqli->commit();
    echo json_encode(['success' => true, 'new_duration' => $duration]);
} catch (Exception $e) {
    $mysqli->rollback();
    $code = $e->getMessage();
    http_response_code(400);
    echo json_encode(['error' => $code]);
}

$mysqli->close();
?>
