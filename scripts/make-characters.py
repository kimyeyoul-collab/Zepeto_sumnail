#!/usr/bin/env python3
"""ZEPETO Thumbnail Studio 기본 캐릭터 SVG 생성 (800x1000, 투명 배경)."""
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "public" / "characters"
OUT.mkdir(parents=True, exist_ok=True)

DEFS_TEMPLATE = """
  <defs>
    <radialGradient id="skin" cx="0.38" cy="0.28" r="0.85">
      <stop offset="0" stop-color="#FFEEE0"/>
      <stop offset="0.62" stop-color="{skin}"/>
      <stop offset="1" stop-color="{skin_shadow}"/>
    </radialGradient>
    <linearGradient id="hood" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="{hood_light}"/>
      <stop offset="0.55" stop-color="{hood}"/>
      <stop offset="1" stop-color="{hood_shadow}"/>
    </linearGradient>
    <linearGradient id="jacket" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0" stop-color="{jacket_light}"/>
      <stop offset="0.6" stop-color="{jacket}"/>
      <stop offset="1" stop-color="{jacket_shadow}"/>
    </linearGradient>
    <linearGradient id="pants" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{pants_light}"/>
      <stop offset="1" stop-color="{pants}"/>
    </linearGradient>
    <linearGradient id="hair" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="{hair_light}"/>
      <stop offset="0.55" stop-color="{hair}"/>
      <stop offset="1" stop-color="{hair_shadow}"/>
    </linearGradient>
    <radialGradient id="eye" cx="0.4" cy="0.25" r="0.9">
      <stop offset="0" stop-color="{eye_light}"/>
      <stop offset="0.5" stop-color="{eye}"/>
      <stop offset="1" stop-color="{eye_dark}"/>
    </radialGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="shine" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.75"/>
      <stop offset="0.7" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
  </defs>
"""


def head_common(skin="#FFE0C8", skin_shadow="#F2BE9E"):
    return f"""
  <!-- neck & shadow -->
  <ellipse cx="400" cy="596" rx="58" ry="40" fill="{skin_shadow}"/>
  <ellipse cx="400" cy="968" rx="210" ry="26" fill="#0B0F14" opacity="0.10"/>
"""


def eyes(eye, eye_light, eye_dark, y=440, gap=72, rx=27, ry=33):
    return f"""
  <g>
    <ellipse cx="{400-gap}" cy="{y}" rx="{rx}" ry="{ry}" fill="url(#eye)"/>
    <ellipse cx="{400+gap}" cy="{y}" rx="{rx}" ry="{ry}" fill="url(#eye)"/>
    <circle cx="{400-gap-8}" cy="{y-11}" r="9" fill="#FFFFFF" opacity="0.92"/>
    <circle cx="{400+gap-8}" cy="{y-11}" r="9" fill="#FFFFFF" opacity="0.92"/>
    <circle cx="{400-gap+9}" cy="{y+10}" r="4.5" fill="#FFFFFF" opacity="0.55"/>
    <circle cx="{400+gap+9}" cy="{y+10}" r="4.5" fill="#FFFFFF" opacity="0.55"/>
  </g>
  <path d="M{400-gap-24} {y-46} q 22 -14 44 -2" stroke="{eye_dark}" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.45"/>
  <path d="M{400+gap-20} {y-46} q 22 -14 44 -2" stroke="{eye_dark}" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.45"/>
"""


def face(mouth_color="#B5654F", blush="#FF9E9E"):
    return f"""
  <ellipse cx="400" cy="486" rx="8" ry="6" fill="#E9A489" opacity="0.9"/>
  <path d="M372 512 q 28 26 56 0" stroke="{mouth_color}" stroke-width="9" stroke-linecap="round" fill="none"/>
  <ellipse cx="292" cy="490" rx="34" ry="20" fill="{blush}" opacity="0.38"/>
  <ellipse cx="508" cy="490" rx="34" ry="20" fill="{blush}" opacity="0.38"/>
"""


def write(name, svg):
    (OUT / f"{name}.svg").write_text(svg, encoding="utf-8")


