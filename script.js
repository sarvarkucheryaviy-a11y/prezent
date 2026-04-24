document.addEventListener('DOMContentLoaded', () => {
    // ===== ELEMENTS =====
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks'); // Note: index.html used nav-links but JS might need it
    // Wait, let me check the IDs in index.html
    const navLinksContainer = document.getElementById('nav-links');
    const mobileOverlay = document.getElementById('mobile-overlay');
    const scrollToTopBtn = document.getElementById('scroll-to-top');
    const orderForm = document.getElementById('order-form');
    const toastContainer = document.getElementById('toast-container');

    // ===== NAVBAR SCROLL EFFECT =====
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        if (window.scrollY > 300) {
            scrollToTopBtn.classList.add('show');
        } else {
            scrollToTopBtn.classList.remove('show');
        }
    });

    // ===== MOBILE MENU =====
    const toggleMenu = () => {
        hamburger.classList.toggle('active');
        navLinksContainer.classList.toggle('open');
        mobileOverlay.classList.toggle('active');
        document.body.style.overflow = navLinksContainer.classList.contains('open') ? 'hidden' : '';
    };

    hamburger.addEventListener('click', toggleMenu);
    mobileOverlay.addEventListener('click', toggleMenu);

    // Close menu on link click
    const links = document.querySelectorAll('.nav-link, .nav-cta');
    links.forEach(link => {
        link.addEventListener('click', () => {
            if (navLinksContainer.classList.contains('open')) {
                toggleMenu();
            }
        });
    });

    // ===== SCROLL REVEAL =====
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // ===== SCROLL TO TOP =====
    scrollToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ===== TOAST NOTIFICATION =====
    const showToast = (message, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<span>${type === 'success' ? '✅' : '❌'}</span> ${message}`;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'toastOut 0.4s ease forwards';
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    };

    // ===== FORM SUBMISSION =====
    if (orderForm) {
        orderForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = document.getElementById('submit-btn');
            const originalBtnText = submitBtn.innerHTML;
            
            // Get form data
            const name = document.getElementById('name').value;
            const phone = document.getElementById('phone').value;
            const type = document.getElementById('type').value;
            const slides = document.getElementById('slides').value;
            const details = document.getElementById('details').value;

            // Loading state
            submitBtn.disabled = true;
            submitBtn.innerHTML = '⏳ Yuborilmoqda...';

            // Telegram API Config
            // ⚠️ BU YERGA O'ZINGIZNING TOKEN VA CHAT_ID'INGIZNI QO'YING
            const TOKEN = "YOUR_BOT_TOKEN_HERE"; 
            const CHAT_ID = "YOUR_CHAT_ID_HERE";

            const text = `🎯 *Yangi Buyurtma!*\n\n` +
                         `👤 *Ism:* ${name}\n` +
                         `📞 *Tel:* ${phone}\n` +
                         `📊 *Tur:* ${type}\n` +
                         `📄 *Slaydlar:* ${slides}\n` +
                         `💬 *Tafsilotlar:* ${details}`;

            try {
                const response = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        chat_id: CHAT_ID,
                        text: text,
                        parse_mode: "Markdown"
                    })
                });

                if (response.ok) {
                    showToast('Buyurtmangiz qabul qilindi! Tez orada bog\'lanamiz.');
                    orderForm.reset();
                } else {
                    showToast('Xatolik yuz berdi. Bot sozlamalarini tekshiring.', 'error');
                }
            } catch (error) {
                showToast('Internet aloqasini tekshiring.', 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
            }
        });
    }
});
