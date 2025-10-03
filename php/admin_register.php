<?php
require_once 'config.php';

setCORSHeaders();

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

if (!$input || !isset($input['username']) || !isset($input['email']) || !isset($input['password'])) {
    sendResponse(false, 'Username, email, and password are required');
}

$username = sanitizeInput($input['username']);
$email = sanitizeInput($input['email']);
$password = sanitizeInput($input['password']);

if (empty($username) || empty($email) || empty($password)) {
    sendResponse(false, 'Please provide valid data for all fields');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendResponse(false, 'Invalid email format');
}

try {
    $pdo = getDBConnection();
    
    if (!$pdo) {
        sendResponse(false, 'Database connection failed');
    }
    
    // Check if username or email already exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
    $stmt->execute([$username, $email]);
    
    if ($stmt->fetch()) {
        sendResponse(false, 'Username or email already exists');
    }
    
    // Hash the password
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    
    // Insert user
    $stmt = $pdo->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
    $stmt->execute([$username, $email, $hashedPassword]);
    
    sendResponse(true, 'Registration successful');
    
} catch (Exception $e) {
    logError("Registration error: " . $e->getMessage());
    sendResponse(false, 'An error occurred during registration');
}
?>