# ---------------------------------------------------------------- 모모 (곰 후드)
momo = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
{DEFS_TEMPLATE.format(
    skin="#FFE2CB", skin_shadow="#F0BB9A",
    hood_light="#FFF6E7", hood="#F0D9B5", hood_shadow="#D9BB90",
    jacket_light="#BDEBDD", jacket="#93D6C4", jacket_shadow="#6FBBA6",
    pants_light="#7C8BA0", pants="#5D6B80",
    hair_light="#6A4E3E", hair="#4E382C", hair_shadow="#3A2720",
    eye_light="#8A5A3C", eye="#452C21", eye_dark="#241610",
)}
  <g>
    <!-- legs -->
    <rect x="292" y="812" width="92" height="140" rx="44" fill="url(#pants)"/>
    <rect x="416" y="812" width="92" height="140" rx="44" fill="url(#pants)"/>
    <ellipse cx="336" cy="946" rx="62" ry="34" fill="#3F4B5C"/>
    <ellipse cx="464" cy="946" rx="62" ry="34" fill="#3F4B5C"/>
    <ellipse cx="330" cy="936" rx="30" ry="12" fill="#FFFFFF" opacity="0.16"/>
    <ellipse cx="458" cy="936" rx="30" ry="12" fill="#FFFFFF" opacity="0.16"/>

    <!-- body -->
    <rect x="238" y="556" width="324" height="316" rx="104" fill="url(#jacket)"/>
    <rect x="238" y="556" width="324" height="316" rx="104" fill="none" stroke="#FFFFFF" stroke-opacity="0.34" stroke-width="4"/>
    <path d="M400 580 L400 852" stroke="#5FA995" stroke-width="6" opacity="0.55"/>
    <path d="M400 590 l 0 250" stroke="#FFFFFF" stroke-width="3" opacity="0.4"/>
    <circle cx="400" cy="640" r="9" fill="#FFFFFF" opacity="0.85"/>
    <!-- pocket -->
    <path d="M300 760 q 100 40 200 0 l 0 62 q -100 38 -200 0 z" fill="#7FC9B6" opacity="0.7"/>
    <ellipse cx="400" cy="676" rx="120" ry="58" fill="#FFFFFF" opacity="0.10"/>

    <!-- arms -->
    <g transform="rotate(14 260 640)">
      <rect x="168" y="606" width="88" height="212" rx="44" fill="url(#jacket)"/>
      <ellipse cx="212" cy="812" rx="52" ry="46" fill="#FFE2CB"/>
      <ellipse cx="212" cy="812" rx="52" ry="46" fill="none" stroke="#F0BB9A" stroke-width="3" opacity="0.6"/>
    </g>
    <g transform="rotate(-14 540 640)">
      <rect x="544" y="606" width="88" height="212" rx="44" fill="url(#jacket)"/>
      <ellipse cx="588" cy="812" rx="52" ry="46" fill="#FFE2CB"/>
      <ellipse cx="588" cy="812" rx="52" ry="46" fill="none" stroke="#F0BB9A" stroke-width="3" opacity="0.6"/>
    </g>

    <!-- hood back -->
    <circle cx="400" cy="392" r="252" fill="url(#hood)"/>
    <circle cx="400" cy="392" r="252" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="5"/>

    <path d="M300 214 C 348 168 452 168 500 214" fill="none" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="8" stroke-linecap="round"/>
    <!-- bear ears -->
    <g>
      <circle cx="228" cy="196" r="70" fill="url(#hood)"/>
      <circle cx="228" cy="200" r="40" fill="#F4C4A8"/>
      <circle cx="572" cy="196" r="70" fill="url(#hood)"/>
      <circle cx="572" cy="200" r="40" fill="#F4C4A8"/>
      <circle cx="212" cy="178" r="18" fill="#FFFFFF" opacity="0.5"/>
      <circle cx="556" cy="178" r="18" fill="#FFFFFF" opacity="0.5"/>
    </g>


    <!-- face -->
    <ellipse cx="400" cy="430" rx="196" ry="182" fill="url(#skin)"/>
    <!-- hair fringe -->
    <path d="M204 404 C 214 316 300 286 400 286 C 500 286 586 316 596 404 C 578 370 550 352 522 358 C 508 340 482 332 458 342 C 438 320 408 320 390 340 C 368 322 340 328 324 348 C 298 340 266 354 250 376 C 234 368 218 382 204 404 Z" fill="url(#hair)"/>
    <path d="M206 392 q -20 92 6 156 q -46 -26 -48 -116 z" fill="url(#hair)"/>
    <path d="M594 392 q 20 92 -6 156 q 46 -26 48 -116 z" fill="url(#hair)"/>

    {eyes(eye="#452C21", eye_light="#A9764F", eye_dark="#241610")}
    {face()}


    <!-- hood strings -->
    <path d="M338 604 q -16 42 2 78" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.9"/>
    <path d="M462 604 q 16 42 -2 78" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.9"/>
    <circle cx="340" cy="690" r="13" fill="#FFFFFF"/>
    <circle cx="460" cy="690" r="13" fill="#FFFFFF"/>

    <ellipse cx="316" cy="300" rx="120" ry="86" fill="url(#glow)" opacity="0.5"/>
  </g>
