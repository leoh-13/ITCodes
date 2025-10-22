<?php
// Database connection
$conn = new mysqli("localhost", "root", "", "comlab_monitoring");
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// ------------------- SAMPLE STUDENT -------------------
// Cedric Coste
$sample_email = "cedric@gmail.com";
$sample_password_plain = "cedric123";
$sample_firstname = "Cedric";
$sample_lastname = "Coste";
$sample_approved = 0; // pending approval

// Check if Cedric exists
$check = $conn->prepare("SELECT * FROM students WHERE email = ?");
$check->bind_param("s", $sample_email);
$check->execute();
$checkResult = $check->get_result();

if($checkResult->num_rows === 0){
    // Insert Cedric with hashed password
    $hashed_password = password_hash($sample_password_plain, PASSWORD_DEFAULT);
    $insert = $conn->prepare("INSERT INTO students (first_name, last_name, email, password, approved) VALUES (?, ?, ?, ?, ?)");
    $insert->bind_param("ssssi", $sample_firstname, $sample_lastname, $sample_email, $hashed_password, $sample_approved);
    $insert->execute();
    $insert->close();
}
$check->close();
// -------------------------------------------------------

// Get POST data
$email = $_POST['user_id'] ?? '';
$password = $_POST['user_password'] ?? '';

// Query student
$stmt = $conn->prepare("SELECT * FROM students WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if($result->num_rows === 0){
    echo "Wrong ID or Password!";
} else {
    $student = $result->fetch_assoc();
    if(password_verify($password, $student['password'])){
        if($student['approved'] == 0){
            echo "pending"; // pending admin approval
        } else {
            echo "success|" . $student['first_name'];
        }
    } else {
        echo "Wrong ID or Password!";
    }
}

$stmt->close();
$conn->close();
?>
