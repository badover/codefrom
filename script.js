document.addEventListener('DOMContentLoaded', function() {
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

        // Cache small, soft grains and a few larger six-fold ice crystals.
        function createSnowSprite(crystal) {
            const sprite = document.createElement('canvas');
            sprite.width = sprite.height = crystal ? 64 : 16;
            const ctx = sprite.getContext('2d');
            ctx.translate(sprite.width / 2, sprite.height / 2);
            if (!crystal) {
                ctx.scale(0.65 + Math.random() * 0.35, 1);
                const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 8);
                glow.addColorStop(0, '#f4f8ff');
                glow.addColorStop(0.2 + Math.random() * 0.35, 'rgba(230,239,250,0.75)');
                glow.addColorStop(1, 'rgba(216,230,245,0)');
                ctx.fillStyle = glow;
                ctx.fillRect(-8, -8, 16, 16);
                return sprite;
            }

            const branches = [6 + Math.random() * 5, 15 + Math.random() * 4];
            const lengths = [5 + Math.random() * 5, 4 + Math.random() * 3];
            const width = 2.2 + Math.random() * 0.8;
            ctx.strokeStyle = '#e3eef9';
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            for (let arm = 0; arm < 6; arm++) {
                ctx.rotate(Math.PI / 3);
                ctx.lineWidth = width;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(0, 25 + Math.random() * 5);
                ctx.stroke();
                ctx.lineWidth = width * 0.75;
                ctx.beginPath();
                branches.forEach((start, i) => {
                    const length = lengths[i] * (0.85 + Math.random() * 0.3);
                    ctx.moveTo(-length, start + length * 0.8);
                    ctx.lineTo(0, start);
                    ctx.lineTo(length, start + length * 0.8);
                });
                ctx.stroke();
            }
            return sprite;
        }

        const grains = Array.from({ length: 5 }, () => createSnowSprite(false));
        const crystals = Array.from({ length: 9 }, () => createSnowSprite(true));
        const snowflakes = [];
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
                    radius: Math.min(radius, rect.width / 2, rect.height / 2)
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

            const count = Math.min(mobile ? 42 : 110, Math.max(20, Math.round(snowWidth * snowHeight / (mobile ? 8200 : 11000))));
            if (snowflakes.length > count) snowflakes.length = count;
            while (snowflakes.length < count) {
                const crystal = snowflakes.length % 5 === 2;
                const sprites = crystal ? crystals : grains;
                const depth = crystal ? 0.6 + Math.random() * 0.4 : Math.random();
                snowflakes.push({
                    sprite: sprites[Math.floor(Math.random() * sprites.length)],
                    x: Math.random(),
                    y: Math.random(),
                    depth,
                    size: crystal ? 19 + Math.random() * 10 : 3 + depth * depth * 5,
                    speed: (13 + depth * 28) * (0.8 + Math.random() * 0.4),
                    opacity: crystal ? 0.32 + Math.random() * 0.23 : 0.21 + depth * 0.42,
                    angle: Math.random() * Math.PI * 2,
                    spin: (Math.random() - 0.5) * 0.85,
                    sway: 0.6 + Math.random() * 0.9,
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
            // Shared gusts carry the whole field, with individual flutter at each depth.
            const wind = 4 + 10 * Math.sin(snowElapsedTime * 0.38) + 4 * Math.sin(snowElapsedTime * 0.91);
            const dt = elapsed * (snowMobile ? 0.8 : 1);
            for (const flake of snowflakes) {
                const flutter = Math.sin(snowElapsedTime * flake.sway + flake.phase);
                const size = flake.size * (snowMobile ? 0.9 : 1);
                const width = snowWidth + size;
                const height = snowHeight + size;
                flake.x += (wind + flutter * 12) * (0.35 + flake.depth) * dt / width;
                flake.x -= Math.floor(flake.x);
                flake.y += flake.speed * (1 - 0.12 * flutter * flutter) * dt / height;
                if (flake.y >= 1) {
                    flake.y -= 1;
                    flake.x = Math.random();
                }
                flake.angle += (flake.spin + 0.15 * flutter) * dt;
                snowContext.save();
                snowContext.globalAlpha = flake.opacity * (0.9 + 0.1 * flutter);
                snowContext.translate(flake.x * width - size / 2, flake.y * height - size / 2);
                snowContext.rotate(flake.angle);
                snowContext.scale(0.84 + 0.16 * flutter, 1);
                snowContext.drawImage(flake.sprite, -size / 2, -size / 2, size, size);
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
                drawSnow(0);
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
