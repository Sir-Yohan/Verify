<?php
require_once 'config.php';

setCORSHeaders();

// Check authentication
if (!isAuthenticated()) {
    sendResponse(false, 'Authentication required');
}

try {
    $pdo = getDBConnection();
    
    if (!$pdo) {
        sendResponse(false, 'Database connection failed');
    }
    
    $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 10;
    $offset = ($page - 1) * $limit;

    // Get total number of certificates
    $totalStmt = $pdo->prepare("SELECT COUNT(*) FROM certificates");
    $totalStmt->execute();
    $totalCertificates = $totalStmt->fetchColumn();

    // Get certificates for the current page
    $stmt = $pdo->prepare("SELECT * FROM certificates ORDER BY id DESC LIMIT :limit OFFSET :offset");
    $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindParam(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    $certificates = $stmt->fetchAll();
    
    sendResponse(true, 'Certificates retrieved successfully', [
        'certificates' => $certificates,
        'pagination' => [
            'total' => $totalCertificates,
            'page' => $page,
            'limit' => $limit,
            'total_pages' => ceil($totalCertificates / $limit)
        ]
    ]);
    
} catch (Exception $e) {
    error_log("Get certificates error: " . $e->getMessage());
    sendResponse(false, 'An error occurred while retrieving certificates');
}
?>

