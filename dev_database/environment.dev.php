<?php
// Development Environment Configuration
// Copy this file to environment.php for local development

$databaseHost = 'localhost';
$databaseUserRead = 'root';  // Adjust according to your local MySQL setup
$databasePasswordRead = '';  // Adjust according to your local MySQL setup
$databaseName = 'ao_stats_dev';
$databasePort = 3306;

// Gold and items charts: simulated API. Remove this line to use the real one (api.ao20.com.ar)
$statisticsApiUrl = 'dev_database/mock_api.php/';

?>