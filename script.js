document.addEventListener('DOMContentLoaded', function() {


    (function initLanguageDetect() {
        if (sessionStorage.getItem('cf_lang_checked')) return;
        sessionStorage.setItem('cf_lang_checked', '1');

        const file = (window.location.pathname.toLowerCase().split('/').pop() || 'index.html');
        if (file !== 'index.html') return;

        const navLang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
        const detected = navLang.startsWith('ru') ? 'ru' : (navLang.startsWith('es') ? 'es' : 'en');
        if (detected === 'en') return;

        window.location.replace((detected === 'ru' ? 'ru.html' : 'es.html') + window.location.hash);
    })();


    const langBar = document.getElementById('langBar');
    const langGlobe = document.getElementById('langGlobe');

    if (langBar && langGlobe) {
        langGlobe.addEventListener('click', function(e) {
            e.stopPropagation();
            langBar.classList.toggle('is-open');
        });

        document.addEventListener('click', function(e) {
            if (!langBar.contains(e.target)) {
                langBar.classList.remove('is-open');
            }
        });
    }


    function scrollToTarget(targetEl) {
        if (!targetEl) return;
        const windowH = window.innerHeight;
        const isDesktop = window.innerWidth > 768;
        const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
        const container = targetEl.querySelector('.container') || targetEl;
        const rect = container.getBoundingClientRect();
        const containerTop = rect.top + currentScrollY;
        const containerH = container.offsetHeight;

        if (isDesktop) {
            if (containerH <= windowH) {
                const targetY = containerTop - Math.max(30, (windowH - containerH) / 2);
                window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
            } else {
                const targetY = containerTop - 65;
                window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
            }
        } else {
            try {
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } catch (err) {
                const top = targetEl.getBoundingClientRect().top + currentScrollY;
                window.scrollTo(0, top);
            }
        }
    }

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const hash = this.getAttribute('href');
            if (!hash || hash === '#') return;
            const targetEl = document.querySelector(hash);
            if (targetEl) {
                e.preventDefault();
                scrollToTarget(targetEl);
                if (langBar) langBar.classList.remove('is-open');
            }
        });
    });


    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        }
        return new Promise((resolve, reject) => {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            try {
                document.execCommand('copy');
                resolve();
            } catch (err) {
                reject(err);
            } finally {
                document.body.removeChild(ta);
            }
        });
    }

    const emailCopyBtn = document.getElementById('emailCopyBtn');
    if (emailCopyBtn) {
        let timer = null;
        emailCopyBtn.addEventListener('click', () => {
            const val = emailCopyBtn.getAttribute('data-copy') || 'codefromteam@proton.me';
            copyText(val).then(() => {
                clearTimeout(timer);
                emailCopyBtn.classList.add('copied');
                timer = setTimeout(() => {
                    emailCopyBtn.classList.remove('copied');
                }, 1800);
            }).catch(() => {});
        });
    }


    (function initProjectVideos() {
        const videos = document.querySelectorAll('.joyrent-video-wrap video');
        if (!videos.length) return;
        const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        const safePlay = video => {
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
        };
        const updateVisibilityPlayback = () => {
            videos.forEach(video => {
                if (motionQuery.matches || document.hidden || !video.dataset.inView) {
                    video.pause();
                } else {
                    safePlay(video);
                }
            });
        };
        if (!('IntersectionObserver' in window)) {
            videos.forEach(safePlay);
            return;
        }
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                const video = entry.target;
                video.dataset.inView = entry.isIntersecting ? '1' : '';
                if (entry.isIntersecting && !motionQuery.matches) {
                    safePlay(video);
                } else {
                    video.pause();
                }
            });
        }, { rootMargin: '120px' });
        videos.forEach(video => observer.observe(video));
        document.addEventListener('visibilitychange', updateVisibilityPlayback);
        if (motionQuery.addEventListener) motionQuery.addEventListener('change', updateVisibilityPlayback);
    })();


    (function initSnow() {

        const snowMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const snowCanvas = document.createElement('canvas');
        snowCanvas.className = 'snow-canvas';
        snowCanvas.setAttribute('aria-hidden', 'true');
        const snowContext = snowCanvas.getContext('2d');
        if (!snowContext) return;
        document.body.appendChild(snowCanvas);

        function createSnowSprite() {
            const sprite = document.createElement('canvas');
            sprite.width = sprite.height = 128;
            const ctx = sprite.getContext('2d');
            ctx.scale(2, 2);
            ctx.translate(32, 32);
            ctx.strokeStyle = '#e6edf3';
            ctx.lineWidth = 1.7;
            ctx.lineCap = 'round';
            ctx.beginPath();
            for (let arm = 0; arm < 6; arm++) {
                const angle = arm * Math.PI / 3;
                const point = (x, y) => [x * Math.cos(angle) - y * Math.sin(angle),
                    x * Math.sin(angle) + y * Math.cos(angle)];
                ctx.moveTo(0, 0);
                ctx.lineTo(...point(0, -25));
                ctx.moveTo(...point(-4, -20));
                ctx.lineTo(...point(0, -16));
                ctx.lineTo(...point(4, -20));
            }
            ctx.stroke();
            return sprite;
        }

        const snowSprite = createSnowSprite();
        let snowflakes = [];
        let snowWidth = 0;
        let snowHeight = 0;
        let snowPixelRatio = 0;
        let snowMobile = false;
        let snowElapsedTime = 0;
        const snowSurfaceSelector = (
            '.card-window, .card-wing, .joyrent-card-inner, .stat, .price-item, .service-card, .service-page-card, ' +
            '.lang-bar, .scroll-down-btn, .contact-btn, .contact-copy-btn'
        );
        let snowFrame = 0;
        let snowPreviousTime = 0;
        let snowObstacles = [];
        let snowObstaclesDirty = true;
        let snowLastObstacleUpdate = 0;
        let snowScrollFrame = 0;

        function updateSnowObstacles(now) {
            const canvasRect = snowCanvas.getBoundingClientRect();
            const canvasTop = canvasRect.top;
            snowObstacles = [];
            const elements = document.querySelectorAll(snowSurfaceSelector);
            for (const element of elements) {
                const rect = element.getBoundingClientRect();
                if (!rect.width || !rect.height || rect.bottom < canvasTop ||
                    rect.top > canvasTop + snowHeight) continue;
                const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;
                snowObstacles.push({
                    left: rect.left - canvasRect.left,
                    right: rect.right - canvasRect.left,
                    top: rect.top - canvasTop,
                    bottom: rect.bottom - canvasTop,
                    radius
                });
            }
            snowLastObstacleUpdate = now;
            snowObstaclesDirty = false;
        }

        function resizeSnow() {
            const rect = snowCanvas.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const mobile = window.innerWidth <= 768;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            if (rect.width === snowWidth && rect.height === snowHeight &&
                dpr === snowPixelRatio && mobile === snowMobile) return;

            snowWidth = rect.width;
            snowHeight = rect.height;
            snowMobile = mobile;
            snowPixelRatio = dpr;
            snowCanvas.width = Math.round(snowWidth * dpr);
            snowCanvas.height = Math.round(snowHeight * dpr);
            snowContext.setTransform(dpr, 0, 0, dpr, 0, 0);
            snowObstaclesDirty = true;

            const count = mobile ? 11 : 24;
            if (snowflakes.length > count) snowflakes.length = count;
            while (snowflakes.length < count) {
                const depth = Math.random();
                snowflakes.push({
                    x: Math.random(),
                    y: Math.random() * snowHeight,
                    size: 26 + depth * 8,
                    speed: 8 + depth * 10,
                    opacity: 0.4 + depth * 0.25,
                    angle: Math.random() * Math.PI * 2,
                    spin: (Math.random() - 0.5) * 0.24,
                    phase: Math.random() * Math.PI * 2
                });
            }
        }

        function drawSnow(time) {
            const elapsed = snowPreviousTime ? Math.min((time - snowPreviousTime) / 1000, 0.05) : 0;
            snowPreviousTime = time;
            snowElapsedTime += elapsed;
            snowContext.clearRect(0, 0, snowWidth, snowHeight);
            if (snowObstaclesDirty || time - snowLastObstacleUpdate > 250) {
                updateSnowObstacles(time);
            }
            for (const flake of snowflakes) {
                flake.y += flake.speed * elapsed * (snowMobile ? 0.8 : 1);
                flake.angle += flake.spin * elapsed * (snowMobile ? 0.4 : 1);
                if (flake.y > snowHeight + flake.size) flake.y = -flake.size;
                const radius = flake.size / 2;
                const drift = Math.sin(snowElapsedTime / (snowMobile ? 5 : 3) + flake.phase) * (snowMobile ? 2.5 : 7);
                const inset = radius + 10;
                const x = inset + flake.x * Math.max(0, snowWidth - 2 * inset) + drift;
                snowContext.save();
                snowContext.globalAlpha = flake.opacity;
                snowContext.translate(x, flake.y);
                snowContext.rotate(flake.angle);
                snowContext.scale(0.94 + Math.sin(flake.angle) * 0.06, 1);
                snowContext.drawImage(snowSprite, -flake.size / 2, -flake.size / 2, flake.size, flake.size);
                snowContext.restore();
            }
            snowContext.save();
            snowContext.globalCompositeOperation = 'destination-out';
            snowContext.fillStyle = '#000';
            for (const rect of snowObstacles) {
                snowContext.beginPath();
                snowContext.moveTo(rect.left + rect.radius, rect.top);
                snowContext.lineTo(rect.right - rect.radius, rect.top);
                snowContext.quadraticCurveTo(rect.right, rect.top, rect.right, rect.top + rect.radius);
                snowContext.lineTo(rect.right, rect.bottom - rect.radius);
                snowContext.quadraticCurveTo(rect.right, rect.bottom, rect.right - rect.radius, rect.bottom);
                snowContext.lineTo(rect.left + rect.radius, rect.bottom);
                snowContext.quadraticCurveTo(rect.left, rect.bottom, rect.left, rect.bottom - rect.radius);
                snowContext.lineTo(rect.left, rect.top + rect.radius);
                snowContext.quadraticCurveTo(rect.left, rect.top, rect.left + rect.radius, rect.top);
                snowContext.closePath();
                snowContext.fill();
            }
            snowContext.restore();
            snowFrame = requestAnimationFrame(drawSnow);
        }

        function syncSnow() {
            cancelAnimationFrame(snowFrame);
            snowFrame = 0;
            snowPreviousTime = 0;
            snowCanvas.hidden = snowMotion.matches;
            if (!snowMotion.matches && !document.hidden) {
                resizeSnow();
                snowObstaclesDirty = true;
                snowFrame = requestAnimationFrame(drawSnow);
            }
        }

        function handleSnowResize() {
            resizeSnow();
            snowObstaclesDirty = true;
        }

        window.addEventListener('resize', handleSnowResize, { passive: true });
        if ('ResizeObserver' in window) new ResizeObserver(handleSnowResize).observe(snowCanvas);
        window.addEventListener('scroll', () => {
            if (snowScrollFrame) return;
            snowScrollFrame = requestAnimationFrame(() => {
                snowScrollFrame = 0;
                snowObstaclesDirty = true;
            });
        }, { passive: true });
        snowMotion.addEventListener('change', syncSnow);
        document.addEventListener('visibilitychange', syncSnow);
        syncSnow();
    })();
});
