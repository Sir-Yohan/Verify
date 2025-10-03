<?php

require_once 'config.php';
require_once __DIR__ . '/../phpqrcode/phpqrcode.php';

setCORSHeaders();

// Check authentication
if (!isAuthenticated()) {
    sendResponse(false, 'Authentication required');
}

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
    // Create QR codes directory if it doesn't exist
    $qrDir = '../qr_codes';
    if (!file_exists($qrDir)) {
        if (!mkdir($qrDir, 0777, true)) {
            sendResponse(false, 'Failed to create QR code directory. Please check permissions.');
        }
    }

    // Check if the directory is writable
    if (!is_writable($qrDir)) {
        sendResponse(false, 'QR code directory is not writable. Please check permissions.');
    }
    
    $safeCertificateId = preg_replace('/[^a-zA-Z0-9.]/', '_', $certificateId);
    $baseUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'];
    $qrContent = $baseUrl . '/E_cert/index.html?verify=' . urlencode($certificateId);
    
    // Generate QR code file path
    $qrCodePath = $qrDir . '/' . $safeCertificateId . '.png';
    $qrCodeWebPath = 'qr_codes/' . $safeCertificateId . '.png';
    
    // Generate QR code
    QRcode::png($qrContent, $qrCodePath, QR_ECLEVEL_L, 4);
    
    if (file_exists($qrCodePath)) {
        // Update database with QR code path
        $pdo = getDBConnection();
        if ($pdo) {
            $stmt = $pdo->prepare("UPDATE certificates SET qr_code_path = ? WHERE certificate_id = ?");
            $stmt->execute([$qrCodeWebPath, $certificateId]);
        }
        
        sendResponse(true, 'QR code generated successfully', [
            'qr_code_path' => $qrCodeWebPath
        ]);
    } else {
        sendResponse(false, 'Failed to generate QR code file. The QRcode::png() function might have failed silently.');
    }
    
} catch (Exception $e) {
    logError("QR code generation error: " . $e->getMessage());
    sendResponse(false, 'An error occurred while generating the QR code: ' . $e->getMessage());
}
?>

