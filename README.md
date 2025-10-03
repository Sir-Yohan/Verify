# E-Certificate Verification System

## Borno State University - Senior Project

**Project Title:** Design and Implementation of an E-certificate Verification System  
**Student Level:** 400-Level Computer Science  
**Institution:** Borno State University  
**Development Framework:** Raw HTML, CSS, JavaScript, PHP, MySQL  
**Author:** Manus AI  
**Date:** July 2025  

## 🎯 Project Overview

This project presents a comprehensive e-certificate verification system designed specifically for Borno State University. The system provides secure, instant verification of academic certificates while maintaining contemporary web design standards and professional functionality.

### ✨ Key Features

- **Instant Certificate Verification** - Real-time verification using certificate IDs
- **QR Code Integration** - Quick verification through mobile device scanning
- **Admin Management Portal** - Secure dashboard for certificate administration
- **Multi-format Export** - Export certificate data as CSV or PDF
- **Responsive Design** - Optimized for desktop, tablet, and mobile devices
- **Modern UI/UX** - Contemporary design with intuitive navigation

## 🚀 Quick Start

1. Clone or extract the project files to your web server directory
2. Create a MySQL database for the system
3. Import `database_schema.sql` to create the required tables
4. Update `php/config.php` with your database credentials
5. Ensure the `qr_codes/` and `logs/` directories are writable
6. Access the system via your web browser

## 📁 Project Structure

```
Aisha/
├── 📁 assets/                   # Images and static assets
├── 📁 css/                      # Stylesheets
├── 📁 js/                       # JavaScript files
│   ├── 📁 libs/                 # External libraries
│   ├── dashboard.js            # Dashboard functionality (including export features)
│   ├── main.js                  # Main application controller
│   ├── auth.js                  # Authentication functionality
│   └── admin.js                 # Admin panel functionality
├── 📁 logs/                     # System logs and documentation
├── 📁 php/                      # PHP backend scripts
│   ├── add_certificate.php      # Add new certificate
│   ├── config.php               # Database configuration
│   ├── delete_certificate.php  # Delete certificate
│   ├── export_certificates.php  # Export certificate data
│   └── ...                      # Other PHP scripts
├── 📁 phpqrcode/                # QR Code generation library
├── 📁 qr_codes/                 # Generated QR codes storage
├── database_schema.sql          # Database structure
├── home.html                    # Main application page
├── login.html                   # Admin login page
├── register.html                # Admin registration page
└── index.html                   # Entry point
```

## 📤 Export Functionality

The system provides two export options for certificate data:

### CSV Export
Exports certificate data as a CSV file with proper formatting and escaping.

### PDF Export
Exports certificate data as a formatted PDF document using jsPDF with AutoTable plugin.

## 🛡️ Security Features

- Password hashing using PHP's built-in functions
- SQL injection prevention through prepared statements
- XSS protection through output sanitization
- Session management for authenticated areas
- File upload validation for import functionality

## 📞 Support

This project is developed as an academic exercise for Borno State University. The system is designed for educational and institutional use. All code and documentation are provided for learning and implementation purposes.