<?php
header('Content-Type: application/json');

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    echo json_encode(['success' => false, 'error' => 'Database connection failed']);
    exit;
}
$mysqli->set_charset('utf8mb4');

// Find computers that should be "Available" but are still marked as "In Use"
$sql = "
    SELECT c.id, c.room, c.status, c.current_user_id
    FROM computers c
    WHERE c.status = 'In Use' 
    AND NOT EXISTS (
        SELECT 1 FROM sessions s 
        WHERE s.computer_id = c.id 
        AND s.room = c.room 
        AND (s.end_time IS NULL OR s.end_time > NOW())
    )
";

$res = $mysqli->query($sql);
$updated = 0;

while ($row = $res->fetch_assoc()) {
    // Update computer to Available
    $stmt = $mysqli->prepare('
        UPDATE computers 
        SET status = "Available", current_user_id = NULL 
        WHERE id = ? AND room = ?
    ');
    $stmt->bind_param('ss', $row['id'], $row['room']);
    $stmt->execute();
    $stmt->close();
    $updated++;
}

echo json_encode(['success' => true, 'updated' => $updated]);
$mysqli->close();
?>

