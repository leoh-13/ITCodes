<?php
header('Content-Type: application/json; charset=utf-8');

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['error' => 'db']);
    exit;
}
$mysqli->set_charset('utf8mb4');

$mysqli->begin_transaction();
try {
    // Find expired sessions (end_time <= NOW()) but only if they're actually ended
    $stmt = $mysqli->prepare('SELECT id, computer_id, room FROM sessions WHERE end_time <= NOW() AND end_time IS NOT NULL');
    $stmt->execute();
    $res = $stmt->get_result();
    
    $expiredSessions = [];
    while ($row = $res->fetch_assoc()) {
        $expiredSessions[] = $row;
    }
    $stmt->close();
    
    // Mark computers as available for expired sessions
    foreach ($expiredSessions as $session) {
        $stmt2 = $mysqli->prepare('UPDATE computers SET status = "Available", current_user_id = NULL WHERE id = ? AND room = ?');
        $stmt2->bind_param('ss', $session['computer_id'], $session['room']);
        $stmt2->execute();
        $stmt2->close();
    }
    
    $mysqli->commit();
    echo json_encode(['success' => true, 'cleaned' => count($expiredSessions)]);
} catch (Exception $e) {
    $mysqli->rollback();
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

$mysqli->close();
?>
