----
----
<p align="center">
  <img src="images/logo.png" alt="CineMax Logo" width="400">
</p>

# 🎬 CineMax - Full-Stack Movie Ticket Booking System

CineMax is a comprehensive, modern, and responsive full-stack movie ticket booking system. It provides a seamless, feature-rich experience for customers and a powerful, data-driven admin panel for complete control over the platform. The application is built from the ground up using vanilla PHP for the backend, pure JavaScript (ES6+) for frontend interactivity, and MySQL for data persistence.

## ✨ Core Features

### 👩‍💻 Customer Application
- **Secure Customer Authentication:** Full login and registration system with securely hashed passwords.
- **Persistent Login:** A "Remember Me" feature allows customers to stay logged in across browser sessions using secure, single-use cookie tokens.
- **Dynamic Content:** Movies and food items are loaded directly from the database, managed by the admin.
- **Intuitive Multi-Step Booking Flow:**
  1.  **Movie & Showtime Selection:** Browse movies and pick a showtime.
  2.  **Interactive Seat Map:** Real-time theater map showing available, selected, and occupied seats to prevent double-booking.
  3.  **Food & Beverage:** Optionally add snacks and drinks to the order.
  4.  **Smart Booking Summary:** Automatically calculates subtotal, applies customer-specific discounts, and shows the grand total.
- **Loyalty Discount System:** Customers can be given percentage-based discounts, which are automatically applied at checkout.
- **Client-Side State Management:** A JavaScript class (`MovieBookingSystem`) manages the user's selections and state throughout the booking process.
- **Email Confirmation:** Automatically sends a detailed booking confirmation email to the customer using **PHPMailer**.
- **Theming:** A sleek Dark/Light mode toggle, with the user's preference saved in `localStorage`.

### 🔒 Admin Panel
- **Secure Authentication:** The admin panel is protected by a session-based login system. Passwords are securely hashed.
- **Comprehensive Analytics Dashboard:**
  -   Summary cards for total revenue, movie revenue, food revenue, total bookings, and unique customers.
  -   Date filter to view statistics for a specific day or all time.
  -   Interactive charts (powered by **Chart.js**) to visualize:
      -   Movie Revenue Performance (Ticket vs. Total)
      -   Movie Bookings & Seats Sold
      -   Food & Beverage Sales by Revenue
- **Content Management System (CMS):**
  -   **Add/Manage Movies:** Easily add new movies with details like title, genre, price, and a unique ID. Includes image upload for posters.
  -   **Archive/Restore Movies:** Soft-delete (archive) movies to make them unavailable for new bookings while preserving historical data.
  -   **Add/Manage Food Items:** Manage the food and beverage menu, including names, prices, and images.
  -   **Archive/Restore Food:** Soft-delete food items.
- **Customer Management:**
  -   View a list of all registered customers.
  -   See the total number of bookings for each customer.
  -   Assign and update percentage-based discounts for loyal customers.
  -   **Bulk Discount Tool:** Apply a discount to all customers who meet a minimum booking threshold.
  -   Delete customers and all their associated data.
- **Database Viewer:** A powerful and secure tool to browse the raw data of any table in the database directly from the admin panel.
- **Reporting & Data Management:**
  -   Generate and view daily sales reports for a specific date.
  -   Download daily reports or individual table data as CSV files.
  -   **Full Database Backup:** Create a `.sql` backup of the entire database with one click.
  -   **Download All as CSV:** Generate and download a ZIP archive containing a CSV file for every table in the database.
- **User Management:** Admins can add new admin users to the system.
- **System Settings:** Configure application settings, such as SMTP email credentials, directly from the UI. **Passwords are encrypted at rest** in the database using OpenSSL.

## 🛠️ Technology Stack

- **Backend:** **PHP**
  - Handles API requests, database interaction, customer/admin authentication, and email sending.
- **Frontend:**
  - **HTML5:** Semantic markup for structure.
  - **CSS3:** Modern styling with Flexbox, Grid, and custom properties for theming and responsiveness.
  - **Vanilla JavaScript (ES6+):** Powers all client-side interactivity, state management, and API communication using an object-oriented approach (`AdminPanel` and `MovieBookingSystem` classes).
- **Database:** **MySQL**
  - Stores all application data, including movies, food, bookings, and users.
- **Server:** A local server environment like **XAMPP** or **WAMP** (Apache, MySQL, PHP).
- **Key Libraries:**
  - **Chart.js:** For data visualization in the admin dashboard.
  - **PHPMailer:** For sending SMTP-based emails for booking confirmations.
  - **OpenSSL (via PHP):** For strong symmetric encryption of sensitive settings like the email password at rest.