</svg>
"""
write("momo", momo)


# ---------------------------------------------------------------- 루나 (고양이)
luna = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
{DEFS_TEMPLATE.format(
    skin="#FFE6D2", skin_shadow="#EFC1A4",
    hood_light="#DCD7FF", hood="#B9B2EC", hood_shadow="#9A93D2",
    jacket_light="#55638F", jacket="#384567", jacket_shadow="#27324D",
    pants_light="#3A4358", pants="#2A3145",
    hair_light="#E6E1FF", hair="#BCB2EE", hair_shadow="#9B8FD9",
    eye_light="#FFD16B", eye="#E39A28", eye_dark="#7A4A0C",
)}
  <g>
    <rect x="298" y="816" width="88" height="138" rx="42" fill="url(#pants)"/>
    <rect x="414" y="816" width="88" height="138" rx="42" fill="url(#pants)"/>
    <ellipse cx="342" cy="948" rx="60" ry="32" fill="#1D2331"/>
    <ellipse cx="458" cy="948" rx="60" ry="32" fill="#1D2331"/>

    <!-- coat -->
    <rect x="236" y="560" width="328" height="312" rx="108" fill="url(#jacket)"/>
    <rect x="236" y="560" width="328" height="312" rx="108" fill="none" stroke="#9AA8D8" stroke-opacity="0.4" stroke-width="4"/>
    <path d="M400 574 L400 862" stroke="#1D2539" stroke-width="7" opacity="0.7"/>
    <path d="M330 606 q 70 66 140 0 l 0 40 q -70 60 -140 0 z" fill="#E9EDF9" opacity="0.9"/>
    <path d="M400 646 l -26 34 l 26 30 l 26 -30 z" fill="#C8A24A" opacity="0.95"/>
    <ellipse cx="400" cy="694" rx="128" ry="52" fill="#FFFFFF" opacity="0.06"/>

    <g transform="rotate(12 250 650)">
      <rect x="160" y="612" width="84" height="214" rx="42" fill="url(#jacket)"/>
      <ellipse cx="202" cy="820" rx="48" ry="44" fill="#FFE6D2"/>
      <path d="M170 806 q 32 -18 64 0" stroke="#EFC1A4" stroke-width="3" fill="none" opacity="0.6"/>
    </g>
    <g transform="rotate(-12 550 650)">
      <rect x="556" y="612" width="84" height="214" rx="42" fill="url(#jacket)"/>
      <ellipse cx="598" cy="820" rx="48" ry="44" fill="#FFE6D2"/>
      <path d="M566 806 q 32 -18 64 0" stroke="#EFC1A4" stroke-width="3" fill="none" opacity="0.6"/>
    </g>

    <!-- cat ears -->
    <path d="M206 300 L 176 120 L 336 232 Z" fill="url(#hair)"/>
    <path d="M232 282 L 216 176 L 306 244 Z" fill="#F7B8C6" opacity="0.9"/>
    <path d="M594 300 L 624 120 L 464 232 Z" fill="url(#hair)"/>
    <path d="M568 282 L 584 176 L 494 244 Z" fill="#F7B8C6" opacity="0.9"/>

    <!-- hair back -->
    <ellipse cx="400" cy="404" rx="244" ry="240" fill="url(#hair)"/>
    <path d="M180 452 q -30 128 30 190 q -74 -34 -66 -170 z" fill="url(#hair)"/>
    <path d="M620 452 q 30 128 -30 190 q 74 -34 66 -170 z" fill="url(#hair)"/>

    <!-- face -->
    <ellipse cx="400" cy="436" rx="192" ry="180" fill="url(#skin)"/>
    <path d="M208 400 C 250 320 330 300 400 300 C 470 300 552 320 592 400 C 560 322 486 282 400 282 C 314 282 240 322 208 400 Z" fill="url(#hair)"/>
    <path d="M262 356 q 46 40 30 108 q -52 -36 -60 -92 z" fill="url(#hair)"/>
    <path d="M538 356 q -46 40 -30 108 q 52 -36 60 -92 z" fill="url(#hair)"/>

    {eyes(eye="#E39A28", eye_light="#FFE7A8", eye_dark="#7A4A0C")}
    {face(mouth_color="#C4715F", blush="#FF9E9E")}

    <!-- whisker dots -->
    <g fill="#D79A80" opacity="0.55">
      <circle cx="286" cy="512" r="4"/><circle cx="306" cy="520" r="4"/>
      <circle cx="514" cy="512" r="4"/><circle cx="494" cy="520" r="4"/>
    </g>

    <!-- collar -->
    <path d="M320 606 q 80 44 160 0 l 0 34 q -80 40 -160 0 z" fill="#C8A24A" opacity="0.95"/>
    <circle cx="400" cy="664" r="18" fill="#FFD86B"/>
    <circle cx="394" cy="658" r="5" fill="#FFFFFF" opacity="0.8"/>

    <ellipse cx="330" cy="300" rx="120" ry="80" fill="url(#glow)" opacity="0.45"/>
  </g>
</svg>
"""
write("luna", luna)


