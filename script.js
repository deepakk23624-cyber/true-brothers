document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Intro Animation Logic ---
    const introOverlay = document.getElementById('intro-overlay');
    const introLogo = document.getElementById('intro-logo');
    const header = document.getElementById('main-header');
    const logoArea = document.querySelector('.logo-area');

    // Wait 1.5 seconds for the initial zoom-in to finish
    setTimeout(() => {
        // Zoom in logo massively to open the website
        introLogo.classList.add('zoom-in-to-open');
        introOverlay.classList.add('hidden'); // Fades out the overlay

        // After zoom is complete, show the header and cleanup
        setTimeout(() => {
            introOverlay.style.display = 'none';
            header.classList.add('visible');
            logoArea.style.visibility = 'visible';
            introLogo.style.display = 'none';
        }, 1500);
    }, 2000);

    // --- 2. Scroll Animations (Fade-Up & Parallax) ---
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Run once
            }
        });
    }, observerOptions);

    const fadeUpElements = document.querySelectorAll('.fade-up');
    fadeUpElements.forEach(el => observer.observe(el));

    // Subtle Parallax for Hero Image
    const heroImage = document.querySelector('.hero-image');
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        if (heroImage && scrolled < window.innerHeight) {
            // Move image slightly down as user scrolls down
            heroImage.style.transform = `scale(1.05) translateY(${scrolled * 0.3}px)`;
        }
    });

    // --- 3. Cart System Logic ---
    let cart = [];
    const cartIcon = document.getElementById('cart-icon');
    const cartBadge = document.getElementById('cart-badge');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCartBtn = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalPrice = document.getElementById('cart-total-price');
    const checkoutWaBtn = document.getElementById('checkout-wa-btn');
    const phoneNumber = "919899590548"; // Replace with actual number

    // Toggle Cart
    function toggleCart() {
        cartSidebar.classList.toggle('open');
        cartOverlay.classList.toggle('active');
    }

    cartIcon.addEventListener('click', toggleCart);
    closeCartBtn.addEventListener('click', toggleCart);
    cartOverlay.addEventListener('click', toggleCart);

    // Update Cart UI
    function updateCartUI() {
        // Update badge
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.textContent = totalItems;

        // Render items
        cartItemsContainer.innerHTML = '';
        let totalPrice = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Your cart is empty</p>';
            cartTotalPrice.textContent = '₹0';
            return;
        }

        cart.forEach((item, index) => {
            const itemTotal = parseInt(item.price.replace(/[^0-9]/g, '')) * item.quantity;
            totalPrice += itemTotal;

            const cartItemHTML = `
                <div class="cart-item">
                    <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-info">
                        <div>
                            <h4 class="cart-item-title">${item.name}</h4>
                            <span class="cart-item-price">${item.price}</span>
                        </div>
                        <div class="cart-item-actions">
                            <div class="quantity-controls">
                                <button class="qty-btn decrease-qty" data-index="${index}">-</button>
                                <span>${item.quantity}</span>
                                <button class="qty-btn increase-qty" data-index="${index}">+</button>
                            </div>
                            <button class="remove-btn" data-index="${index}">Remove</button>
                        </div>
                    </div>
                </div>
            `;
            cartItemsContainer.innerHTML += cartItemHTML;
        });

        // Format total price
        cartTotalPrice.textContent = '₹' + totalPrice.toLocaleString('en-IN');

        // Attach listeners to new cart item buttons
        attachCartItemListeners();
    }

    function attachCartItemListeners() {
        document.querySelectorAll('.increase-qty').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.getAttribute('data-index');
                cart[index].quantity += 1;
                updateCartUI();
            });
        });

        document.querySelectorAll('.decrease-qty').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.getAttribute('data-index');
                if (cart[index].quantity > 1) {
                    cart[index].quantity -= 1;
                } else {
                    cart.splice(index, 1);
                }
                updateCartUI();
            });
        });

        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.getAttribute('data-index');
                cart.splice(index, 1);
                updateCartUI();
            });
        });
    }

    // Add to Cart Function
    function attachAddToCartListeners(buttons) {
        buttons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const name = btn.getAttribute('data-product');
                const price = btn.getAttribute('data-price');
                const img = btn.getAttribute('data-img');

                // Check if already in cart
                const existingItemIndex = cart.findIndex(item => item.name === name);
                if (existingItemIndex > -1) {
                    cart[existingItemIndex].quantity += 1;
                } else {
                    cart.push({ name, price, img, quantity: 1 });
                }

                updateCartUI();

                // Show brief visual feedback
                const originalText = btn.textContent;
                btn.textContent = 'Added!';
                btn.style.backgroundColor = 'var(--black)';
                btn.style.color = 'var(--white)';
                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.backgroundColor = '';
                    btn.style.color = '';
                }, 1000);
            });
        });
    }

    // Initialize static Add to Cart buttons
    attachAddToCartListeners(document.querySelectorAll('.add-to-cart-btn'));

    // --- Order Form Modal Logic ---
    const orderModal = document.getElementById('order-modal');
    const orderModalOverlay = document.getElementById('order-modal-overlay');
    const closeOrderModalBtn = document.getElementById('close-order-modal');
    const orderModalProductName = document.getElementById('order-modal-product-name');
    const orderForm = document.getElementById('order-form');
    let currentOrderProduct = '';
    let modalMode = 'single'; // 'single' or 'cart'

    function openOrderModal(productName, mode = 'single') {
        modalMode = mode;
        currentOrderProduct = productName;
        orderModalProductName.textContent = mode === 'cart'
            ? '🛒 Your Cart Order'
            : '🛍️ ' + productName;
        orderModal.classList.add('active');
        orderModalOverlay.classList.add('active');
        document.getElementById('customer-name').value = '';
        document.getElementById('customer-phone').value = '';
        document.getElementById('customer-address').value = '';
        setTimeout(() => document.getElementById('customer-name').focus(), 300);
    }

    function closeOrderModal() {
        orderModal.classList.remove('active');
        orderModalOverlay.classList.remove('active');
    }

    closeOrderModalBtn.addEventListener('click', closeOrderModal);
    orderModalOverlay.addEventListener('click', closeOrderModal);

    orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('customer-name').value.trim();
        const phone = document.getElementById('customer-phone').value.trim();
        const address = document.getElementById('customer-address').value.trim();

        let message;

        if (modalMode === 'cart') {
            // Build cart order message
            let itemsList = '';
            let finalTotal = 0;
            cart.forEach((item, i) => {
                const itemPrice = parseInt(item.price.replace(/[^0-9]/g, ''));
                itemsList += `${i + 1}. ${item.name} x${item.quantity} (${item.price})\n`;
                finalTotal += itemPrice * item.quantity;
            });
            message =
                `🛍️ *New Cart Order – True Brothers*

📦 *Items Ordered:*
${itemsList}
💰 *Total Amount:* ₹${finalTotal.toLocaleString('en-IN')}

👤 *Name:* ${name}
📞 *Phone:* ${phone}
📍 *Delivery Address:* ${address}

---
Thank you for shopping with True Brothers! We will confirm your order shortly. ❤️`;
        } else {
            // Single product order message
            message =
                `🛍️ *New Order – True Brothers*

📦 *Product:* ${currentOrderProduct}

👤 *Name:* ${name}
📞 *Phone:* ${phone}
📍 *Delivery Address:* ${address}

---
Thank you for shopping with True Brothers! We will confirm your order shortly. ❤️`;
        }

        const encodedMessage = encodeURIComponent(message);
        const waUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
        closeOrderModal();
        window.open(waUrl, '_blank');
    });

    // Cart "Checkout on WhatsApp" → open form modal in cart mode
    checkoutWaBtn.addEventListener('click', () => {
        if (cart.length === 0) return;
        openOrderModal('', 'cart');
    });

    // Hero section WhatsApp button → opens WhatsApp directly (no message, no form)
    document.querySelectorAll('.wa-direct-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            window.open(`https://wa.me/${phoneNumber}`, '_blank');
        });
    });

    // Product "Order on WhatsApp" buttons → open form modal
    const waButtons = document.querySelectorAll('.wa-order-btn');
    waButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const productName = btn.getAttribute('data-product') || 'General Inquiry';
            openOrderModal(productName, 'single');
        });
    });

    // --- 4. Dynamic Categories Section ---
    const categoryData = {
        jersey: [
            { img: 'images/jersey/jersey1.jpeg', name: 'Home Game Jersey', priceCurrent: '₹899', priceOld: '₹1,499', discount: '-40%' },
            { img: 'images/jersey/jersey2.jpeg', name: 'Away Game Jersey', priceCurrent: '₹899', priceOld: '₹1,499', discount: '-40%' },
            { img: 'images/jersey/jersey3.jpeg', name: 'Training Jersey', priceCurrent: '₹799', priceOld: '₹1,299', discount: '-38%' },
            { img: 'images/jersey/jersey4.jpeg', name: 'Classic Retro Jersey', priceCurrent: '₹999', priceOld: '₹1,699', discount: '-41%' }
        ],
        shirt: [
            { img: 'images/shirt/shirt1.jpeg', name: 'Premium Black Shirt', priceCurrent: '₹1,199', priceOld: '₹1,999', discount: '-40%' },
            { img: 'images/shirt/shirt2.jpeg', name: 'Classic White Shirt', priceCurrent: '₹1,099', priceOld: '₹1,899', discount: '-42%' },
            { img: 'images/shirt/shirt3.jpeg', name: 'Casual Check Shirt', priceCurrent: '₹1,299', priceOld: '₹2,199', discount: '-40%' },
            { img: 'images/shirt/shirt4.jpeg', name: 'Striped Oxford Shirt', priceCurrent: '₹1,199', priceOld: '₹1,999', discount: '-40%' }
        ],
        cargos: [
            { img: 'images/cargos/cargos1.jpeg', name: 'Urban Cargo Pants', priceCurrent: '₹1,299', priceOld: '₹2,399', discount: '-45%' },
            { img: 'images/cargos/cargos2.jpeg', name: 'Olive Green Cargos', priceCurrent: '₹1,399', priceOld: '₹2,499', discount: '-44%' },
            { img: 'images/cargos/cargos3.jpeg', name: 'Tactical Black Cargos', priceCurrent: '₹1,499', priceOld: '₹2,599', discount: '-42%' },
            { img: 'images/cargos/cargos4.jpeg', name: 'Khaki Cargo Pants', priceCurrent: '₹1,199', priceOld: '₹2,199', discount: '-45%' }
        ],
        tshirt: [
            { img: 'images/tshirt/tshirt1.jpeg', name: 'Essential White T-Shirt', priceCurrent: '₹599', priceOld: '₹1,199', discount: '-50%' },
            { img: 'images/tshirt/tshirt2.jpeg', name: 'Graphic Print Tee', priceCurrent: '₹699', priceOld: '₹1,299', discount: '-46%' },
            { img: 'images/tshirt/tshirt3.jpeg', name: 'Oversized Black Tee', priceCurrent: '₹799', priceOld: '₹1,499', discount: '-46%' },
            { img: 'images/tshirt/tshirt4.jpeg', name: 'Polo Neck T-Shirt', priceCurrent: '₹899', priceOld: '₹1,599', discount: '-43%' }
        ],
        jeans: [
            { img: 'images/jeans/jeans1.jpeg', name: 'Classic Denim Jeans', priceCurrent: '₹1,499', priceOld: '₹2,299', discount: '-35%' },
            { img: 'images/jeans/jeans2.jpeg', name: 'Slim Fit Blue Jeans', priceCurrent: '₹1,599', priceOld: '₹2,499', discount: '-36%' },
            { img: 'images/jeans/jeans3.jpeg', name: 'Distressed Black Jeans', priceCurrent: '₹1,699', priceOld: '₹2,699', discount: '-37%' },
            { img: 'images/jeans/jeans4.jpeg', name: 'Relaxed Fit Jeans', priceCurrent: '₹1,399', priceOld: '₹2,199', discount: '-36%' }
        ],
        shose: [
            { img: 'images/shose/shose1.jpeg', name: 'Urban Sneakers', priceCurrent: '₹2,499', priceOld: '₹3,999', discount: '-37%' },
            { img: 'images/shose/shose2.jpeg', name: 'Classic Runners', priceCurrent: '₹2,299', priceOld: '₹3,499', discount: '-34%' },
            { img: 'images/shose/shose3.jpeg', name: 'High-Top Canvas', priceCurrent: '₹1,999', priceOld: '₹2,999', discount: '-33%' },
            { img: 'images/shose/shose4.jpeg', name: 'Slip-On Loafers', priceCurrent: '₹2,199', priceOld: '₹3,299', discount: '-33%' }
        ]
    };

    const categoryTabs = document.querySelectorAll('.category-pill');
    const dynamicCategoryGrid = document.getElementById('dynamic-category-grid');

    function renderCategoryProducts(category) {
        if (!dynamicCategoryGrid) return;

        let products = [];
        if (category === 'all') {
            products = Object.values(categoryData).flat();
        } else {
            products = categoryData[category] || [];
        }

        dynamicCategoryGrid.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        dynamicCategoryGrid.style.opacity = '0';
        dynamicCategoryGrid.style.transform = 'translateY(10px)';

        setTimeout(() => {
            dynamicCategoryGrid.innerHTML = '';

            products.forEach((prod, index) => {
                const delayClass = index % 4 > 0 ? `delay-${index % 4}` : '';
                const cardHTML = `
                    <div class="product-card fade-up visible ${delayClass}" style="opacity: 1; transform: translateY(0);">
                        <div class="product-image-container">
                            <img src="${prod.img}" alt="${prod.name}" class="product-image" onerror="this.src='https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop'">
                            <div class="discount-badge">${prod.discount}</div>
                        </div>
                        <div class="product-info">
                            <h3 class="product-name">${prod.name}</h3>
                            <div class="product-pricing">
                                <span class="price-current">${prod.priceCurrent}</span>
                                <span class="price-old">${prod.priceOld}</span>
                            </div>
                        <div class="product-actions">
                            <button class="btn btn-outline-sm add-to-cart-btn" data-product="${prod.name}" data-price="${prod.priceCurrent}" data-img="${prod.img}">Add to Cart</button>
                            <button class="btn btn-whatsapp-sm wa-order-btn" data-product="${prod.name}">Order on WhatsApp</button>
                        </div>
                        </div>
                    </div>
                `;
                dynamicCategoryGrid.innerHTML += cardHTML;
            });

            attachAddToCartListeners(dynamicCategoryGrid.querySelectorAll('.add-to-cart-btn'));

            // Dynamic cards WhatsApp buttons also open the modal
            dynamicCategoryGrid.querySelectorAll('.wa-order-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    const productName = btn.getAttribute('data-product') || 'General Inquiry';
                    openOrderModal(productName);
                });
            });

            dynamicCategoryGrid.style.opacity = '1';
            dynamicCategoryGrid.style.transform = 'translateY(0)';

        }, 300);
    }

    categoryTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            categoryTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const category = tab.getAttribute('data-category');
            renderCategoryProducts(category);
        });
    });

    if (categoryTabs.length > 0) {
        renderCategoryProducts('all');
    }
});
