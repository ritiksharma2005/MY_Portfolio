/**
 * RITIK SHARMA PORTFOLIO ENGINE
 * 3D Intro Animation Canvas + 3D Tilt Engine + Multi-Page Navigation
 */

function initLucideIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
        window.lucide.createIcons();
    }
}

// Initialize immediately and setup fallbacks
initLucideIcons();
window.addEventListener("load", initLucideIcons);
setTimeout(initLucideIcons, 300);
setTimeout(initLucideIcons, 1000);

document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize Icons
    initLucideIcons();

    // 1.1 Initialize Ambient Background Canvas Effect (Matching Home Page)
    initPageBackgroundCanvas();

    // 2. LoadingScreen Controller (Real Asset & Readiness Progress)
    initLoadingScreen();

    // 3. 3D Tilt Effect on Cards
    init3DTilt();

    // 4. Theme Toggle Handler
    const themeToggleBtn = document.getElementById("theme-toggle");
    const defaultTheme = document.body.classList.contains("light-theme") ? "light-theme" : "dark-theme";
    const savedTheme = localStorage.getItem("portfolio_theme") || defaultTheme;
    document.body.classList.remove("dark-theme", "light-theme");
    document.body.classList.add(savedTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener("click", () => {
            if (document.body.classList.contains("light-theme")) {
                document.body.classList.remove("light-theme");
                document.body.classList.add("dark-theme");
                localStorage.setItem("portfolio_theme", "dark-theme");
            } else {
                document.body.classList.remove("dark-theme");
                document.body.classList.add("light-theme");
                localStorage.setItem("portfolio_theme", "light-theme");
            }
        });
    }

    // 5. Mobile Navigation Menu Toggle
    const menuToggleBtn = document.getElementById("menu-toggle");
    const navMenu = document.getElementById("nav-menu");
    const navLinks = document.querySelectorAll(".nav-link");

    if (menuToggleBtn && navMenu) {
        menuToggleBtn.addEventListener("click", () => {
            navMenu.classList.toggle("open");
            menuToggleBtn.classList.toggle("active");
        });

        navLinks.forEach(link => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("open");
                menuToggleBtn.classList.remove("active");
            });
        });
    }

    // 6. Navbar Scroll Effect
    const navbar = document.getElementById("navbar");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 40) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
        highlightActiveNavLink();
    });

    // 7. Contact Form Handler (Web3Forms API Integration)
    const contactForm = document.getElementById("contact-form");
    const formStatus = document.getElementById("form-status");
    if (contactForm) {
        contactForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById("btn-submit");
            const originalBtnHtml = submitBtn.innerHTML;

            submitBtn.disabled = true;
            submitBtn.innerHTML = `<span>Sending...</span>`;
            if (formStatus) {
                formStatus.className = "form-status";
                formStatus.innerText = "";
            }

            const formData = new FormData(contactForm);
            const object = Object.fromEntries(formData);
            if (!object.access_key) {
                object.access_key = "de851278-1e55-4f8c-be2b-cb0ef5bcbc7a";
            }
            const json = JSON.stringify(object);

            try {
                const response = await fetch("https://api.web3forms.com/submit", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: json
                });
                const result = await response.json();

                if (result.success) {
                    if (formStatus) {
                        formStatus.className = "form-status success";
                        formStatus.innerText = "Thank you! Your message has been sent directly to Ritik's email.";
                    }
                    contactForm.reset();
                } else {
                    if (formStatus) {
                        formStatus.className = "form-status error";
                        formStatus.innerText = result.message || "Something went wrong. Please try again later.";
                    }
                }
            } catch (error) {
                if (formStatus) {
                    formStatus.className = "form-status error";
                    formStatus.innerText = "Unable to send message right now. Please check your network connection.";
                }
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
                if (window.lucide) window.lucide.createIcons();
            }
        });
    }

    // 8. Featured Projects Domain Filter Tabs
    initDomainTabsFilter();

    // 9. Hero Photo Full-View Lightbox Modal
    initProfileImageLightbox();
});

/**
 * Interactive 3D Particle Canvas for Splash Screen
 */