## 🏗️ System Architecture & File Structure

The application follows a client-server model where the frontend (JavaScript) communicates with the backend (PHP API) to fetch and submit data.

```mermaid
graph TD
    subgraph "Client-Side (Browser)"
        User[("fa:fa-user Customer")] --> C_UI["index.php + script.js<br><i>Booking SPA</i>"]
        Admin[("fa:fa-user-shield Admin")] --> A_UI["admin.php<br><i>Management SPA</i>"]
    end

    subgraph "Server-Side (PHP on Apache)"
        C_UI -- "AJAX (fetch)" --> PublicAPI["api.php<br><i>Public Data & Booking</i>"]
        C_UI -- "Page Load Auth" --> AuthCheck["auth_check.php<br><i>Session & Cookie Auth</i>"]
        A_UI -- "AJAX (fetch)" --> AdminAPI["admin_api.php<br><i>Protected Admin Actions</i>"]
        
        PublicAPI --> DB_Config["db_config.php"]
        AdminAPI --> DB_Config
        AuthCheck --> DB_Config
        
        DB_Config --> DB["(fa:fa-database MySQL Database)"]
        
        PublicAPI -- "Sends Mail" --> Emailer["PHPMailer Service"]
    end

    subgraph "External Services"
        Emailer -- "SMTP" --> SMTP_Server[("fa:fa-server SMTP Server<br>e.g., Gmail, Outlook")]
    end

    style User fill:#f9f,stroke:#333,stroke-width:2px
    style Admin fill:#ccf,stroke:#333,stroke-width:2px
```

### File-by-File Explanation

#### 🏗️ Project & Configuration Files

`database.sql`
- **Purpose:** The master SQL script for the entire application.
- **Logic:** Contains all `CREATE TABLE` and `INSERT` statements required to set up a fresh, fully-functional database with sample data for both the customer and admin sections.

`config.php`
- **Purpose:** The single source of truth for configuration.
- **Logic:** Defines constants for database credentials and security settings (like the `ENCRYPTION_KEY`). It also contains the code to establish the reusable MySQL connection (`$link`) for the entire application.

`db_config.php`
- **Purpose:** A simple helper file to ensure the database connection is established.
- **Logic:** Its only job is to `require_once 'config.php'`, making it easy to include the database connection in other files with a single line.

`composer.json` / `composer.lock` / `vendor/`
- **Purpose:** PHP dependency management.
- **Logic:** `composer.json` declares the project's need for `PHPMailer`. `composer install` reads this file, downloads the library into the `vendor/` directory, and creates the `vendor/autoload.php` file, which is used to load the library in `api.php`.

---

#### 👩‍💻 Customer Application Files

`landing.php` / `signup.php` / `customer_login.php`
- **Purpose:** Handles customer registration and login.
- **Logic:** Provides forms for new and existing customers. `customer_login.php` verifies credentials against the `customers` table, manages the customer's session, and handles the "Remember Me" feature by creating secure tokens stored in the `auth_tokens` table and a corresponding cookie.

`auth_check.php`
- **Purpose:** Centralizes authentication logic for protected customer pages.
- **Logic:** Checks for an active PHP session. If no session exists, it checks for a valid "Remember Me" cookie. If a valid cookie and token are found in the `auth_tokens` table, it regenerates the user's session, effectively logging them in automatically. This file is included at the top of any page that requires a customer to be logged in.

`index.php`
- **Purpose:** The main entry point for the user-facing application.
- **Logic:**
  - **Requires customer login.** It includes `auth_check.php` to verify the user's session or "Remember Me" cookie. If the user is not authenticated, it redirects them to `landing.php`.
  - Renders the main HTML structure for the multi-step booking interface.
  - Uses PHP to dynamically fetch and display the list of movies and food items from the database on initial page load.

`customer_logout.php`
- **Purpose:** Securely logs the customer out.
- **Logic:** Clears the "Remember Me" cookie and its corresponding token from the database, unsets all customer-specific session variables, and destroys the session, then redirects the user to the `landing.php` page.

`script.js`
- **Purpose:** The heart of the frontend application.
- **Logic:**
  - Contains the `MovieBookingSystem` class, which encapsulates all frontend logic and state.
  - On initialization, it fetches the logged-in customer's discount percentage from the API.
  - Handles all user interactions: movie/time selection, seat clicks, food quantity changes.
  - Manages the multi-step navigation (`showStep`, `goNext`, `goBack`).
  - **Calculates and displays** the subtotal, discount, and grand total in the summary.
  - Communicates with `api.php` using `fetch()` to:
    - Get occupied seats for a specific movie/showtime.
    - Post the final booking data.
  - Implements the dark/light theme toggle and saves the preference.

