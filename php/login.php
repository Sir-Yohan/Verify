<?php
require_once 'config.php';

setCORSHeaders();
startSession();

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

if (!$input || !isset($input['username']) || !isset($input['password'])) {
    sendResponse(false, 'Username and password are required');
}

$username = sanitizeInput($input['username']);
$password = sanitizeInput($input['password']);

if (empty($username) || empty($password)) {
    sendResponse(false, 'Please provide valid username and password');
}

debugLog('Login attempt with input: ' . json_encode($input));

try {
    $pdo = getDBConnection();
    
    if (!$pdo) {
        debugLog('Database connection failed.');
        sendResponse(false, 'Database connection failed');
    }
    
    // Query to find user
    $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ?");
    $stmt->execute([$username]);
    $user = $stmt->fetch();
    
    if ($user) {
        debugLog('User found: ' . $user['username']);
        if (password_verify($password, $user['password'])) {
            // Login successful
            $_SESSION['admin_logged_in'] = true;
            $_SESSION['admin_id'] = $user['id'];
            $_SESSION['admin_username'] = $user['username'];
            debugLog('Password verified. Login successful. Session data: ' . json_encode($_SESSION));
            sendResponse(true, 'Login successful');
        } else {
            debugLog('Password verification failed for user: ' . $username);
            sendResponse(false, 'Invalid username or password');
        }
    } else {
        debugLog('User not found: ' . $username);
        sendResponse(false, 'Invalid username or password');
    }
    
} catch (Exception $e) {
    debugLog("Admin login error: " . $e->getMessage());
    sendResponse(false, 'An error occurred during login');
}
?>



