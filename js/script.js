document.addEventListener('DOMContentLoaded', () => {

    // 1. Mobile Navigation Toggle
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav-links');
    const header = document.querySelector('header');

    if (burger && nav) {
        burger.addEventListener('click', () => {
            // Toggle Nav
            nav.classList.toggle('nav-active');

            // Burger Animation
            burger.classList.toggle('toggle');

            // Optional: prevent background scrolling when menu is open
            if (nav.classList.contains('nav-active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = 'auto';
            }
        });
    }

    // 2. Sticky Navbar Background on Scroll
    window.addEventListener('scroll', () => {
        if (!header) return;
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Handle initial load scroll position
    if (header && window.scrollY > 50) {
        header.classList.add('scrolled');
    }

    // 3. Scroll Animations using Intersection Observer
    const faders = document.querySelectorAll('.fade-in-up');

    const appearOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const appearOnScroll = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('appear');
                observer.unobserve(entry.target);
            }
        });
    }, appearOptions);

    faders.forEach(fader => {
        appearOnScroll.observe(fader);
    });

    // 4. Set Active Link based on Current Page
    const currentPath = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.nav-links a');

    navLinks.forEach(link => {
        const linkPath = link.getAttribute('href');
        // If empty path, it means index.html or root
        if ((currentPath === '' && linkPath === 'index.html') || currentPath === linkPath) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // 5. Dark Mode Toggle
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    // Check local storage for theme
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme === 'dark') {
        body.classList.add('dark-mode');
        if (themeToggle) themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('dark-mode');
            let theme = 'light';
            if (body.classList.contains('dark-mode')) {
                theme = 'dark';
                themeToggle.innerHTML = '<i class="fa-solid fa-sun" style="animation: spin 0.5s ease"></i>';
            } else {
                themeToggle.innerHTML = '<i class="fa-solid fa-moon" style="animation: spinReverse 0.5s ease"></i>';
            }
            localStorage.setItem('theme', theme);
        });
    }

    // 8. Toast Notification System
    window.showToast = (message, type = 'info') => {
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icons = {
            success: 'fa-circle-check',
            error: 'fa-circle-xmark',
            info: 'fa-circle-info'
        };

        toast.innerHTML = `
            <i class="fa-solid ${icons[type] || icons.info}"></i>
            <div class="toast-content">
                <div class="toast-message">${message}</div>
            </div>
            <div class="toast-progress"></div>
        `;

        container.appendChild(toast);

        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 10);

        // Auto remove
        setTimeout(() => {
            toast.classList.add('hide');
            setTimeout(() => toast.remove(), 500);
        }, 5000);
    };

    // Replace previous alerts with Toasts
    const chatWidget = document.getElementById('chat-widget');
    if (chatWidget) {
        // Redefining the listener to use Toast
        chatWidget.onclick = () => {
            showToast('Connecting you with a travel consultant...', 'info');
        };
    }

    // 6. Handle Package Selection from URL (Restored)
    const urlParams = new URLSearchParams(window.location.search);
    const selectedPackage = urlParams.get('package');
    const subjectInput = document.getElementById('subject-input');

    if (selectedPackage && subjectInput) {
        subjectInput.value = selectedPackage;
    }

    // Auto-fill Email if logged in
    const userEmail = localStorage.getItem('user_email');
    const emailInput = document.getElementById('email-address');
    if (userEmail && emailInput) {
        emailInput.value = userEmail;
    }

    // 7. Global Auth Guard for Booking Links
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (link && link.getAttribute('href')?.includes('package=')) {
            if (!isUserLoggedIn()) {
                e.preventDefault();
                showToast('Please login to process your booking.', 'info');

                // Construct redirect URL
                const href = link.getAttribute('href');
                const pkgMatch = href.match(/package=([^&]*)/);
                const pkg = pkgMatch ? pkgMatch[1] : '';

                setTimeout(() => {
                    window.location.href = `login.html?redirect=contact.html&package=${pkg}`;
                }, 1200);
            }
        }
    });

    // 9. Auth Logic & Guards
    const isUserLoggedIn = () => localStorage.getItem('user_auth') === 'true';

    const renderAuthButtons = () => {
        const container = document.getElementById('nav-auth-container');
        if (!container) return;

        if (isUserLoggedIn()) {
            const email = localStorage.getItem('user_email') || 'User';
            const nameMatch = email.split('@')[0];
            const name = nameMatch.charAt(0).toUpperCase() + nameMatch.slice(1);

            container.innerHTML = `
                <div class="nav-profile">
                    <div class="profile-icon"><i class="fa-solid fa-user"></i></div>
                    <span class="profile-name" style="font-size: 0.95rem;">${name}</span>
                    <i class="fa-solid fa-chevron-down" style="font-size: 0.7rem;"></i>
                    <div class="profile-dropdown">
                        <a href="bookings.html"><i class="fa-solid fa-book-open"></i> My Bookings</a>
                        <a href="#" class="logout-btn"><i class="fa-solid fa-arrow-right-from-bracket"></i> Logout</a>
                    </div>
                </div>
            `;
            const logoutBtn = container.querySelector('.logout-btn');
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('user_auth');
                localStorage.removeItem('user_email');
                showToast('Logged out successfully.', 'info');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            });
        } else {
            container.innerHTML = `<a href="login.html" class="btn" style="padding: 8px 18px; font-size: 0.85rem;">Login</a>`;
        }
    };

    renderAuthButtons();

    // Guard for Bookings Page
    if (window.location.pathname.includes('bookings.html')) {
        if (!isUserLoggedIn()) {
            window.location.href = 'login.html?redirect=bookings.html';
        }
    }

    // Guard for Booking Form Submission (contact.html)
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();

            if (!isUserLoggedIn()) {
                showToast('Please login to process your booking.', 'info');
                setTimeout(() => {
                    const currentPkg = document.getElementById('subject-input')?.value || '';
                    window.location.href = `login.html?redirect=contact.html&package=${encodeURIComponent(currentPkg)}`;
                }, 1500);
                return;
            }

            // ... (capture logic remains same)
            const nameInput = document.getElementById('full-name');
            const emailInput = document.getElementById('email-address');
            const phoneInput = document.getElementById('phone-number');
            const travelersInput = document.getElementById('traveler-count');
            const dateInput = document.getElementById('travel-date');
            const pkgInput = document.getElementById('subject-input');
            const messageInput = document.getElementById('message-content');

            if (!nameInput || !emailInput || !pkgInput || !messageInput) return;

            const booking = {
                id: Date.now(),
                name: nameInput.value,
                email: emailInput.value,
                phone: phoneInput ? phoneInput.value : 'N/A',
                travelers: travelersInput ? travelersInput.value : '1',
                travelDate: dateInput ? dateInput.value : 'TBD',
                package: pkgInput.value,
                message: messageInput.value,
                date: new Date().toLocaleDateString(),
                status: 'Pending'
            };

            let bookings = JSON.parse(localStorage.getItem('travel_bookings')) || [];
            bookings.unshift(booking);
            localStorage.setItem('travel_bookings', JSON.stringify(bookings));

            showToast('Booking request sent successfully!', 'success');

            setTimeout(() => {
                window.location.href = 'bookings.html';
            }, 1000);
        });
    }

    // Mockup Auth Handling for login/signup pages
    const authForms = document.querySelectorAll('.auth-form');
    authForms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const type = form.id === 'login-form' ? 'logged in' : 'signed up';
            showToast(`Successfully ${type}!`, 'success');
            localStorage.setItem('user_auth', 'true');

            // Capture and store email
            const emailInput = form.querySelector('input[type="email"]');
            if (emailInput) {
                localStorage.setItem('user_email', emailInput.value);
            }

            // Check for redirect parameter
            const params = new URLSearchParams(window.location.search);
            const redirect = params.get('redirect');
            const pkg = params.get('package');

            setTimeout(() => {
                if (redirect) {
                    let url = redirect;
                    if (pkg) url += `?package=${encodeURIComponent(pkg)}`;
                    window.location.href = url;
                } else {
                    window.location.href = 'index.html';
                }
            }, 1500);
        });
    });

    // 10. Search and Filter Packages
    const packageSearch = document.getElementById('package-search');
    const priceFilter = document.getElementById('price-filter');
    const packagesGrid = document.getElementById('packages-grid');

    if (packagesGrid && (packageSearch || priceFilter)) {
        const packageCards = packagesGrid.querySelectorAll('.card');

        const filterPackages = () => {
            const searchTerm = packageSearch ? packageSearch.value.toLowerCase() : '';
            const maxPrice = priceFilter ? priceFilter.value : 'all';

            packageCards.forEach(card => {
                const title = card.querySelector('h3').textContent.toLowerCase();
                const desc = card.querySelector('p').textContent.toLowerCase();
                const priceText = card.querySelector('.price-tag').textContent;

                // e.g "PKR 350,000 / pp" -> 350000
                const price = parseInt(priceText.replace(/[^0-9]/g, ''), 10);

                let show = true;

                // Search term matching
                if (searchTerm && !title.includes(searchTerm) && !desc.includes(searchTerm)) {
                    show = false;
                }

                // Price matching
                if (maxPrice === 'under500k' && price >= 500000) {
                    show = false;
                } else if (maxPrice === 'over500k' && price < 500000) {
                    show = false;
                }

                card.style.display = show ? 'block' : 'none';
            });
        };

        if (packageSearch) packageSearch.addEventListener('input', filterPackages);
        if (priceFilter) priceFilter.addEventListener('change', filterPackages);
    }
});
