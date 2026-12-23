/* Locked 2D Inked Character Rigs for enderman-reversed-voice
 * Exact spec from style/characters.json (#1A1A1A ink outline, dot eyes, thick brows, stick-voxel limbs).
 * Mouth rule: animate ONLY on quoted lines (or scripted Enderman screech jaw). Zero text on props.
 */
(function (global) {
  "use strict";

  const INK = "#1A1A1A";
  const PURPLE = "#A855F7";
  const PURPLE_GLOW = "#E9D5FF";
  const RAGE = "#6D2B8C";

  function buildEnderman2D(p) {
    return `
      <svg viewBox="0 0 360 660" width="360" height="660" aria-label="Tall 2D Enderman with glowing purple eyes">
        <defs>
          <filter id="${p}-eye-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <!-- Ground shadow -->
        <ellipse cx="180" cy="632" rx="68" ry="16" fill="rgba(10, 8, 22, 0.45)"/>

        <!-- Extra-long stick-voxel legs -->
        <g id="${p}-legs">
          <rect x="148" y="346" width="22" height="284" rx="5" fill="#0D0D14" stroke="${INK}" stroke-width="5"/>
          <rect x="190" y="346" width="22" height="284" rx="5" fill="#0D0D14" stroke="${INK}" stroke-width="5"/>
          <!-- Purple rim light on outer edges for dark-bg separation -->
          <line x1="150" y1="354" x2="150" y2="620" stroke="${PURPLE}" stroke-width="2.5" opacity="0.65"/>
          <line x1="210" y1="354" x2="210" y2="620" stroke="${PURPLE}" stroke-width="2.5" opacity="0.65"/>
        </g>

        <!-- Ultra-skinny black torso pillar -->
        <g id="${p}-torso">
          <rect x="140" y="182" width="80" height="170" rx="8" fill="#0D0D14" stroke="${INK}" stroke-width="6"/>
          <rect x="144" y="188" width="12" height="158" rx="4" fill="rgba(168,85,247,0.22)"/>
          <line x1="142" y1="188" x2="142" y2="346" stroke="#C084FC" stroke-width="2.8" opacity="0.72"/>
        </g>

        <!-- Extra-long arms (left & right independently animatable) -->
        <g id="${p}-arm-l" transform="translate(140, 198)">
          <rect x="-24" y="0" width="24" height="236" rx="6" fill="#0D0D14" stroke="${INK}" stroke-width="5"/>
          <line x1="-22" y1="8" x2="-22" y2="226" stroke="${PURPLE}" stroke-width="2.5" opacity="0.65"/>
        </g>
        <g id="${p}-arm-r" transform="translate(220, 198)">
          <rect x="0" y="0" width="24" height="236" rx="6" fill="#0D0D14" stroke="${INK}" stroke-width="5"/>
          <line x1="22" y1="8" x2="22" y2="226" stroke="${PURPLE}" stroke-width="2.5" opacity="0.65"/>
        </g>

        <!-- Optional cute grass-topped dirt block held like a gift -->
        <g id="${p}-gift-block" opacity="0" transform="translate(128, 326)">
          <rect x="0" y="0" width="104" height="104" rx="10" fill="#785236" stroke="${INK}" stroke-width="6"/>
          <path d="M0,10 Q0,0 10,0 L94,0 Q104,0 104,10 L104,34 L86,34 L80,44 L62,44 L54,32 L36,32 L28,44 L14,44 L0,30 Z" fill="#49B852" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
          <rect x="12" y="8" width="28" height="10" rx="4" fill="#8AF592" opacity="0.65"/>
          <rect x="20" y="60" width="12" height="12" fill="#5B3B25" opacity="0.8"/>
          <rect x="68" y="72" width="16" height="12" fill="#5B3B25" opacity="0.8"/>
        </g>

        <!-- Head group (supports jaw drop, rage-purple shift, ear steam, blink) -->
        <g id="${p}-head" transform="translate(0, 0)">
          <!-- Subtle outer aura for silhouette pop -->
          <rect x="108" y="42" width="144" height="142" rx="16" fill="none" stroke="${PURPLE}" stroke-width="6" opacity="0.55"/>

          <!-- Screech lower jaw (slides down prominently on screech/rage) -->
          <g id="${p}-jaw-open" opacity="0">
            <rect x="116" y="156" width="128" height="92" rx="12" fill="#0D0D14" stroke="${INK}" stroke-width="6"/>
            <rect x="128" y="138" width="104" height="82" rx="8" fill="#2A0944"/>
            <rect x="136" y="150" width="88" height="58" rx="6" fill="#C084FC" opacity="0.82"/>
            <rect x="148" y="170" width="64" height="22" rx="4" fill="#F5D0FE" opacity="0.72"/>
          </g>

          <!-- Main square Enderman skull -->
          <rect id="${p}-skull-normal" x="112" y="46" width="136" height="136" rx="14" fill="#0D0D14" stroke="${INK}" stroke-width="6"/>
          <rect id="${p}-skull-rage" x="112" y="46" width="136" height="136" rx="14" fill="${RAGE}" stroke="${INK}" stroke-width="6" opacity="0"/>
          <!-- Rim highlight -->
          <path d="M126,52 L234,52" stroke="#D8B4FE" stroke-width="3.5" stroke-linecap="round" opacity="0.72"/>
          <path d="M118,62 L118,166" stroke="${PURPLE}" stroke-width="3" stroke-linecap="round" opacity="0.68"/>

          <!-- Glowing neon-purple dot eyes -->
          <g id="${p}-eyes" filter="url(#${p}-eye-glow)">
            <rect x="126" y="102" width="38" height="18" rx="4" fill="#E879F9"/>
            <rect x="138" y="104" width="14" height="14" rx="3" fill="#FFFFFF"/>
            <rect x="196" y="102" width="38" height="18" rx="4" fill="#E879F9"/>
            <rect x="208" y="104" width="14" height="14" rx="3" fill="#FFFFFF"/>
          </g>

          <!-- Thick expressive eyebrows -->
          <rect id="${p}-brow-l" x="122" y="82" width="44" height="10" rx="5" fill="#C084FC"/>
          <rect id="${p}-brow-r" x="194" y="82" width="44" height="10" rx="5" fill="#C084FC"/>

          <!-- Awkward tiny smile (Shot 2 & 9) -->
          <path id="${p}-smile-awkward" d="M158,150 Q180,162 202,150" fill="none" stroke="${PURPLE_GLOW}" stroke-width="5.5" stroke-linecap="round" opacity="0"/>

          <!-- Cartoon blink eyelids -->
          <rect id="${p}-blink-l" x="124" y="98" width="42" height="24" rx="4" fill="#0D0D14" opacity="0"/>
          <rect id="${p}-blink-r" x="194" y="98" width="42" height="24" rx="4" fill="#0D0D14" opacity="0"/>

          <!-- Sweat drop -->
          <path id="${p}-sweat" d="M254,78 Q266,98 254,110 Q242,98 254,78 Z" fill="#64D2FF" stroke="${INK}" stroke-width="4" opacity="0"/>

          <!-- Cartoon rage ear steam puffs -->
          <g id="${p}-steam" opacity="0">
            <circle cx="84" cy="96" r="22" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
            <circle cx="56" cy="78" r="15" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>
            <circle cx="276" cy="96" r="22" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
            <circle cx="304" cy="78" r="15" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>
          </g>
        </g>
      </svg>`;
  }

  function buildC4182D(p) {
    return `
      <svg viewBox="0 0 320 380" width="320" height="380" aria-label="Sound designer C418 wearing oversized studio headphones">
        <ellipse cx="160" cy="360" rx="64" ry="13" fill="rgba(18, 12, 8, 0.36)"/>
        <!-- Thin stick-voxel legs -->
        <line id="${p}-leg-l" x1="136" y1="274" x2="124" y2="352" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <line id="${p}-leg-r" x1="184" y1="274" x2="196" y2="352" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <!-- Arms (drawn clearly beside hoodie so both read on dark desk shots) -->
        <path id="${p}-arm-l" d="M108,196 Q64,218 58,256" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
        <!-- Dark hoodie torso -->
        <rect x="108" y="184" width="104" height="96" rx="18" fill="#2E3440" stroke="${INK}" stroke-width="7"/>
        <path d="M142,186 L160,214 L178,186" fill="none" stroke="#1E232B" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="150" y1="202" x2="150" y2="232" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/>
        <line x1="170" y1="202" x2="170" y2="232" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/>
        <rect x="176" y="190" width="30" height="84" rx="8" fill="rgba(15, 23, 42, 0.25)"/>

        <!-- Rounded square white head -->
        <g id="${p}-head">
          <rect x="92" y="64" width="136" height="124" rx="18" fill="#F5F5F5" stroke="${INK}" stroke-width="7"/>
          <rect x="194" y="70" width="28" height="112" rx="6" fill="rgba(42, 36, 92, 0.12)"/>

          <!-- Oversized studio headphones (high arch encloses top skull corners cleanly) -->
          <path d="M78,130 C78,14 242,14 242,130" fill="none" stroke="#1F2937" stroke-width="20" stroke-linecap="round"/>
          <path d="M78,130 C78,14 242,14 242,130" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" opacity="0.72"/>
          <path d="M108,52 C136,34 184,34 212,52" fill="none" stroke="#475569" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
          <!-- Ear cups -->
          <rect x="60" y="96" width="36" height="64" rx="12" fill="#334155" stroke="${INK}" stroke-width="6"/>
          <rect x="68" y="108" width="14" height="40" rx="5" fill="#A855F7"/>
          <rect x="224" y="96" width="36" height="64" rx="12" fill="#334155" stroke="${INK}" stroke-width="6"/>
          <rect x="238" y="108" width="14" height="40" rx="5" fill="#A855F7"/>

          <!-- Dot eyes -->
          <circle cx="132" cy="118" r="7.5" fill="${INK}"/>
          <circle cx="188" cy="118" r="7.5" fill="${INK}"/>
          <!-- Thick expressive eyebrows -->
          <rect id="${p}-brow-l" x="114" y="96" width="36" height="10" rx="5" fill="${INK}"/>
          <rect id="${p}-brow-r" x="170" y="96" width="36" height="10" rx="5" fill="${INK}"/>

          <!-- Mouth: closed default; open ONLY on quoted line -->
          <line id="${p}-mouth-closed" x1="146" y1="158" x2="174" y2="158" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
          <ellipse id="${p}-mouth-open" cx="160" cy="158" rx="14" ry="10" fill="#B9382C" stroke="${INK}" stroke-width="5" opacity="0"/>
        </g>
        <!-- Right arm rendered in front so chin-tap / lever-grab always reads clearly -->
        <path id="${p}-arm-r" d="M212,202 Q252,196 242,158" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
        <circle id="${p}-hand-r" cx="242" cy="158" r="9" fill="#F5F5F5" stroke="${INK}" stroke-width="4" opacity="0"/>
      </svg>`;
  }

  function buildSteve2D(p) {
    return `
      <svg viewBox="0 0 300 370" width="300" height="370" aria-label="Steve in cyan tunic">
        <ellipse cx="150" cy="348" rx="58" ry="13" fill="rgba(18, 12, 8, 0.36)"/>
        <!-- Thin stick-voxel legs -->
        <line id="${p}-leg-l" x1="126" y1="262" x2="112" y2="342" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <line id="${p}-leg-r" x1="174" y1="262" x2="188" y2="342" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
        <!-- Arms (front layer so flailing panic poses never disappear behind torso/head) -->
        <path id="${p}-arm-l" d="M104,192 Q58,208 48,248" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
        <path id="${p}-arm-r" d="M196,192 Q242,208 252,248" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
        <!-- Cyan tunic (#18A8B8 from characters.json) -->
        <rect x="102" y="176" width="96" height="92" rx="15" fill="#18A8B8" stroke="${INK}" stroke-width="7"/>
        <rect x="164" y="182" width="28" height="80" rx="6" fill="rgba(22, 28, 60, 0.22)"/>
        <rect x="136" y="176" width="28" height="22" fill="#0E7C88"/>
        <!-- Square head (#F5F5F5 per characters.json) -->
        <g id="${p}-head">
          <rect x="84" y="54" width="132" height="126" rx="15" fill="#F5F5F5" stroke="${INK}" stroke-width="7"/>
          <rect x="184" y="60" width="26" height="114" rx="6" fill="rgba(42, 36, 92, 0.12)"/>
          <!-- Blocky square hair cap -->
          <path d="M84,92 L84,56 Q84,54 98,54 L202,54 Q216,54 216,68 L216,92 L194,92 L194,76 L106,76 L106,92 Z" fill="#4A2E1B" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
          <!-- Calm/deadpan face -->
          <g id="${p}-face-calm">
            <circle cx="122" cy="112" r="7.5" fill="${INK}"/>
            <circle cx="178" cy="112" r="7.5" fill="${INK}"/>
            <rect x="106" y="92" width="32" height="9" rx="4.5" fill="${INK}"/>
            <rect x="162" y="92" width="32" height="9" rx="4.5" fill="${INK}"/>
            <line x1="136" y1="150" x2="164" y2="150" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
          </g>
          <!-- Shocked panic face (launched/bonked) -->
          <g id="${p}-face-panic" opacity="0">
            <circle cx="122" cy="112" r="16" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
            <circle cx="122" cy="112" r="5" fill="${INK}"/>
            <circle cx="178" cy="112" r="16" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
            <circle cx="178" cy="112" r="5" fill="${INK}"/>
            <rect x="104" y="80" width="34" height="9" rx="4" transform="rotate(-18 121 84)" fill="${INK}"/>
            <rect x="162" y="80" width="34" height="9" rx="4" transform="rotate(18 179 84)" fill="${INK}"/>
            <ellipse cx="150" cy="152" rx="16" ry="12" fill="#2A0E38" stroke="${INK}" stroke-width="5"/>
          </g>
          <!-- Sweat drop -->
          <path id="${p}-sweat" d="M224,90 Q236,108 224,120 Q212,108 224,90 Z" fill="#64D2FF" stroke="${INK}" stroke-width="4" opacity="0"/>
        </g>
      </svg>`;
  }

  global.MCEnderChars = {
    INK,
    buildEnderman2D,
    buildC4182D,
    buildSteve2D,
  };
})(window);
