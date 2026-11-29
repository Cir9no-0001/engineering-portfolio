/* Music player button code below */

// Select play button and music elements
const musicButton = document.querySelector('#music-toggle');
const music = document.querySelector('#menu-music');

// Listen for click if button exists and music is loaded
if (musicButton && music) {
    musicButton.addEventListener('click', function () {
        if (music.paused) {
            music.play().catch(function (error) {
                console.log('Play failed:', error);
            });
            musicButton.classList.add('playing');
            musicButton.setAttribute('aria-label', 'Pause menu music');
        } else {
            music.pause();
            musicButton.classList.remove('playing');
            musicButton.setAttribute('aria-label', 'Play menu music');
        }
    });
}

/* Navbar hide/show code below */

function hideNavbar() {
    const navbar = document.querySelector('.navbar');

    if (navbar) {
        navbar.classList.add('modal-open');
    }
}

function showNavbar() {
    const navbar = document.querySelector('.navbar');

    if (navbar) {
        navbar.classList.remove('modal-open');
    }
}

/* Background code below */

// Background canvas initialization
function initializeBackground() {
    const canvas = document.createElement("canvas");
    canvas.id = "background-canvas";

    document.body.prepend(canvas);

    const ctx = canvas.getContext("2d");

    const spacing = 60;
    const hoverRadius = 150;

    let dots = [];

    function hexToRgb(hex) {
        hex = hex.replace('#', '');

        if (hex.length === 3) {
            hex = hex
                .split('')
                .map(function (character) {
                    return character + character;
                })
                .join('');
        }

        return {
            r: parseInt(hex.substring(0, 2), 16),
            g: parseInt(hex.substring(2, 4), 16),
            b: parseInt(hex.substring(4, 6), 16)
        };
    }

    function getThemeColors() {
        const styles = getComputedStyle(document.documentElement);

        return {
            text: hexToRgb(styles.getPropertyValue('--text').trim()),
            accent: styles.getPropertyValue('--accent').trim()
        };
    }

    let mouse = {
        x: null,
        y: null
    };

    // Resize canvas and recreate grid
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        createDots();
    }

    // Create dots at grid intersections
    function createDots() {
        dots = [];
        for (let x = 0; x < canvas.width; x += spacing) {
            for (let y = 0; y < canvas.height; y += spacing) {
                dots.push({
                    x: x,
                    y: y,
                    brightness: 0
                });

            }
        }
    }

    // Draw dots with mouse interaction
    function drawDots() {
        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        const themeColors = getThemeColors();

        dots.forEach(function(dot) {
            // Calculate distance from mouse to dot
            const distance = Math.sqrt(
                (mouse.x - dot.x) ** 2 +
                (mouse.y - dot.y) ** 2
            );

            // Increase brightness when mouse is nearby
            if (distance < hoverRadius) {

                dot.brightness =
                    1 - (distance / hoverRadius);

            } else {

                // Smoothly fade back to normal
                dot.brightness *= 0.9;

            }

            ctx.beginPath();

            ctx.arc(
                dot.x,
                dot.y,
                1.5,
                0,
                Math.PI * 2
            );

            const opacity =
                0.30 + dot.brightness * 0.70;

            ctx.fillStyle =
                `rgba(
                    ${themeColors.text.r},
                    ${themeColors.text.g},
                    ${themeColors.text.b},
                    ${opacity}
                )`;

            // Add glow near cursor
            if (dot.brightness > 0.1) {
                ctx.shadowBlur = 15;
                ctx.shadowColor = themeColors.accent;

            } else {
                ctx.shadowBlur = 0;
            }

            ctx.fill();

        });

        requestAnimationFrame(drawDots);
    }

    // Track mouse position
    window.addEventListener("mousemove", function(event) {

        mouse.x = event.clientX;
        mouse.y = event.clientY;

    });

    window.addEventListener("resize", function() {

        resizeCanvas();

    });

    resizeCanvas();
    drawDots();

}


/* Ferrofluid background (desktop) with dot grid fallback (mobile / no WebGL2) */

let ferrofluid = null;
const isDesktop = window.matchMedia('(min-width: 901px)').matches;

if (isDesktop && typeof initFerrofluid === 'function') {
    const ferrofluidContainer = document.createElement('div');
    ferrofluidContainer.id = 'ferrofluid-background';
    document.body.prepend(ferrofluidContainer);

    ferrofluid = initFerrofluid(ferrofluidContainer, {
        scale: 1,               // lower = smaller spikes
        spikeHeight: 0.7,       // lower = shorter spikes
        magnetism: 0.8,         // lower = fewer spike patches
        turbulence: 1.5,        // higher = more random patches
        flowDirection: 'down',  // patches wander instead of drifting one way
        variation: 3,           // random seed for the pattern
        tilt: 28,               // camera angle: 10 = top-down, 70 = low horizon
        mouseRadius: 0.14,      // size of the cursor crown
        speed: 0.5,
        intro: false,           // skip the 2.4s reveal on every page load
        clickPulse: true,
        dpr: 1,                 // render at 1x resolution (saves GPU)
        fps: 30                 // cap frame rate (saves battery)
    });

    // initFerrofluid returns null without WebGL2, so clean up and fall back
    if (!ferrofluid) {
        ferrofluidContainer.remove();
    }
}

if (!ferrofluid) {
    initializeBackground();
}

/* User theme settings code below */

const themeOptions = document.querySelectorAll('.theme-option');
const savedTheme = localStorage.getItem('theme');

function getSystemTheme() {
    return window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark';
}

function applyTheme(theme) {
    if (theme === 'system') {
        const systemTheme = getSystemTheme();

        document.documentElement.dataset.theme = systemTheme;
    } else {
        document.documentElement.dataset.theme = theme;
    }

    // Switch the ferrofluid to its built-in light mode when the theme is light
    if (ferrofluid) {
        ferrofluid.update({
            lightMode: document.documentElement.dataset.theme === 'light'
        });
    }

    themeOptions.forEach(function (option) {
        option.classList.toggle(
            'active',
            option.dataset.theme === theme
        );
    });
}

const initialTheme = savedTheme || 'system';

applyTheme(initialTheme);

themeOptions.forEach(function (option) {
    option.addEventListener('click', function () {
        const selectedTheme = option.dataset.theme;

        localStorage.setItem('theme', selectedTheme);

        applyTheme(selectedTheme);
    });
});

const systemThemeQuery = window.matchMedia(
    '(prefers-color-scheme: light)'
);

systemThemeQuery.addEventListener('change', function () {
    const currentTheme = localStorage.getItem('theme');

    if (currentTheme === 'system' || !currentTheme) {
        applyTheme('system');
    }
});


