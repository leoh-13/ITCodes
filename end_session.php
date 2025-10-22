<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'method']);
    exit;
}

$sessionId = intval($_POST['session_id'] ?? 0);
if ($sessionId <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'invalid_session']);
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
    // Get session info to find computer
    $stmt = $mysqli->prepare('SELECT computer_id, room FROM sessions WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $sessionId);
    $stmt->execute();
    $res = $stmt->get_result();
    
    if ($res->num_rows === 0) {
        throw new Exception('session_not_found');
    }
    
    $session = $res->fetch_assoc();
    $pcId = $session['computer_id'];
    $room = $session['room'];
    $stmt->close();
    
    // End the session
    $stmt2 = $mysqli->prepare('UPDATE sessions SET end_time = NOW() WHERE id = ?');
    $stmt2->bind_param('i', $sessionId);
    $stmt2->execute();
    $stmt2->close();
    
    // Mark computer as available
    $stmt3 = $mysqli->prepare('UPDATE computers SET status = "Available", current_user_id = NULL WHERE id = ? AND room = ?');
    $stmt3->bind_param('ss', $pcId, $room);
    $stmt3->execute();
    $stmt3->close();
    
    $mysqli->commit();
    echo json_encode(['success' => true, 'message' => 'Session ended successfully']);
} catch (Exception $e) {
    $mysqli->rollback();
    http_response_code(400);
    echo json_encode(['error' => $e->getMessage()]);
}

$mysqli->close();
?>
