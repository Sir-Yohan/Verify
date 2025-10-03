<?php
require_once 'config.php';

setCORSHeaders();

// Check authentication
if (!isAuthenticated()) {
    sendResponse(false, 'Authentication required');
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

if (!$input || !isset($input['id'])) {
    sendResponse(false, 'Certificate ID is required');
}

$certificateId = sanitizeInput($input['id']);

if (empty($certificateId)) {
    sendResponse(false, 'Please provide a valid certificate ID');
}

try {
    $pdo = getDBConnection();
    
    if (!$pdo) {
        sendResponse(false, 'Database connection failed');
    }
    
    // Get certificate details before deletion (for QR code cleanup)
    $stmt = $pdo->prepare("SELECT certificate_id, qr_code_path FROM certificates WHERE id = ?");
    $stmt->execute([$certificateId]);
    $certificate = $stmt->fetch();
    
    if (!$certificate) {
        sendResponse(false, 'Certificate not found');
    }
    
    // Delete certificate from database
    $stmt = $pdo->prepare("DELETE FROM certificates WHERE id = ?");
    $stmt->execute([$certificateId]);
    
    // Delete QR code file if it exists
    if ($certificate['qr_code_path']) {
        $qrFilePath = '../' . $certificate['qr_code_path'];
        if (file_exists($qrFilePath)) {
            unlink($qrFilePath);
        }
    }
    
    sendResponse(true, 'Certificate deleted successfully');
    
} catch (Exception $e) {
    logError("Delete certificate error: " . $e->getMessage());
    sendResponse(false, 'An error occurred while deleting the certificate');
}
?>

