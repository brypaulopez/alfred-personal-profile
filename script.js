/* =========================================
   BACKGROUND MUSIC PLAYER
========================================= */

const music = document.getElementById("background-music");
const musicPlayer = document.getElementById("music-player");
const musicToggle = document.getElementById("music-toggle");
const musicStatus = document.getElementById("music-status");

// Reset playback preference on every page load.
let manuallyPaused = false;
let playbackPending = false;
let audioWaitTimeout = null;

// Default volume: 35%
music.volume = 0.35;
music.loop = true;

/* =========================================
   UPDATE PLAYER INTERFACE
========================================= */

function updateMusicPlayer(isPlaying, status) {
    musicPlayer.classList.toggle("is-playing", isPlaying);

    musicStatus.textContent = status || (isPlaying ? "Now Playing" : "Paused");

    musicToggle.setAttribute(
        "aria-label",
        isPlaying ? "Pause music" : "Play music",
    );
}

function clearAudioWaitTimeout() {
    if (audioWaitTimeout !== null) {
        window.clearTimeout(audioWaitTimeout);
        audioWaitTimeout = null;
    }
}

function startAudioWaitTimeout() {
    if (audioWaitTimeout !== null) return;

    audioWaitTimeout = window.setTimeout(function () {
        if (music.readyState === 0 && music.currentTime === 0) {
            markAudioUnavailable();
        } else {
            clearAudioWaitTimeout();
        }
    }, 12000);
}

/* =========================================
   PLAY MUSIC
========================================= */

async function playMusic() {
    if (manuallyPaused || playbackPending || !music.paused) {
        return;
    }

    playbackPending = true;
    startAudioWaitTimeout();

    try {
        await music.play();
    } catch (error) {
        if (error.name === "NotAllowedError") {
            clearAudioWaitTimeout();
            updateMusicPlayer(false, "Tap to Play");
        } else if (error.name !== "AbortError") {
            markAudioUnavailable();
        }
    } finally {
        playbackPending = false;
    }
}

/* =========================================
   MANUAL PLAY AND PAUSE
========================================= */

musicToggle.addEventListener("click", function () {
    if (!music.paused || playbackPending) {
        manuallyPaused = true;
        clearAudioWaitTimeout();
        music.pause();
        removeAutoplayFallback();
        updateMusicPlayer(false, "Paused");
    } else {
        manuallyPaused = false;
        playMusic();
    }
});

/* =========================================
   SYNCHRONIZE PLAYBACK AND ANIMATIONS
========================================= */

music.addEventListener("playing", function () {
    clearAudioWaitTimeout();

    if (manuallyPaused) {
        music.pause();
        return;
    }

    updateMusicPlayer(true, "Now Playing");
    removeAutoplayFallback();
});

music.addEventListener("pause", function () {
    if (!musicToggle.disabled) {
        updateMusicPlayer(false, "Paused");
    }
});

music.addEventListener("waiting", function () {
    updateMusicPlayer(false, "Loading...");
    startAudioWaitTimeout();
});

music.addEventListener("canplay", clearAudioWaitTimeout);

music.addEventListener("error", function () {
    clearAudioWaitTimeout();
    markAudioUnavailable();
});

function markAudioUnavailable() {
    clearAudioWaitTimeout();
    manuallyPaused = true;
    musicToggle.disabled = true;
    musicToggle.setAttribute("aria-label", "Audio unavailable");
    music.pause();
    updateMusicPlayer(false, "Audio Unavailable");
    removeAutoplayFallback();
}

/* =========================================
   AUTOPLAY FALLBACK
========================================= */

function handleFirstInteraction(event) {
    if (musicToggle.contains(event.target)) {
        return;
    }

    if (manuallyPaused) {
        return;
    }

    playMusic();
}

function removeAutoplayFallback() {
    document.removeEventListener("click", handleFirstInteraction);

    document.removeEventListener("keydown", handleFirstInteraction);

    document.removeEventListener("touchend", handleFirstInteraction);
}

document.addEventListener("click", handleFirstInteraction);

document.addEventListener("keydown", handleFirstInteraction);

document.addEventListener("touchend", handleFirstInteraction);

/* =========================================
   AUTOMATIC PLAYBACK ON EVERY PAGE LOAD
========================================= */

function initializeMusic() {
    manuallyPaused = false;
    playMusic();
}

// Attempt playback immediately.
initializeMusic();

// Retry once the page has fully loaded.
window.addEventListener("load", function () {
    if (!manuallyPaused && music.paused) {
        playMusic();
    }
});

/* =========================================
   WEBSITE SCROLL ANIMATION SYSTEM
========================================= */

