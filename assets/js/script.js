// Seed2Greens - JavaScript Functions

// Global (header) bindings — run ONCE because the navbar/header persist
// across AJAX navigations. Guarded so they are never double-bound.
function initGlobalOnce() {
    if (window.__s2gGlobalBound) return;
    window.__s2gGlobalBound = true;

    // === Mobile Menu Toggle ===
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
                navMenu.classList.remove('active');
            }
        });
    }

    // === Mobile Dropdown Toggle ===
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');

    dropdownToggles.forEach(function(toggle) {
        toggle.addEventListener('click', function(e) {
            if (window.innerWidth <= 768) {
                e.preventDefault();
                this.parentElement.classList.toggle('active');
            }
        });
    });
}

// Page-content bindings — run on every navigation (initial load + AJAX swaps)
// so that sliders, add-to-cart, forms, FAQ, etc. keep working after the
// <main> content is replaced.
function initContent() {
    initGlobalOnce();

    // === Quantity Controls ===
    const quantityInputs = document.querySelectorAll('.quantity-control input:not(.cart-quantity-input)');
    
    quantityInputs.forEach(function(input) {
        const minusBtn = input.previousElementSibling;
        const plusBtn = input.nextElementSibling;
        
        if (minusBtn) {
            minusBtn.addEventListener('click', function() {
                let value = parseInt(input.value);
                if (value > 1) {
                    input.value = value - 1;
                    // Trigger change event
                    input.dispatchEvent(new Event('change'));
                }
            });
        }
        
        if (plusBtn) {
            plusBtn.addEventListener('click', function() {
                let value = parseInt(input.value);
                const max = parseInt(input.getAttribute('max')) || 99;
                if (value < max) {
                    input.value = value + 1;
                    input.dispatchEvent(new Event('change'));
                }
            });
        }
    });
    
    // === Flash Message Auto-close ===
    const flashMessages = document.querySelectorAll('.flash-message');
    flashMessages.forEach(function(msg) {
        setTimeout(function() {
            msg.style.opacity = '0';
            setTimeout(function() {
                msg.remove();
            }, 300);
        }, 4000);
    });
    
    // === Form Validation ===
    const forms = document.querySelectorAll('form[data-validate]');
    
    forms.forEach(function(form) {
        form.addEventListener('submit', function(e) {
            let isValid = true;
            
            // Check required fields
            const requiredFields = form.querySelectorAll('[required]');
            requiredFields.forEach(function(field) {
                if (!field.value.trim()) {
                    isValid = false;
                    field.classList.add('error');
                    
                    // Add error styling if not exists
                    if (!field.nextElementSibling || !field.nextElementSibling.classList.contains('error-message')) {
                        const error = document.createElement('span');
                        error.className = 'error-message';
                        error.style.cssText = 'color: #dc3545; font-size: 12px; margin-top: 5px; display: block;';
                        error.textContent = 'This field is required';
                        field.parentNode.insertBefore(error, field.nextSibling);
                    }
                } else {
                    field.classList.remove('error');
                    const error = field.parentNode.querySelector('.error-message');
                    if (error) error.remove();
                }
            });
            
            // Email validation
            const emailFields = form.querySelectorAll('input[type="email"]');
            emailFields.forEach(function(field) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (field.value && !emailRegex.test(field.value)) {
                    isValid = false;
                    field.classList.add('error');
                }
            });
            
            // Password match validation
            const confirmPassword = form.querySelector('#confirm_password');
            const password = form.querySelector('#password');
            
            if (confirmPassword && password) {
                if (confirmPassword.value !== password.value) {
                    isValid = false;
                    confirmPassword.classList.add('error');
                }
            }
            
            if (!isValid) {
                e.preventDefault();
            }
        });
    });
    
    // === Password Toggle ===
    const passwordToggles = document.querySelectorAll('.password-toggle');
    
    passwordToggles.forEach(function(toggle) {
        toggle.addEventListener('click', function() {
            const input = this.previousElementSibling;
            if (input.type === 'password') {
                input.type = 'text';
                this.innerHTML = '<i class="fas fa-eye-slash"></i>';
            } else {
                input.type = 'password';
                this.innerHTML = '<i class="fas fa-eye"></i>';
            }
        });
    });
    
    // === Confirmation Dialogs ===
    const confirmButtons = document.querySelectorAll('[data-confirm]');
    
    confirmButtons.forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            const message = this.getAttribute('data-confirm') || 'Are you sure?';
            if (!confirm(message)) {
                e.preventDefault();
            }
        });
    });
    
    // === Auto-calculate totals on cart page ===
    const quantityInputsCart = document.querySelectorAll('.cart-quantity-input');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const cartDeliveryFeeEl = document.getElementById('cart-delivery-fee');
    const cartGrandTotalEl = document.getElementById('cart-grand-total');
    
    function updateCartTotals() {
        let subtotal = 0;
        quantityInputsCart.forEach(function(input) {
            const row = input.closest('tr');
            const checkbox = row ? row.querySelector('.cart-item-checkbox') : null;
            if (checkbox && checkbox.checked) {
                const price = parseFloat(input.getAttribute('data-price')) || 0;
                const qty = parseInt(input.value) || 0;
                subtotal += price * qty;
            }
        });
        const deliveryFee = subtotal > 0 ? 50 : 0;
        const total = subtotal + deliveryFee;
        
        if (cartSubtotalEl) cartSubtotalEl.textContent = 'Rs. ' + subtotal.toFixed(2);
        if (cartDeliveryFeeEl) cartDeliveryFeeEl.textContent = 'Rs. ' + deliveryFee.toFixed(2);
        if (cartGrandTotalEl) cartGrandTotalEl.textContent = 'Rs. ' + total.toFixed(2);
    }
    
    function updateRowSubtotal(input) {
        const price = parseFloat(input.getAttribute('data-price')) || 0;
        const qty = parseInt(input.value) || 0;
        const subtotal = price * qty;
        const row = input.closest('tr');
        const subtotalCell = row ? row.querySelector('.cart-item-subtotal') : null;
        if (subtotalCell) {
            subtotalCell.innerHTML = '<strong>Rs. ' + subtotal.toFixed(2) + '</strong>';
        }
    }
    
    function syncCartQuantity(input) {
        const form = input.closest('.cart-qty-form');
        if (!form) return;
        
        const formData = new FormData(form);
        formData.append('update_cart', '1');
        
        fetch(form.action || window.location.href, {
            method: 'POST',
            body: formData,
            headers: { 'X-Requested-With': 'XMLHttpRequest' }
        }).catch(function() {
            // Silently fail - UI already updated
        });
    }
    
    quantityInputsCart.forEach(function(input) {
        const form = input.closest('.cart-qty-form');
        const minusBtn = form?.querySelector('[data-action="decrease"]');
        const plusBtn = form?.querySelector('[data-action="increase"]');
        
        if (minusBtn) {
            minusBtn.addEventListener('click', function() {
                let value = parseInt(input.value);
                if (value > parseInt(input.min)) {
                    input.value = value - 1;
                    updateRowSubtotal(input);
                    updateCartTotals();
                    syncCartQuantity(input);
                }
            });
        }
        
        if (plusBtn) {
            plusBtn.addEventListener('click', function() {
                let value = parseInt(input.value);
                const max = parseInt(input.max);
                if (value < max) {
                    input.value = value + 1;
                    updateRowSubtotal(input);
                    updateCartTotals();
                    syncCartQuantity(input);
                }
            });
        }
        
        input.addEventListener('change', function() {
            const form = this.closest('.cart-qty-form');
            if (form) {
                let value = parseInt(this.value);
                const min = parseInt(this.min);
                const max = parseInt(this.max);
                if (value < min) this.value = min;
                if (value > max) this.value = max;
                updateRowSubtotal(this);
                updateCartTotals();
                syncCartQuantity(this);
            }
        });
    });
    
    // === Cart Checkout Selection ===
    const selectAllCheckbox = document.getElementById('selectAll');
    const itemCheckboxes = document.querySelectorAll('.cart-item-checkbox');
    const checkoutForm = document.getElementById('checkout-selection-form');
    
    if (selectAllCheckbox && itemCheckboxes.length > 0) {
        function updateSelectAllState() {
            const checkedCount = Array.from(itemCheckboxes).filter(function(cb) { return cb.checked; }).length;
            selectAllCheckbox.checked = checkedCount === itemCheckboxes.length;
            selectAllCheckbox.indeterminate = checkedCount > 0 && checkedCount < itemCheckboxes.length;
            updateCartTotals();
        }
        
        selectAllCheckbox.addEventListener('change', function() {
            itemCheckboxes.forEach(function(cb) {
                cb.checked = selectAllCheckbox.checked;
            });
            updateCartTotals();
        });
        
        itemCheckboxes.forEach(function(cb) {
            cb.addEventListener('change', updateSelectAllState);
        });
        
        updateSelectAllState();
    }
    
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function(e) {
            const checkedBoxes = document.querySelectorAll('.cart-item-checkbox:checked');
            if (checkedBoxes.length === 0) {
                e.preventDefault();
                alert('Please select at least one item to checkout.');
            }
        });
    }
    
    const proceedCheckoutBtn = document.getElementById('proceed-checkout-btn');
    if (proceedCheckoutBtn) {
        proceedCheckoutBtn.addEventListener('click', function() {
            const checkedBoxes = document.querySelectorAll('.cart-item-checkbox:checked');
            if (checkedBoxes.length === 0) {
                alert('Please select at least one item to checkout.');
                return;
            }
            
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = 'checkout.php';
            
            const csrfInput = document.createElement('input');
            csrfInput.type = 'hidden';
            csrfInput.name = 'csrf_token';
            csrfInput.value = document.querySelector('meta[name="csrf-token"]')?.content || '';
            form.appendChild(csrfInput);
            
            checkedBoxes.forEach(function(cb) {
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = 'selected_items[]';
                input.value = cb.value;
                form.appendChild(input);
            });
            
            document.body.appendChild(form);
            form.submit();
        });
    }
    
    // === Add to cart animation ===
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    
    addToCartButtons.forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            
            const form = this.closest('form');
            if (!form) return;
            
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
            this.disabled = true;
            
            const formData = new FormData(form);
            formData.append('add_to_cart', '1');
            
            fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    const cartBadge = document.querySelector('.nav-icon[href="cart.php"] .badge');
                    if (cartBadge) {
                        cartBadge.textContent = data.cart_count;
                    }
                    
                    btn.innerHTML = '<i class="fas fa-check"></i> Added!';
                    btn.style.background = '#28a745';
                    
                    setTimeout(function() {
                        btn.innerHTML = originalText;
                        btn.style.background = '';
                        btn.disabled = false;
                    }, 1500);
                } else {
                    if (data.redirect) {
                        window.location.href = data.redirect;
                        return;
                    }
                    btn.innerHTML = originalText;
                    btn.style.background = '';
                    btn.disabled = false;
                    alert(data.message || 'Failed to add to cart');
                }
            })
            .catch(() => {
                btn.innerHTML = originalText;
                btn.style.background = '';
                btn.disabled = false;
            });
        });
    });
    
    // === Payment Method QR Toggle ===
    const paymentMethodSelect = document.getElementById('payment_method');
    const qrContainer = document.getElementById('payment-qr-container');
    const esewaQr = document.getElementById('esewa-qr');
    const khaltiQr = document.getElementById('khalti-qr');
    const receiptUploadContainer = document.getElementById('receipt-upload-container');
    const qrLightbox = document.getElementById('qr-lightbox');
    const qrLightboxImg = document.getElementById('qr-lightbox-img');
    const qrLightboxDownload = document.getElementById('qr-lightbox-download');
    const qrLightboxClose = document.getElementById('qr-lightbox-close');
    
    function openQrLightbox(src) {
        if (!qrLightbox || !qrLightboxImg) return;
        qrLightboxImg.src = src;
        qrLightbox.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
    
    function closeQrLightbox() {
        if (!qrLightbox) return;
        qrLightbox.style.display = 'none';
        document.body.style.overflow = '';
    }
    
    function downloadQr(src) {
        const a = document.createElement('a');
        a.href = src;
        a.download = src.split('/').pop();
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
    
    function updatePaymentQr() {
        if (!paymentMethodSelect || !qrContainer || !esewaQr || !khaltiQr) return;
        
        const method = paymentMethodSelect.value;
        
        if (method === 'eSewa') {
            qrContainer.style.display = 'block';
            esewaQr.style.display = 'block';
            khaltiQr.style.display = 'none';
            if (receiptUploadContainer) receiptUploadContainer.style.display = 'block';
        } else if (method === 'Khalti') {
            qrContainer.style.display = 'block';
            esewaQr.style.display = 'none';
            khaltiQr.style.display = 'block';
            if (receiptUploadContainer) receiptUploadContainer.style.display = 'block';
        } else {
            qrContainer.style.display = 'none';
            esewaQr.style.display = 'none';
            khaltiQr.style.display = 'none';
            if (receiptUploadContainer) {
                receiptUploadContainer.style.display = 'none';
                const fileInput = receiptUploadContainer.querySelector('input[type="file"]');
                if (fileInput) fileInput.value = '';
            }
        }
    }
    
    if (paymentMethodSelect) {
        paymentMethodSelect.addEventListener('change', updatePaymentQr);
        updatePaymentQr();
    }
    
    if (esewaQr) {
        esewaQr.addEventListener('click', function() {
            openQrLightbox('img/esewa.png');
        });
    }
    
    if (khaltiQr) {
        khaltiQr.addEventListener('click', function() {
            openQrLightbox('img/khalti.png');
        });
    }
    
    if (qrLightboxClose) {
        qrLightboxClose.addEventListener('click', closeQrLightbox);
    }
    
    if (qrLightboxDownload) {
        qrLightboxDownload.addEventListener('click', function() {
            if (qrLightboxImg && qrLightboxImg.src) {
                downloadQr(qrLightboxImg.src);
            }
        });
    }
    
    if (qrLightbox) {
        qrLightbox.addEventListener('click', function(e) {
            if (e.target === qrLightbox) {
                closeQrLightbox();
            }
        });
        
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && qrLightbox.style.display === 'flex') {
                closeQrLightbox();
            }
        });
    }
    
    // === Smooth scroll for anchor links ===
    if (!window.__s2gScrollBound) {
        window.__s2gScrollBound = true;
        document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
            anchor.addEventListener('click', function(e) {
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    }

    // === Search input live filter (client-side only) ===
    if (!window.__s2gSearchBound) {
        window.__s2gSearchBound = true;
        const searchInput = document.getElementById('searchInput');

        if (searchInput) {
            searchInput.addEventListener('input', function() {
                const term = this.value.toLowerCase();
                const productCards = document.querySelectorAll('.product-card');

                productCards.forEach(function(card) {
                    const name = card.querySelector('h3')?.textContent.toLowerCase() || '';
                    const desc = card.querySelector('p')?.textContent.toLowerCase() || '';

                    if (name.includes(term) || desc.includes(term)) {
                        card.style.display = 'flex';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        }
    }

    // Re-initialize page-specific widgets inside the (new) content.
    if (typeof initReviewsCarousel === 'function') initReviewsCarousel();
    if (typeof initFaqAccordion === 'function') initFaqAccordion();
}

// ============================================
// Kathmandu Live Time + Weather
// ============================================
(function() {
    const KATHMANDU_LAT = 27.7172;
    const KATHMANDU_LON = 85.3240;
    const WEATHER_CACHE_MS = 10 * 60 * 1000; // 10 minutes

    let weatherCache = { data: null, ts: null };

    function updateClock() {
        const el = document.getElementById('kathmanduTime');
        if (!el) return;
        const now = new Date();
        const isMobile = window.innerWidth <= 480;
        const options = {
            timeZone: 'Asia/Kathmandu',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        };
        if (!isMobile) {
            options.second = '2-digit';
        }
        const fmt = new Intl.DateTimeFormat('en-US', options);
        el.textContent = fmt.format(now);
    }

    function weatherCodeToIcon(code) {
        if (code === 0 || code === 1) return 'fa-sun';
        if (code === 2) return 'fa-cloud-sun';
        if (code === 3) return 'fa-cloud';
        if (code === 45 || code === 48) return 'fa-smog';
        if (code >= 51 && code <= 55) return 'fa-cloud-rain';
        if (code >= 61 && code <= 65) return 'fa-cloud-rain';
        if (code >= 71 && code <= 75) return 'fa-snowflake';
        if (code >= 80 && code <= 82) return 'fa-cloud-rain';
        if (code >= 95 && code <= 99) return 'fa-bolt';
        return 'fa-cloud';
    }

    function weatherCodeToText(code) {
        if (code === 0 || code === 1) return 'Clear';
        if (code === 2) return 'Partly Cloudy';
        if (code === 3) return 'Overcast';
        if (code === 45 || code === 48) return 'Fog';
        if (code >= 51 && code <= 55) return 'Drizzle';
        if (code >= 61 && code <= 65) return 'Rain';
        if (code >= 71 && code <= 75) return 'Snow';
        if (code >= 80 && code <= 82) return 'Rain Showers';
        if (code >= 95 && code <= 99) return 'Thunderstorm';
        return 'Cloudy';
    }

    function updateWeatherUI(data, isStale) {
        const conditionEl = document.getElementById('weatherCondition');
        const iconEl = document.getElementById('weatherIcon');
        const textEl = document.getElementById('weatherConditionText');
        const tempEl = document.getElementById('weatherTemp');
        const humidityEl = document.getElementById('weatherHumidity');
        const windEl = document.getElementById('weatherWind');

        if (!conditionEl || !tempEl) return;

        const current = data.current || data;
        const code = current.weather_code;
        const icon = weatherCodeToIcon(code);
        const text = weatherCodeToText(code);

        if (iconEl) iconEl.className = 'fas ' + icon;
        if (textEl) textEl.textContent = text + (isStale ? ' (cached)' : '');
        tempEl.textContent = Math.round(current.temperature_2m) + '°C';

        if (humidityEl) humidityEl.textContent = Math.round(current.relative_humidity_2m) + '%';
        if (windEl) windEl.textContent = Math.round(current.wind_speed_10m) + ' km/h';
    }

    function showWeatherUnavailable() {
        const iconEl = document.getElementById('weatherIcon');
        const textEl = document.getElementById('weatherConditionText');
        const tempEl = document.getElementById('weatherTemp');
        if (iconEl) iconEl.className = 'fas fa-circle-exclamation';
        if (textEl) textEl.textContent = 'Weather unavailable';
        if (tempEl) tempEl.textContent = '';
    }

    async function fetchWeather() {
        const now = Date.now();
        if (weatherCache.data && weatherCache.ts && (now - weatherCache.ts < WEATHER_CACHE_MS)) {
            updateWeatherUI(weatherCache.data, false);
            return;
        }

        try {
            const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + KATHMANDU_LAT + '&longitude=' + KATHMANDU_LON + '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia/Kathmandu';
            const response = await fetch(url);
            if (!response.ok) throw new Error('API error: ' + response.status);
            const data = await response.json();
            weatherCache = { data: data, ts: now };
            updateWeatherUI(data, false);
        } catch (err) {
            console.error('Weather fetch failed:', err);
            if (weatherCache.data) {
                updateWeatherUI(weatherCache.data, true);
            } else {
                showWeatherUnavailable();
            }
        }
    }

    // Start clock immediately
    updateClock();
    setInterval(updateClock, 1000);

    // Fetch weather
    fetchWeather();
    setInterval(fetchWeather, WEATHER_CACHE_MS);
})();

// ============================================
// Seed2Greens - FAQ Accordion
// ============================================
function initFaqAccordion() {
    const toggleBtn = document.getElementById('faqToggleBtn');
    let hiddenItems = document.querySelectorAll('.faq-hidden');
    const allQuestions = document.querySelectorAll('.faq-question');

    function toggleAnswer(button) {
        const item = button.closest('.faq-item');
        const answer = item.querySelector('.faq-answer');
        const isExpanded = button.getAttribute('aria-expanded') === 'true';

        if (isExpanded) {
            button.setAttribute('aria-expanded', 'false');
            answer.style.maxHeight = '0px';
            answer.style.opacity = '0';
            answer.hidden = true;
        } else {
            button.setAttribute('aria-expanded', 'true');
            answer.hidden = false;
            answer.style.maxHeight = answer.scrollHeight + 'px';
            answer.style.opacity = '1';
        }
    }

    function showMoreFaqs() {
        hiddenItems.forEach(function(item) {
            item.style.display = 'block';
            const question = item.querySelector('.faq-question');
            question.setAttribute('aria-expanded', 'false');
            const answer = item.querySelector('.faq-answer');
            answer.hidden = true;
            answer.style.maxHeight = '0px';
            answer.style.opacity = '0';
        });

        if (toggleBtn) {
            toggleBtn.textContent = 'Show Less';
        }

        hiddenItems = document.querySelectorAll('.faq-hidden');
    }

    function showLessFaqs() {
        const allHidden = document.querySelectorAll('.faq-item.faq-hidden');
        allHidden.forEach(function(item) {
            item.style.display = 'none';
        });

        if (toggleBtn) {
            toggleBtn.textContent = 'More FAQs';
        }

        hiddenItems = allHidden;
    }

    if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
            const isHidden = hiddenItems.length > 0 && hiddenItems[0].style.display !== 'block';

            if (isHidden) {
                showMoreFaqs();
            } else {
                showLessFaqs();
            }
        });
    }

    allQuestions.forEach(function(button) {
        button.addEventListener('click', function() {
            toggleAnswer(button);
        });
    });
}

// ============================================
// Seed2Greens - Search Functionality
// ============================================
(function() {
    const desktopInput = document.getElementById('searchInput');
    const desktopSubmit = document.getElementById('searchSubmit');
    const mobileInput = document.getElementById('mobileSearchInput');
    const mobileSubmit = document.getElementById('mobileSearchSubmit');
    const searchDropdown = document.getElementById('searchDropdown');
    const searchResults = document.getElementById('searchResults');

    let debounceTimer = null;
    let currentQuery = '';

    function getProductImageSrc(product) {
        let image = product.image || '';
        if (!image) return '';
        image = image.replace(/\\/g, '/').replace(/\.\.\//g, '').replace(/^\/+/, '');
        if (!image) return '';
        if (image.startsWith('http')) return image;
        if (image.startsWith('img/')) return image;
        return 'img/' + image;
    }

    function renderResults(data, query) {
        if (!searchResults || !searchDropdown) return;

        const results = data.results || [];
        const count = data.count || 0;

        if (count === 0) {
            searchResults.innerHTML = '<div class="search-no-results">No products found for "' + escapeHtml(query) + '"</div>';
        } else {
            let html = '';
            results.forEach(function(product) {
                const imgSrc = getProductImageSrc(product);
                const imgHtml = imgSrc 
                    ? '<img src="' + imgSrc + '" alt="' + escapeHtml(product.name) + '" loading="lazy">'
                    : '<i class="fas fa-box"></i>';
                
                html += '<a href="product.php?id=' + product.id + '" class="search-item">' +
                    '<div class="search-item-image">' + imgHtml + '</div>' +
                    '<div class="search-item-info">' +
                        '<div class="search-item-name">' + escapeHtml(product.name) + '</div>' +
                        '<div class="search-item-category">' + escapeHtml(product.category || '') + '</div>' +
                    '</div>' +
                '</a>';
            });

            if (count >= 5) {
                html += '<div class="search-view-all" data-query="' + escapeHtml(query) + '">View all search results →</div>';
            }

            searchResults.innerHTML = html;

            const viewAll = searchResults.querySelector('.search-view-all');
            if (viewAll) {
                viewAll.addEventListener('click', function() {
                    window.location.href = 'products.php?search=' + encodeURIComponent(this.dataset.query);
                });
            }
        }

        searchDropdown.hidden = false;
        requestAnimationFrame(function() {
            searchDropdown.classList.add('visible');
        });
    }

    function performSearch(query) {
        currentQuery = query;
        
        if (!searchResults || !searchDropdown) return;
        
        if (query.length < 2) {
            searchResults.innerHTML = '';
            searchDropdown.classList.remove('visible');
            setTimeout(function() {
                if (searchDropdown && searchDropdown.classList.contains('visible') === false) {
                    searchDropdown.hidden = true;
                }
            }, 300);
            return;
        }

        searchResults.innerHTML = '<div class="search-loading">Searching...</div>';
        searchDropdown.hidden = false;
        searchDropdown.classList.add('visible');

        fetch('search.php?q=' + encodeURIComponent(query))
            .then(function(response) { return response.json(); })
            .then(function(data) {
                if (query === currentQuery) {
                    renderResults(data, query);
                }
            })
            .catch(function() {
                if (query === currentQuery) {
                    searchResults.innerHTML = '<div class="search-no-results">Search unavailable</div>';
                }
            });
    }

    function closeDropdown() {
        if (searchDropdown) {
            searchDropdown.classList.remove('visible');
            setTimeout(function() {
                if (searchDropdown && searchDropdown.classList.contains('visible') === false) {
                    searchDropdown.hidden = true;
                }
            }, 300);
        }
    }

    function setupSearch(input, submitBtn) {
        if (!input) return;

        input.addEventListener('input', function() {
            const query = input.value.trim();
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(function() {
                performSearch(query);
            }, 250);
        });

        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = input.value.trim();
                if (query) {
                    window.location.href = 'products.php?search=' + encodeURIComponent(query);
                }
            } else if (e.key === 'Escape') {
                closeDropdown();
                input.blur();
            }
        });

        if (submitBtn) {
            submitBtn.addEventListener('click', function() {
                const query = input.value.trim();
                if (query) {
                    window.location.href = 'products.php?search=' + encodeURIComponent(query);
                }
            });
        }
    }

    setupSearch(desktopInput, desktopSubmit);
    setupSearch(mobileInput, mobileSubmit);

    document.addEventListener('click', function(e) {
        const navSearch = document.getElementById('navSearch');
        const mobileSearchRow = document.querySelector('.mobile-search-row');
        
        if (searchDropdown && searchDropdown.classList.contains('visible')) {
            if (navSearch && !navSearch.contains(e.target) && 
                mobileSearchRow && !mobileSearchRow.contains(e.target)) {
                closeDropdown();
            }
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeDropdown();
        }
    });
})();

// ============================================
// Seed2Greens - Customer Reviews
// ============================================
function initReviewsCarousel() {
    // Stop any previous carousel animation loop (e.g. from a previous
    // AJAX navigation to the homepage) to avoid leaking rAF loops.
    if (window.__s2gReviewAnimId) {
        cancelAnimationFrame(window.__s2gReviewAnimId);
        window.__s2gReviewAnimId = null;
    }

    const track = document.getElementById('reviewsTrack');
    const modalOverlay = document.getElementById('reviewModalOverlay');
    const openModalBtn = document.getElementById('openReviewModal');
    const closeModalBtn = document.getElementById('reviewModalClose');
    const reviewForm = document.getElementById('reviewForm');
    const reviewName = document.getElementById('reviewName');
    const reviewText = document.getElementById('reviewText');
    const starsInput = document.getElementById('reviewStarsInput');
    const starButtons = starsInput ? starsInput.querySelectorAll('.review-star') : [];

    // The reviews widget (track + modal + form) only exists on the homepage.
    // Skip entirely on other pages so we don't bind to non-existent elements
    // when this is re-run after an AJAX navigation.
    if (!track && !reviewForm) return;

    let selectedRating = 0;

    const seedReviews = [
        { name: 'Samir Bhandari', rating: 5, review: 'I ordered a few vegetable seeds for my home garden and was really impressed with the quality. The seeds arrived well packed and the growing results have been great.' },
        { name: 'Sambhab Karna', rating: 5, review: 'Fresh produce at my doorstep in Kathmandu — what more could I ask for? The tomatoes and spinach were honestly the best I have had in a while.' },
        { name: 'Shital Adhikari', rating: 4, review: 'Good variety of organic fertilizers and tools. Ordering was simple and delivery was on time. Would love to see more seed options in the future.' },
        { name: 'Sabita Maharjan', rating: 5, review: 'The vermicompost I bought transformed my balcony garden. My plants are healthier and producing more than ever. Highly recommended for home gardeners.' },
        { name: 'Amit Rai', rating: 5, review: 'Seed quality is consistently good. I have ordered multiple times and every packet has had high germination rates. Packaging is also neat and secure.' },
        { name: 'Sumila Shakya', rating: 4, review: 'I appreciate the focus on organic products. The fertilizers work well and customer support was helpful when I had questions about application.' },
        { name: 'Karan Timalsina', rating: 5, review: 'The gardening gloves and hand trowel I ordered are sturdy and comfortable. Great build quality for the price. Will definitely order more tools from here.' },
        { name: 'Sadish Thapa', rating: 5, review: 'Fast delivery and genuine organic products. The fresh cauliflower and carrots were crisp and lasted much longer than supermarket produce.' },
        { name: 'Shovit Shrestha', rating: 4, review: 'Simple ordering process and good product range. The cucumber seeds gave a nice yield. Minor suggestion: add more seasonal items during festivals.' },
        { name: 'Shobhindra Budhathoki', rating: 5, review: 'As a commercial grower, I need reliable supplies. Seed 2 Greens has become my go-to for bulk seeds and fertilizers. Consistent quality every time.' }
    ];

    async function fetchReviews() {
        try {
            const response = await fetch('api/get_reviews.php');
            const data = await response.json();
            if (data.success && Array.isArray(data.reviews) && data.reviews.length > 0) {
                return data.reviews;
            }
        } catch (e) {
            // ignore
        }
        return seedReviews.slice();
    }

    async function submitReview(name, rating, reviewText) {
        try {
            const formData = new FormData();
            formData.append('name', name);
            formData.append('rating', rating);
            formData.append('review', reviewText);
            formData.append('csrf_token', document.querySelector('meta[name="csrf-token"]')?.content || '');

            const response = await fetch('api/submit_review.php', {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            return data;
        } catch (e) {
            return { success: false, message: 'Network error. Please try again.' };
        }
    }

    function getInitials(name) {
        const parts = name.trim().split(/\s+/);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    }

    function renderStars(rating) {
        let html = '';
        for (let i = 1; i <= 5; i++) {
            html += i <= rating ? '★' : '☆';
        }
        return html;
    }

    function createReviewCard(review) {
        const card = document.createElement('div');
        card.className = 'review-card';
        card.innerHTML = '' +
            '<div class="review-card-box">' +
            '<div class="review-card-stars" aria-label="' + review.rating + ' out of 5 stars">' + renderStars(review.rating) + '</div>' +
            '<div class="review-card-text">' + escapeHtml(review.review) + '</div>' +
            '<div class="review-card-divider"></div>' +
            '<div class="review-card-author">' +
                '<div class="review-avatar" aria-hidden="true">' + getInitials(review.name) + '</div>' +
                '<div class="review-author-name">' + escapeHtml(review.name) + '</div>' +
            '</div>' +
            '</div>';
        return card;
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function renderCarousel(reviews) {
        if (!track) return;
        track.innerHTML = '';
        if (!reviews) {
            reviews = [];
        }
        const fragment = document.createDocumentFragment();
        reviews.forEach(function(review) {
            fragment.appendChild(createReviewCard(review));
        });
        track.appendChild(fragment);

        const clone = document.createDocumentFragment();
        reviews.forEach(function(review) {
            clone.appendChild(createReviewCard(review));
        });
        track.appendChild(clone);
    }

    async function initReviews() {
        if (!track) return;
        const reviews = await fetchReviews();
        renderCarousel(reviews);
        currentTranslate = 0;
        track.style.transform = 'translate3d(0, 0, 0)';
    }

    let carouselAnimationId = null;
    let carouselPaused = false;
    let currentTranslate = 0;
    let cardWidth = 0;
    let gap = 20;
    let speed = 1.6;
    let lastTime = 0;
    let prefersReducedMotion = false;
    let isDragging = false;
    let expandedCard = null;

    try {
        prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
        prefersReducedMotion = false;
    }

    function getCardWidth() {
        const firstCard = track.querySelector('.review-card');
        if (!firstCard) return 340;
        const style = window.getComputedStyle(firstCard);
        const width = firstCard.offsetWidth;
        const marginRight = parseFloat(style.marginRight) || 0;
        return width + marginRight;
    }

    function getGap() {
        const style = window.getComputedStyle(track);
        const gapValue = style.gap || style.columnGap || style.rowGap;
        if (gapValue && gapValue !== 'normal') {
            return parseFloat(gapValue) || 20;
        }
        return 20;
    }

    function getTotalWidth() {
        if (!track) return 0;
        return track.scrollWidth / 2;
    }

    function clampTranslate(value) {
        const totalWidth = getTotalWidth();
        const carouselWidth = carousel.offsetWidth;
        const minTranslate = Math.min(-(totalWidth - carouselWidth), -1);
        const maxTranslate = 0;
        return Math.max(minTranslate, Math.min(maxTranslate, value));
    }

    function startCarouselAnimation() {
        if (window.__s2gReviewAnimId) {
            cancelAnimationFrame(window.__s2gReviewAnimId);
            window.__s2gReviewAnimId = null;
        }
        currentTranslate = 0;
        cardWidth = getCardWidth();
        gap = getGap();
        track.style.transform = 'translate3d(0, 0, 0)';
        track.style.transition = 'none';
        lastTime = performance.now();
        animateCarousel(lastTime);
    }

    function animateCarousel(timestamp) {
        if (!track || !track.isConnected) {
            window.__s2gReviewAnimId = null;
            return;
        }

        const delta = timestamp - lastTime;
        lastTime = timestamp;

        if (!carouselPaused && !prefersReducedMotion && !isDragging && !(expandedCard && expandedCard.isConnected)) {
            const totalWidth = getTotalWidth();
            const step = (speed * delta) / 16.67;
            currentTranslate -= step;

            if (totalWidth > 0 && currentTranslate <= -totalWidth) {
                currentTranslate += totalWidth;
            }

            track.style.transform = 'translate3d(' + currentTranslate + 'px, 0, 0)';
        }

        carouselAnimationId = requestAnimationFrame(animateCarousel);
        window.__s2gReviewAnimId = carouselAnimationId;
    }

    const carousel = document.getElementById('reviewsCarousel');
    if (carousel && track) {
        carousel.addEventListener('mouseenter', function() {
            carouselPaused = true;
        });

        carousel.addEventListener('mouseleave', function() {
            carouselPaused = false;
        });

        // Show the whole review: on hover with a mouse, on tap with a finger
        function collapseCard() {
            if (!expandedCard) return;
            expandedCard.classList.remove('expanded');
            expandedCard.firstElementChild.style.height = '';
            expandedCard = null;
        }

        function expandCard(card) {
            if (card === expandedCard) return;
            collapseCard();
            expandedCard = card;
            const box = card.firstElementChild;

            // Measure the full height at the wider size, then animate to it
            box.style.transition = 'none';
            card.classList.add('expanded');
            box.style.height = 'auto';
            const full = Math.min(box.offsetHeight, window.innerHeight * 0.8);
            card.classList.remove('expanded');
            box.style.height = '';
            void box.offsetHeight;
            box.style.transition = '';
            card.classList.add('expanded');
            box.style.height = Math.max(full, card.offsetHeight) + 'px';
        }

        let pointerType = 'mouse';
        let pressX = 0;

        carousel.addEventListener('pointerdown', function(e) {
            pointerType = e.pointerType;
            pressX = e.clientX;
            if (e.pointerType === 'mouse') collapseCard();
        });

        carousel.addEventListener('pointerover', function(e) {
            const card = e.target.closest('.review-card');
            if (card && e.pointerType === 'mouse' && !isDragging) expandCard(card);
        });

        carousel.addEventListener('pointerout', function(e) {
            if (e.pointerType !== 'mouse' || !expandedCard) return;
            if (!expandedCard.contains(e.relatedTarget)) collapseCard();
        });

        carousel.addEventListener('click', function(e) {
            const card = e.target.closest('.review-card');
            if (!card) return;
            if (pointerType === 'mouse') {
                expandCard(card);
                return;
            }
            if (Math.abs(e.clientX - pressX) > 10) return; // a swipe, not a tap
            if (card === expandedCard) {
                collapseCard();
                return;
            }
            // Slide a half-hidden card fully into view before opening it
            const view = carousel.getBoundingClientRect();
            const rect = card.getBoundingClientRect();
            const shift = Math.max(0, view.left + 20 - rect.left) - Math.max(0, rect.right - view.right + 20);
            currentTranslate += shift;
            track.style.transform = 'translate3d(' + currentTranslate + 'px, 0, 0)';
            expandCard(card);
        });

        // A tap anywhere else closes the card
        document.addEventListener('click', function(e) {
            if (expandedCard && !expandedCard.contains(e.target)) collapseCard();
        });

        let startX = 0;
        let scrollStart = 0;

        function getClientX(e) {
            if (e.touches && e.touches.length > 0) {
                return e.touches[0].clientX;
            }
            if (e.changedTouches && e.changedTouches.length > 0) {
                return e.changedTouches[0].clientX;
            }
            return e.clientX;
        }

        carousel.addEventListener('mousedown', function(e) {
            isDragging = true;
            track.classList.add('dragging');
            startX = getClientX(e);
            scrollStart = currentTranslate;
            track.style.transition = 'none';
            e.preventDefault();
        });

        carousel.addEventListener('touchstart', function(e) {
            isDragging = true;
            track.classList.add('dragging');
            startX = getClientX(e);
            scrollStart = currentTranslate;
            track.style.transition = 'none';
        }, { passive: true });

        window.addEventListener('mousemove', function(e) {
            if (!isDragging) return;
            const currentX = getClientX(e);
            const diff = currentX - startX;
            currentTranslate = clampTranslate(scrollStart + diff);
            track.style.transform = 'translate3d(' + currentTranslate + 'px, 0, 0)';
        });

        window.addEventListener('touchmove', function(e) {
            if (!isDragging) return;
            const currentX = getClientX(e);
            const diff = currentX - startX;
            currentTranslate = clampTranslate(scrollStart + diff);
            track.style.transform = 'translate3d(' + currentTranslate + 'px, 0, 0)';
        }, { passive: true });

        function endDrag() {
            if (!isDragging) return;
            isDragging = false;
            track.classList.remove('dragging');
            track.style.transition = 'none';
        }

        window.addEventListener('mouseup', endDrag);
        window.addEventListener('mouseleave', function() {
            if (isDragging) endDrag();
        });
        window.addEventListener('touchend', endDrag);
        window.addEventListener('touchcancel', endDrag);

        startCarouselAnimation();

        let resizeTimer;
        window.addEventListener('resize', function() {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function() {
                cardWidth = getCardWidth();
                gap = getGap();
                currentTranslate = clampTranslate(currentTranslate);
                track.style.transform = 'translate3d(' + currentTranslate + 'px, 0, 0)';
            }, 250);
        });

        window.addEventListener('orientationchange', function() {
            setTimeout(function() {
                cardWidth = getCardWidth();
                gap = getGap();
                currentTranslate = 0;
                track.style.transform = 'translate3d(0, 0, 0)';
            }, 500);
        });
    }

    function openModal() {
        if (!modalOverlay) return;
        modalOverlay.classList.add('active');
        modalOverlay.setAttribute('aria-hidden', 'false');
        reviewName.focus();
    }

    function closeModal() {
        if (!modalOverlay) return;
        modalOverlay.classList.remove('active');
        modalOverlay.setAttribute('aria-hidden', 'true');
        reviewForm.reset();
        selectedRating = 0;
        updateStarDisplay();
        clearErrors();
    }

    function clearErrors() {
        document.querySelectorAll('.review-error').forEach(function(el) {
            el.classList.remove('visible');
        });
    }

    function showError(id) {
        const el = document.getElementById(id);
        if (el) el.classList.add('visible');
    }

    function updateStarDisplay() {
        starButtons.forEach(function(btn) {
            const value = parseInt(btn.getAttribute('data-value'), 10);
            btn.classList.toggle('selected', value <= selectedRating);
            btn.textContent = value <= selectedRating ? '★' : '☆';
        });
    }

    if (openModalBtn) {
        openModalBtn.addEventListener('click', openModal);
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }

    if (modalOverlay) {
        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) {
                closeModal();
            }
        });
    }

    if (!window.__s2gReviewKeyBound) {
        window.__s2gReviewKeyBound = true;
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('active')) {
                closeModal();
            }
        });
    }

    starButtons.forEach(function(btn) {
        btn.addEventListener('click', function() {
            selectedRating = parseInt(this.getAttribute('data-value'), 10);
            updateStarDisplay();
        });

        btn.addEventListener('mouseenter', function() {
            const value = parseInt(this.getAttribute('data-value'), 10);
            starButtons.forEach(function(b) {
                const v = parseInt(b.getAttribute('data-value'), 10);
                if (v <= value) {
                    b.classList.add('hovered');
                    b.textContent = '★';
                } else {
                    b.classList.remove('hovered');
                    b.textContent = '☆';
                }
            });
        });

        btn.addEventListener('mouseleave', function() {
            starButtons.forEach(function(b) {
                b.classList.remove('hovered');
            });
            updateStarDisplay();
        });
    });

    reviewForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        clearErrors();

        const name = reviewName.value.trim();
        const text = reviewText.value.trim();
        let valid = true;

        if (!name) {
            showError('reviewNameError');
            valid = false;
        }

        if (!selectedRating) {
            showError('reviewRatingError');
            valid = false;
        }

        if (!text) {
            showError('reviewTextError');
            valid = false;
        }

        if (!valid) return;

        const result = await submitReview(name, selectedRating, text);
        if (result.success) {
            const reviews = await fetchReviews();
            renderCarousel(reviews);
            closeModal();
        }
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initReviews);
    } else {
        initReviews();
    }
}

