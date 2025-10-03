<?php
require_once 'php/config.php';

$pdo = getDBConnection();

if (!$pdo) {
    die("Database connection failed.");
}

$username = 'admin';
$password = 'admin123';
$hashed_password = password_hash($password, PASSWORD_DEFAULT);

try {
    // Check if admin user already exists
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE username = ? AND role = 'admin'");
    $stmt->execute([$username]);
    $count = $stmt->fetchColumn();

    if ($count == 0) {
        $stmt = $pdo->prepare("INSERT INTO users (username, password, role) VALUES (?, ?, 'admin')");
        $stmt->execute([$username, $hashed_password]);
        echo "Default admin user inserted successfully.\n";
    } else {
        echo "Default admin user already exists.\n";
    }
} catch (PDOException $e) {
    echo "Error inserting admin user: " . $e->getMessage() . "\n";
}
?>

