<?php
require_once 'config.php';

setCORSHeaders();

if (!isAuthenticated()) {
    sendResponse(false, 'Authentication required');
}

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if ($id === 0) {
    sendResponse(false, 'Invalid certificate ID');
}

try {
    $pdo = getDBConnection();
    
    if (!$pdo) {
        sendResponse(false, 'Database connection failed');
    }
    
    $stmt = $pdo->prepare("SELECT * FROM certificates WHERE id = ?");
    $stmt->execute([$id]);
    $certificate = $stmt->fetch();
    
    if ($certificate) {
        sendResponse(true, 'Certificate details fetched successfully', ['certificate' => $certificate]);
    } else {
        sendResponse(false, 'Certificate not found');
    }
    
} catch (Exception $e) {
    logError("Get certificate details error: " . $e->getMessage());
    sendResponse(false, 'An error occurred while fetching certificate details');
}
?>