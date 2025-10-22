<?php
header('Content-Type: text/plain; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo 'Method not allowed';
    exit;
}

$id = intval($_POST['id'] ?? 0);
if ($id <= 0) {
    http_response_code(400);
    echo 'Invalid id';
    exit;
}

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo 'DB error';
    exit;
}

$stmt = $mysqli->prepare("UPDATE students SET approved = 1 WHERE id = ? LIMIT 1");
$stmt->bind_param('i', $id);
if ($stmt->execute()) {
    echo 'success';
} else {
    http_response_code(500);
    echo 'Update failed';
}
$stmt->close();
$mysqli->close();
exit;
?>