// ============================================
// Seed2Greens - Bootstrapping
// ============================================
// Run content bindings on the initial page load and expose them so the
// AJAX navigation layer (nav.js) can re-run them after swapping content.
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContent);
} else {
    initContent();
}

window.Seed2Greens = window.Seed2Greens || {};
window.Seed2Greens.initContent = initContent;

// Add to or remove from the wishlist without leaving the page. Listens on the
// document so it also works on pages loaded by nav.js.
document.addEventListener('submit', function(e) {
    const form = e.target.closest('.wishlist-toggle-form');
    if (!form) return;
    e.preventDefault();

    const button = form.querySelector('button');
    if (button.disabled) return;
    button.disabled = true;

    const data = new FormData(form);
    data.append('toggle_wishlist', '1');

    fetch(form.getAttribute('action'), {
        method: 'POST',
        body: data,
        headers: { 'X-Requested-With': 'XMLHttpRequest' }
    }).then(function(response) {
        if (response.url.indexOf('login.php') !== -1) {
            window.location.href = response.url;
            return;
        }
        return response.json().then(function(result) {
            // The same product can appear more than once on a page
            const productId = data.get('product_id');
            document.querySelectorAll('.wishlist-toggle-form').forEach(function(other) {
                if (other.querySelector('[name="product_id"]').value !== productId) return;
                const heart = other.querySelector('button');
                heart.textContent = result.in_wishlist ? '❤️' : '♡';
                heart.title = result.in_wishlist ? 'Remove from wishlist' : 'Add to wishlist';
            });
            const badge = document.querySelector('.nav-actions a[href="wishlist.php"] .badge');
            if (badge) badge.textContent = result.count;
            // Saved copies of other pages now show old hearts
            window.dispatchEvent(new Event('wishlist-changed'));
        });
    }).catch(function() {
        window.location.reload();
    }).finally(function() {
        button.disabled = false;
    });
});
