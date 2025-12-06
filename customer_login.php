<?php
session_start();


require_once "auth_check.php";

// Check if user is already logged in via session
if (isset($_SESSION["customer_loggedin"]) && $_SESSION["customer_loggedin"] === true) {
    header("location: index.php");
    exit;
}
 
$email = $password = "";
$email_err = $password_err = $login_err = "";

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Validate email
    if (empty(trim($_POST["email"]))) {
        $email_err = "Please enter email.";
    } else {
        $email = trim($_POST["email"]);
    }

    // Validate password
    if (empty(trim($_POST["password"]))) {
        $password_err = "Please enter your password.";
    } else {
        $password = trim($_POST["password"]);
    }

    // Check credentials
    if (empty($email_err) && empty($password_err)) {
        $sql = "SELECT id, name, email, phone, password FROM customers WHERE email = ?";

        if ($stmt = mysqli_prepare($link, $sql)) {
            mysqli_stmt_bind_param($stmt, "s", $param_email);
            $param_email = $email;

            if (mysqli_stmt_execute($stmt)) {
                mysqli_stmt_store_result($stmt);

                if (mysqli_stmt_num_rows($stmt) == 1) {
                    mysqli_stmt_bind_result($stmt, $id, $name, $email, $phone, $hashed_password);
                    if (mysqli_stmt_fetch($stmt)) {
                        if (password_verify($password, $hashed_password)) { // Securely verify the password
                            // Password is correct, start a new session
                            session_regenerate_id(true);
                            
                            // Set session variables
                            set_session_data($id, $name, $email, $phone);

                            // Handle "Remember Me"
                            if (isset($_POST['remember_me'])) {
                                // Clear any old tokens
                                $sql_delete = "DELETE FROM auth_tokens WHERE customer_id = ?";
                                if ($stmt_delete = mysqli_prepare($link, $sql_delete)) {
                                    mysqli_stmt_bind_param($stmt_delete, "i", $id);
                                    mysqli_stmt_execute($stmt_delete);
                                }

                                // Create new tokens
                                $selector = bin2hex(random_bytes(16));
                                $validator = bin2hex(random_bytes(32));
                                $expires = new DateTime('+30 days');

                                $sql_insert = "INSERT INTO auth_tokens (selector, hashed_validator, customer_id, expires) VALUES (?, ?, ?, ?)";
                                if ($stmt_insert = mysqli_prepare($link, $sql_insert)) {
                                    $hashed_validator = password_hash($validator, PASSWORD_DEFAULT);
                                    mysqli_stmt_bind_param($stmt_insert, "ssis", $selector, $hashed_validator, $id, $expires->format('Y-m-d H:i:s'));
                                    mysqli_stmt_execute($stmt_insert);

                                    setcookie('remember_me', $selector . ':' . $validator, time() + 86400 * 30, '/');
                                }
                            }

                            header("location: index.php"); // Redirect to booking page
                        } else {
                            $login_err = "Invalid email or password.";
                        }
                    }
                } else {
                    $login_err = "Invalid email or password.";
                }
            }
            mysqli_stmt_close($stmt);
        }
    }
    mysqli_close($link);
}

// The login form will be on landing.php, which includes this logic.