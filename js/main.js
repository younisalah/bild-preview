/* ==========================================================================
   BILD Production — site behaviour
   1. Mobile navigation
   2. Section filtering on the grid
   3. Reveal on scroll
   4. Image lightbox (project pages)
   ========================================================================== */

(function () {
    'use strict';

    var body = document.body;

    /* 1. Mobile navigation ------------------------------------------------ */
    var navToggle = document.getElementById('navToggle');

    if (navToggle) {
        navToggle.addEventListener('click', function () {
            var open = body.classList.toggle('nav-open');
            navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }

    /* 2. Section filtering ------------------------------------------------- */
    var grid = document.getElementById('grid');
    var filterLinks = Array.prototype.slice.call(
        document.querySelectorAll('.site-nav a[data-filter]')
    );

    if (grid && filterLinks.length) {
        var tiles = Array.prototype.slice.call(grid.querySelectorAll('.tile'));

        var applyFilter = function (section, updateUrl) {
            tiles.forEach(function (tile) {
                var categories = (tile.getAttribute('data-categories') || '').split(' ');
                var show = section === 'all' || categories.indexOf(section) !== -1;
                tile.classList.toggle('is-hidden', !show);
                if (show) {
                    tile.classList.add('is-visible');
                }
            });

            filterLinks.forEach(function (link) {
                link.classList.toggle('is-active', link.getAttribute('data-filter') === section);
            });

            if (updateUrl && window.history && window.history.replaceState) {
                var url = section === 'all'
                    ? 'index.html'
                    : 'section-' + encodeURIComponent(section) + '.html';
                window.history.replaceState({}, '', url);
            }
        };

        filterLinks.forEach(function (link) {
            link.addEventListener('click', function (event) {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
                    return;
                }
                event.preventDefault();
                applyFilter(link.getAttribute('data-filter'), true);
                body.classList.remove('nav-open');
                if (navToggle) {
                    navToggle.setAttribute('aria-expanded', 'false');
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        });

        var logo = document.querySelector('.logo');
        if (logo) {
            logo.addEventListener('click', function (event) {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
                    return;
                }
                event.preventDefault();
                applyFilter('all', true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }
    }

    /* 2b. Hover video on project tiles -------------------------------------- */
    var videoTiles = Array.prototype.slice.call(document.querySelectorAll('.tile[data-video]'));

    if (videoTiles.length) {
        videoTiles.forEach(function (tile) {
            var frame = tile.querySelector('.tile__frame');
            var source = tile.getAttribute('data-video');
            var video = null;

            var play = function () {
                if (!frame || !source) {
                    return;
                }
                if (!video) {
                    video = document.createElement('video');
                    video.className = 'tile__video';
                    video.muted = true;
                    video.loop = true;
                    video.playsInline = true;
                    video.setAttribute('muted', '');
                    video.setAttribute('playsinline', '');
                    video.setAttribute('preload', 'none');
                    video.setAttribute('aria-hidden', 'true');
                    video.src = source;
                    frame.appendChild(video);
                }
                var attempt = video.play();
                if (attempt && typeof attempt.catch === 'function') {
                    attempt.catch(function () { /* autoplay blocked: poster stays */ });
                }
                tile.classList.add('is-playing');
            };

            var stop = function () {
                if (video) {
                    video.pause();
                }
                tile.classList.remove('is-playing');
            };

            tile.addEventListener('mouseenter', play);
            tile.addEventListener('focus', play);
            tile.addEventListener('mouseleave', stop);
            tile.addEventListener('blur', stop);
        });
    }

    /* 3. Reveal on scroll -------------------------------------------------- */
    var revealTargets = Array.prototype.slice.call(document.querySelectorAll('.tile'));

    if (revealTargets.length) {
        if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { rootMargin: '120px 0px', threshold: 0.01 });

            revealTargets.forEach(function (tile) {
                observer.observe(tile);
            });
        } else {
            revealTargets.forEach(function (tile) {
                tile.classList.add('is-visible');
            });
        }
    }

    /* 4. Lightbox ---------------------------------------------------------- */
    var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));

    if (triggers.length) {
        var box = document.getElementById('lightbox');
        if (!box) {
            return;
        }

        var image = box.querySelector('.lightbox__img');
        var caption = box.querySelector('.lightbox__caption');
        var closeButton = box.querySelector('.lightbox__close');
        var prevButton = box.querySelector('.lightbox__arrow--prev');
        var nextButton = box.querySelector('.lightbox__arrow--next');
        var current = 0;

        var show = function (index) {
            current = (index + triggers.length) % triggers.length;
            var trigger = triggers[current];
            image.setAttribute('src', trigger.getAttribute('href'));
            image.setAttribute('alt', trigger.getAttribute('data-caption') || '');
            caption.textContent = trigger.getAttribute('data-caption') || '';

            var single = triggers.length < 2;
            prevButton.hidden = single;
            nextButton.hidden = single;
        };

        var open = function (index) {
            show(index);
            box.hidden = false;
            body.style.overflow = 'hidden';
        };

        var close = function () {
            box.hidden = true;
            body.style.overflow = '';
            image.setAttribute('src', '');
        };

        triggers.forEach(function (trigger, index) {
            trigger.addEventListener('click', function (event) {
                event.preventDefault();
                open(index);
            });
        });

        closeButton.addEventListener('click', close);
        prevButton.addEventListener('click', function () { show(current - 1); });
        nextButton.addEventListener('click', function () { show(current + 1); });

        box.addEventListener('click', function (event) {
            if (event.target === box) {
                close();
            }
        });

        document.addEventListener('keydown', function (event) {
            if (box.hidden) {
                return;
            }
            if (event.key === 'Escape') {
                close();
            } else if (event.key === 'ArrowLeft') {
                show(current - 1);
            } else if (event.key === 'ArrowRight') {
                show(current + 1);
            }
        });
    }
})();
