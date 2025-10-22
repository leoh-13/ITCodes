<?php
header('Content-Type: application/json');

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    echo json_encode(['error' => 'db']);
    exit;
}
$mysqli->set_charset('utf8mb4');

$sql = "
    SELECT se.id as session_id, se.computer_id as pc_id, se.room, se.start_time, se.end_time,
           CONCAT(s.first_name, ' ', s.last_name) as student_name
    FROM sessions se
    JOIN students s ON se.student_id = s.id
    WHERE se.end_time IS NULL OR se.end_time > NOW()
    ORDER BY se.start_time DESC
";

$res = $mysqli->query($sql);
$rows = [];
while ($r = $res->fetch_assoc()) {
    $rows[] = [
        'session_id' => $r['session_id'],
        'pc_id' => $r['pc_id'],
        'room' => $r['room'],
        'start_time' => $r['start_time'],
        'end_time' => $r['end_time'],
        'student_name' => $r['student_name']
    ];
}

echo json_encode($rows);
$mysqli->close();
?>
