<?php
include 'db_connect.php';

$pc_number = trim($_POST['pc_number'] ?? '');
$room = trim($_POST['room'] ?? '');
$status = trim($_POST['status'] ?? '');

if (empty($pc_number) || empty($room) || empty($status)) {
    echo "Please fill in all fields.";
    exit;
}

$stmt = $conn->prepare("INSERT INTO computers (pc_number, room, status) VALUES (?, ?, ?)");
$stmt->bind_param("sss", $pc_number, $room, $status);

if ($stmt->execute()) {
    echo "success";
} else {
    echo "Error: " . $stmt->error;
}
$stmt->close();
$conn->close();
?>