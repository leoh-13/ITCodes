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

$mysqli->begin_transaction();

try {
    // Get extension request details
    $stmt = $mysqli->prepare('
        SELECT er.session_id, er.additional_minutes, er.computer_id, er.room
        FROM extension_requests er
        WHERE er.id = ? AND er.status = "pending"
    ');
    $stmt->bind_param('i', $requestId);
    $stmt->execute();
    $result = $stmt->get_result();
    $request = $result->fetch_assoc();
    $stmt->close();
    
    if (!$request) {
        throw new Exception('Extension request not found or already processed');
    }
    
    // Update session end time
    $stmt2 = $mysqli->prepare('
        UPDATE sessions 
        SET end_time = DATE_ADD(end_time, INTERVAL ? MINUTE)
        WHERE id = ?
    ');
    $stmt2->bind_param('ii', $request['additional_minutes'], $request['session_id']);
    $stmt2->execute();
    $stmt2->close();
    
    // Mark extension request as approved
    $stmt3 = $mysqli->prepare('
        UPDATE extension_requests 
        SET status = "approved", processed_at = NOW()
        WHERE id = ?
    ');
    $stmt3->bind_param('i', $requestId);
    $stmt3->execute();
    $stmt3->close();
    
    $mysqli->commit();
    echo json_encode(['success' => true, 'message' => 'Extension approved']);
    
} catch (Exception $e) {
    $mysqli->rollback();
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}

$mysqli->close();
?>
