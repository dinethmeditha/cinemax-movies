<?php
// This file now handles session start and cookie-based login
require_once 'auth_check.php';
 
// If after checking session and cookie, the user is still not logged in, redirect.
if (!isset($_SESSION["customer_loggedin"]) || $_SESSION["customer_loggedin"] !== true) { 
    header("location: landing.php");
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CineMax - Movie Ticket Booking</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <?php if (isset($_SESSION['simulated_date'])): ?>
        <div style="background-color: #e74c3c; color: white; text-align: center; padding: 10px; font-weight: bold; position: sticky; top: 0; z-index: 1000;">
            NOTICE: You are viewing bookings for a simulated date: <?php echo htmlspecialchars($_SESSION['simulated_date']); ?>. This is not live data.
        </div>
    <?php endif; ?>
    <div class="container">
        <header>
            <img src="images/logo.png" alt="Cinemax Logo" class="logo">
            <div>
                <h1>Welcome, <?php echo htmlspecialchars($_SESSION["customer_name"]); ?>!</h1>
                <a href="customer_logout.php" style="color: white; text-decoration: none;">Logout</a>
            </div>
            <p>Your Ultimate Movie Experience</p>
            <div class="theme-switch">
                <label class="switch">
                    <input type="checkbox" id="theme-toggle">
                    <span class="slider"></span>
                </label>
            </div>
        </header>

        <main>
            <!-- Movie Selection -->
            <section class="movie-selection">
                <h2>Select a Movie</h2>
                <div class="movies-grid">
                    <?php
                        require_once 'db_config.php'; // Establish DB connection once at the top
                        $sql = "SELECT title, genre, price, image_url, data_movie FROM movies WHERE is_available = 1";
                        $result = mysqli_query($link, $sql);
                        while ($movie = mysqli_fetch_assoc($result)) {
                            echo '<div class="movie-card" data-movie="' . htmlspecialchars($movie['data_movie']) . '" data-price="' . htmlspecialchars($movie['price']) . '">';
                            echo '<img src="' . htmlspecialchars($movie['image_url']) . '" alt="' . htmlspecialchars($movie['title']) . '">';
                            echo '<h3>' . htmlspecialchars($movie['title']) . '</h3>';
                            echo '<p class="genre">' . htmlspecialchars($movie['genre']) . '</p>';
                            echo '<p class="price">LKR ' . number_format($movie['price'], 2) . '</p>';
                            echo '</div>';
                        }
                    ?>
                </div>
            </section>

            <!-- Showtime Selection -->
            <section class="showtime-selection" style="display: none;">
                <h2>Select Showtime</h2>
                <div class="showtimes"> 
                    <button class="time-btn" data-time="10:00 AM">10:00 AM</button>
                    <button class="time-btn" data-time="1:00 PM">1:00 PM</button>
                    <button class="time-btn" data-time="4:00 PM">4:00 PM</button>
                    <button class="time-btn" data-time="7:00 PM">7:00 PM</button>
                    <button class="time-btn" data-time="10:00 PM">10:00 PM</button>
                </div>
            </section>

            <!-- Seat Selection -->
            <section class="seat-selection" style="display: none;">
                <h2>Select Your Seats</h2>
                <div class="theater">
                    <div class="loader"></div>
                    <div class="screen">SCREEN</div>
                    <div class="seats-container">
                        <div class="seat-row" data-row="A">
                            <span class="row-label">A</span>
                            <div class="seat" data-seat="1"></div>
                            <div class="seat" data-seat="2"></div>
                            <div class="seat" data-seat="3"></div>
                            <div class="seat" data-seat="4"></div>
                            <div class="seat" data-seat="5"></div>
                            <div class="seat" data-seat="6"></div>
                            <div class="seat" data-seat="7"></div>
                            <div class="seat" data-seat="8"></div>
                            <span class="row-label">A</span>
                        </div>
                        <div class="seat-row" data-row="B">
                            <span class="row-label">B</span>
                            <div class="seat" data-seat="1"></div>
                            <div class="seat" data-seat="2"></div>
                            <div class="seat" data-seat="3"></div>
                            <div class="seat" data-seat="4"></div>
                            <div class="seat" data-seat="5"></div>
                            <div class="seat" data-seat="6"></div>
                            <div class="seat" data-seat="7"></div>
                            <div class="seat" data-seat="8"></div>
                            <span class="row-label">B</span>
                        </div>
                        <div class="seat-row" data-row="C">
                            <span class="row-label">C</span>
                            <div class="seat" data-seat="1"></div>
                            <div class="seat" data-seat="2"></div>
                            <div class="seat" data-seat="3"></div>
                            <div class="seat" data-seat="4"></div>
                            <div class="seat" data-seat="5"></div>
                            <div class="seat" data-seat="6"></div>
                            <div class="seat" data-seat="7"></div>
                            <div class="seat" data-seat="8"></div>
                            <span class="row-label">C</span>
                        </div>
                        <div class="seat-row" data-row="D">
                            <span class="row-label">D</span>
                            <div class="seat" data-seat="1"></div>
                            <div class="seat" data-seat="2"></div>
                            <div class="seat" data-seat="3"></div>
                            <div class="seat" data-seat="4"></div>
                            <div class="seat" data-seat="5"></div>
                            <div class="seat" data-seat="6"></div>
                            <div class="seat" data-seat="7"></div>
                            <div class="seat" data-seat="8"></div>
                            <span class="row-label">D</span>
                        </div>
                        <div class="seat-row" data-row="E">
                            <span class="row-label">E</span>
                            <div class="seat" data-seat="1"></div>
                            <div class="seat" data-seat="2"></div>
                            <div class="seat" data-seat="3"></div>
                            <div class="seat" data-seat="4"></div>
                            <div class="seat" data-seat="5"></div>
                            <div class="seat" data-seat="6"></div>
                            <div class="seat" data-seat="7"></div>
                            <div class="seat" data-seat="8"></div>
                            <span class="row-label">E</span>
                        </div>
                    </div>
                    <div class="legend">
                        <div class="legend-item">
                            <div class="seat available"></div>
                            <span>Available</span>
                        </div>
                        <div class="legend-item">
                            <div class="seat selected"></div>
                            <span>Selected</span>
                        </div>
                        <div class="legend-item">
                            <div class="seat occupied"></div>
                            <span>Occupied</span>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Food & Beverage Selection -->
            <section class="food-selection" style="display: none;">
                <h2>Select Food & Beverages</h2>
                <div class="food-grid">
                <?php
                        $food_sql = "SELECT name, price, image_url, data_item FROM food_items WHERE is_available = 1";
                        $food_result = mysqli_query($link, $food_sql);
                        while ($item = mysqli_fetch_assoc($food_result)) {
                            echo '<div class="food-card" data-item="' . htmlspecialchars($item['data_item']) . '" data-price="' . htmlspecialchars($item['price']) . '">';
                            echo '<img src="' . htmlspecialchars($item['image_url']) . '" alt="' . htmlspecialchars($item['name']) . '">';
                            echo '<h3>' . htmlspecialchars($item['name']) . '</h3>';
                            echo '<p class="price">LKR ' . number_format($item['price'], 2) . '</p>';
                            echo '<div class="quantity-selector">';
                            echo '<button class="quantity-btn minus">-</button>';
                            echo '<input type="number" class="quantity-input" value="0" min="0">';
                            echo '<button class="quantity-btn plus">+</button>';
                            echo '</div>';
                            echo '</div>';
                        }
                    ?>
                </div>
                <div class="skip-container">
                    <button id="skip-food-btn">Skip for now</button>
                </div>
            </section>

            <!-- Booking Summary -->
            <section class="booking-summary" style="display: none;">
                <h2>Booking Summary</h2>
                <div class="summary-details">
                    <div class="summary-item">
                        <span class="label">Movie:</span>
                        <span id="selected-movie">-</span>
                    </div>
                    <div class="summary-item">
                        <span class="label">Showtime:</span>
                        <span id="selected-time">-</span>
                    </div>
                    <div class="summary-item">
                        <span class="label">Seats:</span>
                        <span id="selected-seats">-</span>
                    </div>
                    <div class="summary-item">
                        <span class="label">Food & Beverages:</span>
                        <span id="selected-food">-</span>
                    </div>
                    <div class="summary-item">
                        <span class="label">Subtotal:</span>
                        <span id="summary-subtotal">LKR 0.00</span>
                    </div>
                    <div class="summary-item" id="summary-discount-item" style="display: none;">
                        <span class="label">Your Discount:</span>
                        <span id="summary-discount" style="color: #28a745;">-LKR 0.00</span>
                    </div>
                    <div class="summary-item total">
                        <span class="label">Grand Total:</span>
                        <span id="summary-total">LKR 0.00</span>
                    </div>
                </div>
            </section>

            <!-- Navigation Buttons -->
            <div class="navigation">
                <button id="back-btn" style="display: none;">Back</button>
                <button id="next-btn" style="display: none;">Next</button>
                <button id="book-btn" style="display: none;">Book Tickets</button>
            </div>
        </main>
    </div>

    <!-- Confirmation Modal -->
    <div id="confirmation-modal" class="modal" style="display: none;">
        <div class="modal-content">
            <h2>🎉 Booking Confirmed!</h2>
            <p>Your tickets have been successfully booked.</p>
            <div id="booking-details"></div>
            <button id="close-modal">Close</button>
        </div>
    </div>
    <script src="script.js"></script>
    <?php
        if (isset($link)) {
            mysqli_close($link); // Close the database connection at the end of the script
        }
    ?>
</body>
</html>