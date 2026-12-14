/* Atelier: ambiance, accent and e-mail display on top of FreeScout's own light / dark mode.
   Loaded in <head> (external file) so that everything is applied before the first paint.
   The theme itself (light, dark, match my device) is FreeScout's "Appearance" choice, kept in its fs_color_mode cookie.
   Per-browser choices in localStorage: at-mail (adapted|paper), at-palette, at-density, at-glass. */
(function () {
    var root = document.documentElement;
    var DARK_TOKEN = /(^|[^a-z0-9])(dark|night)([-_ ]?(mode|theme|skin|ui))?($|[^a-z0-9])/i;
    var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    var MODES = ['light', 'dark', 'auto'];

    function meta(name, def) {
        var m = document.querySelector('meta[name="' + name + '"]');
        return (m && m.content) || def;
    }
    function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

    function cookie() {
        var m = /(?:^|;\s*)fs_color_mode=(light|dark|auto)/.exec(document.cookie);
        return m ? m[1] : null;
    }
    function setCookie(v, age) {
        document.cookie = 'fs_color_mode=' + v + '; path=/; max-age=' + age + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    }
    function nativeMode() {
        var a = root.getAttribute('data-fs-mode');
        return MODES.indexOf(a) > -1 ? a : (cookie() || 'light');
    }

    /* A default changed in Settings > Atelier applies to everyone once: a personal choice made before that change is dropped */
    (function dropStale() {
        var raw = meta('atelier-stamps', ''); if (!raw) { return; }
        var st; try { st = JSON.parse(raw); } catch (e) { return; }
        var seen; try { seen = JSON.parse(get('at-stamps') || '{}') || {}; } catch (e) { seen = {}; }
        var keys = { theme: 'at-theme', mail: 'at-mail', palette: 'at-palette', density: 'at-density', glass: 'at-glass' };
        var changed = false;
        for (var k in keys) {
            if (st[k] && seen[k] !== st[k]) {
                try { localStorage.removeItem(keys[k]); } catch (e) {}
                if (k === 'theme') { setCookie('', 0); }
                seen[k] = st[k]; changed = true;
            }
        }
        if (changed) { put('at-stamps', JSON.stringify(seen)); }
    })();

    /* First visit: the agent's former Atelier choice, else the administrator's default, becomes FreeScout's choice */
    (function () {
        var m = cookie();
        if (!m) {
            m = get('at-theme');
            if (MODES.indexOf(m) < 0) { m = meta('atelier-theme', 'auto'); }
            setCookie(m, 31536000);
        }
        root.setAttribute('data-fs-mode', m);
    })();

    var ovr = null; /* live preview from Settings > Atelier: {theme, palette, density, accent} */
    function themeMode() { if (ovr && ovr.theme) { return ovr.theme; } return nativeMode(); }
    function mailMode() { var s = get('at-mail'); return (s === 'adapted' || s === 'paper') ? s : meta('atelier-mail', 'adapted'); }

    var PALS = ['graphite', 'ardoise', 'minuit', 'foret', 'sable'];
    function palMode() { if (ovr && ovr.palette) { return ovr.palette; } var s = get('at-palette'); return PALS.indexOf(s) > -1 ? s : meta('atelier-palette', 'graphite'); }
    function glassMode() { var s = get('at-glass'); return (s === 'on' || s === 'off') ? s : (meta('atelier-glass', 'off') === 'on' ? 'on' : 'off'); }
    function denMode() { if (ovr && ovr.density) { return ovr.density; } var s = get('at-density'); return (s === 'comfortable' || s === 'compact') ? s : meta('atelier-density', 'comfortable'); }

    /* browser chrome on phones: status bar / address bar colour and form-control scheme follow the theme, not the phone */
    function setMeta(name, content) {
        var head = document.head || document.getElementsByTagName('head')[0];
        if (!head) { return; }
        var m = head.querySelector('meta[name="' + name + '"][data-at]');
        if (!m) { m = document.createElement('meta'); m.setAttribute('name', name); m.setAttribute('data-at', '1'); head.appendChild(m); }
        m.setAttribute('content', content);
    }
    function syncBrowserChrome(dark) {
        var fs = document.querySelectorAll('meta[name="color-scheme"]:not([data-at])');
        for (var f = 0; f < fs.length; f++) { fs[f].parentNode.removeChild(fs[f]); }
        setMeta('color-scheme', dark ? 'dark' : 'light');
        var old = document.querySelectorAll('meta[name="theme-color"]:not([data-at])');
        for (var i = 0; i < old.length; i++) { old[i].parentNode.removeChild(old[i]); }
        setMeta('theme-color', dark ? '#17181b' : '#fbfbfc');
        if (document.body) {
            var probe = document.createElement('i');
            probe.style.cssText = 'position:absolute;width:0;height:0;background:var(--at-nav)';
            document.body.appendChild(probe);
            var c = getComputedStyle(probe).backgroundColor;
            document.body.removeChild(probe);
            if (c && c.indexOf('rgb') === 0) { setMeta('theme-color', c); }
        }
    }

    /* ---- per-mailbox accent: [data-at-mbx-accent] on <html> (mailbox pages) and on dashboard cards; colours come from vars.css ---- */
    var MBX = null;
    function mbxMap() {
        if (MBX === null) { try { MBX = JSON.parse(meta('atelier-mbx-map', '{}')) || {}; } catch (e) { MBX = {}; } }
        return MBX;
    }
    function mbxPage() {
        var map = mbxMap(), id = meta('atelier-mbx', '0');
        if (map[id]) { root.setAttribute('data-at-mbx-accent', map[id]); } else { root.removeAttribute('data-at-mbx-accent'); }
    }
    function mbxCards() {
        var map = mbxMap();
        if (!map || !Object.keys(map).length) { return; }
        var cards = document.querySelectorAll('.dash-card:not([data-at-mbx-done])');
        for (var i = 0; i < cards.length; i++) {
            var c = cards[i], a = c.querySelector('a[href*="/mailbox/"]'), m = a ? /\/mailbox\/(\d+)/.exec(a.getAttribute('href')) : null;
            if (!a) { continue; }
            c.setAttribute('data-at-mbx-done', '1');
            if (m && map[m[1]]) { c.setAttribute('data-at-mbx-accent', map[m[1]]); }
        }
    }
    function applyAccentPreview(dark) {
        var names = ['--at-accent', '--at-accent-h', '--at-link', '--at-link-h', '--at-soft'], i;
        if (!ovr || !ovr.accent) { for (i = 0; i < names.length; i++) { root.style.removeProperty(names[i]); } return; }
        var set = ovr.accent[dark ? 'dark' : 'light'];
        for (i = 0; i < names.length; i++) { root.style.setProperty(names[i], set[i]); }
    }
    /* The top bar can be painted by another module or by extra CSS: text and logo follow its real colour */
    function navKeep() { return meta('atelier-nav-keep', '0') === '1'; }
    function navTone() {
        var bar = document.querySelector('.navbar-default');
        if (!bar || !navKeep()) { return; }
        var c = rgbOf(getComputedStyle(bar).backgroundColor);
        var tone = c && c.a > 0.5 && lum(c) < 0.3 ? 'dark' : 'light';
        if (root.getAttribute('data-at-nav') !== tone) { root.setAttribute('data-at-nav', tone); }
        if (get('at-nav') !== tone) { put('at-nav', tone); }
        if (tone === 'dark') {
            var img = bar.querySelector('.navbar-brand:not(.logo-standard) img');
            if (img) { markInk(img); }
        }
    }

    /* A module's lone icon button in the mailbox header is brought to the size and place of the others */
    /* the text of an element, leaving out what is drawn inside an <svg> (an icon can carry letters) */
    function plainText(el) {
        if (!el.querySelector) { return ''; }
        var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, t = '';
        while ((n = w.nextNode())) { if (!(n.parentNode.closest && n.parentNode.closest('svg'))) { t += n.nodeValue; } }
        return t.trim();
    }
    function sideButtons() {
        var bar = document.querySelector('.sidebar-2col');
        if (!bar) { return; }
        var title = bar.querySelector('.sidebar-title');
        var top = bar.getBoundingClientRect().top, els = bar.querySelectorAll('a, button, i, span, img, svg, div'), got = 0;
        for (var i = 0; i < els.length && got < 3; i++) {
            var el = els[i];
            if (el.classList.contains('at-side-ic') || el.closest('.at-side-ic, .sidebar-menu, .sidebar-buttons, .dropdown-menu, .sidebar-new-conv, .sidebar-title-real, .sidebar-title-email')) { continue; }
            if (plainText(el) !== '' || el.querySelector('.caret') || el.classList.contains('caret')) { continue; }
            var st = getComputedStyle(el), r = el.getBoundingClientRect();
            if (st.display === 'none' || st.visibility === 'hidden' || +st.opacity === 0) { continue; }
            if (r.width < 14 || r.width > 80 || r.height < 14 || r.height > 80 || r.top - top > 120) { continue; }
            /* a link around the picture counts as the picture */
            var host = el;
            while (title && host.parentElement && host.parentElement !== title && title.contains(host.parentElement) && plainText(host.parentElement) === '') { host = host.parentElement; }
            host.classList.add('at-side-ic');
            var hasPic = !!host.querySelector('img, svg, picture, canvas') || host.tagName === 'IMG' || host.tagName === 'svg' || getComputedStyle(host).backgroundImage !== 'none' || getComputedStyle(el).backgroundImage !== 'none';
            if (hasPic) { host.classList.add('at-side-img'); }
            got++;
        }
    }

    /* ---- icons and pills that are not centred in their box (the browser's own font metrics decide, so it is measured here) ---- */
    var alignTimer = null, alignOff = get('at-noalign') === '1';
    function textUnion(root) {
        var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, u = null;
        while ((n = w.nextNode())) {
            if (!/\S/.test(n.nodeValue) || (n.parentNode.closest && n.parentNode.closest('.glyphicon, .caret, script, style'))) { continue; }
            var rg = document.createRange(); rg.selectNodeContents(n);
            var r = rg.getBoundingClientRect();
            if (!r.width || !r.height) { continue; }
            u = u ? { top: Math.min(u.top, r.top), bottom: Math.max(u.bottom, r.bottom) } : { top: r.top, bottom: r.bottom };
        }
        return u;
    }
    function resetAlign() {
        var f = document.querySelectorAll('[data-at-tr]');
        for (var i = 0; i < f.length; i++) { f[i].style.translate = ''; f[i].removeAttribute('data-at-tr'); }
        var p = document.querySelectorAll('[data-at-pp]');
        for (var j = 0; j < p.length; j++) { var o = p[j].getAttribute('data-at-pp').split('|'); p[j].style.paddingTop = o[0]; p[j].style.paddingBottom = o[1]; p[j].removeAttribute('data-at-pp'); }
        var d = document.querySelectorAll('[data-at-al]');
        for (var k = 0; k < d.length; k++) { d[k].removeAttribute('data-at-al'); }
    }
    /* tells the small empty icons from the round or square badges that are themselves the icon element */
    function markGlyphs() {
        var els = document.querySelectorAll('.glyphicon:not([data-at-gk])');
        for (var i = 0; i < els.length; i++) {
            var el = els[i], r = el.getBoundingClientRect();
            if (!r.width || !r.height) { continue; }
            el.setAttribute('data-at-gk', '1');
            if (el.closest('#conv-toolbar')) { continue; }
            if (/\S/.test(el.textContent || '') || el.querySelector('*:not(.caret)')) { continue; }
            var cs = getComputedStyle(el), fs = parseFloat(cs.fontSize) || 14;
            if (r.width <= fs * 1.8 && r.height <= fs * 2.6) { el.classList.add('at-gi'); continue; }
            /* only a drawn badge (round or square, with its own colour or border) is centred as a whole: padded click areas such as the toolbar actions keep FreeScout's own geometry */
            var bgc = rgbOf(cs.backgroundColor), drawn = (bgc && bgc.a > 0.05) || parseFloat(cs.borderTopWidth) > 0;
            if (drawn && !el.matches('a, button, .btn, [role="button"], .conv-action') && r.width <= 260 && r.height <= 260 && cs.position !== 'absolute') {
                el.classList.add('at-gc', /^inline/.test(cs.display) ? 'at-ifl' : 'at-fl');
                var pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
                if (Math.abs(pt - pb) > 0.5) {
                    el.style.setProperty('padding-top', ((pt + pb) / 2) + 'px', 'important');
                    el.style.setProperty('padding-bottom', ((pt + pb) / 2) + 'px', 'important');
                }
            }
        }
    }
    function alignIcons() {
        if (alignOff || printMode()) { return; }
        markGlyphs();
        var icons = document.querySelectorAll('.glyphicon.at-gi:not([data-at-al])'), done = 0;
        for (var i = 0; i < icons.length && done < 500; i++) {
            var el = icons[i], p = el.parentElement;
            if (!p || el.closest('.note-editor, .select2-container, [contenteditable="true"], .tooltip, .at-mail')) { continue; }
            var r = el.getBoundingClientRect();
            if (!r.width || !r.height) { continue; }
            el.setAttribute('data-at-al', '1'); done++;
            var mid = r.top + r.height / 2, t = textUnion(p);
            if (!t) {
                /* an icon alone in a box (round badge, square button): the middle of the box */
                var sole = true, withCaret = false;
                for (var k = 0; k < p.children.length; k++) {
                    var kid = p.children[k];
                    if (kid === el) { continue; }
                    if (kid.classList.contains('caret') || kid.classList.contains('glyphicon')) { withCaret = true; } else { sole = false; }
                }
                var b = p.getBoundingClientRect(), pcs = getComputedStyle(p), pbg = rgbOf(pcs.backgroundColor);
                if (!sole || b.height < 16 || b.height > 120 || p.tagName === 'BODY') { continue; }
                if (!((pbg && pbg.a > 0.05) || parseFloat(pcs.borderTopWidth) > 0)) { continue; }   /* a padded click area keeps its own geometry */
                var dy = mid - (b.top + b.height / 2), dx = withCaret ? 0 : (r.left + r.width / 2) - (b.left + b.width / 2);
                if (Math.abs(dy) < 0.8 && Math.abs(dx) < 0.8) { continue; }
                if (Math.abs(dy) < 14 && Math.abs(dx) < 14) { el.style.translate = (-dx) + 'px ' + (-dy) + 'px'; el.setAttribute('data-at-tr', '1'); }
                continue;
            }
            /* an icon beside a text: same middle line */
            var d = mid - (t.top + t.bottom) / 2;
            if (Math.abs(d) > 0.8 && Math.abs(d) < 12) { el.style.translate = '0 ' + (-d) + 'px'; el.setAttribute('data-at-tr', '1'); }
        }
    }
    /* a tag drawn with its own colours keeps a border of that colour instead of the accent */
    function tagBorders() {
        var els = document.querySelectorAll('.btn-bordered:not([data-at-tb])');
        for (var i = 0; i < els.length; i++) {
            var el = els[i], cs = getComputedStyle(el), bg = rgbOf(cs.backgroundColor);
            el.setAttribute('data-at-tb', '1');
            if (bg && bg.a > 0.05 && !el.matches(':hover, :focus')) { el.style.setProperty('border-color', 'color-mix(in srgb, currentColor 38%, transparent)'); }
        }
    }
    function alignPills() {
        if (alignOff || printMode()) { return; }
        var els = document.querySelectorAll('a, span, div, li, label, b, small, em'), n = 0;
        for (var i = 0; i < els.length && n < 600; i++) {
            var el = els[i];
            if (el.hasAttribute('data-at-pp') || el.hasAttribute('data-at-pl') || el.closest('.navbar, .dropdown-menu, .select2-container, .note-editor, .at-mail, .modal-backdrop, .tooltip, .conv-info, .conv-row, .sidebar-menu, #at-settings') ) { continue; }
            var len = (el.textContent || '').trim().length;
            if (!len || len > 60 || el.querySelector('div, p, ul, ol, table, h1, h2, h3, h4, form, input, select, textarea, img, svg')) { continue; }
            var r = el.getBoundingClientRect();
            if (r.height < 18 || r.height > 70 || r.width < 18 || r.width > 460) { continue; }
            var cs = getComputedStyle(el);
            if (cs.display === 'inline' || parseFloat(cs.borderTopLeftRadius) < 5) { continue; }
            var bg = rgbOf(cs.backgroundColor), hasBox = (bg && bg.a > 0.04) || parseFloat(cs.borderTopWidth) > 0;
            if (!hasBox) { continue; }
            n++;
            el.setAttribute('data-at-pl', '1');
            var rg = document.createRange(); rg.selectNodeContents(el);
            var u = rg.getBoundingClientRect();
            if (!u.height) { continue; }
            var d = (u.top + u.height / 2) - (r.top + r.height / 2);
            if (Math.abs(d) > 0.8 && Math.abs(d) < 8) {
                var pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
                el.setAttribute('data-at-pp', el.style.paddingTop + '|' + el.style.paddingBottom);
                el.style.setProperty('padding-top', Math.max(0, pt - d) + 'px', 'important');
                el.style.setProperty('padding-bottom', Math.max(0, pb + d) + 'px', 'important');
            }
        }
    }
    function alignAll() { try { alignIcons(); tagBorders(); alignPills(); } catch (e) { window.console && console.error('Atelier:', e); } }
    function schedAlign(ms) { if (alignTimer) { clearTimeout(alignTimer); } alignTimer = setTimeout(function () { alignTimer = null; alignAll(); }, ms || 120); }

    window.Atelier = { preview: function (o) { ovr = o || null; apply(); } };

    /* ---- contrast guard (dark theme) ----
       Third-party modules ship their own light boxes (white background, light-grey text). Their CSS is not known to the
       theme, so any neutral light background found outside the e-mail body is flipped to the dark surface, and dark text
       inside it is lightened. Coloured badges and pills (saturated backgrounds) are left alone. */
    function rgbOf(str) {
        var m = /rgba?\(([^)]+)\)/.exec(str || '');
        if (!m) { return null; }
        var p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);
        return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
    }
    function lum(c) { return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255; }
    function sat(c) { var mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b); return mx === 0 ? 0 : (mx - mn) / mx; }
    var guardTimer = null, SKIP = 'img, svg, video, canvas, iframe, script, style, .at-mail, .at-mail *, .note-editable, .note-editable *, .at-mail-toggle, .icon-bar, .navbar-toggle, .navbar-toggle *, .onoffswitch, .onoffswitch *, input, .caret, .at-keep, .at-keep *, .aii-draft-overlay, .modal-backdrop';
    function guardEl(el) {
        var cs = getComputedStyle(el), bg = rgbOf(cs.backgroundColor), flipped = false;
        if (bg && bg.a > 0.5 && lum(bg) > 0.72 && sat(bg) < 0.22 && cs.backgroundImage === 'none') {
            el.style.setProperty('background-color', 'var(--at-surface)', 'important');
            el.setAttribute('data-at-fix', '1'); flipped = true;
        }
        return flipped;
    }
    function guardText(root) {
        var all = root.querySelectorAll('*');
        for (var i = 0; i < all.length; i++) {
            var el = all[i];
            if (el.matches(SKIP) || el.hasAttribute('data-at-fc')) { continue; }
            var cs = getComputedStyle(el), c = rgbOf(cs.color), bg = rgbOf(cs.backgroundColor);
            if (c && lum(c) < 0.42 && !(bg && bg.a > 0.5 && sat(bg) >= 0.22)) {
                el.style.setProperty('color', 'var(--at-text)', 'important'); el.setAttribute('data-at-fc', '1');
            }
        }
    }
    function runGuard() {
        guardTimer = null;
        if (root.getAttribute('data-at-theme') !== 'dark') { return; }
        /* FreeScout itself is dark-aware: only the places where modules add their own boxes are checked */
        var scopes = document.querySelectorAll('.conv-sidebar-block, .modal, #conv-toolbar ~ .conv-block-module'), flippedRoots = [], n = 0;
        for (var si = 0; si < scopes.length; si++) {
            var els = scopes[si].querySelectorAll('*:not([data-at-seen])');
            for (var i = 0; i < els.length && n < 6000; i++, n++) {
                var el = els[i];
                el.setAttribute('data-at-seen', '1');
                if (el.matches(SKIP)) { continue; }
                if (guardEl(el)) { flippedRoots.push(el); }
            }
        }
        for (var j = 0; j < flippedRoots.length; j++) { guardText(flippedRoots[j]); }
    }
    /* text whose colour is lost on its background (a module's dark-blue title on the dark page, white on white) */
    function relLum(c) { var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); }
    function contrastOf(a, b) { var x = relLum(a), y = relLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
    var ccTimer = null;
    function effectiveBg(el) {
        for (var p = el; p && p.nodeType === 1; p = p.parentElement) {
            var cs = getComputedStyle(p);
            if (cs.backgroundImage !== 'none') { return null; }
            var c = rgbOf(cs.backgroundColor);
            if (c && c.a >= 0.5) { return c; }
            if (c && c.a > 0.02) { return null; }
        }
        return rgbOf(getComputedStyle(root).getPropertyValue('--at-page')) || rgbOf(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 };
    }
    function runContrast() {
        ccTimer = null;
        if (printMode()) { return; }
        var app = document.getElementById('app') || document.body, els = app.querySelectorAll('*:not([data-at-cc])'), n = 0;
        for (var i = 0; i < els.length && n < 5000; i++, n++) {
            var el = els[i];
            el.setAttribute('data-at-cc', '0');
            if (el.matches(SKIP) || el.closest('.at-mail, .note-editor, .select2-container, .tooltip, .at-pv, #at-settings .at-sw, .conv-customer-avatar, .navbar-brand')) { continue; }
            var own = false;
            for (var k = 0; k < el.childNodes.length; k++) { if (el.childNodes[k].nodeType === 3 && /\S/.test(el.childNodes[k].nodeValue)) { own = true; break; } }
            if (!own) { continue; }
            var cs = getComputedStyle(el);
            if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.5) { continue; }
            var c = rgbOf(cs.color), bg = effectiveBg(el);
            if (!c || !bg || c.a < 0.5) { continue; }
            if (contrastOf(c, bg) < 2.6) {
                var blue = sat(c) > 0.3 && c.b > c.r && c.b >= c.g;
                el.style.setProperty('color', blue ? 'var(--at-link)' : 'var(--at-text)', 'important');
                el.setAttribute('data-at-cc', '1');
            }
        }
    }
    function schedContrast(ms) { if (!ccTimer) { ccTimer = setTimeout(runContrast, ms || 200); } }
    function resetContrast() {
        var f = document.querySelectorAll('[data-at-cc]');
        for (var i = 0; i < f.length; i++) { if (f[i].getAttribute('data-at-cc') === '1') { f[i].style.removeProperty('color'); } f[i].removeAttribute('data-at-cc'); }
    }
    function schedGuard() { if (!guardTimer) { guardTimer = setTimeout(runGuard, 150); } }
    function clearGuard() {
        var f = document.querySelectorAll('[data-at-fix],[data-at-fc],[data-at-seen]');
        for (var i = 0; i < f.length; i++) {
            if (f[i].hasAttribute('data-at-fix')) { f[i].style.removeProperty('background-color'); }
            if (f[i].hasAttribute('data-at-fc')) { f[i].style.removeProperty('color'); }
            f[i].removeAttribute('data-at-fix'); f[i].removeAttribute('data-at-fc'); f[i].removeAttribute('data-at-seen');
        }
    }

    /* ---- hide the switch of another dark-mode module (the theme is Atelier's) ---- */
    function hideOtherToggle() {
        if (meta('atelier-hide-toggle', '1') !== '1') { return; }
        var lis = document.querySelectorAll('.navbar .navbar-nav > li:not(.nav-appearance):not(.nav-search):not(.web-notifications):not(.at-hidden)');
        for (var i = 0; i < lis.length; i++) {
            var li = lis[i];
            if (li.querySelector('.dropdown-menu')) { continue; }
            var html = li.innerHTML;
            if (/mode sombre|dark.?mode|darkmode|dark-theme|theme-switch/i.test(html) || (li.querySelector('input[type="checkbox"]') && !li.querySelector('a[href^="http"], a[href^="/"]'))) {
                li.classList.add('at-hidden');
            }
        }
    }

    var lastDark = null, printing = false;
    function printMode() { return printing || /[?&]print=/.test(location.search || ''); }
    function apply() {
        var m = themeMode();
        var dark = !printMode() && (m === 'dark' || (m === 'auto' && mq && mq.matches));
        var set = function (k, v) { if (root.getAttribute(k) !== v) { root.setAttribute(k, v); } };
        set('data-at-theme', dark ? 'dark' : 'light');
        if (root.classList.contains('dm') !== !!dark) { root.classList.toggle('dm', !!dark); }
        set('data-at-mail', mailMode());
        set('data-at-palette', palMode());
        set('data-at-density', denMode());
        set('data-at-glass', glassMode());
        set('data-at-nav', navKeep() ? (get('at-nav') === 'dark' ? 'dark' : 'light') : (dark ? 'dark' : 'light'));
        navTone();
        applyAccentPreview(dark);
        mbxPage();
        syncBrowserChrome(dark);
        if (dark) { schedGuard(); } else { clearGuard(); }
        if (lastDark !== dark) { resetContrast(); lastDark = dark; }
        schedContrast(400);
        mark();
    }
    function mark() {
        var items = document.querySelectorAll('.appearance-menu a[data-at-mail], .appearance-menu a[data-at-pal], .appearance-menu a[data-at-density], .appearance-menu a[data-at-glass]');
        for (var i = 0; i < items.length; i++) {
            var a = items[i];
            if (a.hasAttribute('data-at-pal')) { a.classList.toggle('at-sel', a.getAttribute('data-at-pal') === palMode()); continue; }
            var on = a.hasAttribute('data-at-mail') ? a.getAttribute('data-at-mail') === mailMode()
                : a.hasAttribute('data-at-glass') ? a.getAttribute('data-at-glass') === glassMode()
                : a.getAttribute('data-at-density') === denMode();
            a.parentNode.classList.toggle('at-on', on);
        }
    }

    window.Atelier = { preview: function (o) { ovr = o || null; apply(); } };

    apply();
    if (mq && mq.addEventListener) { mq.addEventListener('change', apply); }
    window.addEventListener('pageshow', function (e) { if (e.persisted) { apply(); } });
    window.addEventListener('beforeprint', function () { printing = true; apply(); });
    window.addEventListener('afterprint', function () { printing = false; apply(); });

    var L = {};
    function t(k) { return L[k] || k; }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    /* ---- Atelier's choices, added to FreeScout's "Appearance" menu ---- */
    function addMenu() {
        var menu = document.querySelector('.navbar .appearance-menu');
        if (!menu || menu.querySelector('.at-opt')) { return; }
        var row = function (attr, val) { return '<li class="at-opt" role="none"><a href="#" role="menuitem" data-at-' + attr + '="' + val + '">' + esc(t(val === 'off' && attr === 'glass' ? 'standard' : val === 'on' ? 'glass' : val)) + '</a></li>'; };
        var head = function (k) { return '<li class="divider at-opt"></li><li class="dropdown-header at-opt">' + esc(t(k)) + '</li>'; };
        var pals = '';
        for (var p = 0; p < PALS.length; p++) {
            pals += '<a href="#" data-at-pal="' + PALS[p] + '" title="' + esc(t(PALS[p])) + '" aria-label="' + esc(t(PALS[p])) + '"><span class="at-pal-sw"></span></a>';
        }
        menu.insertAdjacentHTML('beforeend',
            head('mail') + row('mail', 'adapted') + row('mail', 'paper')
            + head('palette') + '<li class="at-pal at-opt">' + pals + '</li>'
            + head('density') + row('density', 'comfortable') + row('density', 'compact')
            + head('effect') + row('glass', 'off') + row('glass', 'on'));
        menu.addEventListener('click', function (e) {
            var a = e.target.closest('a[data-at-mail], a[data-at-pal], a[data-at-density], a[data-at-glass]');
            if (!a) { return; }
            e.preventDefault();
            if (a.hasAttribute('data-at-pal')) { put('at-palette', a.getAttribute('data-at-pal')); }
            else if (a.hasAttribute('data-at-density')) { put('at-density', a.getAttribute('data-at-density')); }
            else if (a.hasAttribute('data-at-glass')) { put('at-glass', a.getAttribute('data-at-glass')); }
            else { put('at-mail', a.getAttribute('data-at-mail')); clearOverrides(); }
            apply();
        });
        mark();
    }
    function clearOverrides() {
        var o = document.querySelectorAll('.thread-message.at-flip');
        for (var i = 0; i < o.length; i++) { o[i].classList.remove('at-flip'); }
    }

    /* ---- another dark-mode module: its classes are removed, FreeScout's own "dm" stays ---- */
    function cleanNode(el) {
        if (!el || !el.classList) { return; }
        Array.prototype.slice.call(el.classList).forEach(function (c) {
            if (c !== 'dm' && c.indexOf('at-') !== 0 && c !== 'fs-switching' && DARK_TOKEN.test(c)) { el.classList.remove(c); }
        });
    }

    /* ---- e-mail reader: wrap the customer's HTML so that only it is recoloured, and add a per-message switch ---- */
    var KEEP = '.thread-attachments, .alert, .thread-meta';
    function wrapMail(body) {
        if (body.getAttribute('data-at') || body.querySelector(':scope > .at-mail')) { body.setAttribute('data-at', '1'); return; }
        body.setAttribute('data-at', '1');
        var wrap = document.createElement('div');
        wrap.className = 'at-mail';
        var nodes = Array.prototype.slice.call(body.childNodes), move = [], i;
        for (i = 0; i < nodes.length; i++) {
            if (nodes[i].nodeType === 1 && nodes[i].matches && nodes[i].matches(KEEP)) { continue; }
            move.push(nodes[i]);
        }
        /* the wrapper takes the place of the first piece it receives: a notice a module put ABOVE the message
           (e.g. "external images are blocked, display them") stays above it, one put below stays below */
        /* ...but blank text between a leading notice (e.g. "This is a bounce message") and the message is not "a piece":
           anchoring on it would leave the notice BELOW the message */
        var anchor = null;
        for (i = 0; i < move.length; i++) {
            if (move[i].nodeType === 1 || (move[i].nodeType === 3 && /\S/.test(move[i].nodeValue || ''))) { anchor = move[i]; break; }
        }
        if (anchor) { body.insertBefore(wrap, anchor); } else { body.appendChild(wrap); }
        for (i = 0; i < move.length; i++) { wrap.appendChild(move[i]); }
        var msg = body.closest('.thread-message');
        if (msg && !msg.querySelector('.at-mail-toggle')) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'at-mail-toggle';
            b.title = t('toggle');
            b.setAttribute('aria-label', t('toggle'));
            b.innerHTML = '<i class="glyphicon glyphicon-adjust"></i>';
            b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); msg.classList.toggle('at-flip'); });
            /* a zero-height strip right above the message frame: the button straddles the frame's top edge,
               clear of the header (date, options) and of the message text */
            var bar = document.createElement('div');
            bar.className = 'at-mail-bar';
            bar.appendChild(b);
            body.insertBefore(bar, wrap);
        }
    }

    /* ---- logo / banner ink: dark, light or coloured artwork? (decides if it must be inverted in a theme) ---- */
    function inkOf(img) {
        try {
            var w = img.naturalWidth || 0, h = img.naturalHeight || 0;
            if (!w || !h) { return null; }
            var k = Math.min(1, 64 / Math.max(w, h)), cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
            var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
            var cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, cw, ch);
            var d = cx.getImageData(0, 0, cw, ch).data, n = 0, l = 0, sa = 0;
            for (var i = 0; i < d.length; i += 4) {
                if (d[i + 3] < 40) { continue; }
                var r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
                l += (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; sa += mx === 0 ? 0 : (mx - mn) / mx; n++;
            }
            if (!n) { return null; }
            l /= n; sa /= n;
            // an opaque white / near-white background would hide the artwork: judge only what is not a flat backdrop
            if (sa > 0.45) { return 'color'; }
            if (l < 0.42) { return 'dark'; }
            if (l > 0.7) { return 'light'; }
            return 'color';
        } catch (e) { return null; }
    }
    function markInk(img) {
        if (img.getAttribute('data-at-ink-done')) { return; }
        var run = function () {
            if (img.getAttribute('data-at-ink-done')) { return; }
            img.setAttribute('data-at-ink-done', '1');
            var ink = inkOf(img);
            if (ink) { img.setAttribute('data-at-ink', ink); }
        };
        if (img.complete && img.naturalWidth) { run(); } else { img.addEventListener('load', run, { once: true }); }
    }
    function scanInk() {
        var sel = '.banner img' + (meta('atelier-logo-auto', '0') === '1' ? ', .navbar-brand:not(.logo-standard) img' : '');
        var imgs = document.querySelectorAll(sel);
        for (var i = 0; i < imgs.length; i++) { markInk(imgs[i]); }
    }

    /* ---- e-mail readability guard ----
       Customers' HTML can carry its own faint colours (light grey on white, grey on grey...). Contrast is checked on the
       original (pre-filter) colours, so it holds in every mode: light, dark adapted, dark original. Text that falls under
       4.5:1 is darkened / lightened just enough, keeping its hue. */
    function lumOf(c) {
        var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
    }
    function ratio(a, b) { var la = lumOf(a), lb = lumOf(b); if (la < lb) { var t = la; la = lb; lb = t; } return (la + 0.05) / (lb + 0.05); }
    function blend(fg, bg, a) { return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a) }; }
    function backdrop(el) {
        for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
            var st = getComputedStyle(n), c = rgbOf(st.backgroundColor);
            if (c && c.a > 0.5) { return c; }
            /* text on a gradient / picture: its real backdrop is unknown, leave the author's colours alone */
            if (st.backgroundImage && st.backgroundImage !== 'none') { return null; }
            if (n === document.documentElement) { break; }
        }
        return { r: 255, g: 255, b: 255, a: 1 };
    }
    function chainOpacity(el, stop) {
        var o = 1;
        for (var n = el; n && n !== stop && n.nodeType === 1; n = n.parentElement) { o *= parseFloat(getComputedStyle(n).opacity) || 1; }
        return o;
    }
    function fixMailEl(el, root) {
        var cs = getComputedStyle(el), c = rgbOf(cs.color);
        if (!c) { return; }
        var bg = backdrop(el);
        if (!bg) { return; }
        var op = chainOpacity(el, root.parentElement) * (c.a === undefined ? 1 : c.a);
        var eff = blend(c, bg, op);
        if (ratio(eff, bg) >= 5.5) { return; } /* the dark "adapted" filter flattens contrast a little: keep a margin over 4.5 */
        var dark = lumOf(bg) > 0.4, tgt = dark ? 0 : 255, out = null;
        for (var k = 1; k >= 0; k -= 0.05) {
            var t = { r: c.r * k + tgt * (1 - k), g: c.g * k + tgt * (1 - k), b: c.b * k + tgt * (1 - k) };
            if (ratio(t, bg) >= 8) { out = t; break; }
        }
        if (!out) { out = { r: tgt, g: tgt, b: tgt }; }
        el.style.setProperty('color', 'rgb(' + Math.round(out.r) + ',' + Math.round(out.g) + ',' + Math.round(out.b) + ')', 'important');
        el.setAttribute('data-at-mc', '1');
        if ((parseFloat(cs.opacity) || 1) < 0.95) { el.style.setProperty('opacity', '1', 'important'); }
    }
    /* a transparent logo drawn in dark ink would stay dark on the dark page: it is left to the inversion instead */
    function darkInkOnTransparent(img) {
        var w = img.naturalWidth || 0, h = img.naturalHeight || 0;
        if (!w || !h) { return false; }
        var k = Math.min(1, 64 / Math.max(w, h)), cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
        var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
        var cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, cw, ch);
        var d = cx.getImageData(0, 0, cw, ch).data, clear = 0, n = 0, l = 0;
        for (var i = 0; i < d.length; i += 4) {
            if (d[i + 3] < 40) { clear++; continue; }
            l += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; n++;
        }
        return n > 0 && clear / (clear + n) > 0.2 && l / n < 0.45;
    }
    function markMailImages(root) {
        var imgs = root.querySelectorAll('img:not([data-at-mi])');
        for (var i = 0; i < imgs.length; i++) {
            (function (img) {
                img.setAttribute('data-at-mi', '1');
                var run = function () { try { if (darkInkOnTransparent(img)) { img.setAttribute('data-at-inv', '1'); } } catch (e) { /* cross-origin picture: left as is */ } };
                if (img.complete && img.naturalWidth) { run(); } else { img.addEventListener('load', run, { once: true }); }
            })(imgs[i]);
        }
    }
    function guardMail(root) {
        if (root.getAttribute('data-at-mc-done')) { return; }
        root.setAttribute('data-at-mc-done', '1');
        markMailImages(root);
        var els = root.querySelectorAll('*'), n = 0;
        for (var i = 0; i < els.length && n < 4000; i++) {
            var el = els[i];
            if (/^(SCRIPT|STYLE|IMG|SVG|HR|BR|TABLE|TBODY|TR)$/i.test(el.tagName)) { continue; }
            var has = false;
            for (var j = 0; j < el.childNodes.length; j++) {
                if (el.childNodes[j].nodeType === 3 && /\S/.test(el.childNodes[j].nodeValue)) { has = true; break; }
            }
            if (has) { fixMailEl(el, root); n++; }
        }
        fixMailEl(root, root);
    }
    /* ---- "images are blocked, display them" notice (Block External Images module): it belongs ABOVE the message, as in
       plain FreeScout. Wherever the module put it (after the text, inside the message), bring it back to the top. ---- */
    var NOTICE_RE = /display\s+images|images?\s+(are|is)\s+not\s+displayed|afficher\s+(les\s+)?images|images?\s+(ne\s+sont|n.est)\s+pas\s+affich/i;
    function liftNotice(body) {
        var mail = body.querySelector(':scope > .at-mail');
        if (!mail) { return; }
        var prev = mail.previousElementSibling;
        if (prev && prev.classList && prev.classList.contains('at-mail-bar')) { mail = prev; } /* notices go above the button strip */
        var links = body.querySelectorAll('a');
        for (var i = 0; i < links.length; i++) {
            var a = links[i];
            if (!NOTICE_RE.test(a.textContent || '') || a.closest('[data-at-lifted]')) { continue; }
            var el = a;
            while (el.parentNode && el.parentNode !== body && el.parentNode !== mail && !(el.parentNode.classList && el.parentNode.classList.contains('thread-content'))
                   && (el.parentNode.textContent || '').replace(/\s+/g, ' ').length <= 400) { el = el.parentNode; }
            if (el === a || el === body || el === mail) { continue; }
            el.setAttribute('data-at-lifted', '1');
            el.classList.add('at-notice');
            if (el.parentNode !== body || el.nextElementSibling !== mail) {
                var before = mail;
                while (before.previousElementSibling && before.previousElementSibling !== el && before.previousElementSibling.matches && before.previousElementSibling.matches('.at-notice')) { before = before.previousElementSibling; }
                body.insertBefore(el, before);
            }
        }
    }

    /* ---- sender's logo as the avatar of a customer who has no photo (like Canary Mail) ----
       The server marks each customer message with its sender's domain (span.at-from) and serves the logo (it fetches it once
       and keeps it); only the default silhouette is replaced, a real photo never is. No logo: the silhouette stays. */
    var logoTried = {};
    function putLogo(box, dom, base) {
        var img = box.querySelector('img');
        if (!img || box.getAttribute('data-at-fav') || !/default-avatar/.test(img.getAttribute('src') || '')) { return; }
        var url = base.split('example.com').join(dom);
        var probe = logoTried[dom] || (logoTried[dom] = new Promise(function (ok) {
            var t = new Image();
            t.onload = function () { ok(t.naturalWidth >= 16); };
            t.onerror = function () { ok(false); };
            t.src = url;
        }));
        probe.then(function (good) {
            if (!good || box.getAttribute('data-at-fav')) { return; }
            box.setAttribute('data-at-fav', '1');
            img.setAttribute('data-at-orig', img.getAttribute('src'));
            img.removeAttribute('srcset');
            img.src = url;
            img.classList.add('at-fav');
            fitLogo(img);
        });
    }
    /* centre the real content of a logo in its circle: transparent margins and white backgrounds are cut away, a full-bleed picture fills the circle */
    function fitLogo(img) {
        if (img.getAttribute('data-at-fit')) { return; }
        img.setAttribute('data-at-fit', '1');
        var run = function () {
            try {
                var w = img.naturalWidth, h = img.naturalHeight;
                if (!w || !h) { return; }
                var S = 96, cv = document.createElement('canvas'); cv.width = cv.height = S;
                var cx = cv.getContext('2d'), k = Math.min(S / w, S / h), dw = Math.round(w * k), dh = Math.round(h * k), dx = (S - dw) >> 1, dy = (S - dh) >> 1;
                cx.drawImage(img, dx, dy, dw, dh);
                var d = cx.getImageData(0, 0, S, S).data, x0 = S, y0 = S, x1 = -1, y1 = -1;
                for (var y = dy; y < dy + dh; y++) {
                    for (var x = dx; x < dx + dw; x++) {
                        var i = (y * S + x) * 4;
                        if (d[i + 3] < 28 || (d[i] > 243 && d[i + 1] > 243 && d[i + 2] > 243)) { continue; }
                        if (x < x0) { x0 = x; } if (x > x1) { x1 = x; } if (y < y0) { y0 = y; } if (y > y1) { y1 = y; }
                    }
                }
                if (x1 < 0) { return; }
                var edge = function (px, py) { var j = (py * S + px) * 4; return d[j + 3] > 200 && !(d[j] > 243 && d[j + 1] > 243 && d[j + 2] > 243); };
                var bleed = x0 <= dx + 1 && y0 <= dy + 1 && x1 >= dx + dw - 2 && y1 >= dy + dh - 2 && edge(dx + 1, dy + 1) && edge(dx + dw - 2, dy + 1) && edge(dx + 1, dy + dh - 2) && edge(dx + dw - 2, dy + dh - 2);
                if (bleed && Math.abs(w - h) / Math.max(w, h) < 0.25) { img.classList.add('at-fav-fill'); return; }
                var sx = (x0 - dx) / k, sy = (y0 - dy) / k, sw = (x1 - x0 + 1) / k, sh = (y1 - y0 + 1) / k;
                var O = 128, out = document.createElement('canvas'); out.width = out.height = O;
                var box = O * 0.62, sc = Math.min(box / sw, box / sh);
                out.getContext('2d').drawImage(img, sx, sy, sw, sh, (O - sw * sc) / 2, (O - sh * sc) / 2, sw * sc, sh * sc);
                img.src = out.toDataURL('image/png');
                img.classList.add('at-fav-fit');
            } catch (e) { /* picture from another site: left as it is */ }
        };
        if (img.complete && img.naturalWidth) { run(); } else { img.addEventListener('load', run, { once: true }); }
    }
    /* the round initials of the conversation list become the sender's logo, when there is one */
    function listLogos(base) {
        var av = document.querySelectorAll('.conv-customer-avatar:not([data-at-logo])');
        for (var i = 0; i < av.length; i++) {
            var el = av[i], row = el.parentNode, mail = '', em = row && row.querySelector('.conv-email');
            el.setAttribute('data-at-logo', '1');
            mail = ((em && em.textContent) || (row && row.getAttribute('title')) || '').trim();
            var m = /@([a-z0-9.-]+\.[a-z]{2,24})$/i.exec(mail);
            if (m) { listLogo(el, m[1].toLowerCase(), base); }
        }
    }
    function listLogo(el, dom, base) {
        var url = base.split('example.com').join(dom);
        var probe = logoTried[dom] || (logoTried[dom] = new Promise(function (ok) {
            var t = new Image();
            t.onload = function () { ok(t.naturalWidth >= 16); };
            t.onerror = function () { ok(false); };
            t.src = url;
        }));
        probe.then(function (good) {
            if (!good || el.querySelector('img')) { return; }
            var img = new Image();
            img.className = 'at-fav'; img.alt = ''; img.src = url;
            el.textContent = ''; el.appendChild(img); el.classList.add('at-fav-av');
            fitLogo(img);
        });
    }
    function senderLogos() {
        var base = meta('atelier-logos', '');
        if (!base) { return; }
        listLogos(base);
        var threads = document.querySelectorAll('.thread-type-customer:not([data-at-logo])'), first = null, i;
        for (i = 0; i < threads.length; i++) {
            var th = threads[i], mk = th.querySelector('.at-from'), box = th.querySelector('.thread-photo');
            th.setAttribute('data-at-logo', '1');
            if (!mk) { continue; }
            var dom = mk.getAttribute('data-at-domain');
            if (!first) { first = dom; }
            if (box && dom) { putLogo(box, dom, base); }
        }
        /* the customer card on the right: the conversation's customer writes the first message */
        if (!first) { var any = document.querySelector('.thread-type-customer .at-from'); first = any && any.getAttribute('data-at-domain'); }
        var side = document.querySelectorAll('.conv-customer-block .customer-photo-container:not([data-at-logo])');
        for (i = 0; i < side.length && first; i++) { side[i].setAttribute('data-at-logo', '1'); putLogo(side[i], first, base); }
    }

    function scan() {
        senderLogos();
        sideButtons();
        mbxCards();
        scanInk();
        var bodies = document.querySelectorAll('.thread-body:not([data-at])');
        for (var i = 0; i < bodies.length; i++) { wrapMail(bodies[i]); }
        var done = document.querySelectorAll('.thread-body[data-at]');
        for (var d = 0; d < done.length; d++) { try { liftNotice(done[d]); } catch (e) { window.console && console.error('Atelier:', e); } }
        var mails = document.querySelectorAll('.at-mail:not([data-at-mc-done])');
        for (var m = 0; m < mails.length; m++) { try { guardMail(mails[m]); } catch (e) { window.console && console.error('Atelier:', e); } }
    }

    /* ---- announcements: one small card, once per item, administrators only (the server decides who and what) ---- */
    function news() {
        try {
            var raw = meta('atelier-news', '');
            if (!raw || window.innerWidth < 768) { return; }
            var it = JSON.parse(raw);
            if (!it || !it.id || !it.title) { return; }
            var tries = 0;
            var show = function () {
                /* never on a conversation, never over a dialog or while someone is typing */
                if (document.getElementById('conv-layout') || document.querySelector('.at-news')) { return; }
                var ae = document.activeElement;
                if (document.querySelector('.modal.in, .modal.show') || (ae && /^(input|textarea|select)$/i.test(ae.tagName)) || (ae && ae.isContentEditable)) {
                    if (++tries < 6) { setTimeout(show, 4000); }
                    return;
                }
                var el = function (tag, cls, txt) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (txt) { n.textContent = txt; } return n; };
                var card = el('div', 'at-news');
                card.setAttribute('role', 'status');
                var head = el('div', 'at-news-head');
                head.appendChild(el('span', 'at-news-kind', it.kind === 'feedback' ? (L.newsFeedback || 'Your opinion') : (L.newsNews || 'Atelier news')));
                var x = el('button', 'at-news-x', '\u00d7');
                x.type = 'button'; x.setAttribute('aria-label', L.newsClose || 'Close');
                head.appendChild(x);
                card.appendChild(head);
                card.appendChild(el('div', 'at-news-title', it.title));
                if (it.body) { card.appendChild(el('div', 'at-news-body', it.body)); }
                var acts = el('div', 'at-news-acts');
                if (it.url && /^https:\/\//.test(it.url)) {
                    var more = el('a', 'at-news-more', it.kind === 'feedback' ? (L.newsGive || 'Give feedback') : (L.newsMore || 'Read more'));
                    more.href = it.url; more.target = '_blank'; more.rel = 'noopener noreferrer';
                    acts.appendChild(more);
                    /* the destination is always shown, so nobody opens a link blindly */
                    try { acts.appendChild(el('span', 'at-news-host', new URL(it.url).hostname.replace(/^www\./, ''))); } catch (e2) {}
                }
                if (it.settings) { var off = el('a', 'at-news-off', L.newsOff || 'Turn off announcements'); off.href = it.settings; acts.appendChild(off); }
                card.appendChild(acts);
                var close = function () { if (card.parentNode) { card.parentNode.removeChild(card); } document.removeEventListener('keydown', key); };
                var key = function (e) { if (e.key === 'Escape') { close(); } };
                x.addEventListener('click', close);
                document.addEventListener('keydown', key);
                document.body.appendChild(card);
                /* shown once: remembered on the server for this administrator */
                var tok = document.querySelector('meta[name="csrf-token"]');
                if (it.seen && window.fetch) {
                    fetch(it.seen, { method: 'POST', credentials: 'same-origin', headers: { 'X-CSRF-TOKEN': tok ? tok.content : '', 'X-Requested-With': 'XMLHttpRequest', 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'id=' + encodeURIComponent(it.id) }).catch(function () {});
                }
            };
            setTimeout(show, 2500);
        } catch (e) {}
    }

    function init() {
        try { L = JSON.parse(meta('atelier-l10n', '{}')); } catch (e) { L = {}; }
        cleanNode(document.body);
        syncBrowserChrome(root.getAttribute('data-at-theme') === 'dark');
        addMenu();
        hideOtherToggle();
        navTone();
        scan();
        news();
        schedAlign(250);
        window.addEventListener('load', function () { schedAlign(300); if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { resetAlign(); schedAlign(150); }); } });
        var rz = null;
        window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { resetAlign(); schedAlign(150); }, 350); });
        document.addEventListener('click', function () { schedAlign(90); }, true);
        schedGuard();
        if (window.MutationObserver) {
            /* FreeScout's Appearance menu changes data-fs-mode and the dm class: follow at once */
            new MutationObserver(function () { cleanNode(root); apply(); }).observe(root, { attributes: true, attributeFilter: ['data-fs-mode', 'class'] });
            var timer = null;
            new MutationObserver(function () {
                if (timer) { return; }
                timer = setTimeout(function () { timer = null; hideOtherToggle(); scan(); schedGuard(); schedAlign(60); schedContrast(250); }, 120);
            }).observe(document.body, { childList: true, subtree: true });
        }
    }

    /* ---- drop-downs of the dashboard cards and of the mailbox sidebar: open where there is room ----
       FreeScout always opens them upwards; on the top row the long settings menu then ran under the top bar. */
    function fitMenu(e) {
        try {
            var t = e.target && e.target.closest ? e.target.closest('[data-toggle="dropdown"]') : null;
            if (!t || !t.closest('.dash-card-footer, .sidebar-buttons')) { return; }
            var grp = t.closest('.btn-group');
            var menu = grp && grp.querySelector('.dropdown-menu');
            if (!menu || grp.classList.contains('open')) { return; }
            if (grp.getAttribute('data-at-up') === null) { grp.setAttribute('data-at-up', grp.classList.contains('dropup') ? '1' : '0'); }
            var keep = menu.getAttribute('style');
            menu.style.cssText = 'display:block;visibility:hidden;max-height:none;overflow:visible';
            var h = menu.offsetHeight;
            if (keep === null) { menu.removeAttribute('style'); } else { menu.setAttribute('style', keep); }
            var top = 0, nav = document.querySelector('.navbar');
            if (nav) { var pos = window.getComputedStyle(nav).position; if (pos === 'sticky' || pos === 'fixed') { top = Math.max(0, nav.getBoundingClientRect().bottom); } }
            var r = t.getBoundingClientRect();
            var above = r.top - top - 10, below = window.innerHeight - r.bottom - 10;
            var up = grp.getAttribute('data-at-up') === '1';
            if (up && h > above && below > above) { up = false; } else if (!up && h > below && above > below) { up = true; }
            var room = up ? above : below;
            grp.classList.toggle('dropup', up);
            if (h > room) { menu.style.maxHeight = Math.max(160, room) + 'px'; menu.style.overflowY = 'auto'; }
            else { menu.style.maxHeight = ''; menu.style.overflowY = ''; }
        } catch (err) { }
    }
    document.addEventListener('click', fitMenu, true);
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
