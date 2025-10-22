<?php
include 'db_connect.php';

$result = $conn->query("SELECT * FROM reports ORDER BY date DESC");

echo '<table border="1" cellpadding="8" style="border-collapse:collapse;width:100%">';
echo '<tr>
        <th>ID</th>
        <th>User ID (Email)</th>
        <th>Report</th>
        <th>Status</th>
        <th>Date</th>
      </tr>';

while ($row = $result->fetch_assoc()) {
    echo '<tr>';
    echo '<td>' . htmlspecialchars($row['id']) . '</td>';
    echo '<td>' . htmlspecialchars($row['user_id']) . '</td>';
    echo '<td>' . nl2br(htmlspecialchars($row['report_text'])) . '</td>';
    echo '<td>' . htmlspecialchars($row['status']) . '</td>';
    echo '<td>' . htmlspecialchars($row['date']) . '</td>';
    echo '</tr>';
}
echo '</table>';

$conn->close();
?>