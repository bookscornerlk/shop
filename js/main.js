// Books Corner — Main JS

// Keep the global click listener for normal buttons/links
document.addEventListener('click', function (e) {
    if (e.target.closest('button, a:not(#floatWhatsapp)')) {
        if (navigator.vibrate) {
            navigator.vibrate(45);
        }
    }
});

// Use 'pointerdown' specifically for the WhatsApp button to beat the app-switch delay
const whatsappBtn = document.getElementById('floatWhatsapp');
if (whatsappBtn) {
    whatsappBtn.addEventListener('pointerdown', function () {
        if (navigator.vibrate) {
            navigator.vibrate(45);
        }
    });
}




// First Letter Reading Packages — expand details inside the existing card.
// Event delegation keeps this working with the current Swiper carousel.
document.addEventListener("click", (event) => {
    const button = event.target.closest(".bc-package-readmore");
    if (!button) return;

    const card = button.closest(".featured-slide");
    if (!card) return;

    const details = card.querySelector(".bc-package-details");
    if (!details) return;

    const isOpening = !card.classList.contains("bc-package-expanded");
    card.classList.toggle("bc-package-expanded", isOpening);
    button.setAttribute("aria-expanded", String(isOpening));
    details.setAttribute("aria-hidden", String(!isOpening));

    const label = button.querySelector(".bc-package-readmore-text");
    if (label) label.textContent = isOpening ? "Read Less" : "Read More";

    // Recalculate the existing carousel after the card height changes.
    const swiperElement = card.closest(".featured-swiper");
    if (swiperElement && swiperElement.swiper) {
        requestAnimationFrame(() => swiperElement.swiper.update());
    }
});



document.addEventListener('DOMContentLoaded', () => {

    // ── Navbar scroll effect ─────────────────────────────
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 20);
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    
    // ── Scroll reveal ────────────────────────────────────
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('visible'); revealObserver.unobserve(e.target); }
        });
    }, { threshold: 0.08 });
    document.querySelectorAll('.product-card, .blog-card, .ceremony-feature, .featured-slide').forEach(el => {
        el.classList.add('reveal');
        revealObserver.observe(el);
    });

    // ── Product cards: one-time subtle scroll reveal ─────
    // Observe cards after they are rendered, including AJAX-loaded products.
    const productCardObserver = ('IntersectionObserver' in window)
        ? new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('bc-product-visible');
                observer.unobserve(entry.target); // animate once only
            });
        }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' })
        : null;

    function prepareProductCards(root = document) {
        const cards = [];
        if (root.matches && root.matches('.product-card')) cards.push(root);
        if (root.querySelectorAll) cards.push(...root.querySelectorAll('.product-card'));
        cards.forEach((card, index) => {
            if (card.classList.contains('bc-product-scroll-in')) return;
            card.classList.add('bc-product-scroll-in');
            // Small stagger only; no spring, bounce, or repeated animation.
            card.style.setProperty('--bc-card-delay', `${(index % 4) * 45}ms`);
            if (productCardObserver) productCardObserver.observe(card);
            else card.classList.add('bc-product-visible');
        });
    }

    prepareProductCards();
    const productGrid = document.querySelector('#productsGridContainer, #productsGrid, .products-grid, .product-grid');
    if (productGrid && 'MutationObserver' in window) {
        const cardMutationObserver = new MutationObserver(records => {
            records.forEach(record => record.addedNodes.forEach(node => {
                if (node.nodeType === 1) prepareProductCards(node);
            }));
        });
        cardMutationObserver.observe(productGrid, { childList: true, subtree: true });
    }

    // ── Cart badge sync ──────────────────────────────────
    updateCartBadge();

    // ── Search autocomplete ──────────────────────────────
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    if (searchInput && searchResults) {
        let timer;
        searchInput.addEventListener('input', () => {
            clearTimeout(timer);
            const q = searchInput.value.trim();
            if (q.length < 2) { searchResults.classList.remove('open'); return; }
            timer = setTimeout(() => fetchSearchResults(q), 300);
        });
        document.addEventListener('click', e => {
            if (!searchInput.closest('.search-bar').contains(e.target)) {
                searchResults.classList.remove('open');
            }
        });
    }

    // ── Flash auto-dismiss ───────────────────────────────
    document.querySelectorAll('.alert').forEach(el => {
        setTimeout(() => { el.style.transition = 'opacity 0.5s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 500); }, 5000);
    });
});

let previousCartCount = 0;

// ── Cart Badge ────────────────────────────────────────────
function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    const cartBtn = document.querySelector('.cart-btn');

    if (!badge) return;

    const count = CartManager.count();

    badge.textContent = count;
    badge.classList.toggle('show', count > 0);

    // Animate only when the count increases
    if (cartBtn && count > previousCartCount) {
        cartBtn.classList.remove('cart-attention');

        // Restart animation
        void cartBtn.offsetWidth;

        cartBtn.classList.add('cart-attention');
    }

    previousCartCount = count;
}


const cartBtn = document.querySelector(".cart-btn");

if (cartBtn) {
    cartBtn.classList.remove("cart-attention");
    void cartBtn.offsetWidth;
    cartBtn.classList.add("cart-attention");
}

document.addEventListener("click", (e) => {
    const el = e.target.closest("button, .btn, a");
    if (!el) return;

    // Don't animate the category button
    if (el.id === "categoryBtn") return;

    el.classList.remove("click-pop");
    void el.offsetWidth;
    el.classList.add("click-pop");


    el.addEventListener("animationend", () => {
        el.classList.remove("click-pop");
    }, { once: true });


});

// Create backdrop if it doesn't exist
let backdrop = document.getElementById("drawerBackdrop");

if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "drawerBackdrop";
    backdrop.className = "drawer-backdrop";
    document.body.appendChild(backdrop);
}

// Now get the other elements
const hamburger = document.getElementById("navHamburger");
const drawer = document.getElementById("navDrawer");

if (hamburger && drawer) {

    function openDrawer() {
        drawer.classList.add("open");
        backdrop.classList.add("show");
        document.body.style.overflow = "hidden";
        navigator.vibrate(45);
    }

    function closeDrawer() {
        drawer.classList.remove("open");
        backdrop.classList.remove("show");
        document.body.style.overflow = "";
        navigator.vibrate(45);
    }

    hamburger.addEventListener("click", (e) => {
        e.stopPropagation();

        if (drawer.classList.contains("open")) {
            closeDrawer();
            navigator.vibrate(45);
        } else {
            openDrawer();
            navigator.vibrate(45);
        }
    });

    backdrop.addEventListener("click", closeDrawer);
}

