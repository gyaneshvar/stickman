#!/usr/bin/env node
/**
 * Artistic SVG-to-PNG generator for Stickman Video Pipeline.
 * Uses sharp (from directing-stickman-videos/node_modules) to render
 * expressive, colorful hand-drawn stickman emotions, topic props, and pastel backdrops.
 */
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require('/Users/gyaneshvar/learning/stickman/.agents/skills/directing-stickman-videos/node_modules/sharp');

const INK = '#1E2229';
const SKIN = '#FFF3E0';

function wrapSvg(w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
}

// ---------------------------------------------------------------------------
// 8 Expressive, Colorful Stickman Emotions (500x560 canvas)
// ---------------------------------------------------------------------------
const POSES = {
  curious: () => wrapSvg(500, 560, `
    <!-- Soft pastel aura -->
    <ellipse cx="265" cy="270" rx="185" ry="215" fill="#FEF3C7" opacity="0.55"/>
    <!-- Floating colorful question marks -->
    <text x="85" y="125" font-family="Comic Sans MS, Chalkboard SE, sans-serif" font-size="56" font-weight="bold" fill="#F59E0B" transform="rotate(-12 85 125)">?</text>
    <text x="390" y="105" font-family="Comic Sans MS, Chalkboard SE, sans-serif" font-size="42" font-weight="bold" fill="#3B82F6" transform="rotate(14 390 105)">?</text>
    <!-- Body -->
    <path d="M265 255 Q272 345 255 430" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <!-- Legs -->
    <path d="M255 430 Q230 485 215 530" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M255 430 Q295 485 310 530" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <!-- Left arm resting on hip -->
    <path d="M265 280 Q325 320 295 375" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <!-- Right arm hand on chin -->
    <path d="M265 280 Q195 315 210 250 Q218 232 238 232" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <!-- Head (slightly tilted) -->
    <g transform="rotate(-6 260 165)">
      <circle cx="260" cy="165" r="76" fill="#FFFFFF" stroke="${INK}" stroke-width="10"/>
      <!-- Cheek blush -->
      <ellipse cx="215" cy="182" rx="12" ry="7" fill="#FCA5A5" opacity="0.65"/>
      <ellipse cx="302" cy="182" rx="12" ry="7" fill="#FCA5A5" opacity="0.65"/>
      <!-- Hair tuft -->
      <path d="M245 90 Q235 60 255 55 M260 89 Q270 55 288 64" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/>
      <!-- Curious eyes & raised eyebrow -->
      <circle cx="235" cy="155" r="7" fill="${INK}"/>
      <circle cx="285" cy="152" r="7" fill="${INK}"/>
      <path d="M220 135 Q235 128 248 135" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M272 126 Q288 114 302 126" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>
      <!-- Thoughtful mouth -->
      <path d="M242 195 Q262 188 278 197" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/>
    </g>
  `),

  frustrated: () => wrapSvg(500, 560, `
    <!-- Coral stress aura -->
    <ellipse cx="250" cy="275" rx="195" ry="215" fill="#FEE2E2" opacity="0.65"/>
    <!-- Stress zigzags -->
    <path d="M85 130 L110 110 L100 140 L128 122" stroke="#EF4444" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M395 115 L418 98 L406 128 L430 112" stroke="#EF4444" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <!-- Sweat drops -->
    <path d="M145 170 Q135 190 145 196 Q155 190 145 170 Z" fill="#60A5FA"/>
    <path d="M360 165 Q350 185 360 191 Q370 185 360 165 Z" fill="#60A5FA"/>
    <!-- Body -->
    <path d="M250 260 L250 435" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M250 435 Q215 490 200 532" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M250 435 Q285 490 300 532" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <!-- Arms gripping head -->
    <path d="M250 285 Q150 265 172 175" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M250 285 Q350 265 328 175" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <!-- Head -->
    <circle cx="250" cy="175" r="76" fill="#FFFFFF" stroke="${INK}" stroke-width="10"/>
    <path d="M235 100 Q225 68 248 64 M255 99 Q268 64 285 74" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <!-- Furrowed brows & stressed eyes -->
    <path d="M214 142 L238 156" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M286 142 L262 156" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="226" cy="164" r="6" fill="${INK}"/>
    <circle cx="274" cy="164" r="6" fill="${INK}"/>
    <!-- Open frustrated mouth -->
    <ellipse cx="250" cy="204" rx="22" ry="15" fill="#FCA5A5" stroke="${INK}" stroke-width="6"/>
  `),

  excited: () => wrapSvg(500, 560, `
    <!-- Sunny golden aura -->
    <ellipse cx="250" cy="275" rx="195" ry="215" fill="#DCFCE7" opacity="0.65"/>
    <!-- Sparkles & stars -->
    <path d="M95 110 L103 130 L124 134 L106 146 L110 167 L95 155 L78 167 L83 146 L66 134 L87 130 Z" fill="#F59E0B"/>
    <path d="M400 100 L407 118 L426 121 L410 132 L414 150 L400 140 L386 150 L390 132 L374 121 L393 118 Z" fill="#10B981"/>
    <circle cx="130" cy="215" r="8" fill="#3B82F6"/>
    <circle cx="385" cy="210" r="8" fill="#EC4899"/>
    <!-- Body (dynamic lean) -->
    <path d="M250 250 Q256 340 250 425" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <!-- Happy bent legs -->
    <path d="M250 425 Q210 475 190 525" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M250 425 Q290 475 312 525" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <!-- Arms raised in excitement -->
    <path d="M250 280 Q175 235 135 160" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M250 280 Q325 235 365 160" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <!-- Head -->
    <circle cx="250" cy="165" r="76" fill="#FFFFFF" stroke="${INK}" stroke-width="10"/>
    <ellipse cx="205" cy="182" rx="13" ry="8" fill="#FDBA74" opacity="0.7"/>
    <ellipse cx="295" cy="182" rx="13" ry="8" fill="#FDBA74" opacity="0.7"/>
    <path d="M238 90 Q230 58 250 54 M256 89 Q268 54 285 65" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <!-- Happy arched eyes -->
    <path d="M214 158 Q226 142 238 158" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M262 158 Q274 142 286 158" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/>
    <!-- Big joyful smile -->
    <path d="M218 184 Q250 226 282 184 Z" fill="#FB7185" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  `),

  explaining: () => wrapSvg(500, 560, `
    <!-- Soft sky-blue aura -->
    <ellipse cx="265" cy="275" rx="185" ry="210" fill="#DBEAFE" opacity="0.6"/>
    <!-- Body -->
    <path d="M270 255 Q275 345 265 430" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M265 430 Q232 485 218 530" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M265 430 Q302 485 316 530" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <!-- Left arm pointing toward props on the left -->
    <path d="M270 285 Q185 275 110 245" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <!-- Pointing hand circle -->
    <circle cx="105" cy="243" r="12" fill="#FDE68A" stroke="${INK}" stroke-width="6"/>
    <!-- Right arm relaxed -->
    <path d="M270 285 Q335 330 320 390" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <!-- Head -->
    <circle cx="270" cy="168" r="76" fill="#FFFFFF" stroke="${INK}" stroke-width="10"/>
    <ellipse cx="225" cy="184" rx="12" ry="7" fill="#FCA5A5" opacity="0.6"/>
    <ellipse cx="312" cy="184" rx="12" ry="7" fill="#FCA5A5" opacity="0.6"/>
    <path d="M256 93 Q246 60 266 56 M272 92 Q284 58 302 68" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <!-- Friendly eyes -->
    <circle cx="244" cy="158" r="7" fill="${INK}"/>
    <circle cx="292" cy="158" r="7" fill="${INK}"/>
    <path d="M230 138 Q244 130 258 138" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M278 138 Q292 130 306 138" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <!-- Warm explaining smile -->
    <path d="M244 190 Q268 214 294 190" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/>
  `),

  happy: () => wrapSvg(500, 560, `
    <!-- Warm celebration aura -->
    <ellipse cx="250" cy="270" rx="195" ry="215" fill="#FEF9C3" opacity="0.7"/>
    <!-- Confetti -->
    <rect x="85" y="100" width="18" height="10" rx="3" fill="#EC4899" transform="rotate(25 85 100)"/>
    <rect x="395" y="110" width="18" height="10" rx="3" fill="#3B82F6" transform="rotate(-20 395 110)"/>
    <circle cx="115" cy="180" r="8" fill="#10B981"/>
    <circle cx="390" cy="190" r="9" fill="#F59E0B"/>
    <!-- Jumping body -->
    <path d="M250 245 L250 405" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <!-- Jumping bent legs -->
    <path d="M250 405 Q205 455 180 485" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M250 405 Q295 455 320 485" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <!-- Cheering arms -->
    <path d="M250 275 Q175 245 140 185" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M250 275 Q325 245 360 185" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <!-- Head -->
    <circle cx="250" cy="160" r="76" fill="#FFFFFF" stroke="${INK}" stroke-width="10"/>
    <ellipse cx="205" cy="176" rx="13" ry="8" fill="#FCA5A5" opacity="0.7"/>
    <ellipse cx="295" cy="176" rx="13" ry="8" fill="#FCA5A5" opacity="0.7"/>
    <path d="M238 85 Q230 53 250 49 M256 84 Q268 49 285 60" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <circle cx="225" cy="150" r="7" fill="${INK}"/>
    <circle cx="275" cy="150" r="7" fill="${INK}"/>
    <path d="M216 178 Q250 220 284 178 Z" fill="#FB7185" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  `),

  shocked: () => wrapSvg(500, 560, `
    <!-- Vibrant orange/yellow aura -->
    <ellipse cx="250" cy="275" rx="190" ry="210" fill="#FFEDD5" opacity="0.7"/>
    <!-- Exclamation marks -->
    <text x="88" y="135" font-family="Comic Sans MS, sans-serif" font-size="62" font-weight="bold" fill="#EA580C" transform="rotate(-15 88 135)">!</text>
    <text x="392" y="130" font-family="Comic Sans MS, sans-serif" font-size="54" font-weight="bold" fill="#EF4444" transform="rotate(15 392 130)">!</text>
    <!-- Body -->
    <path d="M250 260 L250 435" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M250 435 Q220 490 210 532" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M250 435 Q280 490 290 532" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <!-- Hands near cheeks -->
    <path d="M250 285 Q165 295 162 215" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M250 285 Q335 295 338 215" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <!-- Head -->
    <circle cx="250" cy="175" r="76" fill="#FFFFFF" stroke="${INK}" stroke-width="10"/>
    <path d="M238 100 Q230 65 250 60 M256 99 Q268 62 285 72" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <!-- Wide shocked eyes -->
    <circle cx="224" cy="158" r="14" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
    <circle cx="224" cy="158" r="5" fill="${INK}"/>
    <circle cx="276" cy="158" r="14" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
    <circle cx="276" cy="158" r="5" fill="${INK}"/>
    <!-- O-mouth -->
    <ellipse cx="250" cy="204" rx="15" ry="20" fill="#FCA5A5" stroke="${INK}" stroke-width="6"/>
  `),

  teaching: () => wrapSvg(500, 560, `
    <!-- Mint/teal aura -->
    <ellipse cx="260" cy="275" rx="185" ry="210" fill="#D1FAE5" opacity="0.6"/>
    <path d="M260 255 L260 430" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M260 430 Q228 485 215 530" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M260 430 Q292 485 305 530" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <!-- Left arm open gesture -->
    <path d="M260 285 Q185 305 145 255" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <!-- Right arm holding pointer -->
    <path d="M260 285 Q330 325 365 280" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <line x1="365" y1="280" x2="415" y2="215" stroke="#D97706" stroke-width="7" stroke-linecap="round"/>
    <!-- Head -->
    <circle cx="260" cy="168" r="76" fill="#FFFFFF" stroke="${INK}" stroke-width="10"/>
    <!-- Glasses -->
    <circle cx="235" cy="160" r="20" fill="#EFF6FF" fill-opacity="0.5" stroke="#2563EB" stroke-width="5"/>
    <circle cx="285" cy="160" r="20" fill="#EFF6FF" fill-opacity="0.5" stroke="#2563EB" stroke-width="5"/>
    <line x1="255" y1="160" x2="265" y2="160" stroke="#2563EB" stroke-width="5"/>
    <circle cx="235" cy="160" r="5" fill="${INK}"/>
    <circle cx="285" cy="160" r="5" fill="${INK}"/>
    <path d="M242 93 Q232 60 252 56 M258 92 Q270 58 288 68" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M236 196 Q260 216 284 196" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/>
  `),

  sad: () => wrapSvg(500, 560, `
    <!-- Soft blue/lavender aura -->
    <ellipse cx="250" cy="285" rx="185" ry="205" fill="#E0E7FF" opacity="0.6"/>
    <path d="M250 270 Q242 355 250 435" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M250 435 Q222 490 212 532" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M250 435 Q278 490 288 532" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <!-- Slumped arms -->
    <path d="M248 295 Q195 345 205 405" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M248 295 Q305 345 295 405" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <!-- Head drooping slightly -->
    <circle cx="250" cy="185" r="76" fill="#FFFFFF" stroke="${INK}" stroke-width="10"/>
    <path d="M238 110 Q230 78 250 74 M256 109 Q268 74 285 85" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M214 166 Q226 174 238 166" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M262 166 Q274 174 286 166" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/>
    <!-- Tear -->
    <path d="M284 178 Q292 195 284 201 Q276 195 284 178 Z" fill="#60A5FA"/>
    <path d="M228 214 Q250 196 272 214" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/>
  `)
};

