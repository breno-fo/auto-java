<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  scrollY: { type: Number, default: 0 },
  temaEscuro: { type: Boolean, default: false },
})

// Ângulo acumulativo da roda celeste: cada alternância gira +180deg!
// Sol desce girando para a direita enquanto a Lua sobe girando pelo lado esquerdo (e vice-versa!)
const wheelAngle = ref(props.temaEscuro ? 180 : 0)

watch(
  () => props.temaEscuro,
  (novo, antigo) => {
    if (novo !== antigo) {
      wheelAngle.value += 180
    }
  }
)

// Progresso suave do scroll (0 no topo -> 1 ao passar para Categorias)
const scrollProgress = computed(() => Math.min(Math.max(props.scrollY / 680, 0), 1))

const celestialParallaxStyle = computed(() => {
  const drop = scrollProgress.value * 165
  return {
    transform: `translate3d(0, ${drop}px, 0)`,
    opacity: String(1 - scrollProgress.value * 0.35),
  }
})

const wheelStyle = computed(() => ({
  transform: `rotate(${wheelAngle.value}deg)`,
}))

const cloudsStyle = computed(() => ({
  transform: `translate3d(0, ${scrollProgress.value * 52}px, 0)`,
}))

const mountainsBackStyle = computed(() => ({
  transform: `translate3d(0, ${scrollProgress.value * 36}px, 0)`,
}))

const mountainsFrontStyle = computed(() => ({
  transform: `translate3d(0, ${scrollProgress.value * 18}px, 0)`,
}))

const duskOpacity = computed(() => scrollProgress.value * 0.24)
</script>

