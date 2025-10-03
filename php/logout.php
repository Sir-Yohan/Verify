<?php
require_once 'config.php';

setCORSHeaders();
startSession();

// Destroy session
session_destroy();

sendResponse(true, 'Logged out successfully');
?>

