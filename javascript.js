/* ============================================
   LAF - Laboratorio de Arquitectura Forense
   JavaScript — Complete Enhanced Version
   ============================================ */

// ===== LOADER =====
function finishLoader() {
    const loader = document.getElementById('loader-wrapper');
    if (loader) {
        loader.classList.add('fade-out');
        if (typeof AOS !== 'undefined') AOS.refresh();
    }
}
window.addEventListener('load', finishLoader);
setTimeout(finishLoader, 2000);

// ===== AOS INIT =====
document.addEventListener('DOMContentLoaded', () => {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 900,
            once: true,
            offset: 100,
            easing: 'ease-out-cubic'
        });
    }

    initNavbar();
    initMobileMenu();
    initParallax();
    initMap();
    initEscalas();
    initLayerHover();
});

// ===== NAVBAR SCROLL EFFECT =====
function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }, { passive: true });
}

// ===== MOBILE MENU =====
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

function closeMobileMenu() {
    if (mobileMenu) mobileMenu.classList.remove('open');
}

function initMobileMenu() {
    if (!hamburger || !mobileMenu) return;

    hamburger.addEventListener('click', () => {
        mobileMenu.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
        if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
            closeMobileMenu();
        }
    });
}

// ===== PARALLAX SCROLL EFFECT =====
function initParallax() {
    const parallaxBgs = document.querySelectorAll('.parallax-section .parallax-bg');

    if (!parallaxBgs.length) return;

    // Check if device is mobile (fixed bg fallback)
    if (window.innerWidth <= 900) return;

    function updateParallax() {
        parallaxBgs.forEach(bg => {
            const section = bg.closest('.parallax-section');
            if (!section) return;

            const rect = section.getBoundingClientRect();
            const viewH = window.innerHeight;

            // Only animate when in viewport
            if (rect.bottom < 0 || rect.top > viewH) return;

            const progress = (viewH - rect.top) / (viewH + rect.height);
            const offset = (progress - 0.5) * 120; // px shift
            bg.style.transform = `translateY(${offset}px)`;
        });
    }

    window.addEventListener('scroll', updateParallax, { passive: true });
    updateParallax();
}

// ===== MAP - LEAFLET =====
function initMap() {
    const mapEl = document.getElementById('map');
    if (!mapEl || typeof L === 'undefined') return;

    const map = L.map('map', {
        scrollWheelZoom: false,
        zoomControl: true,
        attributionControl: false
    }).setView([19.0414, -98.2063], 8);

    // Dark/grayscale tile layer (CartoDB Dark Matter)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 18
    }).addTo(map);

    // 7 disappearance corridors — approximate centroids for Puebla state
    const corredores = [
        { coords: [20.1312, -97.9012], nombre: 'Corredor Norte', casos: 247 },
        { coords: [19.8912, -97.6512], nombre: 'Corredor Huauchinango', casos: 183 },
        { coords: [19.5412, -98.2412], nombre: 'Corredor Texcoco-Chalco', casos: 312 },
        { coords: [19.0414, -98.2063], nombre: 'Corredor Angelópolis', casos: 428 },
        { coords: [18.8821, -97.6512], nombre: 'Corredor Tehuacán', casos: 195 },
        { coords: [18.4612, -97.3912], nombre: 'Corredor Sur', casos: 164 },
        { coords: [18.6512, -97.5512], nombre: 'Corredor Sierra Negra', casos: 210 },
    ];

    corredores.forEach(c => {
        // Small scatter dots around centroid
        for (let i = 0; i < 8; i++) {
            const jitterLat = c.coords[0] + (Math.random() - 0.5) * 0.6;
            const jitterLng = c.coords[1] + (Math.random() - 0.5) * 0.6;
            L.circleMarker([jitterLat, jitterLng], {
                radius: 4,
                fillColor: '#A31D21',
                color: 'transparent',
                fillOpacity: 0.35
            }).addTo(map);
        }

        // Main corridor marker
        const marker = L.circleMarker(c.coords, {
            radius: 14,
            fillColor: '#000000',
            color: '#ffffff',
            weight: 2.5,
            fillOpacity: 1
        }).addTo(map);

        marker.bindTooltip(`<strong>${c.nombre}</strong><br>${c.casos} casos registrados`, {
            className: 'laf-tooltip',
            direction: 'top',
            offset: [0, -14]
        });

        marker.on('mouseover', function () {
            this.setStyle({ fillColor: '#A31D21', radius: 18, color: '#ffffff', weight: 3 });
            this.openTooltip();
        });
        marker.on('mouseout', function () {
            this.setStyle({ fillColor: '#000000', radius: 14, color: '#ffffff', weight: 2.5 });
            this.closeTooltip();
        });
    });

    // Tooltip styling injected
    const tooltipStyle = document.createElement('style');
    tooltipStyle.textContent = `
        .laf-tooltip {
            background: #1A1A1A !important;
            color: white !important;
            border: 1px solid #A31D21 !important;
            font-family: 'DM Sans', sans-serif;
            font-size: 0.78rem !important;
            border-radius: 0 !important;
            padding: 6px 10px !important;
            box-shadow: none !important;
        }
        .laf-tooltip::before { display: none !important; }
        .leaflet-tooltip-top.laf-tooltip::before { display: none !important; }
    `;
    document.head.appendChild(tooltipStyle);
}

// ===== ESCALAS INTERACTIVAS =====
function initEscalas() {
    const cards = document.querySelectorAll('.escala-card');
    cards.forEach(card => {
        card.addEventListener('click', () => {
            cards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
        });
    });
}

// Function for onclick (used in HTML)
function selectEscala(el, level) {
    const cards = document.querySelectorAll('.escala-card');
    cards.forEach(c => c.classList.remove('active'));
    el.classList.add('active');
}

// ===== LAYER DIAGRAM HOVER =====
function initLayerHover() {
    const layers = document.querySelectorAll('.layer');
    const descriptions = {
        6: 'ANÁLISIS — Recopilación y sistematización de evidencias del fenómeno.',
        5: 'INTERPRETACIÓN — Comprensión de las dinámicas y estructuras subyacentes.',
        4: 'VISUALIZACIÓN — Producción de representaciones visuales del caso.',
        3: 'REMEMORACIÓN — Construcción de memoria histórica y colectiva.',
        2: 'REPRESENTACIÓN — Narrativas transmedia y modelos forenses.',
        1: 'PREDICCIÓN — Escenarios futuros basados en evidencia acumulada.',
    };

    layers.forEach(layer => {
        const num = parseInt(layer.getAttribute('data-layer'));
        layer.addEventListener('mouseenter', () => {
            layer.querySelector('.layer-label').style.color = '#A31D21';
        });
        layer.addEventListener('mouseleave', () => {
            layer.querySelector('.layer-label').style.color = '';
        });
    });
}

// ===== SMOOTH ANCHOR SCROLL (with navbar offset) =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (!target) return;
        const offset = 70;
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
    });
});

// ===== INTERSECTION OBSERVER: count-up numbers =====
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            const target = parseInt(el.getAttribute('data-count'));
            if (!target) return;
            let current = 0;
            const step = Math.ceil(target / 60);
            const timer = setInterval(() => {
                current = Math.min(current + step, target);
                el.textContent = current.toLocaleString('es-MX');
                if (current >= target) clearInterval(timer);
            }, 20);
            counterObserver.unobserve(el);
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));
