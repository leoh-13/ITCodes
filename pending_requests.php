<?php
header('Content-Type: application/json; charset=utf-8');
error_reporting(E_ALL);
ini_set('display_errors', 1);

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed: ' . $mysqli->connect_error]);
    exit;
}
$mysqli->set_charset('utf8mb4');

$q = $mysqli->query("SELECT id, first_name, last_name, email, created_at FROM students WHERE approved = 0 ORDER BY created_at DESC");

if (!$q) {
    http_response_code(500);
    echo json_encode(['error' => 'Query failed: ' . $mysqli->error]);
    exit;
}

$rows = [];
while ($r = $q->fetch_assoc()) {
    $rows[] = $r;
}

echo json_encode($rows);
$mysqli->close();
?>