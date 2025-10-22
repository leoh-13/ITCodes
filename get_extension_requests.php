<?php
header('Content-Type: application/json');

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    echo json_encode(['success' => false, 'error' => 'Database connection failed']);
    exit;
}
$mysqli->set_charset('utf8mb4');

$sql = "
    SELECT er.id, er.session_id, er.computer_id, er.room, er.additional_minutes, 
           er.status, er.created_at,
           s.first_name, s.last_name, s.email
    FROM extension_requests er
    JOIN students s ON er.student_id = s.id
    WHERE er.status = 'pending'
    ORDER BY er.created_at ASC
";

$res = $mysqli->query($sql);
$rows = [];
while ($r = $res->fetch_assoc()) {
    $rows[] = [
        'id' => $r['id'],
        'session_id' => $r['session_id'],
        'computer_id' => $r['computer_id'],
        'room' => $r['room'],
        'additional_minutes' => $r['additional_minutes'],
        'status' => $r['status'],
        'created_at' => $r['created_at'],
        'student_name' => $r['first_name'] . ' ' . $r['last_name'],
        'email' => $r['email']
    ];
}

echo json_encode($rows);
$mysqli->close();
?>
