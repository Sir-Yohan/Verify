// Dashboard JavaScript - Contains all dashboard-specific functionality

function loadDashboardStats() {
    fetch('php/get_stats.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                document.getElementById('totalCertificates').textContent = data.stats.total_certificates;
                document.getElementById('recentVerifications').textContent = data.stats.recent_verifications;
                document.getElementById('verifiedCertificates').textContent = data.stats.verified_certificates;
                updateCharts(data.charts);
                updateRecentCertificates(data.recent_certificates);
            } else {
                console.error('Error loading dashboard stats:', data.message);
            }
        })
        .catch(error => console.error('Error fetching dashboard stats:', error));
}

let programChart = null;
let trendChart = null;

function updateCharts(chartData) {
    const programCtx = document.getElementById('programChart').getContext('2d');
    if (programChart) {
        programChart.destroy();
    }
    if (chartData.certificates_by_program && chartData.certificates_by_program.length > 0) {
        const programs = chartData.certificates_by_program.map(item => item.program);
        const counts = chartData.certificates_by_program.map(item => parseInt(item.count));
        programChart = new Chart(programCtx, {
            type: 'pie',
            data: {
                labels: programs,
                datasets: [{
                    data: counts,
                    backgroundColor: ['#11122b', '#28a745', '#ffc107', '#dc3545', '#6f42c1', '#20c997', '#fd7e14', '#6610f2'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom' },
                    title: { display: true, text: 'Certificates by Program', font: { size: 16 } }
                }
            }
        });
    } else {
        programCtx.canvas.parentNode.innerHTML = '<p class="no-data">No program data available</p>';
    }

    const trendCtx = document.getElementById('trendChart').getContext('2d');
    if (trendChart) {
        trendChart.destroy();
    }
    if (chartData.certificates_trend && chartData.certificates_trend.length > 0) {
        const months = chartData.certificates_trend.map(item => {
            const date = new Date(item.month + '-01');
            return date.toLocaleDateString('en-US', { year: '2-digit', month: 'short' });
        });
        const counts = chartData.certificates_trend.map(item => parseInt(item.count));
        const average = counts.reduce((a, b) => a + b, 0) / counts.length;
        trendChart = new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{
                    label: 'Certificates Issued',
                    data: counts,
                    borderColor: '#11122b',
                    backgroundColor: 'rgba(17, 18, 43, 0.1)',
                    borderWidth: 3,
                    pointBackgroundColor: '#11122b',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    tension: 0.3,
                    fill: true
                }, {
                    label: 'Average',
                    data: Array(months.length).fill(average),
                    borderColor: 'rgba(255, 193, 7, 0.7)',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    pointRadius: 0,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                    legend: { display: true, position: 'top' },
                    title: { display: true, text: 'Certificate Issuance Trend', font: { size: 16 } },
                    tooltip: { backgroundColor: 'rgba(17, 18, 43, 0.9)', titleColor: '#fff', bodyColor: '#fff', borderColor: '#11122b', borderWidth: 1, cornerRadius: 8, displayColors: false }
                },
                scales: {
                    y: { beginAtZero: true, grid: { color: 'rgba(0, 0, 0, 0.05)' }, ticks: { stepSize: 1 } },
                    x: { grid: { display: false } }
                }
            }
        });
    } else {
        trendCtx.canvas.parentNode.innerHTML = '<p class="no-data">No trend data available</p>';
    }
}

function updateRecentCertificates(certificates) {
    const container = document.getElementById('recentCertificatesList');
    if (!certificates || certificates.length === 0) {
        container.innerHTML = '<p class="no-data">No recent certificates</p>';
        return;
    }
    container.innerHTML = certificates.map(cert => `
        <div class="activity-item">
            <div class="activity-details">
                <div class="activity-student">${cert.student_name}</div>
                <div class="activity-program">${cert.program || 'No Program'}</div>
            </div>
            <div class="activity-date">
                <div>ID: ${cert.certificate_id}</div>
                <div>${cert.issue_date}</div>
            </div>
        </div>
    `).join('');
}

const certificatesTableBody = document.getElementById('certificatesTableBody');
const paginationControls = document.getElementById('paginationControls');

function loadCertificates(page = 1) {
    fetch(`php/get_certificates.php?page=${page}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                populateCertificatesTable(data.certificates);
                renderPagination(data.pagination);
            } else {
                console.error('Error loading certificates:', data.message);
            }
        })
        .catch(error => {
            console.error('Error fetching certificates:', error);
        });
}

function populateCertificatesTable(certificates) {
    certificatesTableBody.innerHTML = '';
    certificates.forEach(cert => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${cert.certificate_id}</td>
            <td>${cert.student_name}</td>
            <td>${cert.program}</td>
            <td>${cert.issue_date}</td>
            <td><img src="${cert.qr_code_path}" alt="QR Code" style="width: 50px;"></td>
            <td>
                <button class="btn btn-sm btn-success edit-btn" data-id="${cert.id}">Edit</button>
                <button class="btn btn-sm btn-danger delete-btn" data-id="${cert.id}">Delete</button>
            </td>
        `;
        certificatesTableBody.appendChild(row);
    });
}