# ---------------------------------------------------------------- 비트 (로봇)
bit = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
{DEFS_TEMPLATE.format(
    skin="#F4F7FA", skin_shadow="#D3DCE6",
    hood_light="#FFFFFF", hood="#E7EDF4", hood_shadow="#C9D4E0",
    jacket_light="#F7FAFD", jacket="#DDE6F0", jacket_shadow="#BCC9D8",
    pants_light="#B9C6D6", pants="#95A5B8",
    hair_light="#FFFFFF", hair="#DAE3EE", hair_shadow="#B9C6D6",
    eye_light="#B6FFDC", eye="#35CE8C", eye_dark="#0A4C36",
)}
  <g>
    <ellipse cx="400" cy="966" rx="196" ry="26" fill="#0B0F14" opacity="0.10"/>
    <!-- legs -->
    <rect x="318" y="838" width="74" height="104" rx="30" fill="url(#pants)"/>
    <rect x="408" y="838" width="74" height="104" rx="30" fill="url(#pants)"/>
    <rect x="296" y="920" width="118" height="50" rx="25" fill="#8595A8"/>
    <rect x="386" y="920" width="118" height="50" rx="25" fill="#8595A8"/>
    <rect x="300" y="928" width="110" height="16" rx="8" fill="#FFFFFF" opacity="0.3"/>

    <!-- body -->
    <rect x="266" y="576" width="268" height="288" rx="86" fill="url(#jacket)"/>
    <rect x="266" y="576" width="268" height="288" rx="86" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="5"/>
    <rect x="326" y="634" width="148" height="106" rx="30" fill="#1B2733"/>
    <rect x="340" y="648" width="120" height="78" rx="22" fill="#0E1720"/>
    <path d="M372 686 q 12 -14 24 0" stroke="#6FE0AC" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M404 686 q 12 -14 24 0" stroke="#6FE0AC" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="368" cy="670" r="6" fill="#6FE0AC"/>
    <circle cx="432" cy="670" r="6" fill="#6FE0AC"/>
    <rect x="352" y="702" width="96" height="8" rx="4" fill="#6FE0AC" opacity="0.45"/>
    <circle cx="352" cy="780" r="10" fill="#35CE8C"/>
    <circle cx="384" cy="780" r="10" fill="#FFB020" opacity="0.8"/>
    <rect x="410" y="770" width="76" height="18" rx="9" fill="#C3D0DE"/>

    <!-- arms -->
    <g transform="rotate(16 268 660)">
      <rect x="186" y="612" width="76" height="196" rx="38" fill="url(#jacket)" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="4"/>
      <circle cx="224" cy="812" r="44" fill="#E7EEF6" stroke="#C3D0DE" stroke-width="4"/>
      <circle cx="224" cy="812" r="16" fill="#B9C6D6"/>
    </g>
    <g transform="rotate(-16 532 660)">
      <rect x="538" y="612" width="76" height="196" rx="38" fill="url(#jacket)" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="4"/>
      <circle cx="576" cy="812" r="44" fill="#E7EEF6" stroke="#C3D0DE" stroke-width="4"/>
      <circle cx="576" cy="812" r="16" fill="#B9C6D6"/>
    </g>

    <!-- head -->
    <rect x="232" y="252" width="336" height="310" rx="118" fill="url(#hood)" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="5"/>
    <rect x="262" y="282" width="276" height="248" rx="96" fill="#16212C"/>
    <rect x="276" y="296" width="248" height="220" rx="84" fill="#0C141C"/>
    <ellipse cx="400" cy="410" rx="190" ry="140" fill="#0C141C"/>

    <!-- face screen -->
    <ellipse cx="352" cy="402" rx="30" ry="34" fill="#6FE0AC"/>
    <ellipse cx="448" cy="402" rx="30" ry="34" fill="#6FE0AC"/>
    <ellipse cx="352" cy="410" rx="16" ry="18" fill="#0C141C" opacity="0.55"/>
    <ellipse cx="448" cy="410" rx="16" ry="18" fill="#0C141C" opacity="0.55"/>
    <circle cx="342" cy="388" r="9" fill="#FFFFFF" opacity="0.85"/>
    <circle cx="438" cy="388" r="9" fill="#FFFFFF" opacity="0.85"/>
    <path d="M368 462 q 32 28 64 0" stroke="#6FE0AC" stroke-width="9" fill="none" stroke-linecap="round"/>
    <ellipse cx="296" cy="456" rx="24" ry="12" fill="#6FE0AC" opacity="0.25"/>
    <ellipse cx="504" cy="456" rx="24" ry="12" fill="#6FE0AC" opacity="0.25"/>

    <!-- antenna -->
    <rect x="392" y="180" width="16" height="86" rx="8" fill="#B9C6D6"/>
    <circle cx="400" cy="164" r="30" fill="#FFB020"/>
    <circle cx="390" cy="154" r="10" fill="#FFFFFF" opacity="0.75"/>
    <circle cx="400" cy="164" r="48" fill="#FFB020" opacity="0.18"/>

    <!-- ears / bolts -->
    <circle cx="252" cy="418" r="22" fill="#C3D0DE"/>
    <circle cx="548" cy="418" r="22" fill="#C3D0DE"/>
    <circle cx="252" cy="418" r="9" fill="#8FA0B4"/>
    <circle cx="548" cy="418" r="9" fill="#8FA0B4"/>

    <ellipse cx="330" cy="300" rx="110" ry="70" fill="url(#glow)" opacity="0.5"/>
  </g>