// ---------------------------------------------------------------------------
// Colorful, Topic-Relevant Hand-Drawn Props (320x320 canvas)
// ---------------------------------------------------------------------------
const PROPS = {
  flashcard_cross: () => wrapSvg(320, 320, `
    <g transform="rotate(-5 160 160)">
      <rect x="45" y="45" width="230" height="230" rx="22" fill="#FEF3C7" stroke="${INK}" stroke-width="8"/>
      <rect x="65" y="65" width="190" height="190" rx="14" fill="#FFFFFF" stroke="#F59E0B" stroke-width="4" stroke-dasharray="10 6"/>
      <text x="160" y="175" text-anchor="middle" font-family="Comic Sans MS, Chalkboard SE, sans-serif" font-size="96" font-weight="bold" fill="#3B82F6">3</text>
      <text x="160" y="225" text-anchor="middle" font-family="Comic Sans MS, sans-serif" font-size="28" font-weight="bold" fill="#64748B">THREE</text>
    </g>
    <!-- Bold red hand-drawn X -->
    <path d="M60 60 L260 260" stroke="#EF4444" stroke-width="18" stroke-linecap="round" opacity="0.9"/>
    <path d="M260 60 L60 260" stroke="#EF4444" stroke-width="18" stroke-linecap="round" opacity="0.9"/>
  `),

  question_bubble: () => wrapSvg(320, 320, `
    <path d="M55 70 Q55 35 160 35 Q265 35 265 130 Q265 220 175 220 L110 275 L120 218 Q55 210 55 130 Z" fill="#DBEAFE" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <text x="160" y="168" text-anchor="middle" font-family="Comic Sans MS, Chalkboard SE, sans-serif" font-size="115" font-weight="bold" fill="#2563EB">?</text>
  `),

  music_notes: () => wrapSvg(320, 320, `
    <circle cx="160" cy="160" r="130" fill="#EDE9FE" opacity="0.7"/>
    <!-- Note 1 -->
    <g transform="translate(55, 65)">
      <ellipse cx="30" cy="145" rx="26" ry="18" fill="#8B5CF6" stroke="${INK}" stroke-width="6" transform="rotate(-18 30 145)"/>
      <line x1="52" y1="140" x2="52" y2="30" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <path d="M52 30 Q95 45 85 85" stroke="#8B5CF6" stroke-width="10" stroke-linecap="round" fill="none"/>
    </g>
    <!-- Note 2 -->
    <g transform="translate(145, 95)">
      <ellipse cx="28" cy="140" rx="24" ry="17" fill="#EC4899" stroke="${INK}" stroke-width="6" transform="rotate(-18 28 140)"/>
      <ellipse cx="105" cy="125" rx="24" ry="17" fill="#EC4899" stroke="${INK}" stroke-width="6" transform="rotate(-18 105 125)"/>
      <line x1="48" y1="135" x2="48" y2="35" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <line x1="125" y1="120" x2="125" y2="20" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <path d="M48 35 L125 20" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    </g>
  `),

  brain_spark: () => wrapSvg(320, 320, `
    <circle cx="160" cy="165" r="125" fill="#FCE7F3" opacity="0.65"/>
    <!-- Cute colorful brain -->
    <path d="M160 85 C115 70, 70 100, 75 145 C55 165, 68 210, 105 215 C115 245, 155 245, 160 225 C165 245, 205 245, 215 215 C252 210, 265 165, 245 145 C250 100, 205 70, 160 85 Z" fill="#F9A8D4" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <line x1="160" y1="88" x2="160" y2="225" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M110 130 Q130 145 115 165" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M210 130 Q190 145 205 165" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <!-- Sparks -->
    <path d="M160 30 L160 58 M95 50 L112 72 M225 50 L208 72" stroke="#F59E0B" stroke-width="8" stroke-linecap="round"/>
  `),

  monster_cup: () => wrapSvg(320, 320, `
    <circle cx="160" cy="165" r="130" fill="#D1FAE5" opacity="0.7"/>
    <!-- Cute Monster Cup -->
    <path d="M75 100 L245 100 L220 275 Q160 290 100 275 Z" fill="#34D399" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <ellipse cx="160" cy="100" rx="85" ry="20" fill="#059669" stroke="${INK}" stroke-width="8"/>
    <!-- Googly eyes -->
    <circle cx="122" cy="160" r="24" fill="#FFFFFF" stroke="${INK}" stroke-width="6"/>
    <circle cx="125" cy="160" r="10" fill="${INK}"/>
    <circle cx="198" cy="160" r="24" fill="#FFFFFF" stroke="${INK}" stroke-width="6"/>
    <circle cx="195" cy="160" r="10" fill="${INK}"/>
    <!-- Happy monster mouth with teeth -->
    <path d="M115 215 Q160 258 205 215 Z" fill="#1E293B" stroke="${INK}" stroke-width="5"/>
    <polygon points="135,216 144,232 153,216" fill="#FFFFFF"/>
    <polygon points="168,216 177,232 186,216" fill="#FFFFFF"/>
    <!-- Dropping strawberry into cup -->
    <path d="M160 32 C142 32, 134 55, 148 75 C154 84, 166 84, 172 75 C186 55, 178 32, 160 32 Z" fill="#EF4444" stroke="${INK}" stroke-width="5"/>
    <path d="M148 34 Q160 20 172 34" stroke="#16A34A" stroke-width="7" stroke-linecap="round" fill="none"/>
  `),

  strawberry: () => wrapSvg(320, 320, `
    <circle cx="160" cy="170" r="120" fill="#FEE2E2" opacity="0.65"/>
    <!-- Strawberry body -->
    <path d="M160 75 C95 75, 70 140, 105 215 C128 265, 192 265, 215 215 C250 140, 225 75, 160 75 Z" fill="#EF4444" stroke="${INK}" stroke-width="8"/>
    <!-- Leaves -->
    <path d="M115 80 Q135 45 160 72 Q185 45 205 80 Q180 95 160 85 Q140 95 115 80 Z" fill="#22C55E" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <!-- Seeds -->
    <circle cx="130" cy="135" r="5" fill="#FDE047"/>
    <circle cx="160" cy="130" r="5" fill="#FDE047"/>
    <circle cx="190" cy="135" r="5" fill="#FDE047"/>
    <circle cx="145" cy="170" r="5" fill="#FDE047"/>
    <circle cx="175" cy="170" r="5" fill="#FDE047"/>
    <circle cx="160" cy="210" r="5" fill="#FDE047"/>
  `),

  number_blocks: () => wrapSvg(320, 320, `
    <circle cx="160" cy="165" r="125" fill="#FEF3C7" opacity="0.7"/>
    <!-- Block 1 -->
    <rect x="55" y="155" width="95" height="95" rx="14" fill="#60A5FA" stroke="${INK}" stroke-width="7"/>
    <text x="102" y="220" text-anchor="middle" font-family="Comic Sans MS, sans-serif" font-size="56" font-weight="bold" fill="#FFFFFF">1</text>
    <!-- Block 2 -->
    <rect x="165" y="155" width="95" height="95" rx="14" fill="#F87171" stroke="${INK}" stroke-width="7"/>
    <text x="212" y="220" text-anchor="middle" font-family="Comic Sans MS, sans-serif" font-size="56" font-weight="bold" fill="#FFFFFF">2</text>
    <!-- Block 3 on top -->
    <rect x="110" y="55" width="95" height="95" rx="14" fill="#FBBF24" stroke="${INK}" stroke-width="7"/>
    <text x="157" y="120" text-anchor="middle" font-family="Comic Sans MS, sans-serif" font-size="56" font-weight="bold" fill="#FFFFFF">3</text>
  `),

  calendar_3days: () => wrapSvg(320, 320, `
    <rect x="45" y="55" width="230" height="215" rx="20" fill="#FFFFFF" stroke="${INK}" stroke-width="8"/>
    <path d="M45 110 L275 110 L275 75 Q275 55 255 55 L65 55 Q45 55 45 75 Z" fill="#10B981" stroke="${INK}" stroke-width="8"/>
    <!-- Rings -->
    <rect x="95" y="35" width="16" height="36" rx="8" fill="#E5E7EB" stroke="${INK}" stroke-width="5"/>
    <rect x="205" y="35" width="16" height="36" rx="8" fill="#E5E7EB" stroke="${INK}" stroke-width="5"/>
    <text x="160" y="92" text-anchor="middle" font-family="Comic Sans MS, sans-serif" font-size="28" font-weight="bold" fill="#FFFFFF">3 DAYS</text>
    <!-- 3 Checkmarks -->
    <path d="M78 185 L95 202 L125 162" stroke="#10B981" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M140 185 L157 202 L187 162" stroke="#10B981" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M202 185 L219 202 L249 162" stroke="#10B981" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  `),

  trophy_star: () => wrapSvg(320, 320, `
    <circle cx="160" cy="160" r="125" fill="#FEF3C7" opacity="0.8"/>
    <path d="M160 40 L192 115 L272 122 L212 175 L230 255 L160 212 L90 255 L108 175 L48 122 L128 115 Z" fill="#FBBF24" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <circle cx="138" cy="145" r="7" fill="${INK}"/>
    <circle cx="182" cy="145" r="7" fill="${INK}"/>
    <path d="M142 172 Q160 190 178 172" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/>
  `),

  lightbulb: () => wrapSvg(320, 320, `
    <circle cx="160" cy="145" r="115" fill="#FEF9C3" opacity="0.8"/>
    <path d="M160 55 C110 55, 85 95, 95 140 C102 168, 125 182, 128 212 L192 212 C195 182, 218 168, 225 140 C235 95, 210 55, 160 55 Z" fill="#FDE047" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <rect x="130" y="212" width="60" height="22" rx="6" fill="#94A3B8" stroke="${INK}" stroke-width="6"/>
    <rect x="136" y="236" width="48" height="18" rx="6" fill="#64748B" stroke="${INK}" stroke-width="6"/>
    <path d="M160 22 L160 40 M72 72 L88 86 M248 72 L232 86 M50 140 L72 140 M248 140 L270 140" stroke="#F59E0B" stroke-width="8" stroke-linecap="round"/>
  `),

  book_open: () => wrapSvg(320, 320, `
    <circle cx="160" cy="165" r="125" fill="#E0F2FE" opacity="0.7"/>
    <path d="M45 85 Q105 65 160 95 L160 245 Q105 215 45 235 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M275 85 Q215 65 160 95 L160 245 Q215 215 275 235 Z" fill="#F8FAFC" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <line x1="72" y1="125" x2="132" y2="128" stroke="#3B82F6" stroke-width="7" stroke-linecap="round"/>
    <line x1="72" y1="158" x2="132" y2="161" stroke="#94A3B8" stroke-width="7" stroke-linecap="round"/>
    <line x1="188" y1="128" x2="248" y2="125" stroke="#EC4899" stroke-width="7" stroke-linecap="round"/>
    <line x1="188" y1="161" x2="248" y2="158" stroke="#94A3B8" stroke-width="7" stroke-linecap="round"/>
  `),

  checklist: () => wrapSvg(320, 320, `
    <rect x="60" y="50" width="200" height="230" rx="18" fill="#FFFFFF" stroke="${INK}" stroke-width="8"/>
    <rect x="115" y="34" width="90" height="32" rx="10" fill="#F59E0B" stroke="${INK}" stroke-width="6"/>
    <path d="M88 115 L102 129 L124 102" stroke="#10B981" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <line x1="140" y1="118" x2="230" y2="118" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <path d="M88 175 L102 189 L124 162" stroke="#10B981" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <line x1="140" y1="178" x2="230" y2="178" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <path d="M88 235 L102 249 L124 222" stroke="#10B981" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <line x1="140" y1="238" x2="215" y2="238" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
  `),

  clock_timer: () => wrapSvg(320, 320, `
    <circle cx="160" cy="170" r="110" fill="#FEF3C7" stroke="${INK}" stroke-width="8"/>
    <circle cx="160" cy="170" r="88" fill="#FFFFFF" stroke="#F59E0B" stroke-width="5"/>
    <rect x="135" y="36" width="50" height="22" rx="8" fill="#EF4444" stroke="${INK}" stroke-width="6"/>
    <line x1="160" y1="170" x2="160" y2="105" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <line x1="160" y1="170" x2="210" y2="195" stroke="#EF4444" stroke-width="8" stroke-linecap="round"/>
    <circle cx="160" cy="170" r="9" fill="${INK}"/>
  `),

  heart_care: () => wrapSvg(320, 320, `
    <circle cx="160" cy="160" r="120" fill="#FFE4E6" opacity="0.7"/>
    <path d="M160 250 C70 190, 50 115, 95 78 C128 52, 160 85, 160 105 C160 85, 192 52, 225 78 C270 115, 250 190, 160 250 Z" fill="#FB7185" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
  `),

  card_backdrop: (color = '#FEF3C7', border = '#F59E0B') => wrapSvg(620, 340, `
    <rect x="8" y="8" width="604" height="324" rx="28" fill="${color}" fill-opacity="0.45" stroke="${border}" stroke-width="4" stroke-dasharray="14 10"/>
  `)
};

