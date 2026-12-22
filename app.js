/* STARS.DIRECTORY — renders categories and tools from window.STARS_DATA (data.js) */
(function () {
    'use strict';

    var data = window.STARS_DATA;
    if (!data || !Array.isArray(data.categories)) return;

    var TINT_CLASS = {
        coral: 'tint-coral',
        sage: 'tint-sage',
        lilac: 'tint-lilac',
        amber: 'tint-amber'
    };

    var LANG_COLORS = {
        'Python': '#3572A5',
        'TypeScript': '#3178c6',
        'JavaScript': '#f1e05a',
        'C#': '#178600',
        'C++': '#f34b7d',
        'Kotlin': '#A97BFF',
        'Java': '#b07219',
        'Shell': '#89e051',
        'Go': '#00ADD8',
        'Rust': '#dea584',
        'HTML': '#e34c26',
        'CSS': '#563d7c',
        'Dart': '#00B4AB',
        'Swift': '#F05138',
        'Ruby': '#701516',
        'PHP': '#4F5D95',
        'Lua': '#000080',
        'C': '#555555',
        'Astro': '#ff5a03',
        'Jupyter Notebook': '#DA5B0B',
        'Vue': '#41b883',
        'Svelte': '#ff3e00',
        'SCSS': '#c6538c',
        'PowerShell': '#012456',
        'Batchfile': '#C1F12E',
        'Makefile': '#427819',
        'Dockerfile': '#384d54',
        'Nix': '#7e7eff',
        'Zig': '#ec915c',
        'Objective-C': '#438eff',
        'Assembly': '#6E4C13'
    };

    // Soft per-category palette: gentle pastel surface + a deep, muted ink for accents.
    // Applied as CSS variables (--tint, --tint-wash, --tint-ink) on cards; keeps text dark and readable.
    var PALETTE = {
        'android-apps':          { tint: '#cfe6cf', wash: '#eef7ee', ink: '#23664a' },
        'android-root':          { tint: '#c9daee', wash: '#eef4fa', ink: '#2a5188' },
        'modules':               { tint: '#dcd0f0', wash: '#f4f0fb', ink: '#5a3b98' },
        'agent-skills':          { tint: '#f2ddb0', wash: '#fbf5e8', ink: '#85560f' },
        'android-tools':         { tint: '#bfe4dc', wash: '#ecf8f5', ink: '#1c665c' },
        'windows-customization': { tint: '#ccd4ee', wash: '#f0f3fb', ink: '#3c4c96' },
        'ai-tools':              { tint: '#f0cdd8', wash: '#fbeef3', ink: '#92364f' },
        'development':           { tint: '#f6d8bf', wash: '#fdf3ea', ink: '#96501c' },
        'learning-resources':    { tint: '#dfe8c0', wash: '#f5f9eb', ink: '#556a1c' },
        'privacy-security':      { tint: '#cfd8e0', wash: '#f1f5f8', ink: '#3a5066' },
        'productivity':          { tint: '#e6d2ea', wash: '#f8f1fa', ink: '#6d3a7c' },
        'media':                 { tint: '#f2c9bd', wash: '#fcf1ed', ink: '#9c4328' },
        'hardware-engineering':  { tint: '#e8dcc4', wash: '#faf6ee', ink: '#6b5322' },
        'other':                 { tint: '#dfe2e3', wash: '#f4f5f5', ink: '#4b565c' }
    };

    function applyPalette(el, category) {
        var p = category && PALETTE[category.slug];
        if (!p || !el) return;
        el.style.setProperty('--tint', p.tint);
        el.style.setProperty('--tint-wash', p.wash);
        el.style.setProperty('--tint-ink', p.ink);
    }

    function tintClass(tint) {
        return TINT_CLASS[tint] || 'tint-coral';
    }

    function langColor(language) {
        return LANG_COLORS[language] || '#9a9b8f';
    }

    function fmtStars(n) {
        n = Number(n) || 0;
        if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'm';
        if (n >= 10000) return Math.round(n / 1000) + 'k';
        if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
        return String(n);
    }

    function make(tag, className, text) {
        var el = document.createElement(tag);
        if (className) el.className = className;
        if (text !== undefined && text !== null) el.textContent = text;
        return el;
    }

    function faIcon(faClass, extraClass) {
        var i = make('i', (faClass || '') + (extraClass ? ' ' + extraClass : ''));
        i.setAttribute('aria-hidden', 'true');
        return i;
    }

    function repoSlug(url) {
        var match = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/?$/.exec(url || '');
        if (!match) return null;
        return encodeURIComponent(match[1]) + '/' + encodeURIComponent(match[2]);
    }

    function toolCard(repo, category, showCategory) {
        var a = make('a', 'tool-card ' + tintClass(category.tint));
        applyPalette(a, category);
        a.href = repo.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';

        // Preview banner: GitHub's generated repo card, with a tinted icon fallback.
        var media = make('div', 'tool-media');
        var fallback = make('span', 'tool-media-fallback');
        fallback.appendChild(faIcon(category.icon));
        media.appendChild(fallback);

        var slug = repoSlug(repo.url);
        if (slug) {
            var img = document.createElement('img');
            img.className = 'tool-media-img';
            img.src = 'https://opengraph.githubassets.com/1/' + slug;
            img.alt = '';
            img.loading = 'lazy';
            img.decoding = 'async';
            img.width = 1200;
            img.height = 600;
            img.addEventListener('error', function () {
                img.remove();
            });
            media.appendChild(img);
        }

        if (showCategory) {
            media.appendChild(make('span', 'tool-cat', category.name));
        }
        a.appendChild(media);

        var body = make('div', 'tool-body');

        var head = make('div', 'tool-head');
        head.appendChild(make('h3', '', repo.name));

        // Privacy & FOSS badges (lightweight, theme‑neutral)
        var labels = make('div', 'tool-labels');
        var hasPrivacy = /privacy|private/.test((repo.description||'').toLowerCase());
        var isFoss = /foss|open source/.test((repo.description||'').toLowerCase())
                    || repo.url && repo.url.indexOf('github.com')>-1 && /offa\/android-foss/.test(repo.url);
        if (hasPrivacy) labels.appendChild(make('span', 'tool-label privacy', 'Privacy'));
        if (isFoss) labels.appendChild(make('span', 'tool-label foss', 'FOSS'));
        head.appendChild(labels);

        var stars = make('span', 'tool-stars');
        stars.title = repo.stars + ' GitHub stars';
        stars.appendChild(faIcon('fa-solid fa-star'));
        stars.appendChild(document.createTextNode(' ' + fmtStars(repo.stars)));
        head.appendChild(stars);
        body.appendChild(head);

        if (repo.description) {
            var summary = make('div', 'tool-summary');
            summary.appendChild(make('p', 'tool-desc', repo.description));
            body.appendChild(summary);
        }

        var foot = make('div', 'tool-foot');
        if (repo.language) {
            var lang = make('span', 'tool-lang');
            var dot = make('span', 'lang-dot');
            dot.style.background = langColor(repo.language);
            lang.appendChild(dot);
            lang.appendChild(document.createTextNode(repo.language));
            foot.appendChild(lang);
        } else {
            foot.appendChild(make('span', 'tool-lang'));
        }
        var open = make('span', 'tool-open');
        open.appendChild(document.createTextNode('Open on GitHub '));
        open.appendChild(faIcon('fa-solid fa-arrow-up-right-from-square'));
        foot.appendChild(open);
        body.appendChild(foot);

        a.appendChild(body);
        return a;
    }

    function categoryCard(category) {
        var a = make('a', 'category-card ' + tintClass(category.tint));
        applyPalette(a, category);
        a.href = 'category.html?cat=' + encodeURIComponent(category.slug);

        var media = make('div', 'category-media');
        media.appendChild(faIcon(category.icon, 'category-icon'));
        a.appendChild(media);

        var info = make('div', 'category-info');
        var head = make('div', 'category-head');
        head.appendChild(make('h2', '', category.name));
        head.appendChild(make('span', 'category-count', category.count + ' tools'));
        info.appendChild(head);

        if (category.tagline) {
            info.appendChild(make('p', 'category-tagline', category.tagline));
        }

        var cta = make('span', 'category-cta');
        cta.appendChild(document.createTextNode('Browse tools '));
        cta.appendChild(faIcon('fa-solid fa-arrow-right'));
        info.appendChild(cta);

        a.appendChild(info);
        return a;
    }

    function bindShortcut(input) {
        document.addEventListener('keydown', function (e) {
            if (e.key !== '/') return;
            var tag = document.activeElement && document.activeElement.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            e.preventDefault();
            input.focus();
        });
    }

    function fillTotals() {
        document.querySelectorAll('[data-total-tools]').forEach(function (el) {
            el.textContent = String(data.totalUnique);
        });
        document.querySelectorAll('[data-total-categories]').forEach(function (el) {
            el.textContent = String(data.categories.length);
        });
    }

    /* ---------- Home ---------- */

    function initHome() {
        fillTotals();

        var grid = document.getElementById('categoryGrid');
        if (!grid) return;
        data.categories.forEach(function (category) {
            grid.appendChild(categoryCard(category));
        });

        // Flatten once for global search, keeping the first category a tool appears in.
        var allTools = [];
        var seen = {};
        data.categories.forEach(function (category) {
            category.repos.forEach(function (repo) {
                if (seen[repo.url]) return;
                seen[repo.url] = true;
                allTools.push({ repo: repo, category: category });
            });
        });

        var input = document.getElementById('searchInput');
        var categorySection = document.getElementById('categoriesSection');
        var searchSection = document.getElementById('searchSection');
        var searchGrid = document.getElementById('searchGrid');
        var countEl = document.getElementById('resultsCount');
        var emptyEl = document.getElementById('emptyState');
        var emptyTerm = document.getElementById('emptyTerm');
        if (!input || !categorySection || !searchSection || !searchGrid) return;

        input.placeholder = 'Search all ' + allTools.length + ' tools...';

        function run() {
            var query = input.value.trim().toLowerCase();
            if (!query) {
                categorySection.hidden = false;
                searchSection.hidden = true;
                searchGrid.replaceChildren();
                countEl.textContent = '';
                emptyEl.hidden = true;
                return;
            }

            var terms = query.split(/\s+/);
            var matches = allTools.filter(function (item) {
                var haystack = (
                    item.repo.name + ' ' +
                    item.repo.description + ' ' +
                    item.repo.language + ' ' +
                    item.category.name
                ).toLowerCase();
                return terms.every(function (term) {
                    return haystack.indexOf(term) !== -1;
                });
            });

            categorySection.hidden = true;
            searchSection.hidden = false;
            searchGrid.replaceChildren();
            matches.forEach(function (item) {
                searchGrid.appendChild(toolCard(item.repo, item.category, true));
            });

            countEl.textContent = matches.length
                ? matches.length + (matches.length === 1 ? ' tool found' : ' tools found')
                : '';
            emptyEl.hidden = matches.length > 0;
            if (!matches.length) emptyTerm.textContent = input.value.trim();
        }

        input.addEventListener('input', run);
        input.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                input.value = '';
                run();
            }
        });
        bindShortcut(input);
    }

    /* ---------- Category page ---------- */

    function initCategory() {
        var params = new URLSearchParams(window.location.search);
        var slug = params.get('cat');
        var category = data.categories.find(function (c) {
            return c.slug === slug;
        });

        var content = document.getElementById('categoryContent');
        var notFound = document.getElementById('notFound');
        if (!category) {
            if (content) content.hidden = true;
            if (notFound) notFound.hidden = false;
            document.title = 'Category not found — STARS.DIRECTORY';
            return;
        }

        document.title = category.name + ' — STARS.DIRECTORY';

        var badge = document.getElementById('categoryBadge');
        if (badge) {
            badge.classList.add(tintClass(category.tint));
            applyPalette(badge, category);
            badge.replaceChildren(faIcon(category.icon));
        }

        var title = document.getElementById('categoryTitle');
        if (title) {
            var words = category.name.trim().split(/\s+/);
            var last = words.pop();
            if (words.length) {
                title.appendChild(document.createTextNode(words.join(' ') + ' '));
            }
            title.appendChild(make('span', 'accent-text', last));
        }

        var tagline = document.getElementById('categoryTagline');
        if (tagline) tagline.textContent = category.tagline;

        var footer = document.getElementById('footerText');
        if (footer) footer.textContent = 'STARS DIRECTORY // ' + category.name.toUpperCase();

        var input = document.getElementById('searchInput');
        var grid = document.getElementById('toolGrid');
        var countEl = document.getElementById('resultsCount');
        var emptyEl = document.getElementById('emptyState');
        var emptyTerm = document.getElementById('emptyTerm');
        if (!input || !grid) return;

        input.placeholder = 'Search ' + category.name + '...';

        function run() {
            var query = input.value.trim().toLowerCase();
            var terms = query ? query.split(/\s+/) : [];
            var matches = category.repos.filter(function (repo) {
                if (!terms.length) return true;
                var haystack = (
                    repo.name + ' ' +
                    repo.description + ' ' +
                    repo.language
                ).toLowerCase();
                return terms.every(function (term) {
                    return haystack.indexOf(term) !== -1;
                });
            });

            grid.replaceChildren();
            matches.forEach(function (repo) {
                grid.appendChild(toolCard(repo, category, false));
            });

            if (countEl) {
                countEl.textContent = query
                    ? matches.length + ' of ' + category.count + ' tools'
                    : category.count + (category.count === 1 ? ' tool' : ' tools');
            }
            if (emptyEl) {
                emptyEl.hidden = matches.length > 0;
                if (!matches.length && emptyTerm) emptyTerm.textContent = input.value.trim();
            }
        }

        input.addEventListener('input', run);
        input.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                input.value = '';
                run();
            }
        });
        bindShortcut(input);
        run();
    }

    /* ---------- Layout preferences (cards per row + card size) ---------- */

    var LAYOUT_KEY = 'stars_layout_v1';
    var VALID_COLS = ['auto', '3', '4', '5', '6'];
    var VALID_DENSITY = ['compact', 'comfortable', 'spacious'];
    var layout = { cols: 'auto', density: 'comfortable' };

    function loadLayout() {
        try {
            var saved = JSON.parse(window.localStorage.getItem(LAYOUT_KEY) || '{}') || {};
            if (VALID_COLS.indexOf(String(saved.cols)) !== -1) layout.cols = String(saved.cols);
            if (VALID_DENSITY.indexOf(String(saved.density)) !== -1) layout.density = String(saved.density);
        } catch (e) { /* private mode / blocked storage: keep defaults */ }
    }

    function saveLayout() {
        try { window.localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout)); } catch (e) { /* ignore */ }
    }

    function syncLayoutButtons() {
        document.querySelectorAll('#colsGroup .seg-btn').forEach(function (b) {
            var on = b.getAttribute('data-cols') === layout.cols;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        document.querySelectorAll('#densityGroup .seg-btn').forEach(function (b) {
            var on = b.getAttribute('data-density') === layout.density;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
    }

    function applyLayout() {
        document.body.setAttribute('data-cols', layout.cols);
        document.body.setAttribute('data-density', layout.density);
        syncLayoutButtons();
    }

    function initLayout() {
        loadLayout();
        applyLayout();

        var openBtn = document.getElementById('layoutBtn');
        var modal = document.getElementById('layoutModal');
        if (!openBtn || !modal) return;
        var closeBtn = document.getElementById('closeLayoutBtn');
        var resetBtn = document.getElementById('resetLayoutBtn');

        function open() {
            syncLayoutButtons();
            modal.hidden = false;
            if (closeBtn) closeBtn.focus();
        }
        function close() {
            modal.hidden = true;
            openBtn.focus();
        }

        openBtn.addEventListener('click', open);
        if (closeBtn) closeBtn.addEventListener('click', close);
        if (resetBtn) resetBtn.addEventListener('click', function () {
            layout = { cols: 'auto', density: 'comfortable' };
            saveLayout();
            applyLayout();
        });
        modal.addEventListener('click', function (e) {
            if (e.target === modal) close();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !modal.hidden) close();
        });

        modal.querySelectorAll('#colsGroup .seg-btn').forEach(function (b) {
            b.addEventListener('click', function () {
                layout.cols = b.getAttribute('data-cols');
                saveLayout();
                applyLayout();
            });
        });
        modal.querySelectorAll('#densityGroup .seg-btn').forEach(function (b) {
            b.addEventListener('click', function () {
                layout.density = b.getAttribute('data-density');
                saveLayout();
                applyLayout();
            });
        });
    }

    initLayout();

    var organizerBtn = document.getElementById('organizerBtn');
    if (organizerBtn) {
        organizerBtn.addEventListener('click', function() {
            if (window.showOrganizer) window.showOrganizer();
        });
    }

    if (document.body.dataset.page === 'category') {
        initCategory();
    } else {
        initHome();
    }
})();
