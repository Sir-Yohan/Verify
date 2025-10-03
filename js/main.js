// Main Application JavaScript - Contains core functionality excluding dashboard

document.addEventListener('DOMContentLoaded', function() {
    // Section Elements
    const sections = {
        home: document.getElementById('home'),
        dashboard: document.getElementById('dashboard'),
        addCertificate: document.getElementById('add-certificate'),
        viewCertificates: document.getElementById('view-certificates')
    };

    // Verification Result Section (handled separately)
    const verificationResultSection = document.getElementById('verification-result');

    // Add Certificate Form Elements
    const addCertificateForm = document.getElementById('addCertificateForm');
    const generateQRBtn = document.getElementById('generateQRBtn');
    const qrCodeDisplay = document.getElementById('qr-code-display');
    const qrCodeContainer = document.getElementById('qr-code');

    // Verification Elements
    const verifyBtn = document.getElementById('verifyBtn');
    const certificateIdInput = document.getElementById('certificateId');



    // Function to setup all navigation links
    function setupNavigationLinks() {
        // Setup header navigation links
        document.querySelectorAll('a[href="#home"]').forEach(link => {
            link.addEventListener('click', (e) => { 
                e.preventDefault(); 
                showSection('home'); 
            });
        });
        
        document.querySelectorAll('a[href="#dashboard"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                showSection('dashboard');
                // Load dashboard stats when dashboard is shown
                if (typeof loadDashboardStats === 'function') {
                    loadDashboardStats();
                }
            });
        });
        
        document.querySelectorAll('a[href="#add-certificate"]').forEach(link => {
            link.addEventListener('click', (e) => { 
                e.preventDefault(); 
                showSection('addCertificate'); 
            });
        });
        
        document.querySelectorAll('a[href="#view-certificates"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                showSection('viewCertificates');
                // Load certificates when view certificates section is shown
                // Check if function is available, if not wait a bit and try again
                if (typeof loadCertificates === 'function') {
                    loadCertificates();
                } else {
                    console.log('loadCertificates not available yet, waiting...');
                    setTimeout(() => {
                        if (typeof loadCertificates === 'function') {
                            loadCertificates();
                        } else {
                            console.error('loadCertificates function still not available');
                        }
                    }, 500);
                }
            });
        });
        
        // Setup logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                fetch('php/logout.php')
                    .then(response => response.json())
                    .then(data => {
                        if (data.success) {
                            window.location.href = 'login.html';
                        }
                    });
            });
        }
    }

    // Setup verification button
    if (verifyBtn && certificateIdInput) {
        verifyBtn.addEventListener('click', function() {
            const certificateId = certificateIdInput.value.trim();
            if (!certificateId) {
                alert('Please enter a Certificate ID');
                return;
            }
            verifyCertificate(certificateId);
        });
    }

    // Call setup function
    setupNavigationLinks();

    // Function to show a specific section and hide others
    function showSection(sectionToShow) {
        Object.values(sections).forEach(section => {
            if (section) {
                section.classList.add('hidden');
            }
        });
        if (sections[sectionToShow]) {
            sections[sectionToShow].classList.remove('hidden');
        }
        
        // Update active nav links in all navigation bars
        document.querySelectorAll('.dashboard-nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        // Add active class to current section links
        let hrefValue = '';
        switch(sectionToShow) {
            case 'dashboard':
                hrefValue = '#dashboard';
                break;
            case 'addCertificate':
                hrefValue = '#add-certificate';
                break;
            case 'viewCertificates':
                hrefValue = '#view-certificates';
                break;
            case 'home':
                hrefValue = '#home';
                break;
            default:
                hrefValue = '#' + sectionToShow;
        }
        
        document.querySelectorAll(`a[href="${hrefValue}"]`).forEach(link => {
            link.classList.add('active');
        });
    }

    // --- Certificate Verification Functions ---
    function verifyCertificate(certificateId) {
        // Show loading state on button
        const btnText = verifyBtn.querySelector('.btn-text');
        const btnLoader = verifyBtn.querySelector('.btn-loader');
        if (btnText && btnLoader) {
            btnText.style.opacity = '0';
            btnLoader.classList.remove('hidden');
            verifyBtn.disabled = true;
        }
        
        fetch('php/verify_certificate.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ certificate_id: certificateId })
        })
        .then(response => response.json())
        .then(data => {
            // Hide loading state
            if (btnText && btnLoader) {
                btnText.style.opacity = '1';
                btnLoader.classList.add('hidden');
                verifyBtn.disabled = false;
            }
            
            if (data.success) {
                displayVerificationResult(data.certificate, true);
            } else {
                displayVerificationResult(null, false, data.message || 'Certificate not found');
            }
        })
        .catch(error => {
            // Hide loading state
            if (btnText && btnLoader) {
                btnText.style.opacity = '1';
                btnLoader.classList.add('hidden');
                verifyBtn.disabled = false;
            }
            
            console.error('Error:', error);
            displayVerificationResult(null, false, 'An error occurred during verification');
        });
    }
    
    function displayVerificationResult(certificate, isSuccess, errorMessage = '') {
        const resultContent = document.getElementById('result-content');
        const resultCard = verificationResultSection.querySelector('.result-card');
        
        // Remove the 'show' class to reset the animation
        resultCard.classList.remove('show');
        
        if (isSuccess && certificate) {
            resultContent.innerHTML = `
                <div class="result-success">
                    <h3 class="result-title">Certificate Verified Successfully!</h3>
                    <div class="certificate-details">
                        <div class="detail-row">
                            <span class="detail-label">Student Name:</span>
                            <span class="detail-value">${certificate.student_name}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Certificate ID:</span>
                            <span class="detail-value">${certificate.certificate_id}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Program/Course:</span>
                            <span class="detail-value">${certificate.program || 'N/A'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Issue Date:</span>
                            <span class="detail-value">${certificate.issue_date}</span>
                        </div>
                        ${certificate.qr_code_path ? `
                        <div class="detail-row">
                            <span class="detail-label">QR Code:</span>
                            <span class="detail-value"><img src="${certificate.qr_code_path}" alt="QR Code" style="max-width: 100px;"></span>
                        </div>
                        ` : ''}
                    </div>
                    <div class="print-button-container" style="text-align: center; margin-top: 20px;">
                        <button id="printCertificateBtn" class="btn btn-primary">Print Certificate</button>
                    </div>
                </div>
            `;
        } else {
            resultContent.innerHTML = `
                <div class="result-error">
                    <h3 class="result-title error">Verification Failed</h3>
                    <p>${errorMessage}</p>
                </div>
            `;
        }
        
        // Show the result section (without hiding other sections)
        verificationResultSection.classList.remove('hidden');
        
        // Add the 'show' class to trigger the animation
        setTimeout(() => {
            resultCard.classList.add('show');
            
            // Add event listener to print button if it exists
            if (isSuccess && certificate) {
                const printBtn = document.getElementById('printCertificateBtn');
                if (printBtn) {
                    printBtn.addEventListener('click', function() {
                        printCertificate(certificate);
                    });
                }
            }
        }, 10);
        
        // Scroll to the result section
        verificationResultSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    // Function to print certificate details
    function printCertificate(certificate) {
        // Create a new window for printing
        const printWindow = window.open('', '_blank');
        
        // Construct the full QR code URL if path is relative
        let qrCodeUrl = '';
        if (certificate.qr_code_path) {
            if (certificate.qr_code_path.startsWith('http')) {
                qrCodeUrl = certificate.qr_code_path;
            } else {
                // Handle relative paths
                const baseUrl = window.location.origin + window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/'));
                qrCodeUrl = baseUrl + '/' + certificate.qr_code_path;
            }
        }
        
        // Create print content
        const printContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Certificate Details</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        max-width: 800px;
                        margin: 0 auto;
                        padding: 20px;
                    }
                    .certificate-header {
                        text-align: center;
                        border-bottom: 2px solid #333;
                        padding-bottom: 20px;
                        margin-bottom: 30px;
                    }
                    .certificate-title {
                        color: #11122b;
                        font-size: 24px;
                        margin: 0;
                    }
                    .university-name {
                        color: #11122b;
                        font-size: 18px;
                        margin: 5px 0 0 0;
                    }
                    .certificate-details {
                        margin: 20px 0;
                    }
                    .detail-row {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 15px;
                        padding: 10px;
                        border-bottom: 1px solid #eee;
                    }
                    .detail-label {
                        font-weight: bold;
                        color: #333;
                    }
                    .detail-value {
                        text-align: right;
                    }
                    .qr-code-container {
                        text-align: center;
                        margin: 30px 0;
                    }
                    .verification-info {
                        text-align: center;
                        font-size: 14px;
                        color: #666;
                        margin-top: 30px;
                        padding-top: 20px;
                        border-top: 1px solid #eee;
                    }
                    @media print {
                        body {
                            padding: 10px;
                        }
                        .no-print {
                            display: none;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="certificate-header">
                    <h1 class="certificate-title">Certificate Verification</h1>
                    <p class="university-name">Borno State University</p>
                </div>
                
                <div class="certificate-details">
                    <div class="detail-row">
                        <span class="detail-label">Student Name:</span>
                        <span class="detail-value">${certificate.student_name}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Certificate ID:</span>
                        <span class="detail-value">${certificate.certificate_id}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Program/Course:</span>
                        <span class="detail-value">${certificate.program || 'N/A'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Issue Date:</span>
                        <span class="detail-value">${certificate.issue_date}</span>
                    </div>
                </div>
                
                ${qrCodeUrl ? `
                <div class="qr-code-container">
                    <p><strong>Verification QR Code:</strong></p>
                    <img src="${qrCodeUrl}" alt="QR Code" style="max-width: 200px;">
                </div>
                ` : ''}
                
                <div class="verification-info">
                    <p>This certificate has been verified and is authentic.</p>
                    <p>Verified on: ${new Date().toLocaleDateString()}</p>
                </div>
                
                <div class="no-print" style="text-align: center; margin-top: 30px;">
                    <button onclick="window.print()" style="padding: 10px 20px; background: #11122b; color: white; border: none; border-radius: 4px; cursor: pointer;">Print Certificate</button>
                    <button onclick="window.close()" style="padding: 10px 20px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; margin-left: 10px;">Close</button>
                </div>
                
                <script>
                    // Automatically focus on print button for easy printing
                    window.onload = function() {
                        window.print();
                    };
                </script>
            </body>
            </html>
        `;
        
        // Write content to print window
        printWindow.document.write(printContent);
        printWindow.document.close();
        
        // Focus on the new window
        printWindow.focus();
    }

    // --- Add Certificate Functionality ---
    if (addCertificateForm) {
        addCertificateForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(addCertificateForm);
            const data = {
                student_name: formData.get('studentName'),
                certificate_id: formData.get('certificateId'),
                issue_date: formData.get('issueDate'),
                program: formData.get('program')
            };

            fetch('php/add_certificate.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
            .then(response => response.json())
            .then(result => {
                if (result.success) {
                    alert('Certificate added successfully!');
                    addCertificateForm.reset();
                    qrCodeDisplay.classList.add('hidden');
                } else {
                    alert('Error: ' + result.message);
                }
            });
        });
    }

    // --- Generate QR Code Functionality ---
    if (generateQRBtn) {
        generateQRBtn.addEventListener('click', function() {
            const certificateId = addCertificateForm.querySelector('input[name="certificateId"]').value;
            if (!certificateId) {
                alert('Please enter a Certificate ID first.');
                return;
            }

            fetch('php/generate_qr.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ certificate_id: certificateId })
            })
            .then(response => response.json())
            .then(result => {
                if (result.success) {
                    qrCodeContainer.innerHTML = `<img src="${result.qr_code_path}" alt="QR Code">`;
                    qrCodeDisplay.classList.remove('hidden');
                } else {
                    alert('Error generating QR code: ' + result.message);
                }
            });
        });
    }




});