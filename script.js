// Movie Ticket Booking System
class MovieBookingSystem {
    constructor() {
        this.currentStep = 1;
        this.selectedMovie = null;
        this.selectedTime = null;
        this.selectedSeats = [];
        this.selectedFood = {};
        this.ticketPrice = 0;
        this.customerDiscountPercentage = 0; // To store the customer's discount
        this.state = {}; // To hold calculated totals
        
        this.occupiedSeats = []; // Will be fetched from server
        
        this.init();
    }
    
    async init() {
        // Fetch customer discount as soon as the system initializes
        await this.fetchCustomerDiscount();
        this.setupEventListeners();
        this.showStep(1);
    }

    async fetchCustomerDiscount() {
        try {
            const response = await fetch('api.php?action=get_customer_discount');
            const data = await response.json();
            this.customerDiscountPercentage = parseFloat(data.discount_percentage) || 0;
        } catch (error) {
            console.error('Could not fetch customer discount:', error);
        }
    }
    
    setupEventListeners() {
        // Movie selection
        document.querySelectorAll('.movie-card').forEach(card => {
            card.addEventListener('click', (e) => this.selectMovie(e.currentTarget));
            card.addEventListener('dblclick', (e) => {
                this.selectMovie(e.currentTarget);
                this.goNext();
            });
        });
        
        // Showtime selection
        document.querySelectorAll('.time-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectTime(e.currentTarget));
        });
        
        // Seat selection
        document.querySelectorAll('.seats-container .seat').forEach(seat => {
            seat.addEventListener('click', (e) => this.selectSeat(e.currentTarget));
        });
        
        // Food & Beverage selection
        document.querySelectorAll('.food-card').forEach(card => {
            const plusBtn = card.querySelector('.quantity-btn.plus');
            const minusBtn = card.querySelector('.quantity-btn.minus');
            const quantityInput = card.querySelector('.quantity-input');

            plusBtn.addEventListener('click', () => this.updateFoodQuantity(card, 1));
            minusBtn.addEventListener('click', () => this.updateFoodQuantity(card, -1));
            quantityInput.addEventListener('change', (e) => {
                const newQuantity = parseInt(e.target.value, 10);
                if (!isNaN(newQuantity) && newQuantity >= 0) {
                    this.setFoodQuantity(card, newQuantity);
                }
            });
        });

        // Navigation buttons
        document.getElementById('back-btn').addEventListener('click', () => this.goBack());
        document.getElementById('next-btn').addEventListener('click', () => this.goNext());
        document.getElementById('book-btn').addEventListener('click', () => this.bookTickets());
        document.getElementById('skip-food-btn').addEventListener('click', () => this.skipFood());

