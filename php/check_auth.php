<?php
require_once 'config.php';

setCORSHeaders();

debugLog('Checking auth status. Session data: ' . json_encode($_SESSION));

$authenticated = isAuthenticated();

debugLog('Authentication status: ' . ($authenticated ? 'true' : 'false'));

sendResponse(true, '', ['authenticated' => $authenticated]);
?>

