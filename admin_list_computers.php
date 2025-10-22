<?php
header('Content-Type: application/json; charset=utf-8');

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['error' => 'db']);
    exit;
}
$mysqli->set_charset('utf8mb4');

$sql = "
    SELECT c.id AS pc_id, c.room, c.status, c.current_user_id,
           s.first_name, s.last_name
    FROM computers c
    LEFT JOIN students s ON c.current_user_id = s.id
    ORDER BY c.room, c.id
";

$res = $mysqli->query($sql);
$rows = [];
while ($r = $res->fetch_assoc()) {
    $rows[] = [
        'pc_id' => $r['pc_id'],
        'room' => $r['room'],
        'status' => $r['status'],
        'user_name' => ($r['first_name'] || $r['last_name']) ? trim($r['first_name'] . ' ' . $r['last_name']) : null,
    ];
}

echo json_encode($rows);
$mysqli->close();
?>


