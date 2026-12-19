/* Expressive 2D Dark-Brown Inked Square-Headed Characters for minecraft-creeper-accident */
(function (global) {
  "use strict";

  const INK = "#3B2316";

  function buildPig2D(p) {
    return `
      <svg viewBox="0 0 340 280" width="340" height="280" aria-label="Cute blocky pink pig">
        <ellipse cx="170" cy="248" rx="92" ry="16" fill="rgba(25, 16, 10, 0.34)"/>
        <!-- Back & front stubby voxel legs -->
        <g id="${p}-legs">
          <rect x="92" y="188" width="28" height="54" rx="5" fill="#F284A5" stroke="${INK}" stroke-width="7"/>
          <rect x="214" y="188" width="28" height="54" rx="5" fill="#F284A5" stroke="${INK}" stroke-width="7"/>
          <rect x="122" y="194" width="28" height="54" rx="5" fill="#FF9BB8" stroke="${INK}" stroke-width="7"/>
          <rect x="184" y="194" width="28" height="54" rx="5" fill="#FF9BB8" stroke="${INK}" stroke-width="7"/>
        </g>
        <!-- Chubby blocky pink body -->
        <rect x="78" y="106" width="176" height="98" rx="14" fill="#FF9BB8" stroke="${INK}" stroke-width="8"/>
        <rect x="88" y="114" width="154" height="24" rx="6" fill="rgba(255,255,255,0.28)"/>
        <rect x="82" y="172" width="168" height="28" rx="8" fill="rgba(42, 36, 92, 0.16)"/>
        <!-- Square pig head -->
        <g id="${p}-head">
          <rect x="188" y="58" width="112" height="104" rx="14" fill="#FFA8C2" stroke="${INK}" stroke-width="8"/>
          <rect x="268" y="64" width="26" height="92" rx="6" fill="rgba(42, 36, 92, 0.14)"/>
          <!-- Snout -->
          <rect x="228" y="102" width="54" height="36" rx="8" fill="#FF759F" stroke="${INK}" stroke-width="6"/>
          <circle cx="244" cy="120" r="5" fill="${INK}"/>
          <circle cx="266" cy="120" r="5" fill="${INK}"/>
          <!-- Deadpan dot eyes -->
          <circle cx="220" cy="90" r="6.5" fill="${INK}"/>
          <circle cx="276" cy="90" r="6.5" fill="${INK}"/>
          <!-- Thick expressive eyebrows: happy vs evil -->
          <g id="${p}-brows-happy">
            <rect x="206" y="72" width="24" height="7" rx="3.5" transform="rotate(-6 218 75)" fill="${INK}"/>
            <rect x="266" y="72" width="24" height="7" rx="3.5" transform="rotate(6 278 75)" fill="${INK}"/>
          </g>
          <g id="${p}-brows-evil" opacity="0">
            <rect x="205" y="70" width="28" height="9" rx="4" transform="rotate(24 219 74)" fill="${INK}"/>
            <rect x="263" y="70" width="28" height="9" rx="4" transform="rotate(-24 277 74)" fill="${INK}"/>
          </g>
          <!-- Carrot prop -->
          <g id="${p}-carrot">
            <polygon points="264,132 322,114 316,136" fill="#FF7B1A" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
            <path d="M316,120 L332,108 M318,125 L334,124" stroke="#3DB84A" stroke-width="6" stroke-linecap="round"/>
          </g>
        </g>
      </svg>`;
  }

  function buildTallCreeper(p) {
    return `
      <svg viewBox="0 0 280 460" width="280" height="460" aria-label="Tall vertical Pig-Creeper">
        <ellipse cx="140" cy="436" rx="68" ry="15" fill="rgba(18, 12, 8, 0.42)"/>
        <!-- Four stubby voxel legs -->
        <g id="${p}-legs">
          <rect id="${p}-leg-fl" x="80" y="346" width="42" height="84" rx="6" fill="#2BA84A" stroke="${INK}" stroke-width="8"/>
          <rect id="${p}-leg-fr" x="158" y="346" width="42" height="84" rx="6" fill="#2BA84A" stroke="${INK}" stroke-width="8"/>
        </g>
        <!-- Tall skinny vertical torso -->
        <g id="${p}-body">
          <rect x="92" y="168" width="96" height="186" rx="10" fill="#39FF5A" stroke="${INK}" stroke-width="8"/>
          <!-- Mottled camo blocks -->
          <rect x="104" y="190" width="26" height="26" fill="#26C942" opacity="0.75"/>
          <rect x="144" y="232" width="30" height="32" fill="#1FA336" opacity="0.75"/>
          <rect x="110" y="286" width="34" height="28" fill="#8DFF9E" opacity="0.55"/>
        </g>
        <!-- Square Creeper head -->
        <g id="${p}-head">
          <rect x="78" y="44" width="124" height="124" rx="12" fill="#39FF5A" stroke="${INK}" stroke-width="8"/>
          <rect x="90" y="56" width="28" height="24" fill="#26C942" opacity="0.65"/>
          <rect x="160" y="120" width="26" height="24" fill="#1FA336" opacity="0.65"/>
          <!-- Classic Creeper eyes + thick angry/sneaky brows -->
          <rect x="98" y="78" width="26" height="26" fill="${INK}"/>
          <rect x="156" y="78" width="26" height="26" fill="${INK}"/>
          <rect x="124" y="104" width="32" height="18" fill="${INK}"/>
          <rect x="112" y="118" width="56" height="22" fill="${INK}"/>
          <rect x="112" y="138" width="16" height="14" fill="${INK}"/>
          <rect x="152" y="138" width="16" height="14" fill="${INK}"/>
          <!-- Thick expressive eyebrows -->
          <rect id="${p}-brow-l" x="92" y="64" width="36" height="10" rx="4" transform="rotate(14 110 69)" fill="${INK}"/>
          <rect id="${p}-brow-r" x="152" y="64" width="36" height="10" rx="4" transform="rotate(-14 170 69)" fill="${INK}"/>
        </g>
        <!-- White priming flash overlay -->
        <g id="${p}-flash" opacity="0">
          <rect x="80" y="346" width="42" height="84" rx="6" fill="#FFFFFF" stroke="${INK}" stroke-width="6"/>
          <rect x="158" y="346" width="42" height="84" rx="6" fill="#FFFFFF" stroke="${INK}" stroke-width="6"/>
          <rect x="92" y="168" width="96" height="186" rx="10" fill="#FFFFFF" stroke="${INK}" stroke-width="6"/>
          <rect x="78" y="44" width="124" height="124" rx="12" fill="#FFFFFF" stroke="${INK}" stroke-width="6"/>
        </g>
      </svg>`;
  }

  function buildMarkus(p) {
    return `
      <svg viewBox="0 0 280 340" width="280" height="340" aria-label="Markus in black fedora">
        <ellipse cx="140" cy="322" rx="56" ry="12" fill="rgba(18, 12, 8, 0.36)"/>
        <!-- Thin stick-voxel limbs -->
        <line id="${p}-leg-l" x1="118" y1="244" x2="108" y2="316" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <line id="${p}-leg-r" x1="162" y1="244" x2="172" y2="316" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <path id="${p}-arm-l" d="M98,176 Q58,196 52,228" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <path id="${p}-arm-r" d="M182,176 Q222,196 228,228" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <!-- Torso -->
        <rect x="94" y="164" width="92" height="86" rx="16" fill="#323846" stroke="${INK}" stroke-width="8"/>
        <rect x="152" y="168" width="28" height="78" rx="6" fill="rgba(20, 18, 46, 0.22)"/>
        <!-- White square head -->
        <rect x="74" y="48" width="132" height="122" rx="14" fill="#F7F3EB" stroke="${INK}" stroke-width="8"/>
        <rect x="174" y="54" width="26" height="110" rx="6" fill="rgba(42, 36, 92, 0.14)"/>
        <!-- Black fedora -->
        <g id="${p}-fedora">
          <rect x="48" y="44" width="184" height="18" rx="8" fill="#1D1E26" stroke="${INK}" stroke-width="7"/>
          <path d="M80,46 L94,10 L186,10 L200,46 Z" fill="#1D1E26" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
          <rect x="84" y="34" width="112" height="10" fill="#4E5669"/>
        </g>
        <!-- Tired eyebags + deadpan dot/line eyes -->
        <path d="M98,116 Q112,124 126,116" fill="none" stroke="#9B93A8" stroke-width="4" stroke-linecap="round"/>
        <path d="M154,116 Q168,124 182,116" fill="none" stroke="#9B93A8" stroke-width="4" stroke-linecap="round"/>
        <circle cx="112" cy="102" r="7" fill="${INK}"/>
        <circle cx="168" cy="102" r="7" fill="${INK}"/>
        <!-- Thick expressive eyebrows -->
        <rect id="${p}-brow-l" x="96" y="82" width="32" height="9" rx="4" fill="${INK}"/>
        <rect id="${p}-brow-r" x="152" y="82" width="32" height="9" rx="4" fill="${INK}"/>
        <!-- Mouth (only animates on quoted line) -->
        <line id="${p}-mouth-closed" x1="126" y1="142" x2="154" y2="142" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
        <ellipse id="${p}-mouth-open" cx="140" cy="142" rx="12" ry="9" fill="#C94A38" stroke="${INK}" stroke-width="5" opacity="0"/>
        <!-- Sweat drop -->
        <path id="${p}-sweat" d="M196,84 Q206,102 196,112 Q186,102 196,84 Z" fill="#5CE1E6" stroke="${INK}" stroke-width="4" opacity="0"/>
      </svg>`;
  }

  function buildSteve(p) {
    return `
      <svg viewBox="0 0 280 340" width="280" height="340" aria-label="Square-headed Steve in cyan tunic">
        <ellipse cx="140" cy="322" rx="56" ry="12" fill="rgba(18, 12, 8, 0.36)"/>
        <!-- Thin stick-voxel limbs -->
        <line id="${p}-leg-l" x1="118" y1="244" x2="108" y2="316" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <line id="${p}-leg-r" x1="162" y1="244" x2="172" y2="316" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <path id="${p}-arm-l" d="M98,176 Q58,196 52,226" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <path id="${p}-arm-r" d="M182,176 Q226,158 242,188" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <!-- Cyan Tunic -->
        <rect x="94" y="164" width="92" height="86" rx="14" fill="#18B6C8" stroke="${INK}" stroke-width="8"/>
        <rect x="152" y="168" width="28" height="78" rx="6" fill="rgba(30, 26, 74, 0.20)"/>
        <rect x="128" y="164" width="24" height="20" fill="#118E9C"/>
        <!-- Square Head (switches from calm tan to rage-purple #6D2B8C) -->
        <rect id="${p}-head-normal" x="76" y="46" width="128" height="122" rx="14" fill="#F2D2B6" stroke="${INK}" stroke-width="8"/>
        <rect x="172" y="52" width="26" height="110" rx="6" fill="rgba(42, 36, 92, 0.14)"/>
        <rect id="${p}-head-rage" x="76" y="46" width="128" height="122" rx="14" fill="#6D2B8C" stroke="${INK}" stroke-width="8" opacity="0"/>
        <!-- Blocky brown hair -->
        <path d="M76,82 L76,48 Q76,46 90,46 L190,46 Q204,46 204,60 L204,82 L184,82 L184,68 L96,68 L96,82 Z" fill="#5B3724" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
        <!-- Calm Proud Face -->
        <g id="${p}-face-proud">
          <circle cx="114" cy="102" r="7" fill="${INK}"/>
          <circle cx="166" cy="102" r="7" fill="${INK}"/>
          <rect x="98" y="84" width="30" height="8" rx="4" fill="${INK}"/>
          <rect x="152" y="84" width="30" height="8" rx="4" fill="${INK}"/>
          <path d="M124,136 Q140,148 156,136" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
        </g>
        <!-- Rage-Purple Panic Face + Ear Steam -->
        <g id="${p}-face-panic" opacity="0">
          <circle cx="114" cy="104" r="16" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
          <circle cx="114" cy="104" r="5" fill="${INK}"/>
          <circle cx="166" cy="104" r="16" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
          <circle cx="166" cy="104" r="5" fill="${INK}"/>
          <rect x="94" y="72" width="34" height="10" rx="4" transform="rotate(-18 111 77)" fill="${INK}"/>
          <rect x="152" y="72" width="34" height="10" rx="4" transform="rotate(18 169 77)" fill="${INK}"/>
          <ellipse cx="140" cy="142" rx="18" ry="13" fill="#2A0E38" stroke="${INK}" stroke-width="5"/>
          <!-- Cartoon ear steam puffs -->
          <g id="${p}-steam">
            <circle cx="54" cy="96" r="16" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>
            <circle cx="32" cy="80" r="12" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>
            <circle cx="226" cy="96" r="16" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>
            <circle cx="248" cy="80" r="12" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>
          </g>
        </g>
      </svg>`;
  }

  function buildTallPinkPig(p) {
    return `
      <svg viewBox="0 0 280 460" width="280" height="460" aria-label="Tall vertical glitched pink pig">
        <ellipse cx="140" cy="436" rx="68" ry="15" fill="rgba(18, 12, 8, 0.38)"/>
        <!-- Four stubby voxel legs -->
        <g id="${p}-legs">
          <rect x="80" y="346" width="42" height="84" rx="6" fill="#F284A5" stroke="${INK}" stroke-width="8"/>
          <rect x="158" y="346" width="42" height="84" rx="6" fill="#F284A5" stroke="${INK}" stroke-width="8"/>
        </g>
        <!-- Tall skinny vertical pink torso -->
        <g id="${p}-torso">
          <rect x="92" y="168" width="96" height="186" rx="10" fill="#FF9BB8" stroke="${INK}" stroke-width="8"/>
          <rect x="100" y="176" width="22" height="168" rx="4" fill="rgba(255,255,255,0.22)"/>
        </g>
        <!-- Square pink head -->
        <g id="${p}-head">
          <rect x="78" y="44" width="124" height="124" rx="12" fill="#FFA8C2" stroke="${INK}" stroke-width="8"/>
          <!-- Snout -->
          <rect x="114" y="100" width="52" height="34" rx="7" fill="#FF759F" stroke="${INK}" stroke-width="6"/>
          <circle cx="129" cy="117" r="4.5" fill="${INK}"/>
          <circle cx="151" cy="117" r="4.5" fill="${INK}"/>
          <!-- Deadpan dot eyes -->
          <circle cx="106" cy="84" r="7" fill="${INK}"/>
          <circle cx="174" cy="84" r="7" fill="${INK}"/>
          <!-- Blink eyelids -->
          <rect id="${p}-blink-l" x="94" y="74" width="24" height="20" rx="4" fill="#FFA8C2" opacity="0"/>
          <rect id="${p}-blink-r" x="162" y="74" width="24" height="20" rx="4" fill="#FFA8C2" opacity="0"/>
          <!-- Confused thick eyebrows -->
          <rect id="${p}-brow-l" x="92" y="62" width="32" height="9" rx="4" transform="rotate(-12 108 66)" fill="${INK}"/>
          <rect id="${p}-brow-r" x="156" y="66" width="32" height="9" rx="4" transform="rotate(6 172 70)" fill="${INK}"/>
          <!-- Confused upside-down frown -->
          <path d="M122,152 Q140,138 158,152" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
        </g>
      </svg>`;
  }

  function buildSteveSoot(p) {
    return `
      <svg viewBox="0 0 280 340" width="280" height="340" aria-label="Soot-covered stunned Steve">
        <ellipse cx="140" cy="322" rx="56" ry="12" fill="rgba(18, 12, 8, 0.36)"/>
        <line x1="118" y1="244" x2="108" y2="316" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <line x1="162" y1="244" x2="172" y2="316" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <path d="M98,176 Q66,204 70,236" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <path d="M182,176 Q214,204 210,236" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <rect x="94" y="164" width="92" height="86" rx="14" fill="#18B6C8" stroke="${INK}" stroke-width="8"/>
        <rect x="96" y="166" width="88" height="82" rx="12" fill="rgba(32,28,34,0.52)"/>
        <!-- Soot-covered head -->
        <rect x="76" y="46" width="128" height="122" rx="14" fill="#4A444C" stroke="${INK}" stroke-width="8"/>
        <path d="M76,82 L76,48 Q76,46 90,46 L190,46 Q204,46 204,60 L204,82 L184,82 L184,68 L96,68 L96,82 Z" fill="#2A2428" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
        <!-- Wide stunned deadpan eyes -->
        <circle cx="114" cy="102" r="14" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
        <circle cx="114" cy="102" r="4.5" fill="${INK}"/>
        <circle cx="166" cy="102" r="14" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
        <circle cx="166" cy="102" r="4.5" fill="${INK}"/>
        <rect x="96" y="78" width="32" height="8" rx="4" fill="${INK}"/>
        <rect x="152" y="78" width="32" height="8" rx="4" fill="${INK}"/>
        <line x1="124" y1="140" x2="156" y2="140" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
        <!-- Tiny pink pig snout landed on Steve's head (animated separately) -->
        <g id="${p}-snout" transform="translate(113, -18)">
          <rect x="0" y="0" width="54" height="36" rx="8" fill="#FF759F" stroke="${INK}" stroke-width="6"/>
          <circle cx="16" cy="18" r="5" fill="${INK}"/>
          <circle cx="38" cy="18" r="5" fill="${INK}"/>
        </g>
      </svg>`;
  }

  global.MCChars = {
    INK,
    buildPig2D,
    buildTallCreeper,
    buildTallPinkPig,
    buildMarkus,
    buildSteve,
    buildSteveSoot,
  };
})(window);
