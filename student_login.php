<?php
header('Content-Type: application/json; charset=utf-8');
session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';
$pc_id = trim($_POST['pc_id'] ?? '');
$room = trim($_POST['room'] ?? '');

if ($email === '' || $password === '' || $pc_id === '' || $room === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields']);
    exit;
}

// Database connection
$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}
$mysqli->set_charset('utf8mb4');

// Check if student exists and is approved
$stmt = $mysqli->prepare('SELECT id, email, password, first_name, last_name, approved FROM students WHERE email = ? LIMIT 1');
$stmt->bind_param('s', $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(['error' => 'Invalid email or password']);
    $stmt->close();
    $mysqli->close();
    exit;
}

$student = $result->fetch_assoc();
$stmt->close();

// Verify password
if (!password_verify($password, $student['password'])) {
    echo json_encode(['error' => 'Invalid email or password']);
    $mysqli->close();
    exit;
}

// Note: We no longer block unapproved accounts here.
// They can submit a session request and the admin will approve/deny in Pending Requests.

// Check if PC is available
$stmt = $mysqli->prepare('SELECT status, current_user_id FROM computers WHERE id = ? AND room = ? LIMIT 1');
$stmt->bind_param('ss', $pc_id, $room);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    // Computer doesn't exist in database, create it
    $stmt2 = $mysqli->prepare('INSERT INTO computers (id, room, status) VALUES (?, ?, "Available")');
    $stmt2->bind_param('ss', $pc_id, $room);
    $stmt2->execute();
    $stmt2->close();
} else {
    $computer = $result->fetch_assoc();
    if ($computer['status'] === 'In Use' && $computer['current_user_id'] != $student['id']) {
        echo json_encode(['error' => 'This computer is currently in use by another student']);
        $stmt->close();
        $mysqli->close();
        exit;
    }
}
$stmt->close();

// Create or update computer record to lock it for this user when approved later
// Ensure computer exists
$stmtC = $mysqli->prepare('INSERT INTO computers (id, room, status) VALUES (?, ?, "Available") ON DUPLICATE KEY UPDATE room = VALUES(room)');
$stmtC->bind_param('ss', $pc_id, $room);
$stmtC->execute();
$stmtC->close();

// Create session request (pending admin approval)
$duration = 60; // Default 60 minutes
$stmt = $mysqli->prepare('INSERT INTO session_requests (student_id, computer_id, room, duration_minutes, status) VALUES (?, ?, ?, ?, "pending")');
$stmt->bind_param('issi', $student['id'], $pc_id, $room, $duration);

if ($stmt->execute()) {
    $request_id = $mysqli->insert_id;
    
    // Set session data
    $_SESSION['student_id'] = $student['id'];
    $_SESSION['email'] = $student['email'];
    $_SESSION['request_id'] = $request_id;
    
    echo json_encode([
        'success' => true,
        'request_id' => $request_id,
        'student_name' => $student['first_name'] . ' ' . $student['last_name'],
        'message' => 'Login request sent. Waiting for admin approval...'
    ]);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to create session request']);
}

$stmt->close();
$mysqli->close();
?>