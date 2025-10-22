<?php
header('Content-Type: application/json; charset=utf-8');

$requestId = intval($_GET['request_id'] ?? 0);
if ($requestId <= 0) {
    http_response_code(400);
    echo json_encode(['status' => 'not_found']);
    exit;
}

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['status' => 'error']);
    exit;
}
$mysqli->set_charset('utf8mb4');

// Fetch request and any created session
$stmt = $mysqli->prepare('SELECT id, status, approved_session_id FROM session_requests WHERE id = ? LIMIT 1');
$stmt->bind_param('i', $requestId);
$stmt->execute();
$res = $stmt->get_result();
if ($res->num_rows === 0) {
    echo json_encode(['status' => 'not_found']);
    $stmt->close();
    $mysqli->close();
    exit;
}
$req = $res->fetch_assoc();
$stmt->close();

if ($req['status'] === 'pending') {
    echo json_encode(['status' => 'pending']);
    $mysqli->close();
    exit;
}

if ($req['status'] === 'denied') {
    echo json_encode(['status' => 'denied']);
    $mysqli->close();
    exit;
}

// approved -> fetch the session details
if ($req['status'] === 'approved') {
    $sessionId = intval($req['approved_session_id'] ?? 0);
    if ($sessionId > 0) {
        $stmt2 = $mysqli->prepare('SELECT id, end_time FROM sessions WHERE id = ? LIMIT 1');
        $stmt2->bind_param('i', $sessionId);
        $stmt2->execute();
        $res2 = $stmt2->get_result();
        if ($res2->num_rows > 0) {
            $sess = $res2->fetch_assoc();
            echo json_encode([
                'status' => 'approved',
                'session_id' => intval($sess['id']),
                'end_time' => $sess['end_time']
            ]);
            $stmt2->close();
            $mysqli->close();
            exit;
        }
        $stmt2->close();
    }
    // Approved but session record not found yet
    echo json_encode(['status' => 'approved', 'session_id' => null, 'end_time' => null]);
    $mysqli->close();
    exit;
}

echo json_encode(['status' => 'pending']);
$mysqli->close();
?>