function initSplashCanvas() {
    const canvas = document.getElementById("splash-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener("resize", () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    // Dual particle streams (cyan data & amber electrical)
    const particles = [];
    const numParticles = 60;

    for (let i = 0; i < numParticles; i++) {
        const isData = i % 2 === 0;
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            z: Math.random() * 2 + 0.5,
            radius: Math.random() * 2.5 + 1,
            color: isData ? "#00b4d8" : "#f59e0b",
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5
        });
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        // Connect nearby particles with glowing lines
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 130) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = particles[i].color;
                    ctx.globalAlpha = (1 - dist / 130) * 0.25;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }

        // Draw and move particles
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius * p.z, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = 0.8;
            ctx.shadowBlur = 12;
            ctx.shadowColor = p.color;
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        requestAnimationFrame(animate);
    }

    animate();
}

/**
 * 3D Tilt Hover Effect for Square Cards
 */
function init3DTilt() {
    const tiltCards = document.querySelectorAll(".tilt-3d-card");

    tiltCards.forEach(card => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
        });
    });
}

/**
 * Highlights active navbar link on scroll
 */
function highlightActiveNavLink() {
    const sections = document.querySelectorAll("section[id]");
    const scrollY = window.pageYOffset;

    sections.forEach(current => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 120;
        const sectionId = current.getAttribute("id");
        const navLink = document.querySelector(`.nav-link[href*="${sectionId}"]`);

        if (navLink) {
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                document.querySelectorAll(".nav-link").forEach(link => {
                    const href = link.getAttribute("href") || "";
                    if (href.startsWith("#")) link.classList.remove("active");
                });
                navLink.classList.add("active");
            }
        }
    });
}

/**
 * Interactive Domain Filter Tabs for Homepage Featured Projects
 */
function initDomainTabsFilter() {
    const tabButtons = document.querySelectorAll(".domain-tab-btn");
    const projectCards = document.querySelectorAll(".projects-preview-section .preview-project-card");
    if (!tabButtons.length || !projectCards.length) return;

    tabButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const filter = btn.getAttribute("data-filter");
            tabButtons.forEach(b => {
                b.classList.remove("active");
                b.setAttribute("aria-selected", "false");
            });
            btn.classList.add("active");
            btn.setAttribute("aria-selected", "true");

            projectCards.forEach(card => {
                const domain = card.getAttribute("data-domain");
                card.style.display = (filter === "all" || domain === filter) ? "flex" : "none";
            });
            initLucideIcons();
        });
    });
}

/**
 * Interactive Ambient Background Canvas
 * Creates elegant floating constellation data particles matching Home Page
 */
function initPageBackgroundCanvas() {
    const canvas = document.getElementById("page-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    let mouse = { x: null, y: null, radius: 150 };

    window.addEventListener("resize", () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener("mouseleave", () => {
        mouse.x = null;
        mouse.y = null;
    });

    const isLight = () => document.body.classList.contains("light-theme");
    const numParticles = Math.min(Math.floor(window.innerWidth / 28), 60);
    const particles = [];

    const darkPalette = ["#00b4d8", "#f59e0b", "#a855f7", "#3b82f6"];
    const lightPalette = ["#0284c7", "#d97706", "#7c3aed", "#2563eb"];

    for (let i = 0; i < numParticles; i++) {
        const idx = i % darkPalette.length;
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 2.2 + 1.1,
            colorDark: darkPalette[idx],
            colorLight: lightPalette[idx],
            vx: (Math.random() - 0.5) * 0.7,
            vy: (Math.random() - 0.5) * 0.7
        });
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        const light = isLight();

        // Draw connecting constellation lines
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 135) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = light ? particles[i].colorLight : particles[i].colorDark;
                    ctx.globalAlpha = (1 - dist / 135) * (light ? 0.16 : 0.24);
                    ctx.lineWidth = 0.9;
                    ctx.stroke();
                }
            }
        }

        // Draw and update floating particles
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;

            // Bounce on boundaries
            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            // Interactive mouse repulsion
            if (mouse.x !== null && mouse.y !== null) {
                const mdx = p.x - mouse.x;
                const mdy = p.y - mouse.y;
                const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
                if (mdist < mouse.radius && mdist > 0) {
                    const force = (1 - mdist / mouse.radius) * 1.8;
                    p.x += (mdx / mdist) * force;
                    p.y += (mdy / mdist) * force;
                }
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = light ? p.colorLight : p.colorDark;
            ctx.globalAlpha = light ? 0.7 : 0.85;
            if (!light) {
                ctx.shadowBlur = 8;
                ctx.shadowColor = p.colorDark;
            }
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        requestAnimationFrame(animate);
    }

    animate();
}