function renderPagination(pagination) {
    paginationControls.innerHTML = '';
    if (pagination.total_pages > 1) {
        for (let i = 1; i <= pagination.total_pages; i++) {
            const button = document.createElement('button');
            button.textContent = i;
            button.classList.add('btn', 'btn-sm');
            if (i === pagination.page) {
                button.classList.add('btn-primary');
            } else {
                button.classList.add('btn-secondary');
            }
            button.addEventListener('click', () => loadCertificates(i));
            paginationControls.appendChild(button);
        }
    }
}

const exportCsvBtn = document.getElementById('exportCsvBtn');
const exportPdfBtn = document.getElementById('exportPdfBtn');

if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', () => {
        console.log('Export CSV button clicked');
        // Show loading indicator
        const originalText = exportCsvBtn.innerHTML;
        exportCsvBtn.innerHTML = 'Exporting...';
        exportCsvBtn.disabled = true;
        
        // Small delay to ensure table is populated
        setTimeout(() => {
            try {
                // Get data from the table
                const table = document.getElementById('certificatesTable');
                if (!table) {
                    throw new Error('Table not found');
                }
                
                // Check if table has data
                const tbody = table.querySelector('tbody');
                if (!tbody || tbody.children.length === 0) {
                    throw new Error('No data available to export');
                }
                
                // Extract table data
                let csvContent = '';
                
                // Get headers
                const headerRow = table.querySelector('thead tr');
                if (headerRow) {
                    const headerCells = headerRow.querySelectorAll('th');
                    const headers = [];
                    headerCells.forEach(cell => {
                        // Skip the last column (Actions)
                        if (cell.textContent.trim() !== 'Actions') {
                            headers.push('"' + cell.textContent.trim().replace(/"/g, '""') + '"');
                        }
                    });
                    csvContent += headers.join(',') + '\n';
                }
                
                // Get rows
                const tableRows = table.querySelectorAll('tbody tr');
                tableRows.forEach(row => {
                    const rowData = [];
                    const cells = row.querySelectorAll('td');
                    cells.forEach((cell, index) => {
                        // Skip the last column (Actions)
                        if (index < cells.length - 1) {
                            // Escape quotes and wrap in quotes
                            const cellText = cell.textContent.trim().replace(/"/g, '""');
                            rowData.push('"' + cellText + '"');
                        }
                    });
                    if (rowData.length > 0) {
                        csvContent += rowData.join(',') + '\n';
                    }
                });
                
                // Check if we have data to export
                if (csvContent.trim() === '') {
                    throw new Error('No data available to export');
                }
                
                // Create and download CSV file
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.setAttribute('href', url);
                link.setAttribute('download', 'certificates-' + new Date().toISOString().slice(0, 10) + '.csv');
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
            } catch (error) {
                console.error('Error exporting CSV:', error);
                alert('Error exporting CSV: ' + error.message);
            } finally {
                // Restore button
                exportCsvBtn.innerHTML = originalText;
                exportCsvBtn.disabled = false;
            }
        }, 100); // Small delay to ensure DOM updates
    });
}