<template>
  <div class="desert-scene" :class="{ night: temaEscuro }" aria-hidden="true">
    <svg
      class="scene-svg"
      viewBox="0 0 1440 880"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <!-- Céu amanhecer luminoso e confortável -->
        <linearGradient id="azSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c9dff6" />
          <stop offset="38%" stop-color="#e1edfb" />
          <stop offset="74%" stop-color="#f7ead6" />
          <stop offset="100%" stop-color="#fadcb0" />
        </linearGradient>

        <!-- Céu noturno em azul suave (nunca preto chapado!) -->
        <linearGradient id="azNightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0b1a33" />
          <stop offset="45%" stop-color="#13294d" />
          <stop offset="82%" stop-color="#1b3763" />
          <stop offset="100%" stop-color="#224373" />
        </linearGradient>

        <!-- Halo lunar azul-prateado suave -->
        <radialGradient id="azMoonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f8fafc" stop-opacity="0.95" />
          <stop offset="35%" stop-color="#bae6fd" stop-opacity="0.52" />
          <stop offset="72%" stop-color="#38bdf8" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
        </radialGradient>

        <!-- Máscara do céu noturno sobre o deserto e montanhas (azul crepúsculo suave) -->
        <linearGradient id="nightDesertTint" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0c1d38" stop-opacity="0.56" />
          <stop offset="45%" stop-color="#102546" stop-opacity="0.62" />
          <stop offset="100%" stop-color="#12233d" stop-opacity="0.72" />
        </linearGradient>

        <!-- Sol central nascente -->
        <radialGradient id="azSun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fffef5" stop-opacity="0.98" />
          <stop offset="38%" stop-color="#fbbf24" stop-opacity="0.82" />
          <stop offset="70%" stop-color="#f59e0b" stop-opacity="0.28" />
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
        </radialGradient>

        <!-- Nuvens vívidas -->
        <linearGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="65%" stop-color="#f8fafc" />
          <stop offset="100%" stop-color="#f5ddc0" />
        </linearGradient>

        <linearGradient id="cloudGradCool" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="68%" stop-color="#edf3fa" />
          <stop offset="100%" stop-color="#d5e2f2" />
        </linearGradient>

        <!-- Montanhas distantes 100% opacas -->
        <linearGradient id="mtnFar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#9aa9b8" />
          <stop offset="100%" stop-color="#c5c3c0" />
        </linearGradient>

        <!-- Grande Mesa Central Monument Valley (eclipsa a base do sol ao rolar) -->
        <linearGradient id="centralMesaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ba8468" />
          <stop offset="50%" stop-color="#986759" />
          <stop offset="100%" stop-color="#76514d" />
        </linearGradient>

        <linearGradient id="centralMesaShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7a534c" />
          <stop offset="100%" stop-color="#5a3f43" />
        </linearGradient>

        <!-- Montanhas laterais com relevo 3D sólido -->
        <linearGradient id="mtnLitLeft" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e39e64" />
          <stop offset="55%" stop-color="#c47c55" />
          <stop offset="100%" stop-color="#a5644a" />
        </linearGradient>

        <linearGradient id="mtnShadeLeft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8b5a4e" />
          <stop offset="100%" stop-color="#684648" />
        </linearGradient>

        <linearGradient id="mtnLitRight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e5a166" />
          <stop offset="55%" stop-color="#c17a53" />
          <stop offset="100%" stop-color="#a16047" />
        </linearGradient>

        <linearGradient id="mtnShadeRight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#84554b" />
          <stop offset="100%" stop-color="#624346" />
        </linearGradient>

        <!-- Planície desértica quente e natural -->
        <linearGradient id="azDesert" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ebd5bc" />
          <stop offset="32%" stop-color="#efe1d2" />
          <stop offset="76%" stop-color="#f2ebe1" />
          <stop offset="100%" stop-color="#f5efe6" />
        </linearGradient>

        <linearGradient id="bankLeft" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#dfb895" />
          <stop offset="100%" stop-color="#cfa483" />
        </linearGradient>

        <linearGradient id="bankRight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#dfb895" />
          <stop offset="100%" stop-color="#cc9f7e" />
        </linearGradient>

        <!-- Asfalto da rodovia central -->
        <linearGradient id="azRoad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5a6c82" />
          <stop offset="28%" stop-color="#2c415c" />
          <stop offset="72%" stop-color="#192e49" />
          <stop offset="100%" stop-color="#0f2744" />
        </linearGradient>

        <linearGradient id="azShoulder" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d7b695" />
          <stop offset="100%" stop-color="#c9a88a" />
        </linearGradient>

        <linearGradient id="azHorizonBeam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#0f2744" stop-opacity="0.18" />
          <stop offset="28%" stop-color="#f59e0b" stop-opacity="0.85" />
          <stop offset="50%" stop-color="#fbbf24" />
          <stop offset="72%" stop-color="#f59e0b" stop-opacity="0.85" />
          <stop offset="100%" stop-color="#0f2744" stop-opacity="0.18" />
        </linearGradient>

        <linearGradient id="contrailLtoR" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0.85" />
        </linearGradient>

        <linearGradient id="contrailRtoL" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0.85" />
        </linearGradient>

        <radialGradient id="headlightGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef9c3" stop-opacity="0.95" />
          <stop offset="100%" stop-color="#fbbf24" stop-opacity="0" />
        </radialGradient>

        <radialGradient id="taillightGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ef4444" stop-opacity="0.95" />
          <stop offset="100%" stop-color="#ef4444" stop-opacity="0" />
        </radialGradient>

        <!-- Véu quente-crepúsculo quando o sol se esconde atrás da montanha -->
        <linearGradient id="duskTint" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d97706" stop-opacity="0.18" />
          <stop offset="55%" stop-color="#0f2744" stop-opacity="0.34" />
          <stop offset="100%" stop-color="#0f2744" stop-opacity="0.45" />
        </linearGradient>

        <clipPath id="belowHorizonClip">
          <rect x="0" y="382" width="1440" height="498" />
        </clipPath>

        <clipPath id="aboveHorizonClip">
          <rect x="0" y="0" width="1440" height="398" />
        </clipPath>

        <!-- Gradientes dos fachos de farol para a máscara retrorrefletiva -->
        <linearGradient id="retroBeamDown" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="1" />
          <stop offset="48%" stop-color="#ffffff" stop-opacity="0.92" />
          <stop offset="82%" stop-color="#ffffff" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
        </linearGradient>

        <linearGradient id="retroBeamUp" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="1" />
          <stop offset="48%" stop-color="#ffffff" stop-opacity="0.88" />
          <stop offset="82%" stop-color="#ffffff" stop-opacity="0.32" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
        </linearGradient>

        <linearGradient id="asphaltBeamDown" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fef9c3" stop-opacity="0.42" />
          <stop offset="45%" stop-color="#fde68a" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#fef08a" stop-opacity="0" />
        </linearGradient>

        <linearGradient id="asphaltBeamUp" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#fef9c3" stop-opacity="0.34" />
          <stop offset="45%" stop-color="#fde68a" stop-opacity="0.14" />
          <stop offset="100%" stop-color="#fef08a" stop-opacity="0" />
        </linearGradient>

        <!-- Brilho retrorrefletivo realista para faixas à noite -->
        <filter id="retroGlow" x="-40%" y="-10%" width="180%" height="120%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <!-- Faixas centrais ESTÁTICAS em perspectiva real (reutilizadas no dia e no brilho noturno) -->
        <g id="roadCenterDashes">
          <polygon points="719.4,386 720.6,386 720.7,392 719.3,392" />
          <polygon points="719.2,398 720.8,398 721.0,406 719.0,406" />
          <polygon points="719.0,414 721.0,414 721.2,424 718.8,424" />
          <polygon points="718.7,434 721.3,434 721.5,447 718.5,447" />
          <polygon points="718.4,460 721.6,460 721.9,476 718.1,476" />
          <polygon points="718.0,492 722.0,492 722.4,512 717.6,512" />
          <polygon points="717.5,532 722.5,532 723.0,556 717.0,556" />
          <polygon points="716.9,580 723.1,580 723.7,609 716.3,609" />
          <polygon points="716.2,638 723.8,638 724.5,672 715.5,672" />
          <polygon points="715.4,708 724.6,708 725.4,748 714.6,748" />
          <polygon points="714.5,792 725.5,792 726.5,840 713.5,840" />
        </g>

        <!-- Faixas laterais ESTÁTICAS em perspectiva -->
        <g id="roadEdgeLines">
          <line x1="712.5" y1="380" x2="444" y2="880" />
          <line x1="727.5" y1="380" x2="996" y2="880" />
        </g>

        <!-- Máscara dinâmica dos faróis: ilumina SOMENTE os trechos de faixa onde os faróis passam! -->
        <mask id="headlightRetroMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="880">
          <rect x="0" y="0" width="1440" height="880" fill="#000000" />
          <!-- Faróis dos carros vindo em direção à tela (projetam luz para frente/baixo) -->
          <g class="car-toward car-toward-1">
            <polygon points="-24,2 24,2 145,215 -145,215" fill="url(#retroBeamDown)" />
          </g>
          <g class="car-toward car-toward-2">
            <polygon points="-24,2 24,2 145,215 -145,215" fill="url(#retroBeamDown)" />
          </g>
          <g class="car-toward car-toward-3">
            <polygon points="-24,2 24,2 145,215 -145,215" fill="url(#retroBeamDown)" />
          </g>
          <!-- Faróis dos carros indo para o horizonte (projetam luz à frente/acima) -->
          <g class="car-away car-away-1">
            <polygon points="-22,-15 22,-15 128,-185 -128,-185" fill="url(#retroBeamUp)" />
          </g>
          <g class="car-away car-away-2">
            <polygon points="-22,-15 22,-15 128,-185 -128,-185" fill="url(#retroBeamUp)" />
          </g>
          <g class="car-away car-away-3">
            <polygon points="-22,-15 22,-15 128,-185 -128,-185" fill="url(#retroBeamUp)" />
          </g>
        </mask>
      </defs>

      <!-- 1. CÉU AMANHECER + TRANSIÇÃO SUAVE PARA CÉU NOTURNO AZUL SUAVE -->
      <rect x="0" y="0" width="1440" height="420" fill="url(#azSky)" />
      <rect x="0" y="0" width="1440" height="420" fill="url(#azNightSky)" class="night-sky-layer" />

      <!-- Estrelas suaves no céu noturno -->
      <g class="stars-layer">
        <circle cx="96" cy="64" r="1.6" fill="#e0f2fe" class="star-twinkle-1" />
        <circle cx="192" cy="96" r="1.2" fill="#f8fafc" class="star-twinkle-2" />
        <circle cx="288" cy="52" r="1.8" fill="#fef08a" class="star-twinkle-1" />
        <circle cx="384" cy="112" r="1.3" fill="#e0f2fe" class="star-twinkle-3" />
        <circle cx="472" cy="68" r="1.5" fill="#f8fafc" class="star-twinkle-2" />
        <circle cx="564" cy="48" r="1.2" fill="#bae6fd" class="star-twinkle-1" />
        <circle cx="886" cy="54" r="1.6" fill="#fef08a" class="star-twinkle-2" />
        <circle cx="968" cy="92" r="1.3" fill="#f8fafc" class="star-twinkle-1" />
        <circle cx="1052" cy="60" r="1.7" fill="#e0f2fe" class="star-twinkle-3" />
        <circle cx="1148" cy="118" r="1.2" fill="#f8fafc" class="star-twinkle-2" />
        <circle cx="1236" cy="56" r="1.8" fill="#bae6fd" class="star-twinkle-1" />
        <circle cx="1338" cy="84" r="1.4" fill="#fef08a" class="star-twinkle-3" />
        <circle cx="1394" cy="148" r="1.2" fill="#f8fafc" class="star-twinkle-2" />
        <circle cx="62" cy="158" r="1.3" fill="#bae6fd" class="star-twinkle-3" />
        <circle cx="430" cy="146" r="1.1" fill="#f8fafc" class="star-twinkle-1" />
        <circle cx="1012" cy="152" r="1.2" fill="#e0f2fe" class="star-twinkle-2" />
      </g>

      <!-- 2. NUVENS VÍVIDAS (somente parallax vertical no scroll) -->
      <g class="parallax-v" :style="cloudsStyle">
        <g class="cloud-drift-1">
          <path
            d="M42 128 C42 114 58 106 74 108 C84 84 118 76 144 90 C162 72 204 72 224 94 C244 88 272 98 276 116 C292 116 302 126 300 136 L44 136 Z"
            fill="url(#cloudGrad)"
            filter="drop-shadow(0 6px 12px rgba(15,39,68,0.06))"
          />
          <path d="M58 134 C110 129 220 128 292 134" stroke="rgba(245,158,11,0.22)" stroke-width="2" fill="none" />
        </g>
        <g class="cloud-drift-2">
          <path
            d="M320 166 C320 156 332 149 346 151 C356 135 384 130 404 142 C418 130 448 133 460 148 C474 146 490 154 490 166 Z"
            fill="url(#cloudGradCool)"
          />
        </g>
        <g class="cloud-drift-2">
          <path
            d="M1070 118 C1070 105 1086 98 1102 100 C1116 74 1156 68 1186 84 C1208 66 1254 68 1276 92 C1298 86 1324 96 1328 114 C1344 114 1354 122 1352 132 L1072 132 Z"
            fill="url(#cloudGrad)"
            filter="drop-shadow(0 6px 12px rgba(15,39,68,0.06))"
          />
        </g>
        <g class="cloud-drift-1">
          <path
            d="M908 158 C908 148 920 142 934 144 C946 128 974 124 994 136 C1012 128 1038 134 1046 150 C1058 150 1066 156 1064 164 L910 164 Z"
            fill="url(#cloudGradCool)"
          />
        </g>
        <g class="cloud-drift-3">
          <path
            d="M180 218 C180 210 192 204 206 206 C216 194 240 192 256 202 C268 196 290 202 294 218 Z"
            fill="url(#cloudGrad)"
            opacity="0.88"
          />
        </g>
      </g>

      <!-- Aviões passando ao fundo -->
      <g class="airplanes-layer">
        <g class="plane-ltr">
          <line x1="-130" y1="0" x2="-10" y2="0" stroke="url(#contrailLtoR)" stroke-width="2" stroke-linecap="round" />
          <line x1="-100" y1="2.5" x2="-10" y2="2.2" stroke="url(#contrailLtoR)" stroke-width="1.2" opacity="0.7" />
          <path
            d="M12 0 L2 -1.8 L-5 -9 L-8 -9 L-3 -1.6 L-11 -1.2 L-14 -4.5 L-16 -4.5 L-14 0 L-16 4.5 L-14 4.5 L-11 1.2 L-3 1.6 L-8 9 L-5 9 L2 1.8 Z"
            fill="#47607c"
          />
        </g>
        <g class="plane-rtl">
          <line x1="10" y1="0" x2="120" y2="0" stroke="url(#contrailRtoL)" stroke-width="1.6" stroke-linecap="round" />
          <path
            d="M-10 0 L-2 -1.5 L4 -7.5 L6.5 -7.5 L2.5 -1.3 L9 -1 L11.5 -3.8 L13 -3.8 L11.5 0 L13 3.8 L11.5 3.8 L9 1 L2.5 1.3 L6.5 7.5 L4 7.5 L-2 1.5 Z"
            fill="#5c7694"
          />
        </g>
      </g>

      <!-- 3. RODA CELESTE GIRATÓRIA: SOL DESCE GIRANDO ENQUANTO A LUA SOBE PELO LADO OPOSTO! -->
      <g clip-path="url(#aboveHorizonClip)">
        <g class="parallax-v" :style="celestialParallaxStyle">
          <g class="celestial-wheel" :style="wheelStyle">
            <!-- SOL (topo da órbita em 720, 222) -->
            <g class="orb-sun">
              <circle cx="720" cy="222" r="184" fill="none" stroke="rgba(245,158,11,0.2)" stroke-dasharray="5 7" class="halo-spin" />
              <circle cx="720" cy="222" r="136" fill="none" stroke="rgba(15,39,68,0.1)" class="halo-pulse" />
              <circle cx="720" cy="222" r="124" fill="url(#azSun)" class="sun-breathe" />
            </g>

            <!-- LUA (oposta ao sol na órbita em 720, 1018 — sobe girando pelo lado esquerdo!) -->
            <g class="orb-moon" transform="translate(720, 1018) rotate(180)">
              <circle cx="0" cy="0" r="168" fill="none" stroke="rgba(125,211,252,0.18)" stroke-dasharray="4 8" />
              <circle cx="0" cy="0" r="126" fill="url(#azMoonGlow)" />
              <!-- Disco lunar luminoso com crateras delicadas -->
              <circle cx="0" cy="0" r="54" fill="#f1f5f9" />
              <circle cx="0" cy="0" r="54" fill="none" stroke="rgba(186,230,253,0.65)" stroke-width="2" />
              <circle cx="-16" cy="-12" r="10" fill="#cbd5e1" opacity="0.55" />
              <circle cx="15" cy="10" r="13" fill="#cbd5e1" opacity="0.45" />
              <circle cx="8" cy="-22" r="6" fill="#cbd5e1" opacity="0.5" />
              <circle cx="-22" cy="16" r="7" fill="#cbd5e1" opacity="0.4" />
            </g>
          </g>
        </g>
      </g>

      <!-- 4. CORDILHEIRAS DISTANTES + GRANDE MESA CENTRAL ECLIPSANDO O SOL -->
      <g class="parallax-v" :style="mountainsBackStyle">
        <!-- Cordilheira distante esquerda -->
        <path
          d="M-40 398 L22 252 L66 238 L108 286 L154 218 L216 212 L252 274 L304 236 L358 242 L398 318 L474 342 L536 398 Z"
          fill="url(#mtnFar)"
        />
        <path
          d="M22 252 L66 238 L52 398 L-40 398 Z M154 218 L188 260 L165 398 L108 286 Z"
          fill="rgba(15, 39, 68, 0.08)"
        />

        <!-- Cordilheira distante direita -->
        <path
          d="M905 398 L968 340 L1022 288 L1082 214 L1146 210 L1182 276 L1248 206 L1328 216 L1378 272 L1480 245 L1480 398 Z"
          fill="url(#mtnFar)"
        />
        <path
          d="M1146 210 L1182 276 L1164 398 L1120 398 Z M1328 216 L1378 272 L1392 398 L1315 398 Z"
          fill="rgba(15, 39, 68, 0.08)"
        />

        <!-- MESA CENTRAL MONUMENT VALLEY (visível abaixo de VEÍCULOS, eclipsando o sol ao rolar!) -->
        <g class="central-mesa">
          <path
            d="M498 394 L552 344 L594 334 L624 302 L688 300 L714 316 L744 298 L810 302 L844 334 L890 348 L944 394 Z"
            fill="url(#centralMesaGrad)"
          />
          <path
            d="M552 344 L594 334 L624 302 L658 348 L640 394 L528 394 Z"
            fill="url(#centralMesaShade)"
            opacity="0.72"
          />
          <path
            d="M744 298 L810 302 L844 334 L898 394 L770 394 L754 342 Z"
            fill="url(#centralMesaShade)"
            opacity="0.72"
          />
          <!-- Contraluz dourada intensa no topo da mesa central -->
          <path
            d="M552 344 L594 334 L624 302 L688 300 L714 316 L744 298 L810 302 L844 334 L890 348"
            fill="none"
            stroke="#fde047"
            stroke-width="2.6"
            opacity="0.9"
          />
        </g>
      </g>

      <!-- 5. MONTANHAS LATERAIS COM RELEVO 3D SÓLIDO -->
      <g class="parallax-v" :style="mountainsFrontStyle">
        <!-- Esquerda -->
        <path
          d="M-30 398 L34 274 L68 184 L96 188 L124 274 L166 246 L232 242 L268 308 L334 272 L386 278 L428 344 L514 388 L528 398 Z"
          fill="url(#mtnLitLeft)"
        />
        <path d="M-30 398 L34 274 L68 184 L74 282 L44 398 Z" fill="url(#mtnShadeLeft)" />
        <path d="M124 274 L166 246 L192 252 L176 326 L196 398 L102 398 Z" fill="url(#mtnShadeLeft)" />
        <path d="M268 308 L334 272 L348 318 L322 398 L254 398 Z" fill="url(#mtnShadeLeft)" />
        <path
          d="M54 246 L108 242 M154 288 L248 286 M298 326 L402 324 M84 342 L212 340"
          stroke="rgba(255, 236, 209, 0.28)"
          stroke-width="2"
          fill="none"
        />
        <path
          d="M96 188 L124 274 M232 242 L268 308 M386 278 L428 344 L514 388"
          stroke="#fbbf24"
          stroke-width="2.2"
          opacity="0.7"
          fill="none"
        />

        <!-- Direita -->
        <path
          d="M918 398 L982 356 L1046 284 L1106 176 L1158 272 L1214 252 L1278 214 L1346 218 L1382 288 L1432 254 L1475 398 Z"
          fill="url(#mtnLitRight)"
        />
        <path d="M1106 176 L1158 272 L1176 398 L1118 398 L1112 268 Z" fill="url(#mtnShadeRight)" />
        <path d="M1278 214 L1346 218 L1382 288 L1475 398 L1328 398 L1308 292 Z" fill="url(#mtnShadeRight)" />
        <path
          d="M1058 292 L1144 290 M1228 274 L1356 272 M1004 344 L1122 342 M1244 334 L1392 332"
          stroke="rgba(255, 236, 209, 0.28)"
          stroke-width="2"
          fill="none"
        />
        <path
          d="M982 356 L1046 284 L1106 176 M1214 252 L1278 214"
          stroke="#fbbf24"
          stroke-width="2.2"
          opacity="0.72"
          fill="none"
        />
      </g>

      <!-- =========================================================
           MUNDO TERRESTRE UNIFICADO (100% TRAVADO — ZERO DESLIZAMENTO!)
           Todo o deserto + rodovia + rochas + cactos + placa no mesmo plano!
           ========================================================= -->
      <g class="grounded-world">
        <!-- Planície desértica -->
        <path d="M0,398 Q720,362 1440,398 L1440,880 L0,880 Z" fill="url(#azDesert)" />

        <!-- Estratos arenosos suaves -->
        <path d="M0 406 Q260 390 540 404 Q635 408 698 394 L692 436 Q380 422 0 442 Z" fill="#e4c6a5" opacity="0.65" />
        <path d="M1440 406 Q1180 390 900 404 Q805 408 742 394 L748 436 Q1060 422 1440 442 Z" fill="#e4c6a5" opacity="0.65" />
        <path d="M0 442 Q210 425 480 448 Q585 456 675 438 L658 486 Q340 468 0 494 Z" fill="#e8d0b6" opacity="0.58" />
        <path d="M1440 442 Q1230 425 960 448 Q855 456 765 438 L782 486 Q1100 468 1440 494 Z" fill="#e8d0b6" opacity="0.58" />

        <!-- Morros / taludes de terra avermelhada ladeando a estrada -->
        <path d="M-40 510 Q160 464 340 496 Q455 516 538 548 L-40 606 Z" fill="url(#bankLeft)" opacity="0.78" />
        <path d="M-40 510 Q160 464 340 496 Q440 514 518 540" fill="none" stroke="rgba(255, 240, 218, 0.72)" stroke-width="2" />
        <path d="M1480 506 Q1280 460 1098 494 Q982 514 902 548 L1480 608 Z" fill="url(#bankRight)" opacity="0.78" />
        <path d="M1480 506 Q1280 460 1098 494 Q995 512 922 540" fill="none" stroke="rgba(255, 240, 218, 0.72)" stroke-width="2" />

        <!-- Platôs e afloramentos distantes com faceta de sombra + sombra projetada no chão -->
        <g>
          <polygon points="18,424 96,424 62,436 -14,435" fill="rgba(15,39,68,0.14)" />
          <path d="M18 424 L36 408 L78 406 L96 424 Z" fill="#c78c68" />
          <path d="M18 424 L36 408 L50 424 Z" fill="#8f5b46" />
        </g>
        <g>
          <polygon points="214,416 278,416 248,427 186,426" fill="rgba(15,39,68,0.13)" />
          <path d="M214 416 L228 403 L264 402 L278 416 Z" fill="#c9916d" />
          <path d="M214 416 L228 403 L242 416 Z" fill="#925e49" />
        </g>
        <g>
          <polygon points="406,414 474,414 446,426 382,425" fill="rgba(15,39,68,0.13)" />
          <path d="M406 414 L420 400 L458 398 L474 414 Z" fill="#c68e6b" />
          <path d="M406 414 L420 400 L436 414 Z" fill="#905c47" />
        </g>
        <g>
          <polygon points="556,410 608,410 588,420 538,419" fill="rgba(15,39,68,0.12)" />
          <path d="M556 410 L568 400 L598 400 L608 410 Z" fill="#c89575" />
          <path d="M556 410 L568 400 L578 410 Z" fill="#93604b" />
        </g>

        <g>
          <polygon points="826,410 880,410 902,420 848,420" fill="rgba(15,39,68,0.12)" />
          <path d="M826 410 L838 400 L868 400 L880 410 Z" fill="#c89575" />
          <path d="M868 400 L880 410 L856 410 Z" fill="#93604b" />
        </g>
        <g>
          <polygon points="968,416 1038,416 1070,428 996,428" fill="rgba(15,39,68,0.13)" />
          <path d="M968 416 L984 401 L1024 400 L1038 416 Z" fill="#c68e6b" />
          <path d="M1024 400 L1038 416 L1008 416 Z" fill="#905c47" />
        </g>
        <g>
          <polygon points="1162,418 1236,418 1272,430 1196,430" fill="rgba(15,39,68,0.13)" />
          <path d="M1162 418 L1178 403 L1220 402 L1236 418 Z" fill="#c88f6b" />
          <path d="M1220 402 L1236 418 L1204 418 Z" fill="#915e49" />
        </g>
        <g>
          <polygon points="1344,424 1426,424 1466,437 1384,437" fill="rgba(15,39,68,0.14)" />
          <path d="M1344 424 L1362 406 L1408 405 L1426 424 Z" fill="#c68b67" />
          <path d="M1408 405 L1426 424 L1392 424 Z" fill="#8f5b46" />
        </g>

        <!-- Cactos distantes com sombras direcionais -->
        <g transform="translate(116, 404) scale(0.55)">
          <polygon points="8,32 14,32 -12,46 -18,45" fill="rgba(15,39,68,0.18)" />
          <g fill="#5c786d">
            <rect x="8" y="0" width="6" height="32" rx="3" />
            <path d="M8 18 Q2 18 2 11 L2 8 Q2 6 4 6 Q6 6 6 8 L6 14 L8 14 Z" />
            <path d="M14 14 Q20 14 20 9 L20 6 Q20 4 18 4 Q16 4 16 6 L16 10 L14 10 Z" />
          </g>
        </g>
        <g transform="translate(318, 406) scale(0.5)">
          <polygon points="8,34 14,34 -10,48 -16,47" fill="rgba(15,39,68,0.18)" />
          <g fill="#5c786d">
            <rect x="8" y="0" width="6" height="34" rx="3" />
            <path d="M8 18 Q2 18 2 12 L2 8 Q2 6 4 6 Q6 6 6 8 L6 14 L8 14 Z" />
          </g>
        </g>
        <g transform="translate(496, 404) scale(0.45)">
          <polygon points="8,32 14,32 -8,44 -14,44" fill="rgba(15,39,68,0.16)" />
          <g fill="#5c786d">
            <rect x="8" y="0" width="6" height="32" rx="3" />
            <path d="M14 15 Q20 15 20 9 L20 6 Q20 4 18 4 Q16 4 16 6 L16 11 L14 11 Z" />
          </g>
        </g>
        <g transform="translate(66, 422) scale(0.62)">
          <polygon points="8,34 14,34 -14,48 -20,47" fill="rgba(15,39,68,0.18)" />
          <g fill="#58756a">
            <rect x="8" y="0" width="6" height="34" rx="3" />
            <path d="M14 16 Q20 16 20 10 L20 6 Q20 4 18 4 Q16 4 16 6 L16 12 L14 12 Z" />
          </g>
        </g>
        <g transform="translate(534, 424) scale(0.58)">
          <polygon points="8,34 14,34 -8,48 -14,47" fill="rgba(15,39,68,0.16)" />
          <g fill="#58756a">
            <rect x="8" y="0" width="6" height="34" rx="3" />
            <path d="M8 18 Q2 18 2 11 L2 7 Q2 5 4 5 Q6 5 6 7 L6 14 L8 14 Z" />
            <path d="M14 14 Q20 14 20 8 L20 5 Q20 3 18 3 Q16 3 16 5 L16 10 L14 10 Z" />
          </g>
        </g>

        <g transform="translate(894, 406) scale(0.48)">
          <polygon points="8,34 14,34 32,48 26,48" fill="rgba(15,39,68,0.16)" />
          <g fill="#5c786d">
            <rect x="8" y="0" width="6" height="34" rx="3" />
            <path d="M8 18 Q2 18 2 11 L2 8 Q2 6 4 6 Q6 6 6 8 L6 14 L8 14 Z" />
          </g>
        </g>
        <g transform="translate(1078, 404) scale(0.55)">
          <polygon points="8,34 14,34 36,48 28,48" fill="rgba(15,39,68,0.18)" />
          <g fill="#5c786d">
            <rect x="8" y="0" width="6" height="34" rx="3" />
            <path d="M8 18 Q2 18 2 11 L2 7 Q2 5 4 5 Q6 5 6 7 L6 14 L8 14 Z" />
            <path d="M14 14 Q20 14 20 8 L20 5 Q20 3 18 3 Q16 3 16 5 L16 10 L14 10 Z" />
          </g>
        </g>
        <g transform="translate(1284, 408) scale(0.58)">
          <polygon points="8,34 14,34 40,48 32,48" fill="rgba(15,39,68,0.18)" />
          <g fill="#5c786d">
            <rect x="8" y="0" width="6" height="34" rx="3" />
            <path d="M14 15 Q20 15 20 9 L20 6 Q20 4 18 4 Q16 4 16 6 L16 11 L14 11 Z" />
          </g>
        </g>
        <g transform="translate(1394, 424) scale(0.64)">
          <polygon points="8,34 14,34 42,48 34,48" fill="rgba(15,39,68,0.18)" />
          <g fill="#58756a">
            <rect x="8" y="0" width="6" height="34" rx="3" />
            <path d="M8 18 Q2 18 2 11 L2 7 Q2 5 4 5 Q6 5 6 7 L6 14 L8 14 Z" />
          </g>
        </g>
        <g transform="translate(856, 426) scale(0.52)">
          <polygon points="8,32 14,32 30,45 24,45" fill="rgba(15,39,68,0.16)" />
          <g fill="#58756a">
            <rect x="8" y="0" width="6" height="32" rx="3" />
            <path d="M8 16 Q2 16 2 10 L2 7 Q2 5 4 5 Q6 5 6 7 L6 12 L8 12 Z" />
            <path d="M14 13 Q20 13 20 8 L20 5 Q20 3 18 3 Q16 3 16 5 L16 9 L14 9 Z" />
          </g>
        </g>

        <!-- Vegetação distante + sombras de base -->
        <g fill="rgba(15,39,68,0.09)">
          <ellipse cx="48" cy="440" rx="22" ry="3" />
          <ellipse cx="164" cy="428" rx="18" ry="2.5" />
          <ellipse cx="282" cy="432" rx="19" ry="2.5" />
          <ellipse cx="372" cy="426" rx="18" ry="2.5" />
          <ellipse cx="482" cy="434" rx="20" ry="3" />
          <ellipse cx="214" cy="448" rx="22" ry="3" />
          <ellipse cx="436" cy="450" rx="22" ry="3" />
          <ellipse cx="948" cy="434" rx="20" ry="3" />
          <ellipse cx="1044" cy="430" rx="20" ry="2.5" />
          <ellipse cx="1148" cy="436" rx="21" ry="3" />
          <ellipse cx="1258" cy="430" rx="19" ry="2.5" />
          <ellipse cx="1348" cy="440" rx="22" ry="3" />
          <ellipse cx="1190" cy="452" rx="22" ry="3" />
        </g>
        <g fill="#738b75">
          <path d="M32 438 Q38 428 46 432 Q52 424 60 432 Q68 428 72 438 Z" />
          <path d="M150 426 Q155 418 162 422 Q168 415 174 422 Q180 419 184 426 Z" />
          <path d="M268 430 Q274 421 280 425 Q286 418 293 425 Q300 421 304 430 Z" />
          <path d="M358 424 Q363 416 370 420 Q376 413 382 420 Q388 417 392 424 Z" />
          <path d="M466 432 Q472 423 479 427 Q486 420 492 427 Q499 423 503 432 Z" />
          <path d="M582 422 Q586 415 592 418 Q597 412 602 418 Q608 415 611 422 Z" />
          <path d="M196 446 Q203 435 210 440 Q218 432 226 440 Q234 436 238 446 Z" />
          <path d="M418 448 Q425 437 433 442 Q440 434 448 442 Q456 438 460 448 Z" />
          <path d="M826 424 Q831 416 837 420 Q843 413 849 420 Q855 417 859 424 Z" />
          <path d="M926 432 Q932 422 939 426 Q946 419 953 426 Q960 422 964 432 Z" />
          <path d="M1022 428 Q1028 419 1035 423 Q1042 416 1049 423 Q1056 420 1060 428 Z" />
          <path d="M1126 434 Q1133 424 1140 428 Q1148 420 1155 428 Q1162 424 1166 434 Z" />
          <path d="M1238 428 Q1244 419 1250 423 Q1256 416 1263 423 Q1270 420 1274 428 Z" />
          <path d="M1324 438 Q1331 427 1339 432 Q1346 424 1354 432 Q1362 428 1366 438 Z" />
          <path d="M1168 450 Q1175 439 1183 444 Q1191 436 1198 444 Q1206 440 1210 450 Z" />
        </g>

        <!-- Arco luminoso do Horizonte -->
        <path d="M0,398 Q720,362 1440,398" fill="none" stroke="url(#azHorizonBeam)" stroke-width="3.5" />

        <!-- RODOVIA CENTRAL EM PERSPECTIVA (100% travada ao solo e com faixas ESTÁTICAS!) -->
        <g class="highway-group">
          <polygon points="706,380 734,380 1075,880 365,880" fill="url(#azShoulder)" />
          <polygon points="711,380 729,380 1018,880 422,880" fill="url(#azRoad)" />
          <g class="highway-base-markings">
            <use href="#roadEdgeLines" stroke="rgba(248, 250, 252, 0.78)" stroke-width="2.6" />
            <!-- Faixas centrais estáticas em perspectiva -->
            <use href="#roadCenterDashes" fill="#F59E0B" />
          </g>

          <!-- Balizadores reflexivos travados às bordas da estrada -->
          <g opacity="0.82">
            <rect x="688" y="408" width="2" height="7" fill="#64748b" />
            <rect x="662" y="446" width="2.4" height="9" fill="#64748b" />
            <rect x="624" y="498" width="3" height="12" fill="#475569" />
            <rect x="624" y="499" width="3" height="2.5" fill="#fbbf24" />
            <rect x="572" y="570" width="3.6" height="16" fill="#475569" />
            <rect x="572" y="572" width="3.6" height="3" fill="#fbbf24" />

            <rect x="750" y="408" width="2" height="7" fill="#64748b" />
            <rect x="776" y="446" width="2.4" height="9" fill="#64748b" />
            <rect x="813" y="498" width="3" height="12" fill="#475569" />
            <rect x="813" y="499" width="3" height="2.5" fill="#fbbf24" />
            <rect x="864" y="570" width="3.6" height="16" fill="#475569" />
            <rect x="864" y="572" width="3.6" height="3" fill="#fbbf24" />
          </g>
        </g>

        <!-- PLANO MÉDIO & PRIMEIRO PLANO (100% ancorados no terreno — zero colisão com a busca!) -->
        <!-- Esquerda -->
        <g transform="translate(24, 466)">
          <polygon points="6,24 62,24 32,38 -22,36" fill="rgba(15,39,68,0.12)" />
          <path d="M2 26 L18 6 L48 4 L64 16 L70 26 Z" fill="#c78a65" />
          <path d="M2 26 L18 6 L30 26 Z" fill="#9a644e" />
        </g>
        <g transform="translate(155, 450)">
          <polygon points="8,24 68,24 38,38 -18,36" fill="rgba(15,39,68,0.12)" />
          <path d="M4 26 L20 6 L52 4 L70 16 L76 26 Z" fill="#c78a65" />
          <path d="M4 26 L20 6 L34 26 Z" fill="#9a644e" />
        </g>
        <g transform="translate(358, 468)">
          <polygon points="10,28 74,28 52,44 -8,42" fill="rgba(15,39,68,0.12)" />
          <path d="M0 30 L16 6 L48 2 L70 16 L78 30 Z" fill="#c28663" />
          <path d="M0 30 L16 6 L32 30 Z" fill="#93604b" />
        </g>
        <g transform="translate(268, 434)">
          <polygon points="8,34 14,34 -8,48 -14,48" fill="rgba(15,39,68,0.12)" />
          <g fill="#56746a">
            <rect x="7" y="4" width="6.5" height="32" rx="3.2" />
            <path d="M7 20 Q1 20 1 13 L1 9 Q1 7 3.5 7 Q6 7 6 9 L6 15 L7 15 Z" />
            <path d="M13.5 17 Q20 17 20 11 L20 8 Q20 6 17.5 6 Q15 6 15 8 L15 13 L13.5 13 Z" />
          </g>
        </g>
        <g transform="translate(198, 502)">
          <ellipse cx="14" cy="18" rx="10" ry="7" fill="#5c7e65" />
          <ellipse cx="6" cy="10" rx="6" ry="8" transform="rotate(-20 6 10)" fill="#6b8f74" />
          <ellipse cx="22" cy="9" rx="6" ry="8" transform="rotate(22 22 9)" fill="#51725a" />
          <circle cx="5" cy="3" r="2.2" fill="#fbbf24" />
          <circle cx="24" cy="2" r="2.2" fill="#f59e0b" />
        </g>
        <!-- Placa ROTA HV posicionada livre à esquerda do painel de busca -->
        <g transform="translate(384, 548)">
          <polygon points="14,58 18,58 -12,74 -16,74" fill="rgba(15,39,68,0.14)" />
          <rect x="13" y="24" width="3.5" height="34" fill="#64748b" />
          <rect x="0" y="0" width="30" height="28" rx="4" fill="#ffffff" stroke="#0f2744" stroke-width="2" />
          <text x="15" y="11" text-anchor="middle" fill="#f59e0b" font-size="6.5" font-weight="800" font-family="sans-serif">ROTA</text>
          <text x="15" y="22" text-anchor="middle" fill="#0f2744" font-size="10" font-weight="800" font-family="sans-serif">HV</text>
        </g>

        <g transform="translate(64, 540)">
          <polygon points="10,72 178,74 102,112 -62,102" fill="rgba(15,39,68,0.14)" />
          <path d="M6 74 L32 16 L88 2 L134 24 L162 74 Z" fill="#cc8d66" />
          <path d="M6 74 L32 16 L88 2 L76 42 L94 74 Z" fill="#9c644c" />
          <path d="M126 76 L144 46 L178 48 L194 76 Z" fill="#b87b59" />
          <path d="M126 76 L144 46 L158 76 Z" fill="#8c5843" />
        </g>
        <g transform="translate(274, 560)">
          <polygon points="10,44 20,44 -14,68 -24,66" fill="rgba(15,39,68,0.13)" />
          <g fill="#4c6b64">
            <rect x="10" y="6" width="9" height="40" rx="4.5" />
            <path d="M10 26 Q1 26 1 17 L1 12 Q1 9 4.5 9 Q8 9 8 12 L8 19 L10 19 Z" />
          </g>
        </g>
        <g transform="translate(26, 616)">
          <polygon points="16,104 30,104 -32,138 -52,136" fill="rgba(15,39,68,0.13)" />
          <rect x="16" y="4" width="14" height="102" rx="7" fill="#3f615a" />
          <rect x="24" y="10" width="3.5" height="90" rx="1.7" fill="#61877d" opacity="0.6" />
          <path d="M16 54 Q2 54 2 38 L2 24 Q2 18 8 18 Q14 18 14 24 L14 42 L16 42 Z" fill="#34514b" />
          <path d="M30 46 Q46 46 46 30 L46 18 Q46 12 40 12 Q34 12 34 18 L34 34 L30 34 Z" fill="#4f746c" />
        </g>
        <g transform="translate(172, 694)">
          <polygon points="6,38 110,38 56,64 -44,60" fill="rgba(15,39,68,0.12)" />
          <path d="M0 40 L20 12 L62 6 L96 22 L110 40 Z" fill="#c28360" />
          <path d="M0 40 L20 12 L52 40 Z" fill="#925e49" />
        </g>

        <!-- Arbustos esquerda -->
        <g fill="#647e68">
          <path d="M88 490 Q80 474 72 480 Q82 466 90 474 Q98 462 106 476 Q116 470 110 490 Z" />
          <path d="M236 516 Q228 502 220 508 Q230 496 238 502 Q246 492 254 506 Q262 500 256 516 Z" />
          <path d="M462 496 Q456 485 450 489 Q458 480 464 486 Q470 478 476 488 Q482 484 478 496 Z" />
          <path d="M120 634 Q110 614 100 622 Q112 604 122 614 Q130 600 140 618 Q152 612 144 634 Z" />
          <path d="M326 668 Q318 652 310 658 Q320 644 328 652 Q336 642 344 656 Q352 650 346 668 Z" />
        </g>

        <!-- Direita -->
        <g transform="translate(888, 456)">
          <polygon points="6,22 48,22 68,32 24,32" fill="rgba(15,39,68,0.11)" />
          <path d="M2 24 L14 6 L38 4 L50 15 L54 24 Z" fill="#c68d6b" />
          <path d="M38 4 L50 15 L54 24 L34 24 Z" fill="#96624d" />
        </g>
        <g transform="translate(954, 444)">
          <polygon points="10,46 28,46 58,64 36,64" fill="rgba(15,39,68,0.12)" />
          <g fill="#537269">
            <rect x="12" y="2" width="8" height="46" rx="4" />
            <path d="M12 28 Q3 28 3 19 L3 13 Q3 10 6 10 Q9 10 9 13 L9 21 L12 21 Z" />
            <path d="M20 22 Q29 22 29 14 L29 9 Q29 6 26 6 Q23 6 23 9 L23 16 L20 16 Z" />
          </g>
        </g>
        <g transform="translate(1058, 468)">
          <polygon points="10,30 82,30 118,46 42,46" fill="rgba(15,39,68,0.12)" />
          <path d="M0 32 L22 6 L62 4 L86 20 L94 32 Z" fill="#c78c68" />
          <path d="M62 4 L86 20 L94 32 L58 32 Z" fill="#95624d" />
        </g>
        <g transform="translate(1254, 446)">
          <polygon points="8,40 16,40 44,54 32,54" fill="rgba(15,39,68,0.12)" />
          <g fill="#58766d">
            <rect x="8" y="4" width="7.5" height="38" rx="3.7" />
            <path d="M8 22 Q1 22 1 14 L1 10 Q1 7 4 7 Q7 7 7 10 L7 16 L8 16 Z" />
          </g>
        </g>
        <g transform="translate(1356, 468)">
          <polygon points="8,24 64,24 94,38 34,38" fill="rgba(15,39,68,0.12)" />
          <path d="M2 26 L18 6 L50 4 L68 16 L74 26 Z" fill="#c48a66" />
          <path d="M50 4 L68 16 L74 26 L46 26 Z" fill="#92604b" />
        </g>
        <g transform="translate(1088, 524)">
          <ellipse cx="14" cy="18" rx="10" ry="7" fill="#5a7c63" />
          <ellipse cx="6" cy="10" rx="6" ry="8" transform="rotate(-18 6 10)" fill="#6a8d73" />
          <ellipse cx="22" cy="9" rx="6" ry="8" transform="rotate(20 22 9)" fill="#4f6f58" />
          <circle cx="6" cy="2" r="2.2" fill="#fbbf24" />
          <circle cx="23" cy="2" r="2.2" fill="#f59e0b" />
        </g>

        <g transform="translate(1152, 488)">
          <polygon points="24,142 42,142 126,184 98,186" fill="rgba(15,39,68,0.14)" />
          <rect x="24" y="8" width="19" height="136" rx="9.5" fill="#42635c" />
          <rect x="26" y="14" width="4" height="122" rx="2" fill="#648a80" opacity="0.65" />
          <line x1="34" y1="14" x2="34" y2="136" stroke="#314c46" stroke-width="1.2" opacity="0.55" />
          <path d="M24 76 Q4 76 4 54 L4 36 Q4 29 11 29 Q18 29 18 36 L18 58 Q18 62 24 62 Z" fill="#4f736b" />
          <path d="M43 62 Q63 62 63 42 L63 22 Q63 15 56 15 Q49 15 49 22 L49 45 Q49 48 43 48 Z" fill="#35524c" />
        </g>
        <g transform="translate(1292, 554)">
          <polygon points="20,114 35,114 102,150 78,152" fill="rgba(15,39,68,0.14)" />
          <rect x="20" y="6" width="16" height="110" rx="8" fill="#3b5a54" />
          <rect x="22" y="12" width="3.5" height="96" rx="1.7" fill="#5d8278" opacity="0.6" />
          <path d="M20 58 Q4 58 4 40 L4 24 Q4 18 10 18 Q16 18 16 24 L16 44 Q16 46 20 46 Z" fill="#496b64" />
          <path d="M36 72 Q51 72 51 56 L51 44 Q51 38 45 38 Q39 38 39 44 L39 59 L36 59 Z" fill="#2e4944" />
        </g>
        <g transform="translate(1078, 676)">
          <polygon points="8,46 130,46 196,74 74,76" fill="rgba(15,39,68,0.12)" />
          <path d="M4 48 L28 14 L76 6 L118 24 L134 48 Z" fill="#ca8d68" />
          <path d="M76 6 L118 24 L134 48 L80 48 Z" fill="#96614c" />
        </g>

        <!-- Arbustos direita -->
        <g fill="#647e68">
          <path d="M902 496 Q896 485 890 489 Q898 480 904 486 Q910 478 916 488 Q922 484 918 496 Z" />
          <path d="M1018 524 Q1010 510 1002 516 Q1012 504 1020 510 Q1028 500 1036 514 Q1044 508 1038 524 Z" />
          <path d="M1204 510 Q1196 496 1188 502 Q1198 488 1208 496 Q1216 486 1224 500 Q1232 494 1226 510 Z" />
          <path d="M1346 498 Q1338 484 1330 490 Q1340 476 1348 484 Q1356 474 1364 488 Q1372 482 1366 498 Z" />
          <path d="M982 612 Q974 596 966 602 Q976 588 984 596 Q992 586 1000 600 Q1008 594 1002 612 Z" />
          <path d="M1234 656 Q1224 638 1216 644 Q1228 628 1238 638 Q1246 626 1256 644 Q1264 638 1258 656 Z" />
        </g>
      </g>

      <!-- 10. ESCURECIMENTO NOTURNO AZUL SUAVE SOBRE O DESERTO/MONTANHAS (mantendo faróis e céu acesos!) -->
      <rect x="0" y="160" width="1440" height="720" fill="url(#nightDesertTint)" class="night-desert-layer" />

      <!-- 10.2 FACHOS DE FAROL NO ASFALTO + LISTRAS RETRORREFLETIVAS ILUMINADAS SOMENTE ONDE O FAROL PEGA! -->
      <g clip-path="url(#belowHorizonClip)" class="night-retro-layer">
        <!-- Fachos suaves de luz projetados no asfalto à noite -->
        <g class="night-asphalt-beams">
          <g class="car-toward car-toward-1">
            <polygon points="-20,2 20,2 108,185 -108,185" fill="url(#asphaltBeamDown)" />
          </g>
          <g class="car-toward car-toward-2">
            <polygon points="-20,2 20,2 108,185 -108,185" fill="url(#asphaltBeamDown)" />
          </g>
          <g class="car-toward car-toward-3">
            <polygon points="-20,2 20,2 108,185 -108,185" fill="url(#asphaltBeamDown)" />
          </g>
          <g class="car-away car-away-1">
            <polygon points="-18,-15 18,-15 96,-155 -96,-155" fill="url(#asphaltBeamUp)" />
          </g>
          <g class="car-away car-away-2">
            <polygon points="-18,-15 18,-15 96,-155 -96,-155" fill="url(#asphaltBeamUp)" />
          </g>
          <g class="car-away car-away-3">
            <polygon points="-18,-15 18,-15 96,-155 -96,-155" fill="url(#asphaltBeamUp)" />
          </g>
        </g>

        <!-- Faixas centrais, laterais e olhos-de-gato acesos APENAS dentro do facho dos faróis -->
        <g mask="url(#headlightRetroMask)" filter="url(#retroGlow)">
          <use href="#roadCenterDashes" fill="#fef08a" />
          <use href="#roadEdgeLines" stroke="#ffffff" stroke-width="3.2" />
          <!-- Olhos-de-gato dos balizadores acendendo quando o farol passa -->
          <rect x="624" y="499" width="3.5" height="3" fill="#fef08a" />
          <rect x="572" y="572" width="4" height="3.5" fill="#fef08a" />
          <rect x="813" y="499" width="3.5" height="3" fill="#fef08a" />
          <rect x="864" y="572" width="4" height="3.5" fill="#fef08a" />
        </g>
      </g>

      <!-- 10.5 CARROS ANIMADOS NOS DOIS SENTIDOS (faróis e lanternas acendem automaticamente à noite!) -->
      <g clip-path="url(#belowHorizonClip)">
        <g class="car-away car-away-1">
          <!-- Facho de farol dianteiro projetado à frente (visível à noite) -->
          <g class="car-night-lights">
            <polygon points="-18,-15 -56,-115 0,-115" fill="url(#asphaltBeamUp)" opacity="0.9" />
            <polygon points="18,-15 0,-115 56,-115" fill="url(#asphaltBeamUp)" opacity="0.9" />
          </g>
          <ellipse cx="0" cy="14" rx="26" ry="7" fill="rgba(5,10,20,0.45)" />
          <path d="M-23 10 L-21 -4 L-15 -16 L15 -16 L21 -4 L23 10 Z" fill="#0f2744" stroke="rgba(255,255,255,0.22)" stroke-width="1" />
          <path d="M-13 -13 L13 -13 L17 -4 L-17 -4 Z" fill="#93c5fd" opacity="0.55" />
          <rect x="-20" y="-1" width="9" height="3.5" rx="1.5" fill="#b91c1c" />
          <rect x="11" y="-1" width="9" height="3.5" rx="1.5" fill="#b91c1c" />
          <g class="car-night-lights">
            <rect x="-20" y="-1" width="9" height="3.5" rx="1.5" fill="#ff3b30" />
            <rect x="11" y="-1" width="9" height="3.5" rx="1.5" fill="#ff3b30" />
            <circle cx="-15" cy="1" r="12" fill="url(#taillightGlow)" />
            <circle cx="15" cy="1" r="12" fill="url(#taillightGlow)" />
          </g>
          <rect x="-5" y="3" width="10" height="3.5" rx="1" fill="#e2e8f0" opacity="0.85" />
        </g>
        <g class="car-away car-away-2">
          <g class="car-night-lights">
            <polygon points="-17,-13 -52,-108 0,-108" fill="url(#asphaltBeamUp)" opacity="0.88" />
            <polygon points="17,-13 0,-108 52,-108" fill="url(#asphaltBeamUp)" opacity="0.88" />
          </g>
          <ellipse cx="0" cy="14" rx="25" ry="6.5" fill="rgba(5,10,20,0.42)" />
          <path d="M-22 10 L-20 -3 L-14 -14 L14 -14 L20 -3 L22 10 Z" fill="#d97706" stroke="rgba(255,255,255,0.35)" stroke-width="1" />
          <path d="M-12 -11 L12 -11 L16 -3 L-16 -3 Z" fill="#0f172a" opacity="0.72" />
          <rect x="-19" y="0" width="8.5" height="3.2" rx="1.4" fill="#b91c1c" />
          <rect x="10.5" y="0" width="8.5" height="3.2" rx="1.4" fill="#b91c1c" />
          <g class="car-night-lights">
            <rect x="-19" y="0" width="8.5" height="3.2" rx="1.4" fill="#ff3b30" />
            <rect x="10.5" y="0" width="8.5" height="3.2" rx="1.4" fill="#ff3b30" />
            <circle cx="-15" cy="1.5" r="11" fill="url(#taillightGlow)" />
            <circle cx="15" cy="1.5" r="11" fill="url(#taillightGlow)" />
          </g>
        </g>
        <g class="car-away car-away-3">
          <g class="car-night-lights">
            <polygon points="-18,-17 -56,-116 0,-116" fill="url(#asphaltBeamUp)" opacity="0.9" />
            <polygon points="18,-17 0,-116 56,-116" fill="url(#asphaltBeamUp)" opacity="0.9" />
          </g>
          <ellipse cx="0" cy="14" rx="26" ry="7" fill="rgba(5,10,20,0.45)" />
          <path d="M-24 10 L-22 -5 L-16 -18 L16 -18 L22 -5 L24 10 Z" fill="#e2e8f0" stroke="rgba(15,39,68,0.3)" stroke-width="1" />
          <path d="M-14 -15 L14 -15 L18 -5 L-18 -5 Z" fill="#1e293b" opacity="0.78" />
          <rect x="-20" y="-1" width="9" height="3.5" rx="1.5" fill="#b91c1c" />
          <rect x="11" y="-1" width="9" height="3.5" rx="1.5" fill="#b91c1c" />
          <g class="car-night-lights">
            <rect x="-20" y="-1" width="9" height="3.5" rx="1.5" fill="#ff3b30" />
            <rect x="11" y="-1" width="9" height="3.5" rx="1.5" fill="#ff3b30" />
            <circle cx="-15" cy="1" r="11.5" fill="url(#taillightGlow)" />
            <circle cx="15" cy="1" r="11.5" fill="url(#taillightGlow)" />
          </g>
        </g>

        <g class="car-toward car-toward-1">
          <ellipse cx="0" cy="14" rx="26" ry="7" fill="rgba(5,10,20,0.45)" />
          <!-- Fachos longos de farol LED ativos à noite -->
          <g class="car-night-lights">
            <polygon points="-16,2 -68,120 12,120" fill="url(#asphaltBeamDown)" />
            <polygon points="16,2 -12,120 68,120" fill="url(#asphaltBeamDown)" />
            <polygon points="-16,3 -36,46 -2,46" fill="url(#headlightGlow)" opacity="0.9" />
            <polygon points="16,3 2,46 36,46" fill="url(#headlightGlow)" opacity="0.9" />
          </g>
          <path d="M-23 10 L-21 -3 L-14 -15 L14 -15 L21 -3 L23 10 Z" fill="#f8fafc" stroke="rgba(15,39,68,0.28)" stroke-width="1" />
          <path d="M-12 -12 L12 -12 L16 -3 L-16 -3 Z" fill="#1e3a5f" opacity="0.82" />
          <rect x="-8" y="2" width="16" height="4.5" rx="2" fill="#0f2744" />
          <!-- Faróis desligados de dia (lente metálica) -->
          <rect x="-20" y="0" width="8.5" height="3.5" rx="1.5" fill="#cbd5e1" />
          <rect x="11.5" y="0" width="8.5" height="3.5" rx="1.5" fill="#cbd5e1" />
          <!-- Faróis acesos com brilho intenso à noite -->
          <g class="car-night-lights">
            <rect x="-20" y="0" width="8.5" height="3.5" rx="1.5" fill="#ffffff" />
            <rect x="11.5" y="0" width="8.5" height="3.5" rx="1.5" fill="#ffffff" />
            <circle cx="-16" cy="1.8" r="14" fill="url(#headlightGlow)" />
            <circle cx="16" cy="1.8" r="14" fill="url(#headlightGlow)" />
            <circle cx="-16" cy="1.8" r="4.5" fill="#ffffff" opacity="0.95" />
            <circle cx="16" cy="1.8" r="4.5" fill="#ffffff" opacity="0.95" />
          </g>
        </g>
        <g class="car-toward car-toward-2">
          <ellipse cx="0" cy="14" rx="26" ry="7" fill="rgba(5,10,20,0.45)" />
          <g class="car-night-lights">
            <polygon points="-16,2 -64,116 12,116" fill="url(#asphaltBeamDown)" />
            <polygon points="16,2 -12,116 64,116" fill="url(#asphaltBeamDown)" />
            <polygon points="-16,3 -34,44 -2,44" fill="url(#headlightGlow)" opacity="0.88" />
            <polygon points="16,3 2,44 34,44" fill="url(#headlightGlow)" opacity="0.88" />
          </g>
          <path d="M-23 10 L-21 -4 L-15 -17 L15 -17 L21 -4 L23 10 Z" fill="#1e3a5f" stroke="rgba(255,255,255,0.2)" stroke-width="1" />
          <path d="M-13 -14 L13 -14 L17 -4 L-17 -4 Z" fill="#93c5fd" opacity="0.55" />
          <rect x="-8" y="2" width="16" height="4.5" rx="2" fill="#0f172a" />
          <rect x="-20" y="0" width="8.5" height="3.5" rx="1.5" fill="#cbd5e1" />
          <rect x="11.5" y="0" width="8.5" height="3.5" rx="1.5" fill="#cbd5e1" />
          <g class="car-night-lights">
            <rect x="-20" y="0" width="8.5" height="3.5" rx="1.5" fill="#ffffff" />
            <rect x="11.5" y="0" width="8.5" height="3.5" rx="1.5" fill="#ffffff" />
            <circle cx="-16" cy="1.8" r="13.5" fill="url(#headlightGlow)" />
            <circle cx="16" cy="1.8" r="13.5" fill="url(#headlightGlow)" />
            <circle cx="-16" cy="1.8" r="4.2" fill="#ffffff" opacity="0.95" />
            <circle cx="16" cy="1.8" r="4.2" fill="#ffffff" opacity="0.95" />
          </g>
        </g>
        <g class="car-toward car-toward-3">
          <ellipse cx="0" cy="14" rx="25" ry="6.5" fill="rgba(5,10,20,0.42)" />
          <g class="car-night-lights">
            <polygon points="-15,2 -60,110 10,110" fill="url(#asphaltBeamDown)" />
            <polygon points="15,2 -10,110 60,110" fill="url(#asphaltBeamDown)" />
            <polygon points="-15,3 -32,42 -2,42" fill="url(#headlightGlow)" opacity="0.86" />
            <polygon points="15,3 2,42 32,42" fill="url(#headlightGlow)" opacity="0.86" />
          </g>
          <path d="M-22 10 L-20 -3 L-13 -14 L13 -14 L20 -3 L22 10 Z" fill="#475569" stroke="rgba(255,255,255,0.22)" stroke-width="1" />
          <path d="M-11 -11 L11 -11 L15 -3 L-15 -3 Z" fill="#cbd5e1" opacity="0.6" />
          <rect x="-7" y="2" width="14" height="4" rx="2" fill="#0f172a" />
          <rect x="-19" y="0" width="8" height="3.2" rx="1.4" fill="#cbd5e1" />
          <rect x="11" y="0" width="8" height="3.2" rx="1.4" fill="#cbd5e1" />
          <g class="car-night-lights">
            <rect x="-19" y="0" width="8" height="3.2" rx="1.4" fill="#ffffff" />
            <rect x="11" y="0" width="8" height="3.2" rx="1.4" fill="#ffffff" />
            <circle cx="-15" cy="1.6" r="13" fill="url(#headlightGlow)" />
            <circle cx="15" cy="1.6" r="13" fill="url(#headlightGlow)" />
            <circle cx="-15" cy="1.6" r="4" fill="#ffffff" opacity="0.95" />
            <circle cx="15" cy="1.6" r="4" fill="#ffffff" opacity="0.95" />
          </g>
        </g>
      </g>

      <!-- 11. VÉU ATMOSFÉRICO DO ECLIPSE SOLAR AO ROLAR -->
      <rect
        x="0"
        y="0"
        width="1440"
        height="880"
        fill="url(#duskTint)"
        :opacity="duskOpacity"
        class="dusk-veil"
      />
    </svg>

    <!-- CRISTA CURVA DE HORIZONTE EM PRIMERÍSSIMO PLANO (muda suavemente para azul suave no modo noite!) -->
    <svg
      class="hero-bottom-crest"
      viewBox="0 0 1440 76"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0,58 Q720,-10 1440,58 L1440,76 L0,76 Z" class="crest-fill" />
      <path d="M0,58 Q720,-10 1440,58" fill="none" stroke="url(#crestGold)" stroke-width="3" />
      <defs>
        <linearGradient id="crestGold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.12" />
          <stop offset="30%" stop-color="#f59e0b" stop-opacity="0.65" />
          <stop offset="50%" stop-color="#fbbf24" stop-opacity="0.95" />
          <stop offset="70%" stop-color="#f59e0b" stop-opacity="0.65" />
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.12" />
        </linearGradient>
      </defs>
    </svg>
  </div>
