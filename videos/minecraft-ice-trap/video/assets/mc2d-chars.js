/* Expressive 2D Overlay Characters (cel-shaded, articulated, Ricks-Clips-inspired original designs) */
(function (global) {
  "use strict";

  function buildFriend(p) {
    return `
      <svg viewBox="0 0 260 330" width="260" height="330" aria-label="Friend character">
        <ellipse cx="130" cy="308" rx="54" ry="13" fill="rgba(0,0,0,0.42)"/>
        <!-- Legs -->
        <g id="${p}-legs">
          <line id="${p}-leg-l" x1="110" y1="222" x2="96" y2="300" stroke="#1A1A1A" stroke-width="11" stroke-linecap="round"/>
          <line id="${p}-leg-r" x1="150" y1="222" x2="164" y2="300" stroke="#1A1A1A" stroke-width="11" stroke-linecap="round"/>
          <ellipse cx="92" cy="302" rx="13" ry="7" fill="#2A3242" stroke="#1A1A1A" stroke-width="4"/>
          <ellipse cx="168" cy="302" rx="13" ry="7" fill="#2A3242" stroke="#1A1A1A" stroke-width="4"/>
        </g>
        <!-- Arms -->
        <path id="${p}-arm-l" d="M88,154 Q52,174 48,205" fill="none" stroke="#1A1A1A" stroke-width="11" stroke-linecap="round"/>
        <path id="${p}-arm-r" d="M172,154 Q208,174 212,205" fill="none" stroke="#1A1A1A" stroke-width="11" stroke-linecap="round"/>
        <!-- Teal Hoodie Torso with shading & collar -->
        <rect x="86" y="136" width="88" height="94" rx="24" fill="#189A82" stroke="#1A1A1A" stroke-width="7"/>
        <path d="M150,138 L168,138 Q174,138 174,158 L174,210 Q174,228 156,228 L142,228 Q154,185 150,138 Z" fill="rgba(16,32,48,0.22)"/>
        <path d="M110,138 L130,164 L150,138" fill="#F5F5F5" stroke="#1A1A1A" stroke-width="4" stroke-linejoin="round"/>
        <line x1="120" y1="158" x2="120" y2="180" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="140" y1="158" x2="140" y2="180" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Head with subtle shadow rim -->
        <circle cx="130" cy="82" r="54" fill="#F5F5F5" stroke="#1A1A1A" stroke-width="7"/>
        <path d="M164,42 A52,52 0 0,1 134,134 A46,50 0 0,0 164,42 Z" fill="rgba(140,160,185,0.28)"/>
        <!-- Hair -->
        <path d="M80,62 Q102,16 158,28 Q178,34 182,62 Q148,44 128,54 Q102,44 80,62 Z" fill="#5A3A24" stroke="#1A1A1A" stroke-width="5" stroke-linejoin="round"/>
        <!-- Calm face -->
        <g id="${p}-face-calm">
          <path d="M98,66 Q110,60 120,66" fill="none" stroke="#1A1A1A" stroke-width="4" stroke-linecap="round"/>
          <path d="M140,66 Q150,60 162,66" fill="none" stroke="#1A1A1A" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="111" cy="84" rx="9" ry="11" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="4"/>
          <circle cx="113" cy="84" r="4.2" fill="#1A1A1A"/>
          <circle cx="115" cy="81" r="1.5" fill="#FFFFFF"/>
          <ellipse cx="149" cy="84" rx="9" ry="11" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="4"/>
          <circle cx="151" cy="84" r="4.2" fill="#1A1A1A"/>
          <circle cx="153" cy="81" r="1.5" fill="#FFFFFF"/>
          <path d="M115,108 Q130,120 145,108" fill="none" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round"/>
        </g>
        <!-- Shocked / Panic face -->
        <g id="${p}-face-panic" opacity="0">
          <path d="M96,62 Q110,52 122,60" fill="none" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M138,60 Q150,52 164,62" fill="none" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="110" cy="84" r="15" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="4.5"/>
          <circle cx="110" cy="86" r="5" fill="#1A1A1A"/>
          <circle cx="150" cy="84" r="15" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="4.5"/>
          <circle cx="150" cy="86" r="5" fill="#1A1A1A"/>
          <ellipse cx="130" cy="112" rx="12" ry="14" fill="#D96248" stroke="#1A1A1A" stroke-width="4.5"/>
          <path d="M174,56 Q188,74 174,84 Q160,74 174,56 Z" fill="#8DB4E2" stroke="#1A1A1A" stroke-width="3.5"/>
        </g>
      </svg>`;
  }

  function buildBuilder(p) {
    return `
      <svg viewBox="0 0 260 330" width="260" height="330" aria-label="Builder character">
        <ellipse cx="130" cy="308" rx="54" ry="13" fill="rgba(0,0,0,0.42)"/>
        <g id="${p}-legs">
          <line id="${p}-leg-l" x1="110" y1="222" x2="96" y2="300" stroke="#1A1A1A" stroke-width="11" stroke-linecap="round"/>
          <line id="${p}-leg-r" x1="150" y1="222" x2="164" y2="300" stroke="#1A1A1A" stroke-width="11" stroke-linecap="round"/>
          <ellipse cx="92" cy="302" rx="13" ry="7" fill="#3B2B22" stroke="#1A1A1A" stroke-width="4"/>
          <ellipse cx="168" cy="302" rx="13" ry="7" fill="#3B2B22" stroke="#1A1A1A" stroke-width="4"/>
        </g>
        <path id="${p}-arm-l" d="M88,154 Q52,174 48,205" fill="none" stroke="#1A1A1A" stroke-width="11" stroke-linecap="round"/>
        <path id="${p}-arm-r" d="M172,154 Q208,174 212,205" fill="none" stroke="#1A1A1A" stroke-width="11" stroke-linecap="round"/>
        <!-- Amber safety vest torso -->
        <rect x="86" y="136" width="88" height="94" rx="24" fill="#E8A84C" stroke="#1A1A1A" stroke-width="7"/>
        <rect x="94" y="182" width="72" height="12" fill="#F5F5F5" opacity="0.65"/>
        <path d="M150,138 L168,138 Q174,138 174,158 L174,210 Q174,228 156,228 L142,228 Q154,185 150,138 Z" fill="rgba(80,40,10,0.18)"/>
        <!-- Head -->
        <circle id="${p}-head" cx="130" cy="84" r="54" fill="#F5F5F5" stroke="#1A1A1A" stroke-width="7"/>
        <!-- Hard hat -->
        <path d="M72,66 Q130,12 188,66 Z" fill="#D4A843" stroke="#1A1A1A" stroke-width="6" stroke-linejoin="round"/>
        <path d="M116,28 Q130,22 146,28 L140,62 L120,62 Z" fill="#F5D77A" opacity="0.7"/>
        <rect x="64" y="60" width="132" height="15" rx="7" fill="#E8A84C" stroke="#1A1A1A" stroke-width="5"/>
        <!-- Smug face -->
        <g id="${p}-face-smug">
          <path d="M96,72 L120,76" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M164,72 L140,76" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round"/>
          <ellipse cx="110" cy="88" rx="8" ry="9" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="4"/>
          <circle cx="108" cy="88" r="4" fill="#1A1A1A"/>
          <ellipse cx="148" cy="88" rx="8" ry="9" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="4"/>
          <circle cx="146" cy="88" r="4" fill="#1A1A1A"/>
          <path d="M110,110 Q130,124 152,108" fill="none" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round"/>
        </g>
        <!-- Shocked face -->
        <g id="${p}-face-shock" opacity="0">
          <circle cx="110" cy="88" r="15" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="4.5"/>
          <circle cx="110" cy="90" r="5" fill="#1A1A1A"/>
          <circle cx="150" cy="88" r="15" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="4.5"/>
          <circle cx="150" cy="90" r="5" fill="#1A1A1A"/>
          <ellipse cx="130" cy="116" rx="13" ry="15" fill="#D96248" stroke="#1A1A1A" stroke-width="4.5"/>
          <path d="M178,68 Q192,86 178,96 Q164,86 178,68 Z" fill="#8DB4E2" stroke="#1A1A1A" stroke-width="3.5"/>
        </g>
      </svg>`;
  }

  function buildFrostbite(p) {
    return `
      <svg viewBox="0 0 280 350" width="280" height="350" aria-label="Frostbite ice zombie">
        <ellipse cx="140" cy="326" rx="62" ry="15" fill="rgba(0,0,0,0.48)"/>
        <g id="${p}-legs">
          <line id="${p}-leg-l" x1="118" y1="238" x2="104" y2="318" stroke="#1A1A1A" stroke-width="12" stroke-linecap="round"/>
          <line id="${p}-leg-r" x1="162" y1="238" x2="176" y2="318" stroke="#1A1A1A" stroke-width="12" stroke-linecap="round"/>
        </g>
        <path id="${p}-arm-l" d="M92,165 L38,154" fill="none" stroke="#1A1A1A" stroke-width="12" stroke-linecap="round"/>
        <path id="${p}-arm-r" d="M188,165 L242,154" fill="none" stroke="#1A1A1A" stroke-width="12" stroke-linecap="round"/>
        <!-- Tattered dark icy coat -->
        <polygon points="90,148 190,148 198,255 170,240 150,258 128,240 104,258 84,242" fill="#2B3B75" stroke="#1A1A1A" stroke-width="7" stroke-linejoin="round"/>
        <polygon points="114,158 166,158 156,214 124,206" fill="#77AAA5" opacity="0.88"/>
        <!-- Ice shoulder spikes -->
        <polygon points="84,152 60,120 96,134 108,112 118,148" fill="#E6F4FA" stroke="#1A1A1A" stroke-width="4.5" stroke-linejoin="round"/>
        <!-- Head & frost crown -->
        <circle cx="140" cy="92" r="56" fill="#77AAA5" stroke="#1A1A1A" stroke-width="7"/>
        <polygon points="80,78 80,40 112,18 140,44 168,14 200,40 200,78 170,62 140,76 110,62" fill="#F0F8FF" stroke="#1A1A1A" stroke-width="6" stroke-linejoin="round"/>
        <!-- Glowing icy eyes -->
        <rect x="108" y="86" width="22" height="14" rx="4" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="4"/>
        <rect x="152" y="86" width="22" height="14" rx="4" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="4"/>
        <path d="M116,120 Q140,110 164,120" fill="none" stroke="#1A1A1A" stroke-width="5.5" stroke-linecap="round"/>
      </svg>`;
  }

  function mount(hostEl, kind, prefix) {
    if (!hostEl) return;
    if (kind === "friend") hostEl.innerHTML = buildFriend(prefix);
    else if (kind === "builder") hostEl.innerHTML = buildBuilder(prefix);
    else if (kind === "frostbite") hostEl.innerHTML = buildFrostbite(prefix);
  }

  global.MC2D = { mount };
})(window);

