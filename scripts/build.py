#!/usr/bin/env python3
"""Збирає список уроків із папок uroky/<клас>-klas/<папка уроку>/ у data/uroky.json.

У папці уроку можуть бути:
  info.txt        — Номер, Тема, Дата, Домашнє, Презентація (посилання) — усе необов'язково
  *.pdf           — презентація(ї) для перегляду на сайті
  *.docx / *.doc  — план уроку та інші документи
  *.pptx          — презентація PowerPoint для завантаження
  *.html          — інтерактивний робочий аркуш
Якщо info.txt немає, тема береться з назви папки (наприклад «27 Тканини»).
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, 'uroky')
KEYS = {'номер': 'num', 'тема': 'title', 'дата': 'date', 'домашнє': 'hw', 'домашнє завдання': 'hw',
        'презентація': 'link', 'посилання': 'link', 'розділ': 'part', 'контроль': 'control',
        'назва': 'title', 'клас': 'cls', 'опис': 'desc', 'додано': 'added'}


def read_info(path):
    """Рядки «Ключ: значення». Значення-посилання (http…) стають кнопками з назвою ключа."""
    data = {'links': []}
    if not os.path.exists(path):
        return data
    with open(path, encoding='utf-8-sig', errors='replace') as f:
        for line in f:
            if ':' not in line:
                continue
            k, v = line.split(':', 1)
            label, v = k.strip(), v.strip()
            if not v:
                continue
            if v.lower().startswith('http'):
                data['links'].append({'label': label or 'Посилання', 'url': v})
                continue
            key = KEYS.get(label.lower())
            if key:
                data[key] = v
    return data


def first_int(s):
    m = re.search(r'\d+', s or '')
    return int(m.group()) if m else None


lessons = []
if os.path.isdir(BASE):
    for cdir in sorted(os.listdir(BASE)):
        cls = first_int(cdir)
        cpath = os.path.join(BASE, cdir)
        if cls is None or not os.path.isdir(cpath):
            continue
        for ldir in sorted(os.listdir(cpath)):
            lpath = os.path.join(cpath, ldir)
            if not os.path.isdir(lpath) or ldir.startswith('.'):
                continue
            info = read_info(os.path.join(lpath, 'info.txt'))
            files = sorted(f for f in os.listdir(lpath) if not f.startswith('.'))
            ext = lambda *e: [f for f in files if f.lower().endswith(e)]
            title = info.get('title') or re.sub(r'^\d+[\s._-]*', '', ldir).replace('-', ' ').replace('_', ' ').strip() or ldir
            num = info.get('num', '')
            if not num and len(info) <= 1:
                m = re.match(r'^(\d+)\s', ldir)
                num = m.group(1) if m else ''
            key = first_int(num) if first_int(num) is not None else (first_int(ldir) or 0)
            lessons.append({
                'cls': cls, 'id': cdir + '/' + ldir, 'num': num, 'title': title,
                'date': info.get('date', ''), 'hw': info.get('hw', ''),
                'pdf': ext('.pdf'), 'docs': ext('.docx', '.doc', '.odt'), 'pptx': ext('.pptx', '.ppt'),
                'sheets': ext('.html', '.htm'), 'links': info.get('links', []), 'sort': [key, ldir],
                'part': info.get('part', ''),
                'control': bool(re.match(r'^(так|yes|1|true|\+)', info.get('control', ''), re.I)),
            })

lessons.sort(key=lambda l: (l['cls'], l['sort'][0], l['sort'][1]))
os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)
with open(os.path.join(ROOT, 'data', 'uroky.json'), 'w', encoding='utf-8') as f:
    json.dump(lessons, f, ensure_ascii=False, indent=1)
print('Уроків знайдено:', len(lessons))


# Окремі матеріали розділів: materialy/<розділ>/<папка>/ (файли + info.txt)
mats = []
MB = os.path.join(ROOT, 'materialy')
if os.path.isdir(MB):
    for sec in sorted(os.listdir(MB)):
        spath = os.path.join(MB, sec)
        if not os.path.isdir(spath):
            continue
        for d in sorted(os.listdir(spath)):
            dpath = os.path.join(spath, d)
            if not os.path.isdir(dpath) or d.startswith('.'):
                continue
            info = read_info(os.path.join(dpath, 'info.txt'))
            files = sorted(f for f in os.listdir(dpath) if not f.startswith('.') and f != 'info.txt')
            if not files:
                continue
            c = first_int(info.get('cls', ''))
            if c is None:
                c = first_int(d)
            if c not in (8, 9, 10, 11):
                c = 0
            added = info.get('added', '')
            mats.append({'sec': sec, 'id': sec + '/' + d, 'base': 'materialy/' + sec + '/' + d, 'cls': c,
                         'title': info.get('title') or re.sub(r'^\d+[\s._-]*', '', d).replace('-', ' '),
                         'desc': info.get('desc', ''), 'added': added, 'files': files,
                         'sort': (lambda m: int(m.group(3)) * 10000 + int(m.group(2)) * 100 + int(m.group(1)) if m else 0)(re.search(r'(\d{1,2})\.(\d{1,2})\.(\d{4})', added))})
mats.sort(key=lambda m: (m['sec'], m['cls'], m['sort']))
with open(os.path.join(ROOT, 'data', 'materialy.json'), 'w', encoding='utf-8') as f:
    json.dump(mats, f, ensure_ascii=False, indent=1)
print('Матеріалів розділів:', len(mats))