</template>

<style scoped>
.desert-scene {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.scene-svg {
  width: 100%;
  height: 100%;
  display: block;
}

.hero-bottom-crest {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  width: 100%;
  height: 68px;
  z-index: 2;
  display: block;
}

.crest-fill {
  fill: var(--bg-cat-start);
  transition: fill 0.85s ease;
}

/* Roda celeste centrada abaixo do horizonte (720, 620) para giro orbital Sol <-> Lua */
.celestial-wheel {
  transform-origin: 720px 620px;
  transition: transform 1.35s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.night-sky-layer,
.stars-layer,
.night-desert-layer,
.night-retro-layer,
.car-night-lights {
  opacity: 0;
  transition: opacity 0.9s ease;
}

.desert-scene.night .night-sky-layer {
  opacity: 1;
}

.desert-scene.night .stars-layer {
  opacity: 0.92;
}

.desert-scene.night .night-desert-layer {
  opacity: 1;
}

.desert-scene.night .night-retro-layer {
  opacity: 1;
}

.desert-scene.night .car-night-lights {
  opacity: 1;
}

.highway-base-markings {
  opacity: 1;
  transition: opacity 1.1s ease;
}

.desert-scene.night .highway-base-markings {
  opacity: 0.24;
}

.desert-scene.night .cloud-drift-1,
.desert-scene.night .cloud-drift-2,
.desert-scene.night .cloud-drift-3 {
  opacity: 0.28;
  transition: opacity 1s ease;
}

.star-twinkle-1 {
  animation: twinkle 3.2s ease-in-out infinite;
}
.star-twinkle-2 {
  animation: twinkle 4.4s ease-in-out infinite 1s;
}
.star-twinkle-3 {
  animation: twinkle 2.8s ease-in-out infinite 0.5s;
}

@keyframes twinkle {
  0%,
  100% {
    opacity: 0.35;
  }
  50% {
    opacity: 1;
  }
}

.parallax-v {
  will-change: transform, opacity;
  transition: transform 0.1s linear, opacity 0.14s ease-out;
}

.dusk-veil {
  transition: opacity 0.16s ease-out;
}

.cloud-drift-1 {
  animation: cloudDrift1 36s ease-in-out infinite alternate;
}
.cloud-drift-2 {
  animation: cloudDrift2 28s ease-in-out infinite alternate;
}
.cloud-drift-3 {
  animation: cloudDrift1 44s ease-in-out infinite alternate-reverse;
}

@keyframes cloudDrift1 {
  from {
    transform: translateX(-26px);
  }
  to {
    transform: translateX(38px);
  }
}

@keyframes cloudDrift2 {
  from {
    transform: translateX(28px);
  }
  to {
    transform: translateX(-32px);
  }
}

.plane-ltr {
  animation: flyLeftToRight 26s linear infinite;
}

@keyframes flyLeftToRight {
  0% {
    transform: translate(-160px, 162px) scale(0.92);
    opacity: 0;
  }
  6% {
    opacity: 0.85;
  }
  92% {
    opacity: 0.85;
  }
  100% {
    transform: translate(1620px, 128px) scale(0.84);
    opacity: 0;
  }
}

.plane-rtl {
  animation: flyRightToLeft 34s linear infinite;
  animation-delay: -11s;
}

@keyframes flyRightToLeft {
  0% {
    transform: translate(1600px, 186px) scale(0.75);
    opacity: 0;
  }
  7% {
    opacity: 0.72;
  }
  92% {
    opacity: 0.72;
  }
  100% {
    transform: translate(-180px, 154px) scale(0.82);
    opacity: 0;
  }
}

.sun-breathe {
  transform-origin: 720px 222px;
  animation: sunBreathe 7s ease-in-out infinite;
}

.halo-pulse {
  transform-origin: 720px 222px;
  animation: haloPulse 8s ease-in-out infinite;
}

.halo-spin {
  transform-origin: 720px 222px;
  animation: haloSpin 65s linear infinite;
}

@keyframes sunBreathe {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.92;
  }
  50% {
    transform: scale(1.06);
    opacity: 1;
  }
}

@keyframes haloPulse {
  0%,
  100% {
    transform: scale(0.97);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.04);
    opacity: 0.95;
  }
}

