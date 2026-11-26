from pathlib import Path

root = Path(__file__).resolve().parent
html = (root / 'template.html').read_text(encoding='utf-8')

BAN = '''<g class="ban-sign">
    <circle cx="{cx}" cy="{cy}" r="118" fill="none" stroke="#1d2b33" stroke-width="27"/>
    <rect x="{bx}" y="{by_dark}" width="236" height="27" fill="#1d2b33" transform="rotate(45 {cx} {cy})"/>
    <circle cx="{cx}" cy="{cy}" r="118" fill="none" stroke="#f00" stroke-width="22"/>
    <rect x="{bx2}" y="{by_red}" width="232" height="22" fill="#f00" transform="rotate(45 {cx} {cy})"/>
  </g>'''

def ban(cx, cy):
    return BAN.format(cx=cx, cy=cy, bx=cx - 118, by_dark=cy - 13.5, bx2=cx - 116, by_red=cy - 11)

HAND = 'font-family="Segoe Print, Comic Sans MS, cursive" fill="#1f4fb5"'

card = f'''<svg class="ban-image card" viewBox="0 0 300 270" role="img" aria-label="Karteikarte mit Notizen, mit rotem Verbotszeichen durchgestrichen">
  <defs><filter id="card-shadow" x="-15%" y="-15%" width="140%" height="150%"><feDropShadow dx="3" dy="6" stdDeviation="5" flood-opacity=".25"/></filter></defs>
  <g transform="rotate(-8 150 135)">
    <rect x="48" y="62" width="204" height="146" rx="4" fill="#fffdf3" stroke="#d6cfba" filter="url(#card-shadow)"/>
    <line x1="48" y1="90" x2="252" y2="90" stroke="#e05656" stroke-width="2"/>
    <g stroke="#a9cbe8" stroke-width="1.4">
      <line x1="48" y1="114" x2="252" y2="114"/><line x1="48" y1="138" x2="252" y2="138"/>
      <line x1="48" y1="162" x2="252" y2="162"/><line x1="48" y1="186" x2="252" y2="186"/>
    </g>
    <g {HAND} text-anchor="middle">
      <text x="150" y="84" font-size="18" font-weight="700">Formeln</text>
      <text x="150" y="110" font-size="17">a² + b² = c²</text>
      <text x="150" y="134" font-size="17">A = π · r²</text>
      <text x="150" y="158" font-size="17">U = 2 · π · r</text>
      <text x="150" y="182" font-size="17">1 m = 100 cm</text>
    </g>
  </g>
  {ban(150, 135)}
</svg>'''

arm = f'''<svg class="ban-image arm" viewBox="0 0 420 270" role="img" aria-label="Unterarm mit aufgeschriebenen Notizen, mit rotem Verbotszeichen durchgestrichen">
  <g stroke="#b9805c" stroke-width="2" stroke-linejoin="round" fill="#f2c7a5">
    <path d="M40 94 C150 90 250 106 322 114 L322 188 C250 194 150 204 40 204 Z"/>
    <rect x="312" y="108" width="62" height="86" rx="22"/>
    <rect x="352" y="112" width="44" height="21" rx="10.5"/>
    <rect x="356" y="132" width="44" height="21" rx="10.5"/>
    <rect x="356" y="152" width="43" height="21" rx="10.5"/>
    <rect x="350" y="172" width="40" height="20" rx="10"/>
    <path d="M318 112 C330 98 362 96 376 104 C384 109 380 120 370 120 C352 120 336 122 322 128 Z" fill="#efbd98"/>
  </g>
  <rect x="0" y="80" width="56" height="140" rx="10" fill="#3d5a80"/>
  <rect x="42" y="80" width="16" height="140" rx="4" fill="#2c4463"/>
  <g {HAND} text-anchor="middle" transform="rotate(2 205 150)">
    <text x="205" y="133" font-size="19">a² + b² = c²</text>
    <text x="205" y="160" font-size="18">A = π · r²</text>
    <text x="205" y="186" font-size="16">1 km = 1000 m</text>
  </g>
  {ban(205, 140)}
</svg>'''

html = html.replace('.original-image { position: absolute; object-fit: contain; }\n.headphones { left: 67px; top: 320px; width: 283px; height: 265px; }\n.pen { left: 473px; top: 330px; width: 389px; height: 258px; }',
                    '.ban-image { position: absolute; display: block; }\n.card { left: 67px; top: 320px; width: 300px; height: 270px; }\n.arm { left: 450px; top: 320px; width: 420px; height: 270px; }')
start = html.index('  <img class="original-image headphones"')
end = html.index('</section>', start)
html = html[:start] + '  ' + card + '\n  ' + arm + '\n' + html[end:]
assert '__HEADPHONES__' not in html and '.ban-image' in html

# --- Folie 3: Ausruhen ---
rest = """<section class="slide" id="folie-3" aria-label="Folie 3 von 3: Augen zu und ausruhen" hidden inert>
  <h1 class="instructions">Macht die <strong>Augen zu</strong>,<br>ruht euch noch <strong>4 Minuten</strong> aus.<br>Traumreisen sind möglich</h1>
  <svg class="rest-image" viewBox="0 0 520 260" role="img" aria-label="Mondsichel mit Sternen und Wolke">
    <path d="M150 30 A100 100 0 1 0 250 190 A82 82 0 1 1 150 30 Z" fill="#f6c945" stroke="#d9a520" stroke-width="3"/>
    <g fill="#f6c945" stroke="#d9a520" stroke-width="2" stroke-linejoin="round">
      <path d="M330 40 l8 18 20 2 -15 13 5 20 -18 -11 -18 11 5 -20 -15 -13 20 -2 Z"/>
      <path d="M430 95 l6 13 14 1 -11 9 4 14 -13 -8 -13 8 4 -14 -11 -9 14 -1 Z"/>
      <path d="M295 140 l5 10 11 1 -8 7 3 11 -11 -6 -11 6 3 -11 -8 -7 11 -1 Z"/>
    </g>
    <path d="M300 230 C280 230 272 205 292 198 C292 176 322 170 334 186 C344 166 380 168 384 192 C406 188 418 210 404 230 Z" fill="#e8eef7" stroke="#aab8cc" stroke-width="3" stroke-linejoin="round"/>
    <g font-family="Segoe Print, Comic Sans MS, cursive" fill="#5b6b86" font-weight="700">
      <text x="420" y="190" font-size="26">z</text><text x="445" y="165" font-size="34">z</text><text x="478" y="132" font-size="44">Z</text>
    </g>
  </svg>
</section>
"""
html = html.replace('.time-fields {', '.rest-image { position: absolute; left: 120px; top: 330px; width: 520px; height: 260px; }\n.time-fields {', 1)
anchor = '</section>\n</div></div>'
assert anchor in html
html = html.replace(anchor, '</section>\n' + rest + '</div></div>', 1)
html = html.replace('Folie 1 von 2', 'Folie 1 von 3').replace('Folie 2 von 2', 'Folie 2 von 3')
html = html.replace('aria-live="polite">1 / 2<', 'aria-live="polite">1 / 3<')
html = html.replace("match(/^#folie-([12])$/)", "match(/^#folie-([1-3])$/)")
assert "folie-([1-3])" in html and 'id="folie-3"' in html

target = root.parents[1] / 'Rucksaecke-nach-vorne-V2.html'
target.write_text(html, encoding='utf-8')
print(target)