`api.php`
- **Purpose:** The RESTful API endpoint for the customer booking system.
- **Logic:**
  - Handles `GET` requests to fetch public data (movies, food items, occupied seats).
  - Handles `POST` requests to create a new booking.
  - **`create_booking()` function:**
    - Receives booking data as a JSON payload.
    - **Securely recalculates all totals on the server-side**, fetching movie and food prices from the database to prevent client-side price manipulation.
    - Fetches the customer's discount from the database and applies it to the final total.
    - Uses a **MySQL transaction** to ensure data integrity: it inserts into `bookings`, `occupied_seats`, and `booking_food` tables. If any step fails, the entire transaction is rolled back.
    - After a successful transaction, it calls `send_booking_confirmation_email()` to notify the user.
  - **`send_booking_confirmation_email()` function:**
    - Configures and uses the PHPMailer library to send a detailed HTML confirmation email via an external SMTP server (e.g., Outlook).
    - Fetches SMTP credentials from the `settings` table in the database and **decrypts the password** just-in-time for sending the email.

---

#### 🔒 Admin Panel Files

`login.php`
- **Purpose:** Secure login page for administrators.
- **Logic:**
  - Presents a login form.
  - On submission, it checks credentials against the `users` table in the database.
  - It uses prepared statements (`mysqli_prepare`) to prevent SQL injection.
  - It verifies the password using `password_verify()` against the hashed password in the database.
  - If successful, it sets `$_SESSION["loggedin"] = true` and redirects to `admin.php`.

`admin.php`
- **Purpose:** The main dashboard and management interface for admins.
- **Logic:**
  - Checks if the user is logged in via the session; if not, redirects to `login.php`.
  - The page is a Single Page Application (SPA) where different sections (Dashboard, Add Movie, etc.) are shown/hidden using JavaScript.
  - **Embedded JavaScript (`AdminPanel` class):**
    - Fetches all dashboard data from `admin_api.php` and renders the summary cards and charts.
    - Handles the forms for adding movies and food items, including image previews and AJAX submission.
    - Dynamically loads and displays lists of current movies and food items.
    - Implements the "Delete" functionality with a confirmation prompt.
    - Powers the Database Viewer by first fetching table names and then loading table data on demand.
    - Manages customer discounts.

`admin_api.php`
- **Purpose:** The secure, session-protected API for the admin panel.
- **Logic:**
  - **Security First:** The first thing it does is check for a valid admin session. If not found, it returns a `401 Unauthorized` error.
  - A `switch` statement routes requests based on an `action` query parameter (`?action=...`).
  - **`get_dashboard_summary()`:** Executes multiple complex SQL queries (with `JOIN`s, `GROUP BY`, `SUM`, `COUNT`) to aggregate all the data needed for the dashboard charts and cards.
  - **`add_movie()` / `add_food()`:** Handle form data and file uploads (`move_uploaded_file`) to add new items to the database.
  - **`delete_movie()`:** Uses a transaction to delete a movie and all its associated bookings to maintain database integrity.
  - **`get_customers_with_booking_count()` / `update_customer_discount()`:** Powers the customer management and discount features.
  - **`get_table_names()` / `get_table_data()`:** Powers the Database Viewer feature, with a basic security check to ensure the requested table exists.
  - **`update_email_settings()`:** Securely saves SMTP settings to the database, **encrypting the password** before storage.

`logout.php`
- **Purpose:** Securely logs the administrator out.
- **Logic:** Unsets all session variables and destroys the session, then redirects to the login page.

---

#### 🎨 Common Styling

`styles.css`
- **Purpose:** Global stylesheet for the entire application.
- **Logic:**
  - Contains styles for both the user-facing `index.php` and the `admin.php` panel.
  - Uses CSS variables for colors, making the theme switch easy to implement.
  - The `.dark-mode` class overrides the default styles to apply the dark theme.
  - Includes responsive design rules using `@media` queries.

## 🗄️ Database Schema

The database is the backbone of the application, designed to store all information in a structured and relational way.

