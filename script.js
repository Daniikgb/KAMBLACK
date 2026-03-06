document.addEventListener('DOMContentLoaded', () => {
    // 1. Reveal animations on scroll
    const revealElements = document.querySelectorAll('.section, .product-card, .collection-item, .info-card');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    revealElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.8s cubic-bezier(0.165, 0.84, 0.44, 1)';
        observer.observe(el);
    });

    // 2. Cart State & Elements
    let cart = JSON.parse(localStorage.getItem('kamblack_cart')) || [];
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalDisplay = document.getElementById('cart-total-price');
    const cartCountDisplay = document.getElementById('cart-count');
    const cartToggle = document.getElementById('cart-toggle');
    const closeCartBtn = document.getElementById('close-cart');
    const checkoutBtn = document.getElementById('checkout-btn');

    // 3. Update Cart UI function
    const updateCartUI = () => {
        cartItemsContainer.innerHTML = '';
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-msg">Tu carrito está vacío.</p>';
            cartTotalDisplay.innerText = '0 ₲';
            cartCountDisplay.innerText = '0';
        } else {
            let total = 0;
            let count = 0;
            cart.forEach((item, index) => {
                total += item.price * item.quantity;
                count += item.quantity;
                const itemEl = document.createElement('div');
                itemEl.className = 'cart-item';
                itemEl.innerHTML = `
                    <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>${item.price.toLocaleString()} ₲</p>
                        <div class="cart-item-qty">
                            <button class="qty-btn" onclick="window.changeQty(${index}, -1)">-</button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn" onclick="window.changeQty(${index}, 1)">+</button>
                        </div>
                    </div>
                `;
                cartItemsContainer.appendChild(itemEl);
            });
            cartTotalDisplay.innerText = `${total.toLocaleString()} ₲`;
            cartCountDisplay.innerText = count;
        }
        localStorage.setItem('kamblack_cart', JSON.stringify(cart));
    };

    // 4. Global Quantity Change (to be accessible from onclick)
    window.changeQty = (index, delta) => {
        cart[index].quantity += delta;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        updateCartUI();
    };

    // 5. Toggle Cart
    const toggleCart = () => {
        cartDrawer.classList.toggle('active');
        cartOverlay.classList.toggle('active');
    };

    cartToggle.addEventListener('click', (e) => {
        e.preventDefault();
        toggleCart();
    });

    closeCartBtn.addEventListener('click', toggleCart);
    cartOverlay.addEventListener('click', toggleCart);

    // 6. Add to Cart Logic
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.product-card');
            const product = {
                id: card.dataset.id,
                name: card.dataset.name,
                price: parseInt(card.dataset.price),
                img: card.querySelector('img').src,
                quantity: 1
            };

            const existing = cart.find(i => i.id === product.id);
            if (existing) {
                existing.quantity++;
            } else {
                cart.push(product);
            }
            updateCartUI();
            if (!cartDrawer.classList.contains('active')) toggleCart();
        });
    });

    // 7. Checkout Process
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) return;

        let message = "Hola Kamblack! Me gustaría realizar el siguiente pedido:\n\n";
        let total = 0;
        cart.forEach(item => {
            message += `- ${item.name} x${item.quantity}: ${(item.price * item.quantity).toLocaleString()} ₲\n`;
            total += item.price * item.quantity;
        });
        message += `\nTotal: ${total.toLocaleString()} ₲`;

        const waUrl = `https://wa.me/595983858585?text=${encodeURIComponent(message)}`;
        window.open(waUrl, '_blank');
    });

    // 8. Sticky Navbar & Initial State
    const nav = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.style.boxShadow = '0 5px 20px rgba(0,0,0,0.05)';
        } else {
            nav.style.boxShadow = 'none';
        }
    });

    const mobileBtn = document.querySelector('.mobile-menu-btn');
    mobileBtn.addEventListener('click', () => {
        alert('Menú navegación móvil en desarrollo');
    });


    // Contact Modal Logic
    const contactModal = document.getElementById('contact-modal');
    const contactLink = document.getElementById('contact-link');
    const closeBtn = document.querySelector('.close-modal');

    if (contactLink && contactModal) {
        contactLink.addEventListener('click', (e) => {
            e.preventDefault();
            contactModal.style.display = 'block';
        });

        closeBtn.addEventListener('click', () => {
            contactModal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === contactModal) {
                contactModal.style.display = 'none';
            }
        });
    }

    // Run initial UI update
    updateCartUI();
});
