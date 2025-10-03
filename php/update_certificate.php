<?php
require_once 'config.php';

setCORSHeaders();

if (!isAuthenticated()) {
    sendResponse(false, 'Authentication required');
}

$input = json_decode(file_get_contents('php://input'), true);

if (!$input || !isset($input['id']) || !isset($input['student_name']) || !isset($input['certificate_id']) || !isset($input['issue_date'])) {
    sendResponse(false, 'All fields are required');
}

$id = intval($input['id']);
$studentName = sanitizeInput($input['student_name']);
$certificateId = sanitizeInput($input['certificate_id']);
$issueDate = sanitizeInput($input['issue_date']);
$program = isset($input['program']) ? sanitizeInput($input['program']) : '';

if ($id === 0 || empty($studentName) || empty($certificateId) || empty($issueDate)) {
    sendResponse(false, 'Please provide valid data for all required fields');
}

if (!DateTime::createFromFormat('Y-m-d', $issueDate)) {
    sendResponse(false, 'Invalid date format');
}

try {
    $pdo = getDBConnection();
    
    if (!$pdo) {
        sendResponse(false, 'Database connection failed');
    }
    
    // Check if certificate ID already exists (and is not the current certificate)
    $stmt = $pdo->prepare("SELECT id FROM certificates WHERE certificate_id = ? AND id != ?");
    $stmt->execute([$certificateId, $id]);
    
    if ($stmt->fetch()) {
        sendResponse(false, 'Certificate ID already exists');
    }
    
    $stmt = $pdo->prepare("UPDATE certificates SET student_name = ?, certificate_id = ?, issue_date = ?, program = ? WHERE id = ?");
    $stmt->execute([$studentName, $certificateId, $issueDate, $program, $id]);
    
    sendResponse(true, 'Certificate updated successfully');
    
} catch (Exception $e) {
    logError("Update certificate error: " . $e->getMessage());
    sendResponse(false, 'An error occurred while updating the certificate');
}
?>