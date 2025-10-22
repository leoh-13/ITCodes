<?php
header('Content-Type: text/plain; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo 'Method not allowed';
    exit;
}

$first = trim($_POST['first_name'] ?? '');
$last  = trim($_POST['last_name'] ?? '');
$email = trim($_POST['email'] ?? '');
$pass  = $_POST['password'] ?? '';

if ($first === '' || $last === '' || $email === '' || $pass === '') {
    http_response_code(400);
    echo 'Missing fields';
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo 'Invalid email';
    exit;
}

$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo 'DB connection failed';
    exit;
}
$mysqli->set_charset('utf8mb4');

// Check duplicate email
$stmt = $mysqli->prepare('SELECT id FROM students WHERE email = ? LIMIT 1');
if (!$stmt) {
    http_response_code(500);
    echo 'Prepare failed';
    exit;
}
$stmt->bind_param('s', $email);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows > 0) {
    http_response_code(409);
    echo 'Email already exists';
    $stmt->close();
    $mysqli->close();
    exit;
}
$stmt->close();

// Insert new student with approved = 0 (pending)
$hash = password_hash($pass, PASSWORD_DEFAULT);
$approved = 0;
$stmt = $mysqli->prepare(
    'INSERT INTO students (email, password, approved, first_name, last_name, created_at) VALUES (?, ?, ?, ?, ?, NOW())'
);
if (!$stmt) {
    http_response_code(500);
    echo 'Prepare failed';
    $mysqli->close();
    exit;
}
$stmt->bind_param('ssiss', $email, $hash, $approved, $first, $last);
if ($stmt->execute()) {
    echo 'success';
} else {
    // Handle duplicate-key in case of race condition
    if ($mysqli->errno === 1062) {
        http_response_code(409);
        echo 'Email already exists';
    } else {
        http_response_code(500);
        echo 'Insert failed';
    }
}
$stmt->close();
$mysqli->close();
exit;
?>