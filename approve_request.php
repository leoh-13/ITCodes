<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'method']);
    exit;
}

$requestId = intval($_POST['request_id'] ?? 0);
if ($requestId <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'bad_request']);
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
    // Load request
    $stmt = $mysqli->prepare('SELECT sr.id, sr.student_id, sr.computer_id, sr.room, sr.duration_minutes, st.first_name, st.last_name FROM session_requests sr JOIN students st ON st.id = sr.student_id WHERE sr.id = ? AND sr.status = "pending" FOR UPDATE');
    $stmt->bind_param('i', $requestId);
    $stmt->execute();
    $res = $stmt->get_result();
    if ($res->num_rows === 0) {
        throw new Exception('not_found');
    }
    $req = $res->fetch_assoc();
    $stmt->close();

    // Ensure computer is available or in use by same user
    $stmt2 = $mysqli->prepare('SELECT status, current_user_id FROM computers WHERE id = ? AND room = ? FOR UPDATE');
    $stmt2->bind_param('ss', $req['computer_id'], $req['room']);
    $stmt2->execute();
    $res2 = $stmt2->get_result();
    
    if ($res2->num_rows === 0) {
        // Computer doesn't exist, create it
        $stmt2->close();
        $stmt2b = $mysqli->prepare('INSERT INTO computers (id, room, status, current_user_id) VALUES (?, ?, "Available", NULL)');
        $stmt2b->bind_param('ss', $req['computer_id'], $req['room']);
        $stmt2b->execute();
        $stmt2b->close();
        
        // Now get the computer record
        $stmt2c = $mysqli->prepare('SELECT status, current_user_id FROM computers WHERE id = ? AND room = ? FOR UPDATE');
        $stmt2c->bind_param('ss', $req['computer_id'], $req['room']);
        $stmt2c->execute();
        $res2c = $stmt2c->get_result();
        $comp = $res2c->fetch_assoc();
        $stmt2c->close();
    } else {
        $comp = $res2->fetch_assoc();
        $stmt2->close();
    }
    
    if ($comp['status'] === 'In Use' && intval($comp['current_user_id']) !== intval($req['student_id'])) {
        throw new Exception('occupied');
    }

    // Validate duration
    if ($req['duration_minutes'] <= 0) {
        throw new Exception('invalid_duration');
    }
    
    // Create session with proper time calculation
    $stmt3 = $mysqli->prepare('INSERT INTO sessions (student_id, computer_id, room, start_time, end_time) VALUES (?, ?, ?, NOW(), DATE_ADD(NOW(), INTERVAL ? MINUTE))');
    $stmt3->bind_param('issi', $req['student_id'], $req['computer_id'], $req['room'], $req['duration_minutes']);
    $stmt3->execute();
    $sessionId = $stmt3->insert_id;
    $stmt3->close();
    
    // Debug: Verify the session was created correctly
    $debugStmt = $mysqli->prepare('SELECT start_time, end_time FROM sessions WHERE id = ?');
    $debugStmt->bind_param('i', $sessionId);
    $debugStmt->execute();
    $debugRes = $debugStmt->get_result();
    $debugSession = $debugRes->fetch_assoc();
    $debugStmt->close();

    // Update request and computer
    $stmt4 = $mysqli->prepare('UPDATE session_requests SET status = "approved", approved_session_id = ? WHERE id = ?');
    $stmt4->bind_param('ii', $sessionId, $requestId);
    $stmt4->execute();
    $stmt4->close();

    $stmt5 = $mysqli->prepare('UPDATE computers SET status = "In Use", current_user_id = ? WHERE id = ? AND room = ?');
    $stmt5->bind_param('iss', $req['student_id'], $req['computer_id'], $req['room']);
    $stmt5->execute();
    $stmt5->close();

    $mysqli->commit();
    echo json_encode([
        'success' => true, 
        'session_id' => $sessionId,
        'debug' => [
            'start_time' => $debugSession['start_time'],
            'end_time' => $debugSession['end_time'],
            'duration_requested' => $req['duration_minutes']
        ]
    ]);
} catch (Exception $e) {
    $mysqli->rollback();
    $code = $e->getMessage();
    http_response_code(400);
    echo json_encode(['error' => $code]);
}

$mysqli->close();
?>