</svg>
"""
write("bit", bit)


# ---------------------------------------------------------------- 하루 (토끼 후드)
haru = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
{DEFS_TEMPLATE.format(
    skin="#FFE5CE", skin_shadow="#F0BE9F",
    hood_light="#FFFFFF", hood="#F4F2F7", hood_shadow="#DCD7E4",
    jacket_light="#FFD9BC", jacket="#FFB98D", jacket_shadow="#E99462",
    pants_light="#8C93A6", pants="#6A7185",
    hair_light="#7A5A44", hair="#5A4034", hair_shadow="#412C23",
    eye_light="#A9764F", eye="#4A3125", eye_dark="#241610",
)}
  <g>
    <rect x="294" y="818" width="90" height="136" rx="44" fill="url(#pants)"/>
    <rect x="416" y="818" width="90" height="136" rx="44" fill="url(#pants)"/>
    <ellipse cx="338" cy="948" rx="62" ry="33" fill="#4A5062"/>
    <ellipse cx="462" cy="948" rx="62" ry="33" fill="#4A5062"/>
    <ellipse cx="332" cy="938" rx="30" ry="11" fill="#FFFFFF" opacity="0.16"/>

    <rect x="240" y="560" width="320" height="312" rx="106" fill="url(#jacket)"/>
    <rect x="240" y="560" width="320" height="312" rx="106" fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="4"/>
    <path d="M400 582 L400 854" stroke="#D9855A" stroke-width="6" opacity="0.6"/>
    <path d="M318 606 q 82 58 164 0 l 0 46 q -82 54 -164 0 z" fill="#FFF3E8" opacity="0.92"/>
    <ellipse cx="400" cy="690" rx="132" ry="56" fill="#FFFFFF" opacity="0.12"/>
    <circle cx="360" cy="742" r="9" fill="#FFFFFF" opacity="0.7"/>
    <circle cx="400" cy="758" r="9" fill="#FFFFFF" opacity="0.7"/>
    <circle cx="440" cy="742" r="9" fill="#FFFFFF" opacity="0.7"/>

    <g transform="rotate(13 254 650)">
      <rect x="164" y="608" width="86" height="212" rx="43" fill="url(#jacket)"/>
      <circle cx="207" cy="812" r="46" fill="#FFE5CE"/>
    </g>
    <g transform="rotate(-13 546 650)">
      <rect x="550" y="608" width="86" height="212" rx="43" fill="url(#jacket)"/>
      <circle cx="593" cy="812" r="46" fill="#FFE5CE"/>
    </g>

    <path d="M300 222 C 348 178 452 178 500 222" fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="8" stroke-linecap="round"/>
    <!-- bunny ears -->
    <g>
      <path d="M300 236 C 268 96 292 34 336 40 C 380 46 372 150 362 250 Z" fill="url(#hood)" stroke="#E4DEEC" stroke-width="4"/>
      <path d="M312 214 C 296 118 312 74 334 76 C 356 78 350 152 344 222 Z" fill="#FFC9D6"/>
      <path d="M500 236 C 532 96 508 34 464 40 C 420 46 428 150 438 250 Z" fill="url(#hood)" stroke="#E4DEEC" stroke-width="4"/>
      <path d="M488 214 C 504 118 488 74 466 76 C 444 78 450 152 456 222 Z" fill="#FFC9D6"/>
    </g>

    <!-- hood -->
    <circle cx="400" cy="400" r="246" fill="url(#hood)"/>
    <circle cx="400" cy="400" r="246" fill="none" stroke="#E9E4EF" stroke-width="6"/>


    <ellipse cx="400" cy="438" rx="194" ry="180" fill="url(#skin)"/>
    <path d="M204 408 C 214 322 300 292 400 292 C 500 292 586 322 596 408 C 578 376 550 358 522 364 C 508 346 482 338 458 348 C 438 326 408 326 390 346 C 368 328 340 334 324 354 C 298 346 266 360 250 382 C 234 374 218 388 204 408 Z" fill="url(#hair)"/>
    <path d="M206 396 q -20 92 6 154 q -46 -26 -48 -114 z" fill="url(#hair)"/>
    <path d="M594 396 q 20 92 -6 154 q 46 -26 48 -114 z" fill="url(#hair)"/>

    {eyes(eye="#4A3125", eye_light="#B98A63", eye_dark="#241610")}
    {face(mouth_color="#C4715F")}

    <!-- tooth -->
    <path d="M388 536 l 12 0 l 0 12 q -6 6 -12 0 z" fill="#FFFFFF" opacity="0.95"/>

    <ellipse cx="320" cy="306" rx="116" ry="76" fill="url(#glow)" opacity="0.5"/>

  </g>
</svg>
"""
write("haru", haru)

print("written", sorted(p.name for p in OUT.glob("*.svg")))
