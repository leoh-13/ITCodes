<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'method']);
    exit;
}

$pcId = trim($_POST['pc_id'] ?? '');
$room = trim($_POST['room'] ?? '');
if ($pcId === '' || $room === '') {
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

// Mark computer available and close active session if any
$mysqli->begin_transaction();
try {
    // Find active session on this computer (end_time null or > now)
    $stmt = $mysqli->prepare('SELECT id FROM sessions WHERE computer_id = ? AND room = ? AND (end_time IS NULL OR end_time > NOW()) ORDER BY id DESC LIMIT 1');
    $stmt->bind_param('ss', $pcId, $room);
    $stmt->execute();
    $res = $stmt->get_result();
    if ($row = $res->fetch_assoc()) {
        $sid = (int)$row['id'];
        $stmt2 = $mysqli->prepare('UPDATE sessions SET end_time = NOW() WHERE id = ?');
        $stmt2->bind_param('i', $sid);
        $stmt2->execute();
        $stmt2->close();
    }
    $stmt->close();

    // Update computer status
    $stmt3 = $mysqli->prepare('UPDATE computers SET status = "Available", current_user_id = NULL WHERE id = ? AND room = ?');
    $stmt3->bind_param('ss', $pcId, $room);
    $stmt3->execute();
    $stmt3->close();

    $mysqli->commit();
    echo json_encode(['success' => true]);
} catch (Throwable $e) {
    $mysqli->rollback();
    http_response_code(500);
    echo json_encode(['error' => 'tx']);
}

$mysqli->close();
?>


