<?php
require_once 'config.php';

setCORSHeaders();

// Check authentication
if (!isAuthenticated()) {
    sendResponse(false, 'Authentication required');
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

if (!$input || !isset($input['student_name']) || !isset($input['certificate_id']) || !isset($input['issue_date'])) {
    sendResponse(false, 'Student name, certificate ID, and issue date are required');
}

$studentName = sanitizeInput($input['student_name']);
$certificateId = sanitizeInput($input['certificate_id']);
$issueDate = sanitizeInput($input['issue_date']);
$program = isset($input['program']) ? sanitizeInput($input['program']) : '';

if (empty($studentName) || empty($certificateId) || empty($issueDate)) {
    sendResponse(false, 'Please provide valid data for all required fields');
}

// Validate date format
if (!DateTime::createFromFormat('Y-m-d', $issueDate)) {
    sendResponse(false, 'Invalid date format');
}

try {
    $pdo = getDBConnection();
    
    if (!$pdo) {
        sendResponse(false, 'Database connection failed');
    }
    
    // Check if certificate ID already exists
    $stmt = $pdo->prepare("SELECT id FROM certificates WHERE certificate_id = ?");
    $stmt->execute([$certificateId]);
    
    if ($stmt->fetch()) {
        sendResponse(false, 'Certificate ID already exists');
    }
    
    // Generate QR code path (will be created when QR code is generated)
    $safeCertificateId = preg_replace('/[^a-zA-Z0-9.]/', '_', $certificateId);
    $qrCodePath = 'qr_codes/' . $safeCertificateId . '.png';
    
    // Insert certificate
    $stmt = $pdo->prepare("INSERT INTO certificates (student_name, certificate_id, issue_date, program, qr_code_path) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$studentName, $certificateId, $issueDate, $program, $qrCodePath]);
    
    sendResponse(true, 'Certificate added successfully', [
        'certificate_id' => $certificateId
    ]);
    
} catch (Exception $e) {
    logError("Add certificate error: " . $e->getMessage());
    sendResponse(false, 'An error occurred while adding the certificate');
}
?>

