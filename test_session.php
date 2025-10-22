<?php
// Test script to check session status
$sessionId = $_GET['session_id'] ?? '';

if (empty($sessionId)) {
    echo "Please provide a session_id parameter\n";
    exit;
}

echo "Testing session ID: $sessionId\n\n";

// Test the check_session_status.php endpoint
$url = "http://localhost/LAB_314/check_session_status.php?session_id=" . urlencode($sessionId);
echo "Testing URL: $url\n";

$response = file_get_contents($url);
echo "Response: $response\n\n";

// Also check database directly
$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    echo 'DB Error: ' . $mysqli->connect_error;
    exit;
}
$mysqli->set_charset('utf8mb4');

$stmt = $mysqli->prepare('SELECT id, start_time, end_time FROM sessions WHERE id = ? LIMIT 1');
$stmt->bind_param('i', $sessionId);
$stmt->execute();
$res = $stmt->get_result();

if ($res->num_rows === 0) {
    echo "Session not found in database\n";
} else {
    $row = $res->fetch_assoc();
    echo "Database session data:\n";
    echo "ID: " . $row['id'] . "\n";
    echo "Start: " . $row['start_time'] . "\n";
    echo "End: " . $row['end_time'] . "\n";
    
    // Check time comparison
    $now = new DateTime();
    $endTime = new DateTime($row['end_time']);
    echo "Current time: " . $now->format('Y-m-d H:i:s') . "\n";
    echo "End time: " . $endTime->format('Y-m-d H:i:s') . "\n";
    echo "Is end time > now? " . ($endTime > $now ? 'YES' : 'NO') . "\n";
    echo "Time difference: " . ($endTime->getTimestamp() - $now->getTimestamp()) . " seconds\n";
}

$stmt->close();
$mysqli->close();
?>
