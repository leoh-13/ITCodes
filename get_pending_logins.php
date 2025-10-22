<?php
header('Content-Type: application/json; charset=utf-8');

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode([]);
    exit;
}
$mysqli->set_charset('utf8mb4');

// Get all pending login requests
$query = "
    SELECT 
        sr.id,
        sr.computer_id,
        sr.room,
        sr.duration_minutes,
        sr.created_at,
        s.first_name,
        s.last_name,
        s.email,
        s.id as student_id
    FROM session_requests sr
    JOIN students s ON sr.student_id = s.id
    WHERE sr.status = 'pending'
    ORDER BY sr.created_at ASC
";

$result = $mysqli->query($query);
$requests = [];

while ($row = $result->fetch_assoc()) {
    $requests[] = $row;
}

echo json_encode($requests);
$mysqli->close();
?>