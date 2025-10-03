<?php
require_once 'config.php';
require_once 'libs/fpdf/fpdf.php';

// Check authentication
if (!isAuthenticated()) {
    // Redirect to login or show an error
    header('Location: ../login.html');
    exit();
}

$format = isset($_GET['format']) ? $_GET['format'] : 'csv';

try {
    $pdo = getDBConnection();
    if (!$pdo) {
        die("Database connection failed");
    }

    // Fetch all certificates
    $stmt = $pdo->prepare("SELECT certificate_id, student_name, program, issue_date FROM certificates ORDER BY id DESC");
    $stmt->execute();
    $certificates = $stmt->fetchAll(PDO::FETCH_ASSOC);

    if ($format == 'pdf') {
        // PDF Export
        $pdf = new FPDF();
        $pdf->AddPage();
        $pdf->SetFont('Arial', 'B', 12);

        // Add table headers
        $pdf->Cell(40, 10, 'Certificate ID', 1);
        $pdf->Cell(60, 10, 'Student Name', 1);
        $pdf->Cell(60, 10, 'Program', 1);
        $pdf->Cell(30, 10, 'Issue Date', 1);
        $pdf->Ln();

        // Add table rows
        $pdf->SetFont('Arial', '', 10);
        foreach ($certificates as $certificate) {
            $pdf->Cell(40, 10, $certificate['certificate_id'], 1);
            $pdf->Cell(60, 10, $certificate['student_name'], 1);
            $pdf->Cell(60, 10, $certificate['program'], 1);
            $pdf->Cell(30, 10, $certificate['issue_date'], 1);
            $pdf->Ln();
        }

        $pdf->Output('D', 'certificates-' . date('Y-m-d') . '.pdf');

    } else {
        // CSV Export
        // Set headers for CSV download
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename=certificates-' . date('Y-m-d') . '.csv');

        // Create a file pointer connected to the output stream
        $output = fopen('php://output', 'w');

        // Output the column headings
        fputcsv($output, array('Certificate ID', 'Student Name', 'Program', 'Issue Date'));

        // Loop through the certificates and output each row
        foreach ($certificates as $certificate) {
            fputcsv($output, $certificate);
        }

        fclose($output);
    }

    exit();

} catch (Exception $e) {
    error_log("Export error: " . $e->getMessage());
    die("An error occurred during the export.");
}
?>