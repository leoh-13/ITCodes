<?php
header('Content-Type: application/json');

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    echo json_encode(['success' => false, 'error' => 'Database connection failed']);
    exit;
}
$mysqli->set_charset('utf8mb4');

$requestId = $_POST['request_id'] ?? '';

if (empty($requestId)) {
    echo json_encode(['success' => false, 'error' => 'Request ID required']);
    exit;
}

$stmt = $mysqli->prepare('
    UPDATE extension_requests 
    SET status = "denied", processed_at = NOW()
    WHERE id = ? AND status = "pending"
');

$stmt->bind_param('i', $requestId);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode(['success' => true, 'message' => 'Extension denied']);
} else {
    echo json_encode(['success' => false, 'error' => 'Extension request not found or already processed']);
}

$stmt->close();
$mysqli->close();
?>