```mermaid
erDiagram
    users {
        int id PK
        varchar username UK
        varchar password
        timestamp created_at
    }

    auth_tokens {
        int id PK
        varchar selector UK
        varchar hashed_validator
        int customer_id FK
        datetime expires
    }

    settings {
        varchar setting_key PK
        text setting_value
    }

    customers {
        int id PK
        varchar name
        varchar email UK
        varchar phone
        varchar password
        timestamp created_at
        decimal discount_percentage
    }

    movies {
        int id PK
        varchar title
        varchar genre
        decimal price
        varchar image_url
        varchar data_movie UK "Unique slug for URL/API"
        boolean is_available
    }

    food_items {
        int id PK
        varchar name
        varchar data_item UK "Unique slug for URL/API"
        decimal price
        varchar image_url
        boolean is_available "Default 1"
    }

    bookings {
        int id PK
        varchar booking_id UK
        int customer_id FK
        int movie_id FK
        varchar showtime
        varchar seats
        decimal sub_total
        decimal discount_amount
        decimal total_amount
        timestamp booking_date
    }

    booking_food {
        int id PK
        varchar booking_id FK "Refers to bookings.booking_id"
        int food_item_id FK
        int quantity
        decimal price_at_booking
    }

    occupied_seats {
        int id PK
        varchar movie_data_movie
        varchar showtime
        date show_date
        varchar seat_id
        varchar booking_id FK "Refers to bookings.booking_id"
    }

    users ||--|{ settings : "manages"
    customers ||--|{ auth_tokens : "has"
    customers ||--|{ bookings : "makes"
    movies ||--|{ bookings : "is for"
    bookings ||--|{ booking_food : "includes"
    food_items ||--|{ booking_food : "is part of"
    bookings ||--|{ occupied_seats : "creates"
    movies ||--|{ occupied_seats : "has"
```

### Table Explanations

- **`users`**: Stores admin credentials. `password` is a hash.
- **`auth_tokens`**: Stores secure tokens for the "Remember Me" functionality. Links a `selector` (public identifier) to a customer and an expiry date.
- **`movies`**: The catalog of movies available for booking.
- **`settings`**: A key-value store for application-wide settings that can be managed from the admin panel, such as encrypted email credentials.
- **`food_items`**: The menu of available food and beverages.
- **`bookings`**: The main table for storing every confirmed booking. It links to a movie.
- **`booking_food`**: A pivot table linking a booking to the food items purchased. It stores the `price_at_booking` to ensure that if an item's price changes later, old reports remain accurate.
- **`occupied_seats`**: This table is a denormalized, performance-optimized way to quickly fetch all occupied seats for a given movie and showtime, which is critical for the interactive seat map. While this data could be derived from the `bookings` table, having it separate makes the query much faster.

## 🚀 Setup and Installation

1.  **Prerequisites:**
    -   A local web server environment like **XAMPP** or **WAMP**.
    -   A web browser (Chrome, Firefox, etc.).
    -   A MySQL database.
    -   Composer to install PHP dependencies (for PHPMailer).

2.  **Clone the Repository:**
    ```bash
    git clone https://github.com/yourusername/cinemax.git
    ```

3.  **Place Files:**
    -   Move the entire `cinemax` folder into your server's web root (e.g., `C:/xampp/htdocs/`).

4.  **Database Setup:**
    -   Open phpMyAdmin (usually at `http://localhost/phpmyadmin`).
    -   Create a new database, for example, named `cinemax_db`.
    -   Select the new database and import the `database.sql` file into it. This will create all the necessary tables and populate them with sample data.

5.  **Install Dependencies:**
    -   Open a terminal or command prompt in the `cinemax` directory.
    -   Run Composer to install PHPMailer:
    ```bash
    composer install
    ```

6.  **Configuration:**
    -   Open `config.php`.
    -   Verify the database credentials match your local setup (they are likely correct for a default XAMPP installation).

7.  **Launch:**
    -   **User Application:** Navigate to `http://localhost/cinemax/` or `http://localhost/cinemax/index.php`.
    -   **Admin Panel:** Navigate to `http://localhost/cinemax/login.php`.
        -   Log in using the credentials for an admin user you have added to the `users` table in your database.

## ⚠️ Security Considerations
- **Encrypted Credentials:** The SMTP password is encrypted using AES-256-CBC before being stored in the database, providing strong protection for sensitive credentials at rest.

- **SQL Injection:** The application primarily uses prepared statements to prevent SQL injection. It is critical to ensure that any remaining queries using `mysqli_real_escape_string` are converted to prepared statements for maximum security in a production environment.
- **Error Reporting:** Production environments should have error reporting (`display_errors`) turned off in `php.ini` to avoid leaking sensitive path or database information. Errors should be logged to a file instead.
- **File Uploads:** The file upload logic has basic checks (e.g., `getimagesize`). For a production system, more robust validation is needed (e.g., checking file extensions against a whitelist, limiting file size, and potentially scanning for malware).
- **Cross-Site Scripting (XSS):** The application uses `htmlspecialchars()` when rendering data in `index.php`, which is good practice to prevent XSS. This should be consistently applied wherever user-generated or database content is displayed.