@keyframes haloSpin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.car-away {
  animation-name: driveToHorizon;
  animation-duration: 7.8s;
  animation-iteration-count: infinite;
  animation-timing-function: cubic-bezier(0.14, 0.62, 0.32, 0.98);
  opacity: 0;
  will-change: transform, opacity;
}

.car-away-1 {
  animation-delay: 0s;
}
.car-away-2 {
  animation-delay: -2.6s;
}
.car-away-3 {
  animation-delay: -5.2s;
}

@keyframes driveToHorizon {
  0% {
    transform: translate(874px, 885px) scale(1.22);
    opacity: 0;
  }
  8% {
    opacity: 1;
  }
  88% {
    opacity: 0.92;
  }
  100% {
    transform: translate(724.5px, 384px) scale(0.06);
    opacity: 0;
  }
}

.car-toward {
  animation-name: driveFromHorizon;
  animation-duration: 8.4s;
  animation-iteration-count: infinite;
  animation-timing-function: cubic-bezier(0.68, 0.02, 0.86, 0.38);
  opacity: 0;
  will-change: transform, opacity;
}

.car-toward-1 {
  animation-delay: -1.1s;
}
.car-toward-2 {
  animation-delay: -3.9s;
}
.car-toward-3 {
  animation-delay: -6.7s;
}

@keyframes driveFromHorizon {
  0% {
    transform: translate(715.5px, 384px) scale(0.06);
    opacity: 0;
  }
  12% {
    opacity: 0.92;
  }
  92% {
    opacity: 1;
  }
  100% {
    transform: translate(566px, 885px) scale(1.22);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cloud-drift-1,
  .cloud-drift-2,
  .cloud-drift-3,
  .plane-ltr,
  .plane-rtl,
  .sun-breathe,
  .halo-pulse,
  .halo-spin,
  .car-away,
  .car-toward {
    animation: none !important;
  }
}
</style>
