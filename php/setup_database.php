<?php
// Database setup script
// Run this script once to create the database and tables

$host = 'localhost';
$username = 'root';
$password = '';
$dbname = 'Verify';

try {
    // Connect to MySQL server (without specifying database)
    $pdo = new PDO("mysql:host=$host", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Create database
    $pdo->exec("CREATE DATABASE IF NOT EXISTS $dbname");
    echo "Database '$dbname' created successfully or already exists.\n";
    
    // Connect to the specific database
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Create certificates table
    $certificatesTable = "
        CREATE TABLE IF NOT EXISTS certificates (
            id INT AUTO_INCREMENT PRIMARY KEY,
            student_name VARCHAR(255) NOT NULL,
            certificate_id VARCHAR(255) NOT NULL UNIQUE,
            issue_date DATE NOT NULL,
            program VARCHAR(255),
            qr_code_path VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
    ";
    
    $pdo->exec($certificatesTable);
    echo "Certificates table created successfully.\n";
    
    // Create users table
    $usersTable = "
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(255) NOT NULL UNIQUE,
            email VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ";
    
    $pdo->exec($usersTable);
    echo "Users table created successfully.\n";

    // Create verifications table
    $verificationsTable = "
        CREATE TABLE IF NOT EXISTS verifications (
            id INT AUTO_INCREMENT PRIMARY KEY,
            certificate_id VARCHAR(255) NOT NULL,
            verification_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            status ENUM('success', 'failed') NOT NULL
        )
    ";
    
    $pdo->exec($verificationsTable);
    echo "Verifications table created successfully.\n";
    
    // Create default admin user (password: admin123)
    $hashedPassword = password_hash('admin123', PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("INSERT IGNORE INTO users (username, email, password) VALUES (?, ?, ?)");
    $stmt->execute(['admin', 'admin@example.com', $hashedPassword]);
    echo "Default admin user created (username: admin, email: admin@example.com, password: admin123).\n";
    
    echo "\nDatabase setup completed successfully!\n";
    echo "You can now use the system with the following credentials:\n";
    echo "Username: admin\n";
    echo "Password: admin123\n";
    
} catch(PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>


