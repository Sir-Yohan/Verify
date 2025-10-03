<?php
require_once 'config.php';

setCORSHeaders();

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

if (!$input || !isset($input['certificate_id'])) {
    sendResponse(false, 'Certificate ID is required');
}

$certificateId = sanitizeInput($input['certificate_id']);

if (empty($certificateId)) {
    sendResponse(false, 'Please provide a valid certificate ID');
}

try {
    $pdo = getDBConnection();
    
    if (!$pdo) {
        sendResponse(false, 'Database connection failed');
    }
    
    // Query to find certificate
    $stmt = $pdo->prepare("SELECT * FROM certificates WHERE certificate_id = ?");
    $stmt->execute([$certificateId]);
    $certificate = $stmt->fetch();
    
    if ($certificate) {
        // Log successful verification
        $logStmt = $pdo->prepare("INSERT INTO verifications (certificate_id, status) VALUES (?, 'success')");
        $logStmt->execute([$certificateId]);
        
        // Certificate found - return details
        sendResponse(true, 'Certificate verified successfully', [
            'certificate' => [
                'student_name' => $certificate['student_name'],
                'certificate_id' => $certificate['certificate_id'],
                'issue_date' => $certificate['issue_date'],
                'program' => $certificate['program'] ?? null,
                'qr_code_path' => $certificate['qr_code_path'] ?? null
            ]
        ]);
    } else {
        // Log failed verification
        $logStmt = $pdo->prepare("INSERT INTO verifications (certificate_id, status) VALUES (?, 'failed')");
        $logStmt->execute([$certificateId]);
        
        // Certificate not found
        sendResponse(false, 'Certificate not found');
    }
    
} catch (Exception $e) {
    error_log("Certificate verification error: " . $e->getMessage());
    sendResponse(false, 'An error occurred while verifying the certificate');
}



