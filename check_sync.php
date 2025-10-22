<?php
$mysqli = new mysqli('localhost', 'root', '', 'comlab_monitoring');
if ($mysqli->connect_errno) {
    echo 'DB Error: ' . $mysqli->connect_error;
    exit;
}
$mysqli->set_charset('utf8mb4');

echo '<h3>Current Database State:</h3>';

// Check computers table
echo '<h4>Computers Table (PC-001):</h4>';
$result = $mysqli->query('SELECT * FROM computers WHERE id = "PC-001"');
while ($row = $result->fetch_assoc()) {
    echo 'PC: ' . $row['id'] . ', Room: ' . $row['room'] . ', Status: ' . $row['status'] . ', User: ' . $row['current_user_id'] . '<br>';
}

// Check recent sessions
echo '<h4>Recent Sessions:</h4>';
$result = $mysqli->query('SELECT id, computer_id, room, start_time, end_time FROM sessions ORDER BY id DESC LIMIT 3');
while ($row = $result->fetch_assoc()) {
    echo 'Session ' . $row['id'] . ': PC ' . $row['computer_id'] . ', Room ' . $row['room'] . ', Start: ' . $row['start_time'] . ', End: ' . $row['end_time'] . '<br>';
}

// Test admin_list_computers.php response
echo '<h4>Admin List Computers Response:</h4>';
$sql = "
    SELECT c.id AS pc_id, c.room, c.status, c.current_user_id,
           s.first_name, s.last_name,
           se.id as session_id, se.end_time
    FROM computers c
    LEFT JOIN students s ON c.current_user_id = s.id
    LEFT JOIN sessions se ON c.id = se.computer_id AND c.room = se.room AND se.end_time IS NULL
    WHERE c.id = 'PC-001'
";

$result = $mysqli->query($sql);
while ($row = $result->fetch_assoc()) {
    $actualStatus = $row['session_id'] ? 'In Use' : $row['status'];
    echo 'PC: ' . $row['pc_id'] . ', Status: ' . $actualStatus . ', User: ' . $row['first_name'] . ' ' . $row['last_name'] . ', Session ID: ' . $row['session_id'] . '<br>';
}

$mysqli->close();
?>
