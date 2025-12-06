<?php
// Initialize the session
// Set the session cookie to expire when the browser is closed.
session_set_cookie_params(0);
session_start();
 
// --- Secure Logout Enhancement ---
// Clear the "Remember Me" cookie if it exists
if (isset($_COOKIE['remember_me'])) {
    require_once "db_config.php";
    list($selector, $validator) = explode(':', $_COOKIE['remember_me']);

    // Delete the token from the database
    $sql = "DELETE FROM auth_tokens WHERE selector = ?";
    if ($stmt = mysqli_prepare($link, $sql)) {
        mysqli_stmt_bind_param($stmt, "s", $selector);
        mysqli_stmt_execute($stmt);
    }

    // Expire the cookie on the client's browser
    setcookie('remember_me', '', time() - 3600, '/');
}

// Unset all of the session variables
$_SESSION = array();
 
// Destroy the session.
session_destroy();
 
// Redirect to login page
header("location: login.php");
exit;
?>