        // Modal close
        document.getElementById('close-modal').addEventListener('click', () => this.closeModal());
    }
    
    async fetchAndSetOccupiedSeats() {
        if (!this.selectedMovie || !this.selectedTime) return;

        const loader = document.querySelector('.seat-selection .loader');
        loader.style.display = 'block'; // Show loader

        try {
            const response = await fetch(`api.php?action=occupied_seats&movie=${this.selectedMovie.id}&time=${this.selectedTime}`);
            const data = await response.json();
            if (response.ok) {
                this.occupiedSeats = data;
            } else {
                throw new Error(data.message || 'Failed to fetch seats');
            }
            this.generateOccupiedSeats();
        } catch (error) {
            console.error('Error fetching occupied seats:', error);
        } finally {
            loader.style.display = 'none'; // Hide loader
        }
    }

    generateOccupiedSeats() {
        // First, reset all seats to a clean 'available' state
        document.querySelectorAll('.seats-container .seat').forEach(seat => {
            seat.classList.remove('occupied', 'selected');
            seat.classList.add('available');
        });

        // Now, mark the fetched seats as occupied
        this.occupiedSeats.forEach(seatId => {
            const [row, seatNum] = [seatId[0], seatId.substring(1)];
            const seatElement = document.querySelector(`[data-row="${row}"] [data-seat="${seatNum}"]`);
            if (seatElement) {
                seatElement.classList.add('occupied');
                seatElement.classList.remove('available');
            }
        });
        addSeatHoverEffects();
    }
    
    selectMovie(movieCard) {
        // Remove previous selection
        document.querySelectorAll('.movie-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        // Select current movie
        movieCard.classList.add('selected');
        this.selectedMovie = {
            name: movieCard.querySelector('h3').textContent.trim(),
            price: parseFloat(movieCard.dataset.price),
            id: movieCard.dataset.movie
        };
        this.ticketPrice = this.selectedMovie.price;

        // Reset subsequent steps
        this.selectedTime = null;
        this.selectedSeats = [];
        document.querySelectorAll('.time-btn').forEach(btn => btn.classList.remove('selected'));
        document.querySelectorAll('.seats-container .seat').forEach(seat => {
            seat.classList.remove('selected', 'occupied');
            seat.classList.add('available');
        });
        
        // Show next button
        document.getElementById('next-btn').style.display = 'block';
    }
    
    selectTime(timeBtn) {
        // Remove previous selection
        document.querySelectorAll('.time-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // Select current time
        timeBtn.classList.add('selected');
        this.selectedTime = timeBtn.dataset.time;

        // Reset seat selection when time changes
        this.selectedSeats = [];
        this.updateSeatCount();

        
        this.fetchAndSetOccupiedSeats();
        // Show next button
        document.getElementById('next-btn').style.display = 'block';
    }
    
    selectSeat(seatElement) {
        if (seatElement.classList.contains('occupied')) {
            return; // Can't select occupied seats
        }
        
        const row = seatElement.parentElement.dataset.row;
        const seatNum = seatElement.dataset.seat;
        const seatId = `${row}${seatNum}`;
        
        if (seatElement.classList.contains('selected')) {
            // Deselect seat
            seatElement.classList.remove('selected');
            seatElement.classList.add('available');
            this.selectedSeats = this.selectedSeats.filter(seat => seat !== seatId);
        } else {
            // Select seat (limit to 8 seats)
            if (this.selectedSeats.length < 8) {
                seatElement.classList.remove('available');
                seatElement.classList.add('selected');
                this.selectedSeats.push(seatId);
            } else {
                alert('You can select maximum 8 seats at a time.');
            }
        }
        
        // Show/hide next button based on seat selection
        if (this.selectedSeats.length > 0) {
            document.getElementById('next-btn').style.display = 'block';
        } else {
            document.getElementById('next-btn').style.display = 'none';
        }
        
        this.updateSeatCount();
    }
    
    updateFoodQuantity(foodCard, change) {
        const quantityInput = foodCard.querySelector('.quantity-input');
        let currentQuantity = parseInt(quantityInput.value, 10);
        let newQuantity = currentQuantity + change;

        if (newQuantity < 0) {
            newQuantity = 0;
        }

        this.setFoodQuantity(foodCard, newQuantity);
    }

    setFoodQuantity(foodCard, quantity) {
        const quantityInput = foodCard.querySelector('.quantity-input');
        quantityInput.value = quantity;

        const itemName = foodCard.dataset.item;
        const itemPrice = parseFloat(foodCard.dataset.price);

        if (quantity > 0) {
            this.selectedFood[itemName] = {
                quantity: quantity,
                price: itemPrice,
                name: foodCard.querySelector('h3').textContent.trim()
            };
        } else {
            delete this.selectedFood[itemName];
        }

        // Always show next button in food section
        document.getElementById('next-btn').style.display = 'block';
    }

    skipFood() {
        // Reset food selection
        this.selectedFood = {};
        document.querySelectorAll('.food-card').forEach(card => {
            card.querySelector('.quantity-input').value = 0;
        });
        this.goNext();
    }

    updateSeatCount() {
        const seatCount = this.selectedSeats.length;
        let totalAmount = seatCount * this.ticketPrice;

        // Add food cost to total
        for (const item in this.selectedFood) {
            totalAmount += this.selectedFood[item].quantity * this.selectedFood[item].price;
        }
        
        // Update summary if visible
        const summarySection = document.querySelector('.booking-summary');
        if (summarySection.style.display !== 'none') {
            document.getElementById('selected-seats').textContent = 
                this.selectedSeats.length > 0 ? this.selectedSeats.join(', ') : '-';
            document.getElementById('total-amount').textContent = `LKR ${totalAmount.toFixed(2)}`;
        }
    }
    
    showStep(step) {
        // Hide all sections
        document.querySelectorAll('section').forEach(section => {
            section.style.display = 'none';
        });
        
        // Hide all buttons
        document.getElementById('back-btn').style.display = 'none';
        document.getElementById('next-btn').style.display = 'none';
        document.getElementById('book-btn').style.display = 'none';
        
        this.currentStep = step;
        
        switch(step) {
            case 1:
                document.querySelector('.movie-selection').style.display = 'block';
                if (this.selectedMovie) {
                    document.getElementById('next-btn').style.display = 'block';
                }
                break;
            case 2:
                document.querySelector('.showtime-selection').style.display = 'block';
                document.getElementById('back-btn').style.display = 'block';
                if (this.selectedTime) {
                    document.getElementById('next-btn').style.display = 'block';
                }
                break;
            case 3:
                document.querySelector('.seat-selection').style.display = 'block';
                document.getElementById('back-btn').style.display = 'block';
                if (this.selectedSeats.length > 0) {
                    document.getElementById('next-btn').style.display = 'block';
                }
                break;
            case 4:
                document.querySelector('.food-selection').style.display = 'block';
                document.getElementById('back-btn').style.display = 'block';
                // Next button is always visible on this step, even with 0 items.
                document.getElementById('next-btn').style.display = 'block';
                break;
            case 5:
                document.querySelector('.booking-summary').style.display = 'block';
                document.getElementById('back-btn').style.display = 'block';
                this.updateBookingSummary();
                document.getElementById('book-btn').style.display = 'block'; // Always show book button here
                break;
        }
    }
    
    updateBookingSummary() {
        document.getElementById('selected-movie').textContent = this.selectedMovie.name;
        document.getElementById('selected-time').textContent = this.selectedTime;
        document.getElementById('selected-seats').textContent = this.selectedSeats.join(', ');

        const foodSummary = Object.values(this.selectedFood).map(item => 
            `${item.quantity}x ${item.name}`
        ).join(', ');
        document.getElementById('selected-food').textContent = foodSummary || 'None';

        // --- New Discount Calculation Logic ---
        const movieTotal = this.selectedSeats.length * this.ticketPrice;
        let foodTotal = 0;
        for (const item in this.selectedFood) {
            foodTotal += this.selectedFood[item].quantity * this.selectedFood[item].price;
        }
        
        const subtotal = movieTotal + foodTotal;
        const discountAmount = (subtotal * this.customerDiscountPercentage) / 100;
        const totalAmount = subtotal - discountAmount;

        // Store calculated values in state for later use (e.g., confirmation modal)
        this.state = { subtotal, discountAmount, totalAmount };

        // Update the UI
        document.getElementById('summary-subtotal').textContent = `LKR ${subtotal.toFixed(2)}`;
        
        const discountItem = document.getElementById('summary-discount-item');
        if (discountAmount > 0) {
            document.getElementById('summary-discount').textContent = `-LKR ${discountAmount.toFixed(2)}`;
            discountItem.style.display = 'flex';
        } else {
            discountItem.style.display = 'none';
        }

        document.getElementById('summary-total').textContent = `LKR ${totalAmount.toFixed(2)}`;

        // Show book button
        document.getElementById('book-btn').style.display = 'block';
    }

    goBack() {
        if (this.currentStep > 1) {
            this.showStep(this.currentStep - 1);
        }
    }

    goNext() {
        if (this.currentStep < 5) {
            this.showStep(this.currentStep + 1);
        }
    }
    
    async bookTickets() {
        const bookingId = this.generateBookingId();
        const bookingData = {
            movie: this.selectedMovie,
            showtime: this.selectedTime,
            seats: this.selectedSeats,
            food: this.selectedFood,
            bookingId: bookingId
            // No need to send totalAmount, server calculates it securely
        };
        
        document.getElementById('book-btn').disabled = true;
        document.getElementById('book-btn').textContent = 'Processing...';

        try {
            const response = await fetch('api.php?action=book', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(bookingData),
            });

            const result = await response.json();

            if (response.ok) {
                this.showConfirmationModal(result.bookingId);
            } else {
                alert(`Booking failed: ${result.message}`);
                document.getElementById('book-btn').disabled = false;
                document.getElementById('book-btn').textContent = 'Book Tickets';
            }
        } catch (error) {
            console.error('Error during booking:', error);
            alert('An error occurred while booking. Please try again.');
            document.getElementById('book-btn').disabled = false;
            document.getElementById('book-btn').textContent = 'Book Tickets';
        }
    }

    showConfirmationModal(bookingId) {
        const bookingDetails = document.getElementById('booking-details');
        
        let detailsHtml = `
            <p><strong>Booking ID:</strong> ${bookingId}</p>
            <p><strong>Movie:</strong> ${this.selectedMovie.name}</p>
            <p><strong>Showtime:</strong> ${this.selectedTime}</p>
            <p><strong>Seats:</strong> ${this.selectedSeats.join(', ')}</p>
        `;

        const foodSummary = Object.values(this.selectedFood).map(item => `${item.quantity}x ${item.name}`).join(', ');
        if (foodSummary) {
            detailsHtml += `<p><strong>Food & Beverages:</strong> ${foodSummary}</p>`;
        }

        detailsHtml += `<hr style="border: 1px solid #eee; margin: 10px 0;">`;
        detailsHtml += `<p><strong>Subtotal:</strong> LKR ${this.state.subtotal.toFixed(2)}</p>`;
        if (this.state.discountAmount > 0) {
            detailsHtml += `<p><strong>Discount Applied:</strong> <span style="color: #28a745;">-LKR ${this.state.discountAmount.toFixed(2)}</span></p>`;
        }
        detailsHtml += `<p style="font-size: 1.2rem;"><strong>Grand Total:</strong> <strong>LKR ${this.state.totalAmount.toFixed(2)}</strong></p>`;

        bookingDetails.innerHTML = detailsHtml;
        document.getElementById('confirmation-modal').style.display = 'flex';
    }
    
    generateBookingId() { // Using a more robust unique ID
        return 'CNMX-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 5).toUpperCase();
    }
    
    closeModal() {
        document.getElementById('confirmation-modal').style.display = 'none';
        // Reset the booking system for a fresh start without a page reload
        this.resetBooking();
    }
    
    resetBooking() {
        // Reset all selections
        this.selectedMovie = null;
        this.selectedTime = null;
        this.selectedSeats = [];
        this.selectedFood = {};
        this.ticketPrice = 0;
        
        // Clear UI selections
        document.querySelectorAll('.movie-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        document.querySelectorAll('.time-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        document.querySelectorAll('.seats-container .seat').forEach(seat => {
            seat.classList.remove('selected');
            seat.classList.remove('occupied');
            seat.classList.remove('available');
        });

        document.querySelectorAll('.food-card .quantity-input').forEach(input => {
            input.value = '0';
        });

        // Go back to step 1
        this.showStep(1);
    }
    
    // Utility method to add animation effects
    addLoadingEffect(element) {
        element.style.opacity = '0.6';
        element.style.pointerEvents = 'none';
        
        setTimeout(() => {
            element.style.opacity = '1';
            element.style.pointerEvents = 'auto';
        }, 300);
    }
    
    // Method to simulate real-time seat updates (for demo purposes)
    simulateRealTimeUpdates() {
        setInterval(() => {
            // Randomly mark some available seats as occupied (simulation)
            const availableSeats = document.querySelectorAll('.seat.available');
            if (availableSeats.length > 20 && Math.random() < 0.1) { // 10% chance every 30 seconds
                const randomSeat = availableSeats[Math.floor(Math.random() * availableSeats.length)];
                const row = randomSeat.parentElement.dataset.row;
                const seatNum = randomSeat.dataset.seat;
                const seatId = `${row}${seatNum}`;
                
                if (!this.selectedSeats.includes(seatId)) {
                    randomSeat.classList.remove('available');
                    randomSeat.classList.add('occupied');
                    this.occupiedSeats.push(seatId);
                }
            }
        }, 30000); // Check every 30 seconds
    }
}

// Animation utilities
function fadeIn(element, duration = 300) {
    element.style.opacity = '0';
    element.style.display = 'block';
    
    let opacity = 0;
    const timer = setInterval(() => {
        opacity += 50 / duration;
        element.style.opacity = opacity;
        
        if (opacity >= 1) {
            clearInterval(timer);
            element.style.opacity = '1';
        }
    }, 50);
}

function slideIn(element, direction = 'left', duration = 300) {
    const translateProperty = direction === 'left' ? 'translateX(-100%)' : 
                             direction === 'right' ? 'translateX(100%)' : 
                             direction === 'up' ? 'translateY(-100%)' : 'translateY(100%)';
    
    element.style.transform = translateProperty;
    element.style.transition = `transform ${duration}ms ease-in-out`;
    element.style.display = 'block';
    
    setTimeout(() => {
        element.style.transform = 'translate(0, 0)';
    }, 10);
}

// Enhanced seat selection with visual feedback
function addSeatHoverEffects() {
    // This function is now empty as the hover effects are handled purely by CSS.
}

// Initialize the booking system when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const bookingSystem = new MovieBookingSystem();
    
    // Add enhanced visual effects
    addSeatHoverEffects();
    
    // Optional: Enable real-time seat updates simulation
    // bookingSystem.simulateRealTimeUpdates();
    
    // Add keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modal = document.getElementById('confirmation-modal');
            if (modal.style.display === 'flex') {
                bookingSystem.closeModal();
            }
        }
        
        if (e.key === 'Enter') {
            const nextBtn = document.getElementById('next-btn');
            const bookBtn = document.getElementById('book-btn');
            
            if (nextBtn.style.display === 'block') {
                nextBtn.click();
            } else if (bookBtn.style.display === 'block') {
                bookBtn.click();
            }
        }
    });
    
    // Add smooth scrolling for better UX
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    });
    
    document.querySelectorAll('section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
    
    // Theme toggle functionality
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    // Check for saved theme in localStorage
    if (localStorage.getItem('theme') === 'dark') {
        body.classList.add('dark-mode');
        themeToggle.checked = true;
    }

    // Add event listener to toggle switch
    themeToggle.addEventListener('change', () => {
        if (themeToggle.checked) {
            body.classList.add('dark-mode');
            localStorage.setItem('theme', 'dark');
        } else {
            body.classList.remove('dark-mode');
            localStorage.setItem('theme', 'light');
        }
    });
});