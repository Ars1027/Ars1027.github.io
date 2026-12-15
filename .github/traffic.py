"""Render only aggregate site statistics for the GitHub README."""
import json
import os
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.error import HTTPError
from urllib.request import Request, urlopen

API = 'https://ars1027.goatcounter.com/api/v0/'
BOARD = 'https://ars1027.github.io/readme-traffic.svg'
ZONE = timezone(timedelta(hours=8))
DAYS = 30


def read_api(token, path, params=()):
    url = API + path + ('?' + urlencode(params) if params else '')
    req = Request(url, headers={
        'Authorization': 'Bearer ' + token.strip(), 'Content-Type': 'application/json',
        'User-Agent': 'Ars1027-README/1.0',
    })
    try:
        with urlopen(req, timeout=12) as response:
            return json.load(response)
    except HTTPError as error:
        print(f'GoatCounter {path}: HTTP {error.code} ({error.headers.get_content_type()})')
        raise


def fetch(token, first):
    params = [('start', first.astimezone(timezone.utc).strftime('%Y-%m-%dT%H:00:00Z')), ('limit', 100)]
    rows = []
    seen = set()
    while True:
        try:
            data = read_api(token, 'stats/hits', params)
        except HTTPError as error:
            if error.code != 404 or rows:
                raise
            # Never infer an empty dashboard just from an HTTP error.
            read_api(token, 'me')
            print('GoatCounter token verified.')
            totals = read_api(token, 'stats/total', params[:1])
            if totals['total'] == 0:
                return []
            raise
        batch = data['hits'] or []
        ids = {int(row['path_id']) for row in batch}
        if ids & seen or (data.get('more') and not ids):
            raise ValueError('Invalid pagination')
        rows.extend(batch)
        if not data.get('more'):
            return rows
        seen.update(ids)
        params.extend(('exclude_paths', pid) for pid in ids)
        time.sleep(.35)


def summarize(rows, days):
    events, daily, views = {}, {}, 0
    for row in rows:
        if row.get('event'):
            name = row['path'].lstrip('/')
            events[name] = int(row['count'])
            if name == 'site-visit':
                daily = {point['day'][:10]: int(point['daily']) for point in row['stats'] or []}
        else:
            views += int(row['count'])
    return events, [daily.get(day.date().isoformat(), 0) for day in days], views


def render(now, rows):
    days = [now - timedelta(days=i) for i in reversed(range(DAYS))]
    events, daily, views = summarize(rows or [], days)
    live = rows is not None
    visits = events.get('site-visit', 0)
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="718" viewBox="0 0 1080 718">',
           '<title>Ars1027 website traffic over 30 days</title>',
           '<defs><pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse">'
           '<circle cx="4" cy="4" r="1.45" fill="#999"/></pattern></defs>',
           '<rect width="1080" height="718" fill="white"/>',
           '<path fill="black" d="M0 0H1080V63H0Z"/>']

    def text(x, y, value, size=26, anchor='start', color='black', weight=600):
        svg.append(f'<text x="{x}" y="{y}" font-family="Consolas,Menlo,monospace" font-size="{size}" '
                   f'font-weight="{weight}" text-anchor="{anchor}" fill="{color}">{value}</text>')

    def number(count):
        return f'{count:,}' if live else '—'

    text(26, 42, 'SITE TRAFFIC  /  30 DAYS', 28, color='white')
    stamp = now.strftime('%d %b %Y  %H:%M +08').upper() if live else 'AWAITING DATA'
    text(1054, 41, stamp, 24, 'end', 'white')
    for i, (label, count) in enumerate([('Visits', visits), ('Page views', views),
                                        ('Today', daily[-1]), ('Last 7 days', sum(daily[-7:]))]):
        x = 135 + 270*i
        text(x, 113, label, 29, 'middle')
        text(x, 178, number(count), min(60, 360//len(number(count))), 'middle')
        if i:
            svg.append(f'<path stroke="#999" d="M{x-135} 91v95"/>')

    peak = max(daily)
    for y in (224, 284, 344):
        svg.append(f'<path d="M43 {y}H1037" stroke="#999" stroke-dasharray="4 6" stroke-width="2"/>')
    if peak:
        points = [(47 + i*34, 344 - round(120*n/peak)) for i, n in enumerate(daily)]
        line = ' '.join(f'{x},{y}' for x, y in points)
        svg.append(f'<polygon points="47,344 {line} 1033,344" fill="url(#dots)"/>')
        svg.append(f'<polyline points="{line}" fill="none" stroke="black" stroke-width="5" stroke-linejoin="round"/>')
        for x,y in points:
            svg.append(f'<rect x="{x-5}" y="{y-5}" width="10" height="10"/>')
    else:
        svg.append('<rect x="230" y="255" width="620" height="53" fill="white"/>')
        text(540,293,'No visits recorded yet' if live else 'Waiting for the first report',28,'middle')
    text(40,389,days[0].strftime('%d %b').upper(),25)
    text(540,389,'DAILY VISITS',24,'middle')
    text(1040,389,now.strftime('%d %b').upper(),25,'end')
    svg.append('<path d="M0 418H1080 M540 418V718" stroke="black" stroke-width="3"/>')
    text(28,465,'EXPLORE',28)
    text(568,465,'TALK',28)
    labels = [('Gallery','gallery'),('Projects','projects'),('Essay','essay'),('Music','music')]
    high = max(1, *(events.get(key, 0) for _, key in labels))
    for i,(label,key) in enumerate(labels):
        y = 520+i*54
        count = events.get(key,0)
        text(28,y,label,29)
        svg.append(f'<rect x="194" y="{y-22}" width="190" height="22" fill="url(#dots)"/>')
        svg.append(f'<rect x="194" y="{y-22}" width="{round(190*count/high)}" height="22"/>')
        text(510,y,number(count),28,'end')
    for i,(label,key) in enumerate([('Started','talk'),('Unlocked ???','unlock'),('Reached END','end')]):
        text(568,520+i*54,label,29)
        text(1052,520+i*54,number(events.get(key,0)),28,'end')
    starts = events.get('talk',0)
    rate = f"{100*events.get('end',0)/starts:.1f}%" if starts else '—'
    text(568,682,'Completion',29)
    text(1052,682,rate,29,'end')
    return '\n'.join(svg + ['</svg>'])


def main():
    now = datetime.now(ZONE)
    token = os.getenv('GOATCOUNTER_TOKEN')
    dest = Path('_site/readme-traffic.svg')
    rows = None
    if token:
        try:
            rows = fetch(token, (now - timedelta(days=DAYS-1)).replace(hour=0))
        except (OSError, ValueError, KeyError) as error:
            code = getattr(error, 'code', type(error).__name__)
            print(f'::warning::Stats unavailable ({code}). Keeping the last report if available.')
            try:
                with urlopen(BOARD, timeout=10) as response:
                    previous = response.read(100_000)
                if previous.startswith(b'<svg ') and previous.rstrip().endswith(b'</svg>'):
                    dest.write_bytes(previous)
                    return
            except OSError:
                pass
    dest.write_text(render(now, rows), encoding='utf8')


if __name__ == '__main__':
    main()