/**
 * Reusable LoadingScreen Controller
 * Tracks real application and asset readiness (DOM, stylesheets, web fonts,
 * profile image decode, window load) while guaranteeing at least 5 seconds
 * of smooth, non-blocking loading presentation before revealing the homepage.
 */
function initLoadingScreen() {
    const loadingScreen = document.getElementById("loading-screen");
    if (!loadingScreen) return;

    const loadingTrack = document.getElementById("loading-track");
    const loadingFill = document.getElementById("loading-fill");
    const loadingPercentage = document.getElementById("loading-percentage");
    const loadingStatus = document.getElementById("loading-status");
    const replayBtn = document.getElementById("replay-splash");
    const skipProjectsBtn = document.getElementById("loading-skip-projects");
    const prefersReducedMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const MIN_LOAD_MS = 5200; // At least 5 seconds presentation time
    const milestones = {
        dom: { weight: 15, done: false },
        stylesheets: { weight: 20, done: false },
        fonts: { weight: 20, done: false },
        portrait: { weight: 25, done: false },
        windowLoad: { weight: 20, done: false }
    };

    let startTime = performance.now();
    let assetsProgress = 0;
    let isDismissed = false;
    let isCompleted = false;
    let rafId = null;
    let revealTimer = null;
    let hideTimer = null;

    function computeAssetsProgress() {
        let total = 0;
        Object.values(milestones).forEach(m => {
            if (m.done) total += m.weight;
        });
        assetsProgress = Math.min(100, total);
        return assetsProgress;
    }

    function markReady(key) {
        if (!milestones[key] || milestones[key].done) return;
        milestones[key].done = true;
        computeAssetsProgress();
        ensureAnimating();
    }

    function renderProgress(pct) {
        const clamped = Math.max(0, Math.min(100, pct));
        const rounded = Math.floor(clamped);
        if (loadingFill) loadingFill.style.width = `${clamped.toFixed(1)}%`;
        if (loadingPercentage) loadingPercentage.textContent = `${rounded}%`;
        if (loadingTrack) loadingTrack.setAttribute("aria-valuenow", String(rounded));
    }

    function ensureAnimating() {
        if (isDismissed || isCompleted || rafId !== null) return;
        if (prefersReducedMotion && assetsProgress >= 100) {
            renderProgress(100);
            completeAndReveal();
            return;
        }
        rafId = requestAnimationFrame(stepProgress);
    }

    function stepProgress(now) {
        rafId = null;
        if (isDismissed || isCompleted) return;

        const elapsed = now - startTime;
        const timeFraction = Math.min(1, elapsed / MIN_LOAD_MS);
        const easedTimePct = (1 - Math.pow(1 - timeFraction, 1.85)) * 100;

        // Progress never exceeds real loaded asset readiness nor completes before MIN_LOAD_MS
        const effectivePct = Math.min(assetsProgress, easedTimePct);
        renderProgress(effectivePct);

        if (timeFraction >= 1 && assetsProgress >= 100) {
            renderProgress(100);
            completeAndReveal();
        } else {
            rafId = requestAnimationFrame(stepProgress);
        }
    }

    function completeAndReveal() {
        if (isCompleted || isDismissed) return;
        isCompleted = true;
        if (loadingStatus) loadingStatus.textContent = "Portfolio ready";
        const delay = prefersReducedMotion ? 50 : 300;
        revealTimer = setTimeout(dismissLoadingScreen, delay);
    }

    function dismissLoadingScreen() {
        if (isDismissed) return;
        isDismissed = true;
        clearTimeout(revealTimer);
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        loadingScreen.classList.add("hidden");
        hideTimer = setTimeout(() => {
            loadingScreen.style.display = "none";
            loadingScreen.setAttribute("aria-hidden", "true");
        }, prefersReducedMotion ? 0 : 600);
    }

    function trackCriticalAssets() {
        // 1. DOM readiness
        if (document.readyState !== "loading") {
            markReady("dom");
        } else {
            document.addEventListener("DOMContentLoaded", () => markReady("dom"), { once: true });
        }

        // 2. Stylesheets readiness
        const styleLinks = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
        if (!styleLinks.length || styleLinks.every(link => Boolean(link.sheet))) {
            markReady("stylesheets");
        } else {
            let pending = styleLinks.filter(link => !link.sheet).length;
            const onSheetSettled = () => {
                pending -= 1;
                if (pending <= 0) markReady("stylesheets");
            };
            styleLinks.forEach(link => {
                if (!link.sheet) {
                    link.addEventListener("load", onSheetSettled, { once: true });
                    link.addEventListener("error", onSheetSettled, { once: true });
                }
            });
        }

        // 3. Web fonts readiness
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => markReady("fonts")).catch(() => markReady("fonts"));
        } else {
            markReady("fonts");
        }

        // 4. Profile portrait asset decode
        const portraitEl = loadingScreen.querySelector(".profile-portrait-img");
        const verifyImage = (img) => {
            if (typeof img.decode === "function") {
                img.decode().then(() => markReady("portrait")).catch(() => markReady("portrait"));
            } else {
                markReady("portrait");
            }
        };
        if (portraitEl && portraitEl.complete && portraitEl.naturalWidth > 0) {
            verifyImage(portraitEl);
        } else if (portraitEl) {
            portraitEl.addEventListener("load", () => verifyImage(portraitEl), { once: true });
            portraitEl.addEventListener("error", () => markReady("portrait"), { once: true });
        } else {
            markReady("portrait");
        }

        // 5. Window load readiness
        if (document.readyState === "complete") {
            markReady("windowLoad");
        } else {
            window.addEventListener("load", () => markReady("windowLoad"), { once: true });
        }
    }

    // Remove CSS transition lag so rAF bar fill stays synced with percentage text
    if (loadingFill) loadingFill.style.transition = "none";

    // Initialize real asset tracking immediately
    trackCriticalAssets();
    ensureAnimating();

    // Replay control on navbar button
    if (replayBtn) {
        replayBtn.addEventListener("click", () => {
            clearTimeout(revealTimer);
            clearTimeout(hideTimer);
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            isDismissed = false;
            isCompleted = false;
            startTime = performance.now();
            assetsProgress = 0;
            renderProgress(0);
            if (loadingStatus) loadingStatus.textContent = "Loading my portfolio...";
            Object.keys(milestones).forEach(k => {
                milestones[k].done = false;
            });
            loadingScreen.style.display = "flex";
            loadingScreen.removeAttribute("aria-hidden");
            requestAnimationFrame(() => {
                loadingScreen.classList.remove("hidden");
                trackCriticalAssets();
                ensureAnimating();
            });
        });
    }

    // Keyboard Skip (Escape / Enter)
    window.addEventListener("keydown", (e) => {
        if (!loadingScreen.classList.contains("hidden") && (e.key === "Escape" || e.key === "Enter")) {
            dismissLoadingScreen();
        }
    });

    // Fourth icon quick jump to projects
    if (skipProjectsBtn) {
        skipProjectsBtn.addEventListener("click", (e) => {
            e.preventDefault();
            dismissLoadingScreen();
            const target = document.getElementById("explore-work");
            if (target) {
                setTimeout(() => target.scrollIntoView({ behavior: "smooth" }), 120);
            }
        });
    }
}

