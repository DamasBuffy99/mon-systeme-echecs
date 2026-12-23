# Choisit des problèmes dans la base Lichess (CC0) : python extraire-problemes.py chemin/lichess_db_puzzle.csv.zst
# La décompression zstd passe par la bibliothèque d'archives de Windows (archiveint.dll).
import ctypes, sys, os, csv, collections
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'puzzles.js')
THEMES = ('mateIn1 mateIn2 mateIn3 backRankMate smotheredMate hangingPiece fork pin skewer discoveredAttack doubleCheck '
          'capturingDefender deflection attraction sacrifice trappedPiece intermezzo quietMove defensiveMove promotion '
          'advancedPawn pawnEndgame rookEndgame kingsideAttack opening').split()
BANDS = [(0, 700), (700, 900), (900, 1200), (1200, 1500), (1500, 1800), (1800, 2100), (2100, 2700)]
PER = 24
d = ctypes.WinDLL('C:/Windows/System32/archiveint.dll')
for f in ('archive_read_new', 'archive_error_string'): getattr(d, f).restype = ctypes.c_void_p
d.archive_read_data.restype = ctypes.c_ssize_t
d.archive_read_data.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_size_t]
for f in ('archive_read_support_filter_zstd', 'archive_read_support_format_raw'): getattr(d, f).argtypes = [ctypes.c_void_p]
d.archive_read_open_filename_w.argtypes = [ctypes.c_void_p, ctypes.c_wchar_p, ctypes.c_size_t]
d.archive_read_next_header.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
a = d.archive_read_new()
d.archive_read_support_filter_zstd(a); d.archive_read_support_format_raw(a)
assert d.archive_read_open_filename_w(a, SRC, 1 << 20) == 0, ctypes.string_at(ctypes.c_void_p(d.archive_error_string(ctypes.c_void_p(a))))
e = ctypes.c_void_p(); assert d.archive_read_next_header(a, ctypes.byref(e)) == 0

def lines():
    b = ctypes.create_string_buffer(1 << 22); rest = b''
    while True:
        n = d.archive_read_data(a, b, len(b))
        if n <= 0:
            if n < 0: print('lecture interrompue :', ctypes.string_at(ctypes.c_void_p(d.archive_error_string(ctypes.c_void_p(a)))))
            return
        parts = (rest + b.raw[:n]).split(b'\n'); rest = parts.pop()
        yield from parts

want = set(THEMES); cnt = collections.Counter(); keep = []; seen = 0
full = len(THEMES) * len(BANDS) * PER
for l in lines():
    seen += 1
    c = l.decode().split(',')
    if len(c) < 8 or c[0] == 'PuzzleId': continue
    # populaires, beaucoup joués, cote stable : gage de qualité
    if int(c[5]) < 92 or int(c[6]) < 1500 or int(c[4]) > 90: continue
    mv = c[2].split()
    if any(len(m) == 5 and m[4] != 'q' for m in mv): continue
    r = int(c[3]); band = next((i for i, (x, y) in enumerate(BANDS) if x <= r < y), None)
    if band is None: continue
    th = [t for t in c[7].split() if t in want]
    need = [t for t in th if cnt[t, band] < PER]
    if not need: continue
    for t in th: cnt[t, band] += 1
    keep.append('|'.join([c[0], c[1], c[2], str(r), ' '.join(th)]))
    if sum(min(v, PER) for v in cnt.values()) >= full: break
with open(OUT, 'w', encoding='utf8') as f:
    f.write('/* Problèmes de la base Lichess (https://database.lichess.org, domaine public CC0) : id|position|coups|cote|thèmes */\nconst PUZZLES=[\n' + ',\n'.join('"' + k + '"' for k in keep) + '];\n')
print(seen, 'lus,', len(keep), 'gardés')
for t in THEMES: print(t.ljust(18), [cnt[t, b] for b in range(len(BANDS))])
