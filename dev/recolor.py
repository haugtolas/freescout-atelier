#!/usr/bin/env python3
"""Re-tint FreeScout's own stylesheets with Atelier's palette and accent.

    python3 dev/recolor.py /path/to/freescout      # rewrites dev/src/native.css

Run it again after a FreeScout release that changes its design, then run dev/assemble.py.
Every colour-related declaration is copied, in order, behind html[data-at-theme=...]: the specificity grows
by the same amount everywhere, so FreeScout's own cascade is preserved. Greys take the ambiance tint, blues
become the accent, status colours (red, green, amber) stay as they are.
"""
import colorsys, pathlib, re, sys

COMMON = ['css/bootstrap.css', 'css/select2/select2.min.css', 'js/featherlight/featherlight.min.css',
          'js/featherlight/featherlight.gallery.min.css', 'css/magic-check.css', 'css/style.css']
PROP = re.compile(r'^(color|fill|stroke|caret-color|-webkit-text-fill-color|box-shadow|-webkit-box-shadow|text-shadow'
                  r'|background(-[a-z]+)?|outline(-[a-z]+)?|border(-(top|right|bottom|left))?(-(color|width|style))?)$')
KEEP_AS_IS = re.compile(r'conv-customer-avatar|spread-the-word|colorpicker')


def recolour(prop, r, g, b, a):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    chroma = max(r, g, b) - min(r, g, b)
    pct = lambda v: ('%.1f' % (v * 100)).rstrip('0').rstrip('.')
    if 200 <= h * 360 <= 240 and chroma >= 18 and s >= .45 and (chroma >= 40 or l >= .75):   # navy greys (backdrops, shadows) stay neutral
        text = prop == 'color' or prop.endswith('text-fill-color')
        if a < 1:
            return 'var(--at-soft)' if a < .5 else 'var(--at-accent)'
        if text:
            return 'var(--at-link)' if .2 < l < .9 else None
        if l >= .82 or l <= .3:
            return 'var(--at-soft-solid)'
        return 'var(--at-accent)' if l < .68 else 'var(--at-accent-line)'
    if chroma <= 40 and 0 < l < 1:
        alpha = '' if a >= 1 else ' / %s' % a
        return 'hsl(var(--at-h) var(--at-s) %s%%%s)' % (pct(l), alpha)
    return None


def colours(prop, value):
    def hexa(m):
        x = m.group(1)
        if len(x) in (3, 4):
            x = ''.join(c * 2 for c in x)
        if len(x) not in (6, 8):
            return m.group(0)
        a = round(int(x[6:], 16) / 255, 3) if len(x) == 8 else 1
        return recolour(prop, int(x[0:2], 16), int(x[2:4], 16), int(x[4:6], 16), a) or m.group(0)

    def rgb(m):
        p = [v.strip() for v in m.group(1).split(',')]
        try:
            return recolour(prop, *map(int, p[:3]), float(p[3]) if len(p) > 3 else 1) or m.group(0)
        except (ValueError, TypeError):
            return m.group(0)

    parts = re.split(r'(url\([^)]*\))', value)
    for i, part in enumerate(parts):
        if part.startswith('url('):
            u = part[4:-1].strip('"\' ')
            if not re.match(r'(data:|https?:|/)', u):   # relative to /css/, rewritten for /modules/atelier/css/
                u = '../../../' + ('css/' + u if not u.startswith('../') else u[3:])
                parts[i] = 'url("%s")' % u
        else:
            part = re.sub(r'#([0-9a-fA-F]{3,8})\b', hexa, part)
            parts[i] = re.sub(r'rgba?\(([^)]*)\)', rgb, part)
    return ''.join(parts)


def split_top(text, sep):
    out, depth, cur, quote = [], 0, '', ''
    for c in text:
        if quote:
            quote = '' if c == quote else quote
        elif c in '"\'':
            quote = c
        elif c == '(':
            depth += 1
        elif c == ')':
            depth -= 1
        elif c == sep and depth == 0:
            out.append(cur); cur = ''; continue
        cur += c
    out.append(cur)
    return out


def blocks(css):
    i, n = 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0:
            return
        head = css[i:j].split(';')[-1].strip()
        depth, k = 1, j + 1
        while k < n and depth:
            depth += {'{': 1, '}': -1}.get(css[k], 0)
            k += 1
        yield head, css[j + 1:k - 1]
        i = k


def prefix(selector, theme):
    root = 'html[data-at-theme="%s"]' % theme
    out = []
    for s in split_top(selector, ','):
        s = s.strip()
        if not s or KEEP_AS_IS.search(s) or (theme == 'light' and re.search(r'\.dm(?![\w-])', s)):
            continue
        if re.match(r'(html|:root)(?![\w-])', s):
            out.append(re.sub(r'^(html|:root)', root, s))
        elif re.match(r'\.dm(?![\w-])', s):
            out.append(root + s)
        else:
            out.append(root + ' ' + s)
    return ','.join(out)


def walk(css, theme):
    out = []
    for head, body in blocks(css):
        if head.startswith('@media') or head.startswith('@supports'):
            if 'print' in head:
                continue
            inner = walk(body, theme)
            if inner:
                out.append('%s{\n%s\n}' % (head, '\n'.join(inner)))
            continue
        if head.startswith('@'):
            continue
        sel = prefix(head, theme)
        if not sel:
            continue
        decls = []
        for d in split_top(body, ';'):
            if ':' not in d:
                continue
            p, v = (x.strip() for x in d.split(':', 1))
            if PROP.match(p.lower()):
                decls.append('%s:%s' % (p, colours(p.lower(), v)))
        if decls:
            out.append('%s{%s}' % (sel, ';'.join(decls)))
    return out


def main():
    public = pathlib.Path(sys.argv[1]) / 'public'
    version = re.search(r"'version'\s*=>\s*'([^']+)'", (public.parent / 'config' / 'app.php').read_text()).group(1)
    out = ['/* generated by dev/recolor.py from FreeScout %s, do not edit */' % version]
    for theme, files in (('light', COMMON), ('dark', COMMON + ['css/dark.css'])):
        for f in files:
            css = re.sub(r'/\*.*?\*/', '', (public / f).read_text(), flags=re.S)
            out += walk(css, theme)
    dest = pathlib.Path(__file__).resolve().parent / 'src' / 'native.css'
    dest.write_text('\n'.join(out) + '\n')
    print(dest.stat().st_size, 'bytes from FreeScout', version)


main()
