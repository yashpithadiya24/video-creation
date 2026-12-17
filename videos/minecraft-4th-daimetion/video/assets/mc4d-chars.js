/* Expressive 2D Cel-Shaded Overlay Characters for minecraft-4th-daimetion */
(function (global) {
  "use strict";

  function buildExplorer(p) {
    return `
      <svg viewBox="0 0 260 330" width="260" height="330" aria-label="Explorer character">
        <ellipse cx="130" cy="308" rx="54" ry="13" fill="rgba(0,0,0,0.44)"/>
        <g id="${p}-legs">
          <line id="${p}-leg-l" x1="110" y1="222" x2="96" y2="300" stroke="#1A1A1A" stroke-width="11" stroke-linecap="round"/>
          <line id="${p}-leg-r" x1="150" y1="222" x2="164" y2="300" stroke="#1A1A1A" stroke-width="11" stroke-linecap="round"/>
          <ellipse cx="92" cy="302" rx="14" ry="7.5" fill="#2A3242" stroke="#1A1A1A" stroke-width="4"/>
          <ellipse cx="168" cy="302" rx="14" ry="7.5" fill="#2A3242" stroke="#1A1A1A" stroke-width="4"/>
        </g>
        <path id="${p}-arm-l" d="M88,154 Q52,174 48,205" fill="none" stroke="#1A1A1A" stroke-width="11" stroke-linecap="round"/>
        <path id="${p}-arm-r" d="M172,154 Q208,174 212,205" fill="none" stroke="#1A1A1A" stroke-width="11" stroke-linecap="round"/>

        <!-- Teal Explorer Hoodie -->
        <rect x="86" y="136" width="88" height="94" rx="24" fill="#189A82" stroke="#1A1A1A" stroke-width="7"/>
        <path d="M150,138 L168,138 Q174,138 174,158 L174,210 Q174,228 156,228 L142,228 Q154,185 150,138 Z" fill="rgba(16,32,48,0.22)"/>
        <path d="M110,138 L130,164 L150,138" fill="#F5F5F5" stroke="#1A1A1A" stroke-width="4" stroke-linejoin="round"/>

        <!-- Head -->
        <circle cx="130" cy="82" r="54" fill="#F5F5F5" stroke="#1A1A1A" stroke-width="7"/>
        <path d="M164,42 A52,52 0 0,1 134,134 A46,50 0 0,0 164,42 Z" fill="rgba(140,160,185,0.28)"/>
        <!-- Spiky brown hair -->
        <path d="M78,62 Q100,14 158,26 Q178,34 184,62 Q148,44 128,54 Q102,44 78,62 Z" fill="#5A3A24" stroke="#1A1A1A" stroke-width="5" stroke-linejoin="round"/>

        <!-- Calm / Curious face -->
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

        <!-- Amazed / Shocked face -->
        <g id="${p}-face-amazed" opacity="0">
          <path d="M96,60 Q110,50 122,58" fill="none" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M138,58 Q150,50 164,60" fill="none" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="110" cy="84" r="14" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="4.5"/>
          <circle cx="110" cy="85" r="5" fill="#1A1A1A"/>
          <circle cx="113" cy="82" r="2" fill="#FFFFFF"/>
          <circle cx="150" cy="84" r="14" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="4.5"/>
          <circle cx="150" cy="85" r="5" fill="#1A1A1A"/>
          <circle cx="153" cy="82" r="2" fill="#FFFFFF"/>
          <ellipse cx="130" cy="112" rx="11" ry="13" fill="#D96248" stroke="#1A1A1A" stroke-width="4.5"/>
        </g>

        <!-- Optional Held Props -->
        <g id="${p}-prop-torch" opacity="0">
          <rect x="206" y="138" width="12" height="58" rx="3" fill="#7A5230" stroke="#1A1A1A" stroke-width="4"/>
          <polygon points="200,138 212,112 224,138" fill="#FFB833" stroke="#1A1A1A" stroke-width="3.5"/>
          <circle cx="212" cy="126" r="22" fill="rgba(255,210,100,0.35)"/>
        </g>
        <g id="${p}-prop-flint-eye" opacity="0">
          <!-- Left hand Flint & Steel -->
          <polygon points="34,195 54,185 60,205 42,216" fill="#9AA4B2" stroke="#1A1A1A" stroke-width="4"/>
          <circle cx="48" cy="196" r="5" fill="#FF7B42"/>
          <!-- Right hand Eye of Ender -->
          <circle cx="214" cy="192" r="16" fill="#14D8C4" stroke="#1A1A1A" stroke-width="4"/>
          <ellipse cx="214" cy="192" rx="4" ry="11" fill="#0B2E2E"/>
        </g>
        <g id="${p}-prop-crystal" opacity="0">
          <rect x="188" y="166" width="44" height="44" rx="7" fill="#7FFFD4" stroke="#1A1A1A" stroke-width="4.5"/>
          <rect x="196" y="174" width="14" height="14" rx="3" fill="#FFFFFF" opacity="0.75"/>
        </g>
      </svg>`;
  }

  function buildBlub(p) {
    return `
      <svg viewBox="0 0 280 280" width="280" height="280" aria-label="The Blub squeaky blue rabbit">
        <ellipse cx="140" cy="248" rx="64" ry="14" fill="rgba(0,0,0,0.36)"/>
        <!-- Soft glowing blue aura -->
        <circle cx="140" cy="156" r="96" fill="rgba(56, 246, 255, 0.22)"/>
        <!-- Floppy bunny-cube ears -->
        <g id="${p}-ears">
          <rect x="78" y="24" width="32" height="74" rx="16" transform="rotate(-12 94 61)" fill="#38BDF8" stroke="#1A1A1A" stroke-width="6"/>
          <rect x="86" y="38" width="15" height="46" rx="7" transform="rotate(-12 94 61)" fill="#BAE6FD"/>
          <rect x="170" y="24" width="32" height="74" rx="16" transform="rotate(12 186 61)" fill="#38BDF8" stroke="#1A1A1A" stroke-width="6"/>
          <rect x="179" y="38" width="15" height="46" rx="7" transform="rotate(12 186 61)" fill="#BAE6FD"/>
        </g>
        <!-- Tiny feet -->
        <ellipse cx="104" cy="238" rx="20" ry="11" fill="#0EA5E9" stroke="#1A1A1A" stroke-width="5"/>
        <ellipse cx="176" cy="238" rx="20" ry="11" fill="#0EA5E9" stroke="#1A1A1A" stroke-width="5"/>
        <!-- Chubby rounded cube body -->
        <rect x="64" y="84" width="152" height="148" rx="44" fill="#38BDF8" stroke="#1A1A1A" stroke-width="7"/>
        <rect x="92" y="156" width="96" height="62" rx="28" fill="#E0F7FF" opacity="0.78"/>
        <!-- Glossy highlight -->
        <ellipse cx="96" cy="112" rx="18" ry="9" transform="rotate(-20 96 112)" fill="rgba(255,255,255,0.65)"/>
        <!-- Big cute eyes & blush -->
        <circle cx="108" cy="138" r="16" fill="#1A1A1A"/>
        <circle cx="113" cy="132" r="5.5" fill="#FFFFFF"/>
        <circle cx="104" cy="144" r="2.5" fill="#FFFFFF"/>
        <circle cx="172" cy="138" r="16" fill="#1A1A1A"/>
        <circle cx="177" cy="132" r="5.5" fill="#FFFFFF"/>
        <circle cx="168" cy="144" r="2.5" fill="#FFFFFF"/>
        <ellipse cx="88" cy="158" rx="10" ry="6" fill="#FF79B0" opacity="0.8"/>
        <ellipse cx="192" cy="158" rx="10" ry="6" fill="#FF79B0" opacity="0.8"/>
        <path d="M128,154 Q134,164 140,154 Q146,164 152,154" fill="none" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round"/>
      </svg>`;
  }

  function buildBossSilhouette(p) {
    return `
      <svg viewBox="0 0 300 320" width="300" height="320" aria-label="Dark horned boss silhouette">
        <circle cx="150" cy="160" r="118" fill="rgba(255, 65, 45, 0.16)"/>
        <!-- Giant curved horns -->
        <path d="M96,95 Q52,44 38,16 Q88,24 114,76 Z" fill="#111622" stroke="#FF4D2E" stroke-width="4"/>
        <path d="M204,95 Q248,44 262,16 Q212,24 186,76 Z" fill="#111622" stroke="#FF4D2E" stroke-width="4"/>
        <!-- Broad spiked body & head -->
        <polygon points="72,140 100,80 200,80 228,140 264,210 218,248 192,292 108,292 82,248 36,210" fill="#0B0E17" stroke="#FF4D2E" stroke-width="5" stroke-linejoin="round"/>
        <!-- Glowing intimidating eyes -->
        <polygon points="104,132 134,142 112,152" fill="#FF4D2E"/>
        <polygon points="196,132 166,142 188,152" fill="#FF4D2E"/>
        <path d="M122,188 L138,176 L150,188 L162,176 L178,188" fill="none" stroke="#FF4D2E" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  }

  function buildRabbitSilhouette(p) {
    return `
      <svg viewBox="0 0 260 260" width="260" height="260" aria-label="Tiny glowing rabbit silhouette">
        <circle cx="130" cy="142" r="88" fill="rgba(56, 246, 255, 0.28)"/>
        <rect x="78" y="34" width="28" height="66" rx="14" transform="rotate(-10 92 67)" fill="#38F6FF" stroke="#111111" stroke-width="5"/>
        <rect x="154" y="34" width="28" height="66" rx="14" transform="rotate(10 168 67)" fill="#38F6FF" stroke="#111111" stroke-width="5"/>
        <rect x="66" y="88" width="128" height="122" rx="38" fill="#38F6FF" stroke="#111111" stroke-width="6"/>
        <text x="130" y="168" text-anchor="middle" font-family="Inter, sans-serif" font-weight="900" font-size="68" fill="#111111">?</text>
      </svg>`;
  }

  function mount(hostEl, kind, prefix) {
    if (!hostEl) return;
    if (kind === "explorer") hostEl.innerHTML = buildExplorer(prefix);
    else if (kind === "blub") hostEl.innerHTML = buildBlub(prefix);
    else if (kind === "boss_shadow") hostEl.innerHTML = buildBossSilhouette(prefix);
    else if (kind === "rabbit_shadow") hostEl.innerHTML = buildRabbitSilhouette(prefix);
  }

  global.MC4DChars = { mount };
})(window);