(function () {
    "use strict";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const supportsObserver = "IntersectionObserver" in window;

    /* =====================================
       REGISTER ANIMATED ELEMENTS
    ===================================== */

    function registerReveal(selector, animation, stagger = 0) {
        const elements = document.querySelectorAll(selector);

        elements.forEach(function (element, index) {
            element.classList.add("reveal", animation);

            const delay = Math.min(index * stagger, 360);

            element.style.setProperty("--reveal-delay", `${delay}ms`);
        });
    }

    if (supportsObserver && !reducedMotion.matches) {
        // Section headings
        registerReveal(".section-heading", "reveal-up");

        // Personal information
        registerReveal(".information-intro", "reveal-left");

        registerReveal(".info-table", "reveal-right");

        registerReveal(".info-table tr", "reveal-up", 70);

        // About me
        registerReveal(".about-content h3", "reveal-up");

        registerReveal(".about-content p", "reveal-up", 60);

        // Hobbies
        registerReveal(".card-grid .card", "reveal-up", 110);

        registerReveal(".interest-list", "reveal-left");

        // Skills
        registerReveal(".skills-grid .skill-card", "reveal-up", 110);

        // Favorites
        registerReveal(".favorites-grid .favorite-card", "reveal-scale", 90);

        // Family
        registerReveal(".family-member", "reveal-scale", 120);

        registerReveal(".family-photo", "reveal-up");

        registerReveal(".family-caption", "reveal-up");

        // Dreams and goals
        registerReveal(".dream-profession", "reveal-left");

        registerReveal(".goals-grid .card", "reveal-up", 130);

        // Motto
        registerReveal(".motto-section .section-number", "reveal-up");

        registerReveal(".quotation-mark", "reveal-scale");

        registerReveal(".motto-section blockquote", "reveal-scale");

        registerReveal(".quote-author", "reveal-up");

        // Footer
        registerReveal(".footer-info", "reveal-left");

        registerReveal(".contact-form", "reveal-right");

        /* =================================
           INTERSECTION OBSERVER
        ================================= */

        const revealObserver = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                    } else {
                        entry.target.classList.remove("is-visible");
                    }
                });
            },
            {
                root: null,
                threshold: 0,
                rootMargin: "0px 0px -8% 0px",
            },
        );

        document.querySelectorAll(".reveal").forEach(function (element) {
            // Keep initially visible elements visible.
            const rect = element.getBoundingClientRect();

            if (rect.top < window.innerHeight && rect.bottom > 0) {
                element.classList.add("is-visible");
            }

            revealObserver.observe(element);
        });

        document.documentElement.classList.add("animations-ready");
    }

    /* =====================================
       SCROLL-DRIVEN EFFECTS
    ===================================== */

    const hero = document.querySelector(".hero");
    const familyPhoto = document.querySelector(".family-photo");

    const progressBar = document.querySelector(".scroll-progress-bar");

    const navigation = document.querySelector(".navigation");

    const sections = Array.from(
        document.querySelectorAll("#home, main section[id]"),
    );

    const navigationLinks = Array.from(document.querySelectorAll(".nav a"));

    let frameRequested = false;
    let activeSection = "";

    function clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    /* =====================================
       UPDATE SCROLL PROGRESS
    ===================================== */

    function updateScrollProgress() {
        if (!progressBar) return;

        const scrollableHeight =
            document.documentElement.scrollHeight - window.innerHeight;

        const progress =
            scrollableHeight > 0
                ? clamp(window.scrollY / scrollableHeight, 0, 1)
                : 0;

        progressBar.style.transform = `scaleX(${progress})`;
    }

    /* =====================================
       HERO PARALLAX AND ZOOM
    ===================================== */

    function updateHero() {
        if (!hero || reducedMotion.matches) return;

        const rect = hero.getBoundingClientRect();

        if (rect.bottom < 0 || rect.top > window.innerHeight) {
            return;
        }

        const progress = clamp(-rect.top / Math.max(rect.height, 1), 0, 1);

        const isMobile = window.innerWidth <= 600;

        const parallaxDistance = isMobile ? 25 : 80;
        const contentDistance = isMobile ? 12 : 45;

        hero.style.setProperty(
            "--hero-parallax",
            `${progress * parallaxDistance}px`,
        );

        hero.style.setProperty(
            "--hero-scale",
            1 + progress * (isMobile ? 0.04 : 0.1),
        );

        hero.style.setProperty(
            "--hero-content-offset",
            `${progress * contentDistance}px`,
        );

        hero.style.setProperty(
            "--hero-opacity",
            clamp(1 - progress * 1.15, 0, 1),
        );
    }

    /* =====================================
       FAMILY PHOTO SCROLL ZOOM
    ===================================== */

    function updateFamilyPhoto() {
        if (!familyPhoto || reducedMotion.matches) return;

        const rect = familyPhoto.getBoundingClientRect();

        if (rect.bottom < 0 || rect.top > window.innerHeight) {
            return;
        }

        const progress = clamp(
            (window.innerHeight - rect.top) /
                (window.innerHeight + rect.height),
            0,
            1,
        );

        const isMobile = window.innerWidth <= 600;

        familyPhoto.style.setProperty(
            "--family-scale",
            1 + progress * (isMobile ? 0.05 : 0.12),
        );

        familyPhoto.style.setProperty(
            "--family-caption-offset",
            `${(1 - progress) * 15}px`,
        );
    }

    /* =====================================
       ACTIVE NAVIGATION TRACKING
    ===================================== */

    function updateNavigation() {
        const navigationHeight = navigation ? navigation.offsetHeight : 0;

        const anchorPoint =
            navigationHeight +
            Math.max(20, (window.innerHeight - navigationHeight) * 0.25);

        let currentSection = sections[0]?.id || "";

        sections.forEach(function (section) {
            const rect = section.getBoundingClientRect();

            if (rect.top <= anchorPoint) {
                currentSection = section.id;
            }
        });

        if (currentSection === activeSection) return;

        activeSection = currentSection;

        navigationLinks.forEach(function (link) {
            const isActive = link.getAttribute("href") === `#${currentSection}`;

            link.classList.toggle("is-active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    /* =====================================
       OPTIMIZED ANIMATION LOOP
    ===================================== */

    function updateScrollEffects() {
        updateScrollProgress();
        updateHero();
        updateFamilyPhoto();
        updateNavigation();

        frameRequested = false;
    }

    function requestScrollUpdate() {
        if (!frameRequested) {
            frameRequested = true;

            window.requestAnimationFrame(updateScrollEffects);
        }
    }

    window.addEventListener("scroll", requestScrollUpdate, { passive: true });

    window.addEventListener("resize", requestScrollUpdate);

    window.addEventListener("load", requestScrollUpdate);

    requestScrollUpdate();
})();
