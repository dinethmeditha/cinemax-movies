<?php
session_start();

require_once "db_config.php";

// Clear "Remember Me" cookie and database token
if (isset($_COOKIE['remember_me'])) {
    list($selector, $validator) = explode(':', $_COOKIE['remember_me']);
    $sql = "DELETE FROM auth_tokens WHERE selector = ?";
    if ($stmt = mysqli_prepare($link, $sql)) {
        mysqli_stmt_bind_param($stmt, "s", $selector);
        mysqli_stmt_execute($stmt);
    }
    setcookie('remember_me', '', time() - 3600, '/'); // Unset the cookie
}
 
$_SESSION = array();
 
session_destroy();
 
header("location: landing.php");
exit;