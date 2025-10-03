<?php
/**
 * E-Certificate Verification System - Test Script
 * 
 * This script performs a basic test of the system functionality
 */

// Include configuration
require_once 'php/config.php';

echo "<!DOCTYPE html>\n";
echo "<html>\n<head>\n";
echo "<title>E-Certificate System Test</title>\n";
echo "<style>\n";
echo "body { font-family: Arial, sans-serif; margin: 40px; }\n";
echo ".success { color: green; }\n";
echo ".error { color: red; }\n";
echo "</style>\n";
echo "</head>\n<body>\n";
echo "<h1>E-Certificate Verification System Test</h1>\n";

try {
    // Test database connection
    $pdo = getDBConnection();
    if ($pdo) {
        echo "<p class='success'>✓ Database connection successful</p>\n";
    } else {
        echo "<p class='error'>✗ Database connection failed</p>\n";
    }
    
    // Test if required tables exist
    $stmt = $pdo->prepare("SHOW TABLES LIKE 'users'");
    $stmt->execute();
    $usersTableExists = $stmt->rowCount() > 0;
    
    $stmt = $pdo->prepare("SHOW TABLES LIKE 'certificates'");
    $stmt->execute();
    $certificatesTableExists = $stmt->rowCount() > 0;
    
    if ($usersTableExists) {
        echo "<p class='success'>✓ Users table exists</p>\n";
    } else {
        echo "<p class='error'>✗ Users table missing</p>\n";
    }
    
    if ($certificatesTableExists) {
        echo "<p class='success'>✓ Certificates table exists</p>\n";
    } else {
        echo "<p class='error'>✗ Certificates table missing</p>\n";
    }
    
    // Test required directories
    $requiredDirs = ['qr_codes', 'logs'];
    foreach ($requiredDirs as $dir) {
        if (is_writable($dir)) {
            echo "<p class='success'>✓ $dir directory is writable</p>\n";
        } else {
            echo "<p class='error'>✗ $dir directory is not writable</p>\n";
        }
    }
    
    // Test required files
    $requiredFiles = [
        'php/libs/phpqrcode/qrlib.php',
        'js/libs/jspdf.umd.min.js',
        'js/libs/jspdf.plugin.autotable.min.js'
    ];
    
    foreach ($requiredFiles as $file) {
        if (file_exists($file)) {
            echo "<p class='success'>✓ $file exists</p>\n";
        } else {
            echo "<p class='error'>✗ $file missing</p>\n";
        }
    }
    
    echo "<h2>System Status: ";
    if ($pdo && $usersTableExists && $certificatesTableExists) {
        echo "<span class='success'>READY</span>";
    } else {
        echo "<span class='error'>NOT READY</span>";
    }
    echo "</h2>\n";
    
} catch (Exception $e) {
    echo "<p class='error'>Error: " . $e->getMessage() . "</p>\n";
}

echo "<p><a href='index.html'>← Back to System</a></p>\n";
echo "</body>\n</html>";

?>