if (exportPdfBtn) {
    exportPdfBtn.addEventListener('click', () => {
        console.log('Export PDF button clicked');
        // Show loading indicator
        const originalText = exportPdfBtn.innerHTML;
        exportPdfBtn.innerHTML = 'Exporting...';
        exportPdfBtn.disabled = true;
        
        // Small delay to ensure table is populated
        setTimeout(() => {
            // Check if jsPDF is available
            if (typeof window.jspdf === 'undefined' || typeof window.jspdf.jsPDF === 'undefined') {
                console.error('jsPDF library not loaded properly');
                alert('PDF library not loaded properly. Please refresh the page and try again.');
                exportPdfBtn.innerHTML = originalText;
                exportPdfBtn.disabled = false;
                return;
            }
            
            // Get data from the table
            const table = document.getElementById('certificatesTable');
            if (!table) {
                alert('Table not found');
                exportPdfBtn.innerHTML = originalText;
                exportPdfBtn.disabled = false;
                return;
            }
            
            // Check if table has data
            const tbody = table.querySelector('tbody');
            if (!tbody || tbody.children.length === 0) {
                alert('No data available to export');
                exportPdfBtn.innerHTML = originalText;
                exportPdfBtn.disabled = false;
                return;
            }
            
            // Extract table data
            const headers = [];
            const rows = [];
            
            // Get headers
            const headerRow = table.querySelector('thead tr');
            if (headerRow) {
                const headerCells = headerRow.querySelectorAll('th');
                headerCells.forEach(cell => {
                    // Skip the last column (Actions)
                    if (cell.textContent.trim() !== 'Actions') {
                        headers.push(cell.textContent.trim());
                    }
                });
            }
            
            // Get rows
            const tableRows = table.querySelectorAll('tbody tr');
            tableRows.forEach(row => {
                const rowData = [];
                const cells = row.querySelectorAll('td');
                cells.forEach((cell, index) => {
                    // Skip the last column (Actions)
                    if (index < cells.length - 1) {
                        rowData.push(cell.textContent.trim());
                    }
                });
                if (rowData.length > 0) {
                    rows.push(rowData);
                }
            });
            
            // Check if we have data to export
            if (headers.length === 0 && rows.length === 0) {
                alert('No data available to export');
                exportPdfBtn.innerHTML = originalText;
                exportPdfBtn.disabled = false;
                return;
            }
            
            // Generate PDF using jsPDF
            try {
                // Create jsPDF instance
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF();
                
                // Add title
                doc.setFontSize(18);
                doc.text('Certificate List', 105, 20, null, null, 'center');
                
                // Add date
                doc.setFontSize(12);
                doc.text('Generated on: ' + new Date().toLocaleDateString(), 105, 30, null, null, 'center');
                
                // Add table with autoTable
                if (typeof doc.autoTable === 'function') {
                    doc.autoTable({
                        head: [headers],
                        body: rows,
                        startY: 40,
                        styles: { cellPadding: 2, fontSize: 8 },
                        headStyles: { fillColor: [17, 18, 43] }, // Primary color
                        alternateRowStyles: { fillColor: [240, 240, 240] }
                    });
                } else {
                    // Fallback if autoTable plugin isn't available
                    console.warn('autoTable plugin not available, using basic table');
                    doc.setFontSize(10);
                    let y = 40;
                    // Add headers
                    headers.forEach((header, index) => {
                        doc.text(header, 10 + (index * 35), y);
                    });
                    y += 10;
                    // Add data rows
                    rows.forEach(row => {
                        row.forEach((cell, index) => {
                            doc.text(cell, 10 + (index * 35), y);
                        });
                        y += 10;
                    });
                }
                
                // Save the PDF
                doc.save('certificates-' + new Date().toISOString().slice(0, 10) + '.pdf');
                
            } catch (error) {
                console.error('Error generating PDF:', error);
                alert('An error occurred while generating PDF: ' + error.message);
            } finally {
                // Restore button
                exportPdfBtn.innerHTML = originalText;
                exportPdfBtn.disabled = false;
            }
        }, 100); // Small delay to ensure DOM updates
    });
}

const searchInput = document.getElementById('searchInput');
const refreshBtn = document.getElementById('refreshBtn');
const editCertificateModal = document.getElementById('editCertificateModal');
const editCertificateForm = document.getElementById('editCertificateForm');
const closeModalBtn = document.querySelector('.modal .close-button');

if (refreshBtn) {
    refreshBtn.addEventListener('click', () => loadCertificates());
}

if (searchInput) {
    searchInput.addEventListener('input', function() {
        const filter = searchInput.value.toLowerCase();
        const rows = certificatesTableBody.querySelectorAll('tr');
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(filter) ? '' : 'none';
        });
    });
}

certificatesTableBody.addEventListener('click', function(e) {
    if (e.target.classList.contains('delete-btn')) {
        const certId = e.target.getAttribute('data-id');
        if (confirm('Are you sure you want to delete this certificate?')) {
            deleteCertificate(certId);
        }
    }
    if (e.target.classList.contains('edit-btn')) {
        const certId = e.target.getAttribute('data-id');
        openEditModal(certId);
    }
});

function deleteCertificate(id) {
    fetch('php/delete_certificate.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: id })
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            alert('Certificate deleted successfully!');
            loadCertificates();
        } else {
            alert('Error: ' + result.message);
        }
    });
}

function openEditModal(id) {
    fetch('php/get_certificate_details.php?id=' + id)
    .then(response => response.json())
    .then(data => {
        if(data.success){
            const cert = data.certificate;
            editCertificateForm.querySelector('#editCertificateId').value = cert.id;
            editCertificateForm.querySelector('#editStudentName').value = cert.student_name;
            editCertificateForm.querySelector('#editCertificateNumber').value = cert.certificate_id;
            editCertificateForm.querySelector('#editIssueDate').value = cert.issue_date;
            editCertificateForm.querySelector('#editProgram').value = cert.program;
            editCertificateModal.classList.remove('hidden');
        } else {
            alert('Error: ' + data.message);
        }
    });
}

if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
        editCertificateModal.classList.add('hidden');
    });
}

if (editCertificateForm) {
    editCertificateForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(editCertificateForm);
        const data = Object.fromEntries(formData.entries());
        fetch('php/update_certificate.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                alert('Certificate updated successfully!');
                editCertificateModal.classList.add('hidden');
                loadCertificates();
            } else {
                alert('Error: ' + result.message);
            }
        });
    });
}

window.loadDashboardStats = loadDashboardStats;
window.updateCharts = updateCharts;
window.updateRecentCertificates = updateRecentCertificates;
window.loadCertificates = loadCertificates;