// Map legacy numeric poses 0,1,2 to expressive poses too
const POSE_ALIASES = {
  '0': 'happy',
  '1': 'frustrated',
  '2': 'curious',
  'thinking': 'curious',
  'overwhelmed': 'frustrated',
  'celebrating': 'happy',
  'pointing': 'explaining',
  'surprised': 'shocked',
  'confident': 'teaching',
  'disappointed': 'sad'
};

async function main() {
  const [, , kind, name, outPath, arg1, arg2] = process.argv;
  if (!kind || !name || !outPath) {
    console.error('Usage: art_generator.mjs <pose|prop|backdrop> <name> <outPath> [color] [border]');
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(outPath), {recursive: true});

  let svg;
  if (kind === 'svg') {
    svg = fs.readFileSync(name, 'utf-8');
  } else if (kind === 'pose') {
    const key = POSE_ALIASES[String(name).toLowerCase()] || String(name).toLowerCase();
    const fn = POSES[key] || POSES.curious;
    svg = fn();
  } else if (kind === 'backdrop') {
    svg = PROPS.card_backdrop(arg1 || '#FEF3C7', arg2 || '#F59E0B');
  } else {
    const fn = PROPS[name] || PROPS.lightbulb;
    svg = fn();
  }

  await sharp(Buffer.from(svg)).png().toFile(outPath);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
