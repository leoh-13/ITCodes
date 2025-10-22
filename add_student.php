<?php
// Database connection
$conn = new mysqli("localhost", "root", "", "comlab_monitoring");
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Get POST data
$first_name = $_POST['first_name'] ?? '';
$last_name = $_POST['last_name'] ?? '';
$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

// Check if email already exists
$stmt = $conn->prepare("SELECT * FROM students WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if($result->num_rows > 0){
    echo "Email already exists!";
} else {
    $hashed_password = password_hash($password, PASSWORD_DEFAULT);
    $insert = $conn->prepare("INSERT INTO students (first_name, last_name, email, password, approved) VALUES (?, ?, ?, ?, 0)");
    $insert->bind_param("ssss", $first_name, $last_name, $email, $hashed_password);

    if($insert->execute()){
        echo "Student added successfully!";
    } else {
        echo "Failed to add student.";
    }
    $insert->close();
}

$stmt->close();
$conn->close();
?>
