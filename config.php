<?php

// Environment Configuration

// -- Database Credentials --
define('DB_SERVER', 'localhost');
define('DB_USERNAME', 'root');
define('DB_PASSWORD', '');
define('DB_NAME', 'cinemax_db');

// -- Email Credentials --
// Email credentials are managed in the admin panel and stored in the 'settings' database table.

// -- Encryption Settings for Email Password --
define('ENCRYPTION_CIPHER', 'AES-256-CBC');
/*
 * IMPORTANT: This key is for demonstration. For a production environment, MUST generate a new, secure random key.
 * You should store this key as an environment variable on your server and not in the code.
 *
 * To generate a new key, run this PHP code once:
 * echo bin2hex(random_bytes(32));
 */
define('ENCRYPTION_KEY', getenv('CINEMAX_ENCRYPTION_KEY') ?: 'default_insecure_key_change_me');