/**
 * Full-Screen Lightbox Modal for Hero Profile Photograph
 */
function initProfileImageLightbox() {
    const triggerCard = document.getElementById("hero-photo-trigger");
    if (!triggerCard) return;

    const triggerImg = triggerCard.querySelector(".hero-photo-img");
    if (!triggerImg) return;

    let modal = document.getElementById("profile-lightbox-modal");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "profile-lightbox-modal";
        modal.className = "profile-lightbox-modal";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-label", "Full profile photograph view");
        modal.innerHTML = `
            <div class="profile-lightbox-content">
                <button type="button" class="profile-lightbox-close" aria-label="Close full image">&times;</button>
                <div class="profile-lightbox-frame">
                    <img id="profile-lightbox-img" src="" alt="Ritik Sharma Full Photograph">
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const modalImg = modal.querySelector("#profile-lightbox-img");
    const closeBtn = modal.querySelector(".profile-lightbox-close");
    let lastFocused = null;

    function openLightbox() {
        lastFocused = document.activeElement;
        modalImg.src = triggerImg.currentSrc || triggerImg.src;
        modal.classList.add("active");
        document.body.style.overflow = "hidden";
        closeBtn.focus();
    }

    function closeLightbox() {
        modal.classList.remove("active");
        document.body.style.overflow = "";
        if (lastFocused && typeof lastFocused.focus === "function") {
            lastFocused.focus();
        }
    }

    triggerCard.addEventListener("click", openLightbox);
    triggerCard.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openLightbox();
        }
    });

    closeBtn.addEventListener("click", closeLightbox);
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("active")) {
            closeLightbox();
        }
    });
}
