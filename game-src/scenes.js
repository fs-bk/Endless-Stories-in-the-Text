/* Hand-drawn SVG plates for 字里千秋.
 * Flat, ink-lined illustrations with a muted, low-glare palette.
 * No gradients and no shared <defs> ids, so every inline SVG is independent.
 */
(function () {
  const wrap = (vb, body, cls) =>
    `<svg class="scene-svg${cls ? ' ' + cls : ''}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;
  const strokes = 'stroke-linecap="round" stroke-linejoin="round"';
  const star = (x, y, r, fill) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const sparkle = (x, y, s, fill) =>
    `<path d="M${x} ${y - s} Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z" fill="${fill}"/>`;

  /* ───────────────────────── Era scenes · 320 × 190 ───────────────────────── */

  const ancientScene = wrap(
    '0 0 320 190',
    `<rect width="320" height="190" fill="#DCE6D5"/>
     <circle cx="258" cy="46" r="42" fill="none" stroke="#D7A65F" stroke-width="1.3" opacity=".45"/>
     <circle cx="258" cy="46" r="29" fill="#D7A65F"/>
     <path d="M0 117 C44 88 90 91 128 108 C172 83 213 85 247 101 C274 88 301 92 320 105 L320 190 L0 190Z" fill="#A9C0A2"/>
     <path d="M0 144 C45 121 85 126 124 140 C180 113 224 126 262 139 C286 128 306 129 320 134 L320 190 L0 190Z" fill="#7E9B83"/>
     <path d="M188 190 C193 164 202 148 223 132 L236 139 C218 153 211 168 210 190Z" fill="#B5CCBF" opacity=".9"/>
     <g ${strokes} stroke="#4F6658" stroke-width="2">
       <path d="M224 138 L304 138 L290 122 L239 122Z" fill="#D4B985"/>
       <path d="M240 122 L287 122 L275 108 L253 108Z" fill="#C9A66E"/>
       <path d="M253 108 L273 108 L266 97 L260 97Z" fill="#E4D0A9"/>
       <path d="M260 108 L260 122" stroke-width="1.6"/>
       <path d="M229 132 L299 132" stroke-width="1.2" opacity=".55"/>
       <path d="M246 116 L282 116" stroke-width="1.2" opacity=".55"/>
     </g>
     <g fill="#345045">
       <circle cx="67" cy="130" r="7"/>
       <path d="M52 158 C54 146 60 140 67 140 C75 140 82 147 84 158Z"/>
       <circle cx="141" cy="132" r="7"/>
       <path d="M127 160 C129 148 135 142 141 142 C149 142 156 149 158 160Z"/>
     </g>
     <g ${strokes}>
       <path d="M90 158 L119 146 M91 147 L120 159" stroke="#5D503E" stroke-width="5"/>
       <path d="M104 153 C93 146 99 135 107 126 C108 136 117 139 110 153Z" fill="#BC6C51" stroke="#8E4B3A" stroke-width="1.4"/>
       <path d="M105 152 C100 146 104 140 108 136 C110 142 112 146 105 152Z" fill="#E1B26B"/>
       <circle cx="115" cy="119" r="1.8" fill="#D9A55F"/>
       <circle cx="94" cy="120" r="1.3" fill="#D9A55F"/>
       <circle cx="108" cy="109" r="1.3" fill="#E9CB90"/>
     </g>
     <g fill="none" stroke="#4B6255" stroke-width="1.6" ${strokes}>
       <path d="M178 62 q5 -5 10 0 q5 -5 10 0"/>
       <path d="M203 49 q4 -4 8 0 q4 -4 8 0"/>
       <path d="M40 177 q3 -6 6 0 M46 177 q3 -7 6 0 M276 174 q3 -6 6 0 M284 174 q3 -5 6 0"/>
     </g>`
  );

  const earlyScene = wrap(
    '0 0 320 190',
    `<rect width="320" height="190" fill="#EEE1CA"/>
     <circle cx="73" cy="54" r="43" fill="none" stroke="#D8A15B" stroke-width="1.3" opacity=".5"/>
     <circle cx="73" cy="54" r="31" fill="#D8A15B"/>
     <path d="M226 114 C250 92 292 86 320 104 L320 114Z" fill="#9CAE8C"/>
     <path d="M251 104 q10 -10 20 0 q4 -8 12 -5 l0 15 l-34 0Z" fill="#738A77" opacity=".85"/>
     <rect y="111" width="320" height="79" fill="#76939C"/>
     <path d="M0 121 q18 -8 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0" fill="none" stroke="#AAC2C2" stroke-width="1.6" opacity=".7"/>
     <path d="M0 176 q20 -9 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 L320 190 L0 190Z" fill="#5B7A85"/>
     <path d="M0 181 q18 -7 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0" fill="none" stroke="#D6E0D8" stroke-width="1.3" opacity=".55"/>
     <path d="M24 154 C58 140 80 118 119 106 C166 91 198 88 243 86" fill="none" stroke="#F4EAD7" stroke-width="1.8" stroke-dasharray="2 7" ${strokes}/>
     <g ${strokes} stroke="#354E48" stroke-width="2.3">
       <path d="M118 121 Q158 135 209 121 L199 141 Q157 152 128 139Z" fill="#344F48"/>
       <path d="M125 132 Q158 143 204 131" fill="none" stroke="#D4AB69" stroke-width="2"/>
       <path d="M159 59 L159 126" stroke-width="2.6"/>
       <path d="M184 78 L184 124" stroke-width="2.2"/>
       <path d="M154 68 Q128 86 136 111 L154 111Z" fill="#FAF1DF"/>
       <path d="M164 73 Q186 87 180 105 L164 105Z" fill="#D6AD6F"/>
       <path d="M185 85 Q166 99 173 119 L185 119Z" fill="#F6EAD6"/>
       <path d="M158 60 L177 66 L158 73Z" fill="#B8664C" stroke-width="1.6"/>
     </g>
     <g transform="translate(278 49)" ${strokes} stroke="#3E544D" stroke-width="1.7">
       <circle r="23" fill="#F5EBD9"/>
       <circle r="17" fill="none" opacity=".4" stroke-width="1"/>
       <path d="M0 -24 L5 -5 L24 0 L5 5 L0 24 L-5 5 L-24 0 L-5 -5Z" fill="#BE6A50"/>
       <path d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3Z" fill="#D6A963"/>
       <path d="M-24 0 L-17 -3 M24 0 L17 3 M0 -24 L-3 -17 M0 24 L3 17" fill="none"/>
     </g>
     <g fill="none" stroke="#4A625A" stroke-width="1.6" ${strokes}>
       <path d="M33 82 q5 -5 10 0 q5 -5 10 0"/>
       <path d="M218 50 q4 -4 8 0 q4 -4 8 0"/>
       <path d="M58 100 q4 -4 8 0 q4 -4 8 0"/>
     </g>`
  );

  const modernScene = wrap(
    '0 0 320 190',
    `<rect width="320" height="190" fill="#506E7A"/>
     <g fill="#F2E8D3">
       <circle cx="45" cy="33" r="1.6"/><circle cx="103" cy="23" r="1.1"/><circle cx="142" cy="48" r="1.4"/>
       <circle cx="178" cy="20" r="1.1"/><circle cx="224" cy="40" r="1.6"/><circle cx="292" cy="25" r="1.2"/>
       <circle cx="265" cy="78" r="1.3"/><circle cx="36" cy="76" r="1.2"/>
     </g>
     ${sparkle(270, 56, 6, '#E8D2A2')}
     ${sparkle(112, 74, 4.5, '#E8D2A2')}
     <circle cx="92" cy="48" r="24" fill="#F0E4CC"/>
     <circle cx="102" cy="42" r="22" fill="#506E7A"/>
     <ellipse cx="159" cy="92" rx="108" ry="39" transform="rotate(-27 159 92)" fill="none" stroke="#E5D4AE" stroke-width="1.6" stroke-dasharray="2 7" opacity=".75"/>
     <g ${strokes}>
       <circle cx="46" cy="214" r="102" fill="#6D8E7F"/>
       <path d="M-20 180 C15 165 48 172 56 189 C79 177 112 185 126 203 C143 199 151 208 156 218 L-20 246Z" fill="#8FAD91" opacity=".85"/>
       <path d="M20 149 C30 146 41 153 37 164 C51 174 45 190 32 190 C22 202 4 198 0 184" fill="#D7BE91"/>
       <path d="M78 163 C90 160 99 168 97 180 C112 183 118 198 102 204 C96 214 76 210 72 198" fill="#D7BE91"/>
       <circle cx="46" cy="214" r="102" fill="none" stroke="#DDE4D8" stroke-width="1.8" opacity=".55"/>
     </g>
     <g transform="translate(190 130) rotate(34)" ${strokes}>
       <path d="M0 60 C-12 82 -10 94 0 92 C10 94 12 82 0 60Z" fill="#D9AC68" stroke="#E9D3A6" stroke-width="1.5"/>
       <path d="M0 60 C-5 75 -4 87 0 88 C4 87 5 75 0 60Z" fill="#F2D899"/>
       <path d="M-12 44 L-31 60 L-11 60Z" fill="#BE6E52" stroke="none"/>
       <path d="M12 44 L31 60 L11 60Z" fill="#BE6E52" stroke="none"/>
       <path d="M0 45 L0 64 L-7 55 M0 45 L0 64 L7 55" fill="#D6AB6B" stroke="none"/>
       <path d="M0 -64 C17 -45 18 12 11 50 L-11 50 C-18 12 -17 -45 0 -64Z" fill="#F4ECDD" stroke="none"/>
       <path d="M0 -64 C8 -54 13 -41 15 -29 L-15 -29 C-13 -41 -8 -54 0 -64Z" fill="#BD7055" stroke="none"/>
       <path d="M-10 22 L10 22" stroke="#B8A482" stroke-width="1.4"/>
       <circle cx="0" cy="-8" r="10" fill="#4F7280" stroke="#E6D8BD" stroke-width="2.2"/>
       <circle cx="-3" cy="-11" r="2.3" fill="#DCE8E5"/>
     </g>
     <g fill="#E7DBC4" opacity=".85">
       <circle cx="148" cy="170" r="13"/><circle cx="166" cy="176" r="18"/><circle cx="190" cy="181" r="15"/><circle cx="136" cy="183" r="10"/>
     </g>
     <g transform="translate(268 124) rotate(24)" ${strokes}>
       <rect x="-8" y="-10" width="16" height="20" rx="3" fill="#E7D8BB" stroke="none"/>
       <rect x="-31" y="-7" width="19" height="14" rx="2" fill="#5C8390" stroke="none"/>
       <rect x="12" y="-7" width="19" height="14" rx="2" fill="#5C8390" stroke="none"/>
       <path d="M-12 0 L-31 0 M12 0 L31 0" stroke="#E7D8BB" stroke-width="1.5"/>
       <path d="M0 -15 L0 -24" stroke="#E7D8BB" stroke-width="1.6"/>
       <circle cx="0" cy="-26" r="2.5" fill="#D6AB69" stroke="none"/>
     </g>`
  );

  /* ───────────────────────── 18 event plates · 460 × 300 ───────────────────────── */

  const fire = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#2B4640"/>
     <g fill="#EEE4CF">
       <circle cx="28" cy="34" r="1.6"/><circle cx="84" cy="20" r="1.1"/><circle cx="142" cy="42" r="1.4"/>
       <circle cx="208" cy="22" r="1"/><circle cx="319" cy="24" r="1.5"/><circle cx="410" cy="32" r="1.1"/>
       <circle cx="43" cy="82" r="1.1"/><circle cx="390" cy="82" r="1.3"/><circle cx="338" cy="48" r="1.1"/>
     </g>
     ${sparkle(384, 44, 6, '#E9D2A0')}
     <circle cx="68" cy="55" r="23" fill="#F0E5CF"/>
     <circle cx="78" cy="49" r="21" fill="#2B4640"/>
     <path d="M0 224 C55 186 112 186 152 208 C206 170 266 184 304 212 C352 188 404 196 460 208 L460 300 L0 300Z" fill="#355B52"/>
     <path d="M0 252 C70 228 130 238 182 250 C250 218 330 232 460 244 L460 300 L0 300Z" fill="#3C665B"/>
     <circle cx="196" cy="224" r="98" fill="#D6A25A" opacity=".14"/>
     <circle cx="196" cy="224" r="66" fill="#D6A25A" opacity=".1"/>
     <g ${strokes}>
       <path d="M161 250 L230 234 M163 233 L228 252" stroke="#8A6950" stroke-width="10"/>
       <path d="M196 244 C166 226 178 199 199 163 C200 190 224 191 213 218 C227 213 228 199 225 188 C238 211 232 240 196 244Z" fill="#C27455" stroke="#8E4B3A" stroke-width="2"/>
       <path d="M197 239 C182 228 190 211 200 193 C202 211 216 214 206 231 C214 226 215 219 214 213 C222 229 214 240 197 239Z" fill="#DDA45D" stroke="none"/>
       <path d="M198 237 C191 229 197 218 200 208 C203 219 210 222 205 233Z" fill="#F1D798" stroke="none"/>
     </g>
     <g fill="#D8A660">
       <circle cx="209" cy="150" r="2.6"/><circle cx="177" cy="168" r="1.7"/><circle cx="156" cy="192" r="1.4"/>
       <circle cx="229" cy="176" r="1.7"/><circle cx="200" cy="136" r="1.3"/><circle cx="174" cy="201" r="1.1"/>
     </g>
     <!-- seated listeners -->
     <g fill="#24403A" ${strokes} stroke="#1F3933" stroke-width="1.5">
       <circle cx="92" cy="207" r="11"/>
       <path d="M66 256 C68 233 79 220 93 220 C111 220 123 236 124 256Z"/>
       <path d="M119 240 q16 3 27 10 q-12 6 -26 2" fill="#24403A"/>
       <circle cx="288" cy="207" r="11"/>
       <path d="M263 256 C265 236 276 220 291 220 C306 220 318 235 322 256Z"/>
       <path d="M269 242 q-15 4 -24 11 q12 5 25 1" fill="#24403A"/>
     </g>
     <!-- shared imagination -->
     <g ${strokes} stroke="#2E4B43" stroke-width="2.2">
       <path d="M266 65 C266 47 282 37 304 37 L362 37 C383 37 393 49 393 65 C393 81 381 91 361 91 L325 91 L303 108 L307 89 C282 88 266 82 266 65Z" fill="#F2E8D6"/>
       <path d="M340 28 C340 13 356 5 378 5 L419 5 C437 5 448 16 448 30 C448 43 438 51 422 52 L427 65 L410 52 L376 52 C357 52 340 45 340 28Z" fill="#DCE5D3"/>
     </g>
     <g ${strokes} stroke="#51706A" stroke-width="1.8" fill="none">
       <path d="M286 62 q8 -8 16 0 q8 -8 16 0"/><circle cx="339" cy="65" r="7" fill="#D4A25F" stroke="none"/>
       <path d="M362 26 q10 -10 20 0 q10 -10 20 0"/>
     </g>
     ${sparkle(346, 65, 8, '#D4A25F')}
     ${sparkle(404, 28, 6, '#C37557')}`
  );

  const farm = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#E5E9D7"/>
     <circle cx="365" cy="62" r="58" fill="none" stroke="#D4A15D" stroke-width="1.4" opacity=".45"/>
     <circle cx="365" cy="62" r="38" fill="#D4A15D"/>
     <path d="M0 155 C68 123 132 126 190 145 C248 117 316 120 370 139 C401 127 432 128 460 138 L460 300 L0 300Z" fill="#B3C7A7"/>
     <path d="M0 183 C72 157 138 167 202 181 C276 152 350 167 460 175 L460 300 L0 300Z" fill="#93B18E"/>
     <path d="M0 225 C68 186 156 192 226 214 C288 183 354 188 460 205 L460 300 L0 300Z" fill="#759678"/>
     <path d="M0 268 C110 231 184 254 258 262 C324 244 392 238 460 244 L460 300 L0 300Z" fill="#557966"/>
     <g fill="none" stroke="#E8DFC3" stroke-width="1.5" opacity=".6">
       <path d="M12 208 C84 182 142 186 196 202"/><path d="M24 244 C96 214 148 222 202 236"/>
       <path d="M264 208 C322 188 378 187 438 196"/><path d="M254 250 C322 228 384 225 450 232"/>
     </g>
     <g transform="translate(170 107)" ${strokes} stroke="#4B5C4A" stroke-width="2.2">
       <path d="M-31 29 L31 29 L29 63 L-29 63Z" fill="#E6D0A8"/>
       <path d="M-37 29 L0 -8 L37 29Z" fill="#C79B5D"/>
       <path d="M-26 35 L26 35" stroke-width="1.1" opacity=".5"/>
       <rect x="-9" y="41" width="18" height="22" rx="2" fill="#7B5C42"/>
       <path d="M24 8 L24 25" stroke-width="3"/>
     </g>
     <g transform="translate(86 166)" ${strokes} stroke="#445C4A" stroke-width="2.2">
       <path d="M0 68 C-6 42 -1 18 4 0" fill="none" stroke="#6F7B4B"/>
       <path d="M2 50 C17 46 23 34 21 19 C9 25 4 37 2 50Z" fill="#D2AF63"/>
       <path d="M1 31 C-13 28 -18 18 -17 7 C-6 11 -1 20 1 31Z" fill="#C9A25A"/>
       <path d="M4 12 C16 9 24 -2 26 -14 C14 -10 7 -1 4 12Z" fill="#D6B66E"/>
       <path d="M3 61 C-7 57 -16 62 -21 70 C-11 72 -3 69 3 61Z" fill="#7E9B6A"/>
       <path d="M5 42 C16 40 25 46 30 54 C19 56 10 52 5 42Z" fill="#7E9B6A"/>
     </g>
     <g transform="translate(392 226)" ${strokes} stroke="#445C4A" stroke-width="2.2">
       <path d="M0 46 L0 -18" fill="none" stroke="#6F7B4B"/>
       <path d="M2 28 C15 24 19 15 18 3 C8 8 3 19 2 28Z" fill="#D2AF63"/>
       <path d="M1 8 C-11 5 -16 -3 -15 -13 C-5 -9 0 -1 1 8Z" fill="#C9A25A"/>
       <path d="M-2 -14 C8 -17 14 -24 16 -32 C6 -29 1 -23 -2 -14Z" fill="#D6B66E"/>
     </g>
     <g transform="translate(252 216)" ${strokes} stroke="#425D4F" stroke-width="2">
       <path d="M-18 62 C-17 43 -8 33 0 33 C10 33 19 44 21 62Z" fill="#F0E6D3"/>
       <circle cx="1" cy="20" r="12" fill="#F0E6D3"/>
       <path d="M-12 15 C-8 3 8 1 15 13 C5 10 -2 13 -12 15Z" fill="#D5A862"/>
       <path d="M-5 37 L-8 58 M8 37 L11 58" fill="none" stroke="#B69B70" stroke-width="1.5"/>
     </g>
     <g fill="#E6D3AA" stroke="#556B56" stroke-width="1.8">
       <ellipse cx="56" cy="282" rx="18" ry="8" transform="rotate(-14 56 282)"/>
       <ellipse cx="77" cy="273" rx="17" ry="8" transform="rotate(16 77 273)"/>
       <ellipse cx="430" cy="282" rx="17" ry="8" transform="rotate(12 430 282)"/>
     </g>
     <g fill="none" stroke="#DDE4D2" stroke-width="1.6" ${strokes}>
       <path d="M92 49 q6 -6 12 0 q6 -6 12 0"/><path d="M305 89 q5 -5 10 0 q5 -5 10 0"/>
     </g>`
  );

  const writing = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#EDE1CA"/>
     <circle cx="366" cy="82" r="74" fill="#DDB36D" opacity=".5"/>
     <circle cx="366" cy="82" r="58" fill="none" stroke="#B78A4E" stroke-width="1.3" opacity=".45"/>
     <path d="M0 238 C84 214 150 218 224 233 C302 215 382 217 460 230 L460 300 L0 300Z" fill="#D8C2A0"/>
     <path d="M0 264 C112 244 204 256 292 263 C356 249 412 248 460 255 L460 300 L0 300Z" fill="#C7AE89"/>
     <g transform="rotate(-3 222 158)" ${strokes} stroke="#6A513C" stroke-width="3.2">
       <rect x="121" y="50" width="202" height="212" rx="23" fill="#C69A64"/>
       <path d="M131 71 C180 78 248 75 309 69 L313 239 C249 234 184 237 131 245Z" fill="#D4AB77" stroke="none"/>
       <path d="M156 97 L170 108 L153 118 M155 139 L171 126 M183 92 L183 120 M207 94 L193 106 L207 118 M236 93 L236 121 M260 97 L274 108 L258 118 M286 95 L286 119" fill="none" stroke-width="3.6"/>
       <path d="M158 156 L158 178 M158 160 L174 170 L158 182 M186 157 L186 181 M210 155 L195 169 L212 181 M237 155 L237 183 M263 158 L275 169 L262 180 M290 157 L290 181" fill="none" stroke-width="3.2" opacity=".85"/>
       <path d="M159 203 L175 213 L160 224 M187 205 L187 227 M214 204 L229 214 L215 224 M243 204 L243 226 M270 204 L284 213 L270 224" fill="none" stroke-width="3.2" opacity=".85"/>
       <circle cx="268" cy="74" r="8" fill="none" stroke-width="1.8"/>
     </g>
     <g transform="rotate(29 352 182)" ${strokes} stroke="#6E5740" stroke-width="2.6">
       <path d="M318 132 L341 116 L354 141 L330 158Z" fill="#D6B58B"/>
       <path d="M332 150 L433 256 L420 264 L322 159Z" fill="#E7C995"/>
       <path d="M433 256 L445 252 L426 275Z" fill="#5C6F67"/>
       <path d="M342 127 L352 143" fill="none" stroke-width="1.5"/>
     </g>
     <g ${strokes} stroke="#755B42" stroke-width="2">
       <ellipse cx="67" cy="224" rx="23" ry="11" fill="#D9B37B" transform="rotate(-16 67 224)"/>
       <rect x="48" y="243" width="26" height="22" rx="5" fill="#B98D59" transform="rotate(-8 48 243)"/>
       <circle cx="97" cy="261" r="11" fill="#E0BC86"/>
       <path d="M76 195 L88 209 L75 222 M103 209 L117 212" fill="none" stroke-width="2"/>
     </g>
     <g transform="translate(341 259)" ${strokes} stroke="#6C5741" stroke-width="2">
       <path d="M0 18 C-3 2 7 -13 22 -20" fill="none" stroke="#9C8056" stroke-width="2.5"/>
       <path d="M7 -4 C23 -8 35 -2 40 11 C29 17 14 14 7 -4Z" fill="#D8AC69" stroke="none"/>
       <path d="M19 -14 C29 -25 42 -26 52 -21 C46 -10 33 -5 19 -14Z" fill="#D8AC69" stroke="none"/>
       <path d="M8 -17 C8 -32 20 -42 33 -43 C33 -29 25 -18 8 -5Z" fill="#D8AC69" stroke="none"/>
       <path d="M2 5 C-12 1 -22 7 -28 19 C-15 23 -3 18 2 5Z" fill="#8EA57A" stroke="none"/>
     </g>
     <g fill="#6D5B46" opacity=".45">
       <circle cx="54" cy="56" r="2"/><circle cx="72" cy="80" r="1.2"/><circle cx="410" cy="166" r="2"/><circle cx="428" cy="140" r="1.2"/>
     </g>`
  );

  const money = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#E6E7D7"/>
     <circle cx="230" cy="140" r="112" fill="#D6C5A4" opacity=".55"/>
     <path d="M0 214 C72 187 142 194 208 208 C286 182 364 192 460 206 L460 300 L0 300Z" fill="#B7C3A8"/>
     <path d="M0 243 C108 222 188 238 264 248 C332 232 400 230 460 238 L460 300 L0 300Z" fill="#97AB91"/>
     <path d="M34 154 C58 74 158 36 230 44 C310 38 398 88 424 158" fill="none" stroke="#7D8E79" stroke-width="2" stroke-dasharray="3 9" ${strokes}/>
     <!-- left market stall -->
     <g ${strokes} stroke="#485B4C" stroke-width="2.2">
       <path d="M26 222 L26 188 M22 190 L104 190 L96 207 L30 207Z" fill="#C67A5E"/>
       <path d="M30 207 L30 248 M96 207 L96 248 M26 248 L102 248" fill="none" stroke-width="3"/>
       <path d="M46 190 L52 207 M70 190 L70 207 M86 190 L82 207" fill="none" stroke="#F3E7D3" stroke-width="2"/>
       <path d="M42 233 C52 220 68 220 80 233 C70 242 52 242 42 233Z" fill="#E3D2B1"/>
       <path d="M42 233 C53 230 69 230 80 233" fill="none" stroke-width="1.4"/>
     </g>
     <!-- right market stall -->
     <g ${strokes} stroke="#485B4C" stroke-width="2.2">
       <path d="M356 224 L356 184 M352 186 L438 186 L430 204 L358 204Z" fill="#5F806E"/>
       <path d="M360 204 L360 248 M430 204 L430 248 M354 248 L436 248" fill="none" stroke-width="3"/>
       <path d="M377 186 L383 204 M401 186 L401 204 M419 186 L414 204" fill="none" stroke="#F3E7D3" stroke-width="2"/>
       <circle cx="386" cy="229" r="10" fill="#D3AB69"/><circle cx="408" cy="232" r="8" fill="#D3AB69"/>
     </g>
     <!-- coins -->
     <g transform="rotate(-12 252 144)" ${strokes} stroke="#6F5A3F" stroke-width="2.6">
       <circle cx="276" cy="126" r="55" fill="#C99B57"/>
       <circle cx="276" cy="126" r="43" fill="#DDB673" stroke-width="1.8"/>
     </g>
     <g transform="rotate(8 230 148)" ${strokes} stroke="#6F5A3F" stroke-width="3">
       <circle cx="230" cy="148" r="64" fill="#D2A560"/>
       <circle cx="230" cy="148" r="51" fill="#E1BC7C" stroke-width="1.8"/>
       <circle cx="230" cy="148" r="43" fill="none" stroke-width="1.2" opacity=".6"/>
       <path d="M230 191 L230 116 M230 172 C216 164 207 156 207 147 C218 149 227 157 230 167 C233 154 243 145 255 143 C255 154 247 165 230 172Z" fill="#B9874A" stroke="none"/>
       <path d="M230 182 L230 157" fill="none" stroke="#7B603F" stroke-width="2"/>
       ${[0, 32, 64, 90, 118, 148, 180, 212, 242, 270, 300, 328]
         .map((deg) => {
           const a = (deg * Math.PI) / 180;
           const x1 = 230 + Math.cos(a) * 52,
             y1 = 148 + Math.sin(a) * 52,
             x2 = 230 + Math.cos(a) * 59,
             y2 = 148 + Math.sin(a) * 59;
           return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#8A6B43" stroke-width="2.2" fill="none"/>`;
         })
         .join('')}
     </g>
     <g fill="#F1E4CB" stroke="#556B5C" stroke-width="2">
       <path d="M118 266 q13 -19 25 0 q-12 12 -25 0Z"/>
       <path d="M330 269 q12 -18 24 0 q-12 11 -24 0Z"/>
     </g>`
  );

  const empire = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#EADFCB"/>
     <circle cx="365" cy="68" r="65" fill="#DAB06D" opacity=".42"/>
     <circle cx="365" cy="68" r="48" fill="none" stroke="#B98D55" stroke-width="1.3" opacity=".5"/>
     <path d="M0 211 C72 192 138 194 200 208 C268 190 350 194 460 205 L460 300 L0 300Z" fill="#CBB592"/>
     <g ${strokes} stroke="#675742" stroke-width="2.2">
       <path d="M302 218 L448 218 L426 183 L318 183Z" fill="#C9A775"/>
       <path d="M330 183 L330 132 L348 132 L348 183 M398 183 L398 124 L416 124 L416 183" fill="#D6B681"/>
       <path d="M322 132 L322 118 L330 118 L330 132 M330 127 L338 127 L338 132 M398 124 L398 110 L406 110 L406 124 M406 119 L414 119 L414 124 M416 119 L416 124 M390 153 L422 153" fill="#C9A775"/>
       <path d="M366 157 L382 157 L382 183 L366 183Z" fill="#7F674D"/>
       <path d="M341 152 L341 172 M352 152 L352 172 M377 133 L377 142 M389 133 L389 142" fill="none" stroke="#8F795B" stroke-width="3"/>
       <path d="M311 199 L442 199" fill="none" opacity=".45" stroke-width="1.4"/>
     </g>
     <path d="M212 231 C244 253 226 279 180 300 L360 300 C306 279 277 252 300 229Z" fill="#D5BF9D" stroke="#85725A" stroke-width="2.2"/>
     <path d="M253 249 C256 266 244 280 230 294" fill="none" stroke="#F2E7D0" stroke-width="2" stroke-dasharray="3 8" ${strokes}/>
     <g transform="rotate(-2 224 155)" ${strokes} stroke="#554D42" stroke-width="3">
       <path d="M172 253 L172 97 C172 55 202 36 238 36 C274 36 304 55 304 97 L304 253Z" fill="#4F4D47"/>
       <path d="M185 245 L185 99 C185 64 211 48 238 48 C265 48 292 64 292 99 L292 245Z" fill="#615F56" stroke="none"/>
       <path d="M176 236 L300 236 L300 252 L176 252Z" fill="#8D7C65" stroke-width="2.4"/>
       <g fill="none" stroke="#D9C69F" stroke-width="2.4" opacity=".92">
         <path d="M238 65 C223 65 214 77 214 89 C214 103 225 113 238 113 C251 113 262 103 262 89 C262 77 253 65 238 65Z"/>
         <circle cx="238" cy="89" r="7" fill="#D7AB69" stroke="none"/>
         <path d="M203 128 L220 128 M232 128 L248 128 M260 128 L279 128"/>
         <path d="M203 145 L218 145 M228 140 L228 150 M243 145 L263 145 M271 145 L283 145"/>
         <path d="M203 163 L227 163 M236 158 L236 168 M248 163 L282 163"/>
         <path d="M205 181 L219 181 M230 181 L254 181 M262 181 L276 181"/>
         <path d="M205 198 L217 198 M227 198 L243 198 M252 198 L280 198"/>
         <path d="M207 216 L230 216 M239 211 L239 221 M251 216 L274 216"/>
       </g>
       <path d="M183 102 C202 60 279 54 297 96" fill="none" stroke="#D0B788" stroke-width="1.4" opacity=".4"/>
     </g>
     <g fill="#6C5C48" ${strokes} stroke="#574A3A" stroke-width="2">
       <path d="M78 224 L121 224 L114 240 L72 240Z"/>
       <path d="M95 208 L112 208 L112 224 L95 224Z" fill="#B88A54"/>
       <path d="M360 245 L390 245 L385 258 L355 258Z"/>
       <circle cx="142" cy="249" r="12" fill="#C79D60"/>
     </g>
     <g fill="none" stroke="#9B7B57" stroke-width="1.5" opacity=".6">
       <path d="M32 94 q7 -7 14 0 q7 -7 14 0"/><path d="M52 74 q5 -5 10 0 q5 -5 10 0"/>
     </g>`
  );

  const thinkers = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#2C4742"/>
     <g fill="#EFE5D0">
       <circle cx="24" cy="38" r="1.5"/><circle cx="74" cy="20" r="1.1"/><circle cx="128" cy="52" r="1.3"/>
       <circle cx="177" cy="28" r="1.1"/><circle cx="265" cy="18" r="1.3"/><circle cx="314" cy="42" r="1.1"/>
       <circle cx="30" cy="108" r="1.2"/><circle cx="430" cy="143" r="1.3"/><circle cx="63" cy="148" r="1.1"/>
     </g>
     ${sparkle(116, 82, 5, '#E4CB98')}
     ${sparkle(290, 85, 4, '#E4CB98')}
     ${sparkle(401, 157, 5, '#DDB36D')}
     <circle cx="397" cy="46" r="22" fill="#F0E5CF"/>
     <circle cx="407" cy="40" r="20" fill="#2C4742"/>
     <circle cx="233" cy="149" r="126" fill="none" stroke="#DCC89F" stroke-width="1.3" stroke-dasharray="2 8" opacity=".45"/>
     <ellipse cx="231" cy="182" rx="135" ry="46" fill="none" stroke="#DCC89F" stroke-width="1.2" opacity=".22"/>
     <path d="M0 247 C70 224 135 229 193 241 C262 222 333 225 460 240 L460 300 L0 300Z" fill="#355950"/>
     <path d="M0 273 C100 253 186 267 250 275 C326 259 390 261 460 267 L460 300 L0 300Z" fill="#3D655A"/>
     <!-- halos and figures -->
     <g fill="none" stroke="#E4CC9E" stroke-width="1.6" opacity=".38">
       <circle cx="118" cy="180" r="34"/><circle cx="231" cy="176" r="38"/><circle cx="344" cy="180" r="34"/>
     </g>
     <g ${strokes} stroke="#1F3934" stroke-width="2.2">
       <!-- Confucius -->
       <circle cx="118" cy="188" r="14" fill="#D7B67C"/>
       <circle cx="118" cy="170" r="6" fill="#2C4742"/>
       <path d="M82 264 C86 237 100 222 118 222 C137 222 152 240 156 264Z" fill="#D6B47A"/>
       <path d="M102 238 C110 247 126 247 134 238" fill="none" stroke="#8D7044" stroke-width="2"/>
       <!-- Buddha -->
       <circle cx="231" cy="185" r="14" fill="#E7D6B6"/>
       <circle cx="231" cy="167" r="6" fill="#E7D6B6"/>
       <path d="M193 265 C197 235 212 221 231 221 C251 221 267 238 270 265Z" fill="#E4D2AE"/>
       <path d="M214 240 C224 249 239 249 249 240" fill="none" stroke="#AC9470" stroke-width="2"/>
       <!-- Socrates -->
       <circle cx="344" cy="187" r="14" fill="#9DB69D"/>
       <path d="M330 199 C336 211 352 211 358 199 C350 203 338 203 330 199Z" fill="#D5C6A7"/>
       <path d="M307 265 C311 238 326 222 345 222 C363 222 380 240 384 265Z" fill="#8FAB92"/>
       <path d="M328 240 C338 249 353 249 363 240" fill="none" stroke="#526C63" stroke-width="2"/>
     </g>
     <!-- open book at the centre -->
     <g transform="translate(230 272)" ${strokes} stroke="#233F39" stroke-width="2">
       <path d="M-38 0 C-26 -6 -12 -4 0 3 C12 -4 26 -6 38 0 L34 10 C22 6 10 8 0 14 C-10 8 -22 6 -34 10Z" fill="#EFE4CE"/>
       <path d="M0 3 L0 14" fill="none" stroke-width="1.6"/>
     </g>
     <!-- three windows of thought -->
     <g ${strokes} stroke="#2A4640" stroke-width="2.2">
       <path d="M57 103 C57 86 70 77 88 77 L128 77 C146 77 157 87 157 103 C157 118 146 128 128 128 L106 128 L84 144 L89 128 C70 127 57 118 57 103Z" fill="#E6D3AB"/>
       <path d="M185 75 C185 57 199 47 218 47 L256 47 C275 47 286 58 286 75 C286 91 274 101 256 101 L235 101 L213 117 L218 101 C199 100 185 91 185 75Z" fill="#D4DFCC"/>
       <path d="M306 103 C306 86 320 77 338 77 L382 77 C400 77 411 87 411 103 C411 118 399 128 381 128 L362 128 L339 144 L344 128 C323 127 306 118 306 103Z" fill="#E2C797"/>
     </g>
     <!-- heart, lotus, question mark -->
     <g ${strokes} stroke="#9C5D47" stroke-width="2" fill="#C77A5C">
       <path d="M107 110 C107 94 88 87 88 102 C88 113 107 123 107 123 C107 123 126 113 126 102 C126 87 107 94 107 110Z" stroke="none"/>
     </g>
     <g ${strokes} stroke="#5D7D70" stroke-width="2" fill="#F0E6D2">
       <path d="M235 88 C219 83 215 69 222 62 C231 67 236 77 235 88Z" fill="#9BB29B"/>
       <path d="M235 88 C251 83 255 69 248 62 C239 67 234 77 235 88Z" fill="#C7D8C3"/>
       <path d="M235 88 C226 77 226 65 235 57 C244 65 244 77 235 88Z" fill="#E8D6B3"/>
       <path d="M235 88 L235 97" fill="none"/>
     </g>
     <path d="M348 104 C350 86 370 86 372 98 C374 111 354 112 354 122 C354 128 355 131 358 134" fill="none" stroke="#5A6D64" stroke-width="4.2" ${strokes}/>
     <circle cx="359" cy="143" r="2.8" fill="#5A6D64"/>
     <g fill="#D7A964">
       <circle cx="88" cy="274" r="1.6"/><circle cx="163" cy="255" r="1.2"/><circle cx="313" cy="280" r="1.4"/>
       <circle cx="416" cy="257" r="1.2"/><circle cx="281" cy="243" r="1"/>
     </g>`
  );

  const voyage = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#EFE2CA"/>
     <circle cx="91" cy="80" r="65" fill="none" stroke="#D8A15B" stroke-width="1.4" opacity=".45"/>
     <circle cx="91" cy="80" r="46" fill="#D8A15B"/>
     <path d="M0 170 C78 162 160 165 236 170 C314 165 388 164 460 172" fill="none" stroke="#A8C2C1" stroke-width="2" opacity=".8"/>
     <rect y="171" width="460" height="129" fill="#74939D"/>
     <path d="M0 183 q23 -9 46 0 t46 0 t46 0 t46 0 t46 0 t46 0 t46 0 t46 0 t46 0 t46 0" fill="none" stroke="#A8C1C0" stroke-width="1.7" opacity=".75"/>
     <path d="M0 270 q24 -10 48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 L460 300 L0 300Z" fill="#557988"/>
     <path d="M0 283 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#CCDCD9" stroke-width="1.3" opacity=".5"/>
     <path d="M24 268 C70 241 102 194 155 176 C220 151 278 141 348 133" fill="none" stroke="#F7EDDC" stroke-width="2" stroke-dasharray="3 9" ${strokes}/>
     <!-- ship -->
     <g ${strokes} stroke="#304D47" stroke-width="2.7">
       <path d="M139 5 L139 2" fill="none"/>
       <path d="M144 196 C166 215 288 214 323 190 L306 225 C272 241 191 238 158 222Z" fill="#39554C"/>
       <path d="M152 218 C198 233 268 232 308 214" fill="none" stroke="#D4AB6A" stroke-width="2.2"/>
       <path d="M211 55 L211 193 M271 79 L271 189" fill="none" stroke-width="3.5"/>
       <path d="M205 63 Q159 95 173 139 L205 139Z" fill="#FAF1DF"/>
       <path d="M215 79 Q252 100 241 137 L215 137Z" fill="#E7D1A9"/>
       <path d="M212 145 Q162 166 176 190 L212 190Z" fill="#F7EBD7"/>
       <path d="M276 88 Q241 112 251 146 L276 146Z" fill="#D8AD6C"/>
       <path d="M276 152 Q245 169 255 187 L276 188Z" fill="#EFE0C3"/>
       <path d="M322 192 L376 167 L333 201Z" fill="#F9EFDB"/>
       <path d="M210 55 L235 62 L210 70Z" fill="#BC6B50" stroke-width="1.8"/>
       <path d="M207 74 L254 166 M270 94 L225 182 M324 190 L270 124" fill="none" stroke="#F1E2CB" stroke-width="1.2" opacity=".55"/>
       <circle cx="238" cy="169" r="5" fill="#D6AB6A" stroke-width="1.8"/>
     </g>
     <!-- compass rose -->
     <g transform="translate(389 74)" ${strokes} stroke="#3C524C" stroke-width="2">
       <circle r="35" fill="#F4EAD8"/>
       <circle r="27" fill="none" stroke-width="1.2" opacity=".4"/>
       <path d="M0 -39 L8 -8 L39 0 L8 8 L0 39 L-8 8 L-39 0 L-8 -8Z" fill="#BC6B50"/>
       <path d="M0 -25 L5 -5 L25 0 L5 5 L0 25 L-5 5 L-25 0 L-5 -5Z" fill="#D7AD6B"/>
       <path d="M-35 0 L-24 -5 M35 0 L24 5 M0 -35 L-5 -24 M0 35 L5 24" fill="none" stroke-width="1.5"/>
       <circle r="4" fill="#36534E" stroke="none"/>
     </g>
     <g fill="none" stroke="#405A53" stroke-width="1.8" ${strokes}>
       <path d="M186 49 q6 -6 12 0 q6 -6 12 0"/><path d="M228 30 q5 -5 10 0 q5 -5 10 0"/>
       <path d="M45 126 q5 -5 10 0 q5 -5 10 0"/>
     </g>
     <g fill="#D9E4DE" opacity=".65">
       <circle cx="129" cy="180" r="2"/><circle cx="322" cy="184" r="1.7"/><circle cx="358" cy="198" r="1.2"/>
     </g>`
  );

  const science = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#E9E6D8"/>
     <path d="M0 251 C78 230 148 235 219 246 C294 229 370 232 460 243 L460 300 L0 300Z" fill="#D5C9B1"/>
     <path d="M0 279 C116 259 208 272 293 280 C358 267 415 266 460 271 L460 300 L0 300Z" fill="#C4B89F"/>
     <!-- cosmos window -->
     <g ${strokes}>
       <circle cx="327" cy="108" r="92" fill="#2B4851" stroke="#435F65" stroke-width="2.5"/>
       <circle cx="327" cy="108" r="83" fill="none" stroke="#E7D9BC" stroke-width="1.2" opacity=".26"/>
       <g fill="#EFE4CD">
         <circle cx="268" cy="66" r="2"/><circle cx="302" cy="39" r="1.4"/><circle cx="368" cy="50" r="1.8"/>
         <circle cx="393" cy="88" r="1.2"/><circle cx="284" cy="122" r="1.4"/><circle cx="350" cy="168" r="1.5"/>
         <circle cx="396" cy="142" r="1.1"/><circle cx="319" cy="184" r="1.1"/>
       </g>
       ${sparkle(356, 70, 5, '#E6CC98')}
       ${sparkle(283, 85, 4, '#E6CC98')}
       <ellipse cx="328" cy="110" rx="66" ry="30" fill="none" stroke="#E3D1AE" stroke-width="1.4" transform="rotate(-22 328 110)" opacity=".55"/>
       <ellipse cx="328" cy="110" rx="42" ry="68" fill="none" stroke="#E3D1AE" stroke-width="1.2" transform="rotate(24 328 110)" opacity=".35"/>
       <circle cx="327" cy="109" r="26" fill="#D5AB67"/>
       <path d="M301 104 C315 92 339 94 353 106" fill="none" stroke="#EACF9D" stroke-width="2" opacity=".65"/>
       <ellipse cx="327" cy="109" rx="46" ry="12" fill="none" stroke="#E8D9BC" stroke-width="3" transform="rotate(-23 327 109)"/>
       <circle cx="372" cy="65" r="8" fill="#C67B5D"/>
     </g>
     <path d="M234 128 L273 96" fill="none" stroke="#B88B52" stroke-width="1.6" stroke-dasharray="2 6" ${strokes}/>
     <!-- telescope -->
     <g ${strokes} stroke="#394D45" stroke-width="3">
       <path d="M139 172 L96 266 M139 172 L139 275 M139 172 L187 262" fill="none" stroke-width="4.5"/>
       <path d="M112 223 L164 236 M132 205 L150 237 M144 209 L128 239" fill="none" stroke="#8A785B" stroke-width="2.6"/>
       <g transform="translate(139 164) rotate(-29)">
         <rect x="-52" y="-6" width="23" height="15" rx="3" fill="#D2A25F"/>
         <rect x="-32" y="-12" width="123" height="24" rx="11" fill="#476A73"/>
         <rect x="77" y="-16" width="16" height="32" rx="5" fill="#D2A25F"/>
         <rect x="-10" y="-12" width="8" height="24" fill="#D2A25F" stroke="none"/>
         <rect x="25" y="-12" width="7" height="24" fill="#E5D8BE" stroke="none" opacity=".8"/>
         <circle cx="-39" cy="1.5" r="5" fill="#2D4748"/>
       </g>
       <circle cx="139" cy="164" r="7" fill="#D2A25F"/>
     </g>
     <!-- apple and falling lines -->
     <g fill="none" stroke="#8F7B60" stroke-width="1.7" stroke-dasharray="2 6" ${strokes}>
       <path d="M380 160 L382 189 M394 174 L393 196"/>
     </g>
     <g transform="translate(386 218)" ${strokes} stroke="#455349" stroke-width="2.2">
       <path d="M0 -21 C16 -27 25 -9 18 11 C12 26 -9 29 -17 13 C-26 -4 -15 -22 0 -21Z" fill="#C47759"/>
       <path d="M0 -21 C1 -29 6 -34 13 -36" fill="none" stroke="#6F7350" stroke-width="2.4"/>
       <path d="M6 -31 C16 -39 27 -34 29 -22 C18 -19 10 -22 6 -31Z" fill="#8FAA83"/>
       <path d="M-8 -3 C-9 7 -5 15 2 18" fill="none" stroke="#E6B884" stroke-width="2.2" opacity=".8"/>
     </g>
     <!-- open notebook, equations, stars -->
     <g transform="translate(62 271)" ${strokes} stroke="#4C594C" stroke-width="2.2">
       <path d="M-41 -3 L0 4 L41 -3 L44 14 L0 22 L-44 14Z" fill="#F1E6D3"/>
       <path d="M0 4 L0 22" fill="none" stroke-width="1.5"/>
       <path d="M-28 3 L-7 7 M-28 8 L-10 12 M28 3 L8 7 M28 8 L11 12" fill="none" stroke-width="1.3" opacity=".55"/>
     </g>
     <g fill="none" stroke="#8D795D" stroke-width="2" ${strokes} opacity=".85">
       <path d="M58 142 L68 152 L58 162 M68 142 L78 152 L68 162"/>
       <circle cx="48" cy="182" r="10"/><path d="M48 166 L48 198 M33 181 L63 185"/>
       <path d="M60 223 L73 236 M66 219 L79 232"/>
     </g>
     <g fill="#D3AE6C"><circle cx="46" cy="86" r="2.2"/><circle cx="75" cy="110" r="1.3"/><circle cx="247" cy="42" r="1.8"/></g>`
  );

  const enlightenment = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#EFDFC5"/>
     <g stroke="#D8A865" stroke-width="3" opacity=".42" ${strokes}>
       <path d="M229 166 L229 20 M229 166 L311 27 M229 166 L375 72 M229 166 L430 146 M229 166 L50 38 M229 166 L89 80 M229 166 L30 146"/>
     </g>
     <circle cx="229" cy="174" r="79" fill="#E4B26D"/>
     <circle cx="229" cy="174" r="95" fill="none" stroke="#D4A25C" stroke-width="1.3" opacity=".45"/>
     <!-- Bastille-like fortress on the left -->
     <g fill="#7E7F6C" stroke="#5A6258" stroke-width="2" opacity=".86" ${strokes}>
       <path d="M0 197 L0 146 L46 146 L46 197Z"/>
       <path d="M65 197 L65 122 L118 122 L118 197Z"/>
       <path d="M12 146 L12 135 L22 135 L22 146 M28 146 L28 135 L38 135 L38 146 M74 122 L74 110 L84 110 L84 122 M92 122 L92 110 L102 110 L102 122"/>
       <path d="M79 144 L95 144 L95 160 L79 160Z M18 163 L31 163 L31 182 L18 182Z" fill="#616759" opacity=".8"/>
       <path d="M65 122 L91 99 L118 122Z" fill="#6C7061"/>
     </g>
     <!-- distant rooftops on the right -->
     <g fill="#6B7F7E" opacity=".62">
       <path d="M320 197 L320 164 L342 150 L366 164 L366 197Z"/>
       <path d="M377 197 L377 156 L403 138 L431 156 L431 197Z"/>
       <path d="M438 197 L438 168 L460 152 L460 197Z"/>
     </g>
     <path d="M0 196 C108 188 172 190 230 193 C300 188 378 188 460 194 L460 212 L0 212Z" fill="#B6A985" opacity=".7"/>
     <!-- banner and poles -->
     <g ${strokes} stroke="#34463F" stroke-width="2.8">
       <path d="M119 147 C158 137 192 148 232 141 C274 134 311 140 346 148 L337 191 C300 183 268 190 231 189 C192 186 158 187 127 196Z" fill="#F7EFDF"/>
       <path d="M118 145 L92 265 M346 146 L373 264" fill="none" stroke="#8A6A4A" stroke-width="4.2"/>
       <circle cx="118" cy="143" r="5" fill="#D3A05D"/>
       <circle cx="347" cy="145" r="5" fill="#D3A05D"/>
     </g>
     <text x="231" y="176" text-anchor="middle" font-family="KaiTi, FangSong, SimSun, serif" font-size="24" font-weight="700" fill="#35483F" letter-spacing="2">自由 · 平等 · 博爱</text>
     <!-- crowd -->
     <g ${strokes} stroke="#263D37" stroke-width="2">
       <circle cx="74" cy="242" r="15" fill="#3E5B51"/>
       <path d="M42 300 C44 271 58 258 75 258 C96 258 111 276 113 300Z" fill="#3E5B51"/>
       <path d="M101 263 C118 245 123 230 118 216" fill="none" stroke="#3E5B51" stroke-width="9"/>
       <circle cx="141" cy="239" r="14" fill="#B76D52"/>
       <path d="M113 300 C115 270 128 255 143 255 C162 255 176 272 179 300Z" fill="#B76D52"/>
       <path d="M159 259 C177 246 188 228 192 212" fill="none" stroke="#B76D52" stroke-width="9"/>
       <circle cx="230" cy="247" r="15" fill="#E2D0AC"/>
       <path d="M198 300 C200 275 214 263 231 263 C249 263 263 278 266 300Z" fill="#DCC8A2"/>
       <path d="M258 280 C277 266 285 246 284 226" fill="none" stroke="#DCC8A2" stroke-width="9"/>
       <circle cx="315" cy="239" r="14" fill="#536F74"/>
       <path d="M286 300 C288 271 301 255 316 255 C335 255 350 272 353 300Z" fill="#536F74"/>
       <path d="M298 259 C281 244 272 229 270 214" fill="none" stroke="#536F74" stroke-width="9"/>
       <circle cx="398" cy="243" r="15" fill="#3D5A50"/>
       <path d="M365 300 C367 273 382 259 399 259 C418 259 434 276 437 300Z" fill="#3D5A50"/>
       <path d="M372 264 C354 250 347 235 349 222" fill="none" stroke="#3D5A50" stroke-width="9"/>
     </g>
     <!-- doves and sparks -->
     <g fill="none" stroke="#4B6158" stroke-width="2" ${strokes}>
       <path d="M64 68 q10 -11 20 0 q10 -11 20 0"/><path d="M366 76 q8 -9 16 0 q8 -9 16 0"/>
     </g>
     ${sparkle(180, 54, 6, '#F8EED8')}
     ${sparkle(286, 51, 5, '#F8EED8')}
     ${sparkle(341, 23, 4, '#F8EED8')}
     <g fill="#F3E7D1"><circle cx="51" cy="110" r="2"/><circle cx="411" cy="116" r="1.6"/><circle cx="142" cy="90" r="1.4"/></g>`
  );

  const steam = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#DCE0D2"/>
     <path d="M0 250 C86 235 154 237 221 248 C298 234 386 236 460 244 L460 300 L0 300Z" fill="#BCC2AA"/>
     <!-- rolling smoke clouds -->
     <g fill="#F2EDDF" stroke="#899386" stroke-width="2" ${strokes}>
       <circle cx="341" cy="53" r="25"/><circle cx="382" cy="45" r="18"/><circle cx="310" cy="72" r="27"/>
       <circle cx="275" cy="91" r="23"/><circle cx="247" cy="113" r="19"/><circle cx="414" cy="59" r="12"/>
     </g>
     <g fill="#DCE0D2"><circle cx="353" cy="57" r="11"/><circle cx="281" cy="99" r="8"/></g>
     <!-- factory -->
     <g ${strokes} stroke="#354E47" stroke-width="2.4">
       <path d="M20 257 L20 176 L50 149 L50 176 L82 149 L82 176 L116 149 L116 176 L120 176 L120 257Z" fill="#6D857B"/>
       <path d="M20 257 L20 211 L168 211 L168 257Z" fill="#8A9B8E"/>
       <path d="M145 211 L145 108 L130 108 L130 211Z" fill="#4B6460"/>
       <path d="M130 110 L145 110 L145 121 L130 121Z" fill="#BC7256"/>
       <path d="M38 257 L38 93 L57 93 L57 257Z" fill="#3F5953"/>
       <path d="M37 94 L58 94 L58 106 L37 106Z" fill="#BC7256"/>
       <path d="M38 124 L57 124" fill="none" stroke="#D5C7A9" stroke-width="3"/>
       <rect x="31" y="226" width="24" height="31" rx="2" fill="#4B6460"/>
       <rect x="72" y="222" width="15" height="17" fill="#E4C37F"/>
       <rect x="95" y="222" width="15" height="17" fill="#E4C37F"/>
       <rect x="118" y="222" width="15" height="17" fill="#E4C37F"/>
       <rect x="153" y="186" width="13" height="15" fill="#E4C37F"/>
     </g>
     <!-- gear -->
     <g transform="translate(68 246)" ${strokes} stroke="#435A50" stroke-width="2">
       <circle r="35" fill="none" stroke="#435A50" stroke-width="14" stroke-dasharray="9 7.5"/>
       <circle r="25" fill="#D1A762"/>
       <circle r="10" fill="#F1E6D0"/>
       <circle cx="34" cy="-25" r="17" fill="none" stroke-width="9" stroke-dasharray="7 6"/>
       <circle cx="34" cy="-25" r="8" fill="#D1A762"/>
     </g>
     <!-- railway -->
     <g ${strokes} stroke="#3C5048" stroke-width="2.4">
       <path d="M112 270 L460 270 M112 286 L460 286" fill="none" stroke-width="4"/>
       ${Array.from({ length: 16 }, (_, i) => `<path d="M${134 + i * 22} 260 L${126 + i * 22} 294" fill="none" stroke="#8D785A" stroke-width="4"/>`).join('')}
     </g>
     <!-- locomotive -->
     <g ${strokes}>
       <g fill="none" stroke="#3A5049" stroke-width="4">
         <circle cx="226" cy="247" r="23" fill="#586F65" stroke-width="4.5"/>
         <circle cx="283" cy="246" r="26" fill="#586F65" stroke-width="4.5"/>
         <circle cx="337" cy="249" r="20" fill="#586F65" stroke-width="4.5"/>
         <circle cx="226" cy="247" r="8" fill="#D3A965" stroke-width="2.4"/>
         <circle cx="283" cy="246" r="9" fill="#D3A965" stroke-width="2.4"/>
         <circle cx="337" cy="249" r="7" fill="#D3A965" stroke-width="2.4"/>
         <path d="M200 247 L314 246 L350 249" fill="none" stroke="#D5AE6C" stroke-width="4"/>
         <path d="M226 233 L226 261 M269 233 L297 259 M283 220 L283 272 M326 236 L348 262 M337 239 L337 259" fill="none" stroke="#40564E" stroke-width="2.2"/>
       </g>
       <path d="M185 185 C191 165 211 162 229 165 L310 172 L319 187Z" fill="#3D5952" stroke="#2F4843" stroke-width="2.6"/>
       <path d="M212 157 L212 126 L237 126 L237 153Z" fill="#39554E" stroke="#2F4843" stroke-width="2.6"/>
       <path d="M208 127 L241 127 L237 119 L213 119Z" fill="#D3AA66"/>
       <rect x="188" y="182" width="142" height="56" rx="20" fill="#39564F" stroke="#2A453E" stroke-width="2.8"/>
       <rect x="327" y="145" width="83" height="95" rx="11" fill="#55716A" stroke="#2E4842" stroke-width="2.8"/>
       <rect x="319" y="132" width="100" height="19" rx="6" fill="#2F4A45" stroke="#243D38" stroke-width="2.6"/>
       <rect x="342" y="160" width="51" height="37" rx="6" fill="#EAD08C" stroke="#2F4A45" stroke-width="2.6"/>
       <path d="M358 194 C359 180 366 174 372 174 C379 174 385 181 387 194Z" fill="#405F58" stroke="none"/>
       <circle cx="372" cy="168" r="7" fill="#405F58" stroke="none"/>
       <rect x="179" y="200" width="15" height="34" rx="4" fill="#BE7055" stroke="#2A453E" stroke-width="2.4"/>
       <circle cx="191" cy="191" r="9" fill="#F1DCA4" stroke="#2A453E" stroke-width="2.4"/>
       <path d="M179 233 L158 266 L192 258Z" fill="#D1A965" stroke="#2A453E" stroke-width="2.4"/>
       <path d="M256 166 C258 152 272 148 287 153 L316 172Z" fill="#58746C" stroke="#2E4842" stroke-width="2.6"/>
     </g>
     <g fill="#F3EBDD" opacity=".65">
       <circle cx="230" cy="55" r="5"/><circle cx="193" cy="23" r="2"/><circle cx="270" cy="32" r="3"/>
     </g>`
  );

  const capital = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#E9DFCA"/>
     <circle cx="70" cy="67" r="47" fill="#D8AE6D" opacity=".5"/>
     <path d="M0 225 C68 200 136 208 198 221 C278 196 370 203 460 220 L460 300 L0 300Z" fill="#7B98A0"/>
     <path d="M0 238 q22 -8 44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 M0 279 q24 -9 48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0" fill="none" stroke="#AEC5C4" stroke-width="1.6" opacity=".65"/>
     <!-- little ship on the left horizon -->
     <g ${strokes} stroke="#304C46" stroke-width="2.2">
       <path d="M60 186 C78 196 118 194 130 181 L121 199 C103 208 75 206 64 197Z" fill="#36534B"/>
       <path d="M93 111 L93 182 M111 133 L111 181" fill="none" stroke-width="2.6"/>
       <path d="M89 119 Q66 141 76 169 L89 169Z" fill="#F8EFDD"/>
       <path d="M97 130 Q121 144 113 169 L97 169Z" fill="#D6AB69"/>
       <path d="M115 137 Q95 151 102 176 L115 176Z" fill="#F2E3C9"/>
       <path d="M93 113 L109 119 L93 125Z" fill="#BC6B50" stroke-width="1.4"/>
     </g>
     <!-- ledger / bond -->
     <g transform="rotate(-3 235 151)" ${strokes} stroke="#596251" stroke-width="3">
       <rect x="139" y="55" width="196" height="185" rx="13" fill="#F5EBD8"/>
       <rect x="151" y="68" width="172" height="159" rx="7" fill="none" stroke-width="1.4" opacity=".4"/>
       <circle cx="292" cy="101" r="22" fill="#C4775B" stroke="#8E4E3D" stroke-width="2"/>
       <circle cx="292" cy="101" r="15" fill="none" stroke="#EBCDA5" stroke-width="1.5" opacity=".8"/>
       <path d="M284 101 L290 107 L301 94" fill="none" stroke="#F4E4CB" stroke-width="2.5"/>
       <g fill="none" stroke="#A48F6C" stroke-width="2" opacity=".8">
         <path d="M164 89 L228 89 M164 104 L198 104 M164 131 L235 131 M164 148 L220 148 M164 165 L206 165 M164 182 L229 182 M164 199 L181 199 M189 199 L214 199"/>
         <path d="M181 199 L214 199 M164 215 L188 215"/>
       </g>
       <!-- rising value curve -->
       <path d="M168 207 C194 208 200 187 223 177 C245 168 251 142 277 131 C293 123 304 108 320 87" fill="none" stroke="#B56B4F" stroke-width="5"/>
       <path d="M311 88 L323 81 L321 95Z" fill="#B56B4F" stroke="none"/>
       <circle cx="223" cy="177" r="4.5" fill="#D2A660" stroke="#8C704B" stroke-width="1.5"/>
       <circle cx="277" cy="131" r="4.5" fill="#D2A660" stroke="#8C704B" stroke-width="1.5"/>
     </g>
     <!-- coin stacks -->
     <g ${strokes} stroke="#6F5B3F" stroke-width="2.2">
       <ellipse cx="356" cy="246" rx="29" ry="11" fill="#D6AC67"/>
       <path d="M327 246 L327 264 C327 276 385 276 385 264 L385 246Z" fill="#C99A57"/>
       <ellipse cx="356" cy="235" rx="29" ry="11" fill="#DDBA7A"/>
       <path d="M327 235 L327 244 C327 255 385 255 385 244 L385 235Z" fill="#CC9F5D"/>
       <ellipse cx="356" cy="223" rx="29" ry="11" fill="#E1BE80"/>
       <ellipse cx="421" cy="259" rx="23" ry="9" fill="#D6AC67"/>
       <path d="M398 259 L398 276 C398 286 444 286 444 276 L444 259Z" fill="#C69654"/>
       <ellipse cx="421" cy="248" rx="23" ry="9" fill="#DFBA7A"/>
       <ellipse cx="416" cy="212" rx="18" ry="17" fill="#D6AB66" transform="rotate(15 416 212)"/>
       <circle cx="416" cy="212" r="11" fill="none" stroke-width="1.4" transform="rotate(15 416 212)"/>
     </g>
     ${sparkle(402, 159, 6, '#F8EED8')}
     ${sparkle(144, 35, 5, '#F8EED8')}
     <g fill="#D9B479"><circle cx="52" cy="131" r="2"/><circle cx="121" cy="41" r="1.5"/><circle cx="425" cy="121" r="1.6"/></g>`
  );

  const electricity = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#D7E2DE"/>
     <circle cx="309" cy="81" r="83" fill="none" stroke="#D6B577" stroke-width="1.4" opacity=".42"/>
     <circle cx="309" cy="81" r="65" fill="none" stroke="#D6B577" stroke-width="1.2" stroke-dasharray="2 8" opacity=".5"/>
     <!-- pole and wires -->
     <g ${strokes} stroke="#3D5550" stroke-width="2.5" fill="none">
       <path d="M58 284 L58 84 M22 117 L94 117 M30 144 L86 144" stroke-width="4"/>
       <circle cx="24" cy="117" r="4" fill="#E8D4A7"/><circle cx="91" cy="117" r="4" fill="#E8D4A7"/>
       <circle cx="32" cy="144" r="3.5" fill="#E8D4A7"/><circle cx="84" cy="144" r="3.5" fill="#E8D4A7"/>
       <path d="M91 117 C158 136 220 115 279 104 M84 144 C134 160 202 154 252 143" stroke-width="1.6" opacity=".75"/>
     </g>
     <!-- radiating light -->
     <g stroke="#D1A65F" stroke-width="3.2" opacity=".75" ${strokes}>
       <path d="M309 1 L309 15 M309 147 L309 161 M229 81 L243 81 M375 81 L389 81 M253 25 L263 35 M365 127 L375 137 M365 35 L355 45 M253 137 L263 127"/>
       <path d="M279 34 L287 45 M339 128 L347 139 M279 128 L287 117 M339 34 L347 25" stroke-width="2.2" opacity=".7"/>
     </g>
     <!-- light bulb -->
     <g ${strokes} stroke="#334D4A" stroke-width="2.8">
       <path d="M281 97 C285 70 300 49 327 49 C350 49 367 67 367 88 C367 106 354 119 347 132 L294 132 C288 120 280 110 281 97Z" fill="#F2DA9D"/>
       <path d="M296 131 L345 131 L339 150 L302 150Z" fill="#D2A45F"/>
       <path d="M302 137 L339 137 M302 144 L339 144" fill="none" stroke="#F4E7CF" stroke-width="2"/>
       <path d="M309 119 L309 95 L322 108 L332 83 L344 110 L345 119" fill="none" stroke="#8D6946" stroke-width="2.5"/>
       <path d="M296 63 C304 56 315 53 326 54" fill="none" stroke="#F8F1E4" stroke-width="4" opacity=".75"/>
     </g>
     <!-- city skyline -->
     <g ${strokes} stroke="#2F4D53" stroke-width="2.2">
       <rect x="96" y="192" width="45" height="94" fill="#6E8B94"/>
       <rect x="150" y="168" width="48" height="124" fill="#4F707D"/>
       <path d="M161 168 L161 145 L174 132 L187 145 L187 168Z" fill="#4F707D"/>
       <rect x="207" y="203" width="54" height="91" fill="#7A959D"/>
       <rect x="271" y="184" width="57" height="110" fill="#436670"/>
       <path d="M271 184 L271 170 L281 170 L281 184 M291 184 L291 165 L303 165 L303 184 M313 184 L313 173 L326 173 L326 184Z" fill="#436670"/>
       <rect x="339" y="207" width="53" height="88" fill="#6D8B94"/>
       <rect x="401" y="179" width="47" height="116" fill="#50717D"/>
       <path d="M401 179 L401 163 L415 163 L415 179Z" fill="#50717D"/>
       <rect x="361" y="156" width="12" height="53" fill="#B86D53"/>
       <circle cx="367" cy="150" r="8" fill="#D2AA66"/>
     </g>
     <!-- windows -->
     <g fill="#EBCF8B">
       ${[
         [106, 207], [124, 207], [106, 225], [124, 225], [106, 243], [124, 243], [106, 261], [124, 261],
         [160, 184], [176, 184], [160, 201], [176, 201], [160, 218], [176, 218], [160, 235], [176, 235], [160, 252], [176, 252],
         [218, 218], [235, 218], [218, 236], [235, 236], [218, 254], [235, 254],
         [282, 199], [300, 199], [315, 199], [282, 217], [300, 217], [315, 217], [282, 235], [300, 235], [315, 235], [282, 253], [300, 253],
         [350, 222], [367, 222], [350, 240], [367, 240], [350, 258], [367, 258],
         [411, 194], [427, 194], [411, 212], [427, 212], [411, 230], [427, 230], [411, 248], [427, 248], [411, 266], [427, 266]
       ].map(([x, y]) => `<rect x="${x}" y="${y}" width="9" height="10" rx="1.5" opacity="${(0.55 + ((x * 7 + y) % 5) * 0.09).toFixed(2)}"/>`).join('')}
     </g>
     <!-- foreground street and lamps -->
     <path d="M0 286 C96 271 178 274 238 280 C318 270 388 272 460 281 L460 300 L0 300Z" fill="#395860"/>
     <g ${strokes} stroke="#2A4549" stroke-width="3" fill="none">
       <path d="M246 291 L246 221 C246 201 260 195 267 187 M280 187 C266 200 250 207 246 222"/>
       <circle cx="273" cy="184" r="9" fill="#EDD28F" stroke-width="2.4"/>
     </g>
     <g fill="#F2DFA7"><circle cx="273" cy="184" r="22" opacity=".2"/><circle cx="269" cy="251" r="4" opacity=".5"/></g>
     <g fill="#F4EBD9"><circle cx="118" cy="36" r="1.8"/><circle cx="146" cy="63" r="1.2"/><circle cx="204" cy="62" r="1.5"/><circle cx="421" cy="54" r="1.4"/><circle cx="191" cy="122" r="1.1"/></g>`
  );

  const information = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#E4E8E0"/>
     <g fill="#D5DDD5">
       ${Array.from({ length: 12 }, (_, r) => Array.from({ length: 16 }, (_, c) => `<circle cx="${24 + c * 28}" cy="${22 + r * 24}" r="1.2"/>`).join('')).join('')}
     </g>
     <!-- network behind monitor -->
     <g fill="none" stroke="#4B6A70" stroke-width="1.9" ${strokes} opacity=".8">
       <path d="M313 95 C344 57 398 53 425 98 M333 174 C373 153 419 162 434 208 M340 237 C376 247 406 237 425 208 M326 220 C350 200 357 120 338 82"/>
       <path d="M383 81 L407 128 L368 170 L404 224" stroke-dasharray="2 6"/>
     </g>
     <g ${strokes} stroke="#2D4C54" stroke-width="2.2">
       <circle cx="364" cy="74" r="12" fill="#D3AA66"/>
       <circle cx="424" cy="109" r="9" fill="#BC7054"/>
       <circle cx="422" cy="157" r="13" fill="#6D9080"/>
       <circle cx="374" cy="177" r="10" fill="#E5D3AD"/>
       <circle cx="432" cy="221" r="14" fill="#507786"/>
       <circle cx="405" cy="242" r="8" fill="#D3AA66"/>
       <circle cx="335" cy="217" r="11" fill="#BC7054"/>
     </g>
     <g fill="none" stroke="#F1E7D2" stroke-width="2" ${strokes}>
       <path d="M423 45 C433 53 439 63 440 75 M412 48 C424 57 431 69 432 83 M431 44 C438 50 443 59 445 69" opacity=".65"/>
     </g>
     <!-- monitor -->
     <g ${strokes} stroke="#2C484F" stroke-width="3">
       <rect x="74" y="84" width="252" height="160" rx="16" fill="#36545D"/>
       <rect x="89" y="99" width="222" height="124" rx="8" fill="#F3ECDF" stroke-width="2.2"/>
       <rect x="179" y="244" width="46" height="19" fill="#36545D"/>
       <rect x="146" y="262" width="112" height="11" rx="5" fill="#36545D"/>
       <rect x="122" y="279" width="160" height="10" rx="5" fill="#93A6A3" stroke-width="2"/>
     </g>
     <!-- code on screen -->
     <g ${strokes}>
       <rect x="105" y="117" width="53" height="7" rx="3.5" fill="#BC7054" stroke="none"/>
       <rect x="164" y="117" width="29" height="7" rx="3.5" fill="#D3AA66" stroke="none"/>
       <rect x="120" y="134" width="30" height="7" rx="3.5" fill="#6A8B7B" stroke="none"/>
       <rect x="157" y="134" width="69" height="7" rx="3.5" fill="#77959A" stroke="none"/>
       <rect x="120" y="151" width="81" height="7" rx="3.5" fill="#D3AA66" stroke="none"/>
       <rect x="105" y="168" width="42" height="7" rx="3.5" fill="#6A8B7B" stroke="none"/>
       <rect x="154" y="168" width="54" height="7" rx="3.5" fill="#BC7054" stroke="none"/>
       <rect x="105" y="185" width="65" height="7" rx="3.5" fill="#77959A" stroke="none"/>
     </g>
     <!-- cursor -->
     <path d="M226 166 L226 207 L238 197 L248 214 L257 208 L247 192 L263 191Z" fill="#2E4B52" ${strokes} stroke="#2E4B52" stroke-width="2.2"/>
     <g fill="#D3AA66"><rect x="242" y="101" width="48" height="9" rx="4.5"/><rect x="287" y="120" width="9" height="9" rx="2"/></g>
     <!-- floating data chips -->
     <g ${strokes} stroke="#38565C" stroke-width="2">
       <rect x="43" y="118" width="29" height="23" rx="6" fill="#D4AE6E" transform="rotate(-10 43 118)"/>
       <rect x="30" y="189" width="37" height="25" rx="6" fill="#86A390" transform="rotate(7 30 189)"/>
       <circle cx="57" cy="165" r="8" fill="#BC7054"/>
       <rect x="382" y="272" width="39" height="17" rx="5" fill="#6D8E94" transform="rotate(-5 382 272)"/>
     </g>
     <g fill="#38565C"><circle cx="57" cy="164" r="2.5"/><path d="M49 127 L65 127 M49 133 L59 133" stroke="#38565C" stroke-width="2" ${strokes}/></g>
     <g fill="#F2E7D0"><circle cx="96" cy="46" r="2"/><circle cx="241" cy="52" r="1.5"/><circle cx="300" cy="42" r="1.2"/></g>`
  );

  // Gene plate helpers: smooth, sampled double helix.
  const geneStrand = (phase) => {
    const pts = [];
    for (let y = 14; y <= 286; y += 4) {
      pts.push([230 + Math.sin((y - 20) * 0.064 + phase) * 45, y]);
    }
    return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  };
  const geneRungs = Array.from({ length: 17 }, (_, i) => {
    const y = 28 + i * 15.5;
    const x1 = 230 + Math.sin((y - 20) * 0.064) * 45;
    const x2 = 230 - Math.sin((y - 20) * 0.064) * 45;
    const col = ['#C0975F', '#6F8F80', '#D1AA69'][i % 3];
    return `<path d="M${x1.toFixed(1)} ${y.toFixed(1)} L${x2.toFixed(1)} ${y.toFixed(1)}" stroke="${col}" stroke-width="3.4" fill="none"/><circle cx="${x1.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="#F3E9D5" stroke="${col}" stroke-width="2.4"/><circle cx="${x2.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="#F3E9D5" stroke="${col}" stroke-width="2.4"/>`;
  }).join('');
  const genes = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#DFE8DF"/>
     <circle cx="230" cy="150" r="116" fill="#CADFD2" opacity=".7"/>
     <circle cx="230" cy="150" r="116" fill="none" stroke="#729387" stroke-width="1.5" stroke-dasharray="2 8" opacity=".55"/>
     ${geneRungs}
     <path d="${geneStrand(0)}" fill="none" stroke="#3F665E" stroke-width="8" ${strokes}/>
     <path d="${geneStrand(Math.PI)}" fill="none" stroke="#4F7480" stroke-width="8" ${strokes}/>
     <path d="${geneStrand(0)}" fill="none" stroke="#D5E1D5" stroke-width="2" opacity=".55" ${strokes} transform="translate(-1.4 0)"/>
     <path d="${geneStrand(Math.PI)}" fill="none" stroke="#D5E1CF" stroke-width="2" opacity=".45" ${strokes} transform="translate(-1.4 0)"/>
     <!-- magnifying glass -->
     <g ${strokes} stroke="#334E4E" stroke-width="3">
       <path d="M402 126 L429 154" fill="none" stroke="#C99C5D" stroke-width="10"/>
       <path d="M402 126 L429 154" fill="none" stroke="#334E4E" stroke-width="2"/>
       <circle cx="368" cy="88" r="47" fill="#F4EEDF" stroke-width="4"/>
       <circle cx="368" cy="88" r="38" fill="none" stroke-width="1.4" opacity=".35"/>
       <path d="M350 96 C355 79 371 74 385 77 C379 91 365 101 350 96Z" fill="#92AF93" stroke-width="2"/>
       <path d="M351 95 Q368 89 382 79" fill="none" stroke="#507164" stroke-width="1.8"/>
       <circle cx="384" cy="72" r="4" fill="#D5AC68" stroke="none"/>
       <path d="M339 69 C346 61 355 56 365 54" fill="none" stroke="#FFFFFF" stroke-width="3.4" opacity=".6"/>
     </g>
     <!-- seedlings and cells -->
     <g ${strokes} stroke="#47624F" stroke-width="2.2">
       <path d="M81 277 C80 257 85 243 96 231" fill="none" stroke="#6C8560"/>
       <path d="M94 237 C77 231 60 240 59 254 C76 257 89 250 94 237Z" fill="#89A682"/>
       <path d="M95 236 C108 220 126 220 137 228 C129 244 110 248 95 236Z" fill="#A2BA98"/>
       <path d="M78 270 C63 271 52 281 52 291 C70 292 80 282 78 270Z" fill="#D0A868"/>
     </g>
     <g fill="none" stroke="#D1A664" stroke-width="2.2" ${strokes}>
       <circle cx="85" cy="92" r="15"/><circle cx="62" cy="127" r="8"/><circle cx="110" cy="62" r="7"/>
     </g>
     <g fill="#D5AC68"><circle cx="85" cy="92" r="3.2"/><circle cx="62" cy="127" r="2"/><circle cx="110" cy="62" r="1.8"/><circle cx="410" cy="207" r="2.6"/><circle cx="330" cy="246" r="2"/></g>
     <g fill="#F0E7D4"><circle cx="62" cy="226" r="2"/><circle cx="153" cy="263" r="1.6"/><circle cx="392" cy="246" r="1.8"/></g>`
  );

  const space = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#243F4D"/>
     <g fill="#F0E6D1">
       <circle cx="24" cy="38" r="1.6"/><circle cx="82" cy="25" r="1.2"/><circle cx="145" cy="46" r="1.5"/>
       <circle cx="196" cy="21" r="1.1"/><circle cx="264" cy="41" r="1.3"/><circle cx="336" cy="24" r="1.5"/>
       <circle cx="435" cy="43" r="1.2"/><circle cx="145" cy="106" r="1.2"/><circle cx="38" cy="112" r="1.2"/>
       <circle cx="422" cy="167" r="1.3"/><circle cx="326" cy="243" r="1.2"/><circle cx="284" cy="270" r="1.1"/>
     </g>
     ${sparkle(192, 84, 5, '#E6D1A1')}
     ${sparkle(306, 34, 6, '#E6D1A1')}
     ${sparkle(430, 105, 4, '#E6D1A1')}
     <!-- moon -->
     <g ${strokes}>
       <circle cx="391" cy="72" r="31" fill="#E7D6B2" stroke="#CDBB94" stroke-width="2"/>
       <circle cx="380" cy="62" r="6" fill="#D4C19B" stroke="none"/>
       <circle cx="401" cy="85" r="9" fill="#D4C19B" stroke="none"/>
       <circle cx="376" cy="84" r="3" fill="#D4C19B" stroke="none"/>
       <path d="M364 57 C354 71 358 89 372 98" fill="none" stroke="#F1E5CD" stroke-width="2" opacity=".6"/>
     </g>
     <ellipse cx="245" cy="158" rx="199" ry="80" transform="rotate(-20 245 158)" fill="none" stroke="#DECBA4" stroke-width="1.5" stroke-dasharray="2 9" opacity=".5"/>
     <!-- earth -->
     <g ${strokes}>
       <circle cx="78" cy="258" r="110" fill="#5B818C" stroke="#E1E6D8" stroke-width="2" opacity=".98"/>
       <path d="M-25 198 C6 177 47 182 66 200 C91 186 124 195 143 212 L143 236 C116 228 82 224 54 229 C28 219 3 215 -25 218Z" fill="#83A28C" stroke="none"/>
       <path d="M19 177 C28 165 47 168 53 182 C64 185 66 199 52 204 C40 217 19 212 14 196 C10 189 12 181 19 177Z" fill="#D7C295" stroke="none"/>
       <path d="M92 160 C107 152 121 165 116 180 C133 190 122 208 108 207 C100 220 80 211 84 194 C74 183 79 168 92 160Z" fill="#D7C295" stroke="none"/>
       <path d="M31 258 C50 247 69 259 67 276 C86 288 66 314 44 311 C24 311 7 288 31 258Z" fill="#8FAC8F" stroke="none"/>
       <circle cx="78" cy="258" r="110" fill="none" stroke="#E1E6D8" stroke-width="2"/>
       <path d="M-11 240 C30 196 111 185 171 230" fill="none" stroke="#F1E9D8" stroke-width="1.8" opacity=".4"/>
     </g>
     <!-- satellite -->
     <g transform="translate(110 82) rotate(-24)" ${strokes} stroke="#DDCAA5" stroke-width="2">
       <rect x="-29" y="-9" width="25" height="18" rx="3" fill="#D2A866" stroke="none"/>
       <rect x="4" y="-9" width="25" height="18" rx="3" fill="#D2A866" stroke="none"/>
       <rect x="-7" y="-11" width="14" height="22" rx="3" fill="#E5D4B3" stroke="none"/>
       <path d="M-24 -8 L-24 8 M-18 -8 L-18 8 M11 -8 L11 8 M17 -8 L17 8" stroke="#7D6B52" stroke-width="1.3"/>
       <path d="M0 -12 L0 -22 M-6 -22 L6 -22" fill="none" stroke="#E5D4B3" stroke-width="2"/>
       <circle cx="0" cy="-24" r="3" fill="#C4795C" stroke="none"/>
     </g>
     <!-- rocket -->
     <g transform="translate(251 203) rotate(34)" ${strokes}>
       <path d="M0 52 C-16 76 -15 93 0 101 C15 93 16 76 0 52Z" fill="#D9AC67"/>
       <path d="M0 53 C-8 72 -7 88 0 93 C7 88 8 72 0 53Z" fill="#F2D998" stroke="none"/>
       <path d="M-15 45 L-43 76 L-15 71Z" fill="#BB6E52" stroke="#8E4E3D" stroke-width="2"/>
       <path d="M15 45 L43 76 L15 71Z" fill="#BB6E52" stroke="#8E4E3D" stroke-width="2"/>
       <path d="M0 49 L0 79 L-10 63 M0 49 L0 79 L10 63" fill="#D4AA68" stroke="#8C6E4E" stroke-width="2"/>
       <path d="M0 -143 C25 -109 29 0 16 50 L-16 50 C-29 0 -25 -109 0 -143Z" fill="#F3EADB" stroke="#D6CBB6" stroke-width="2.2"/>
       <path d="M0 -143 C13 -125 23 -100 26 -78 L-26 -78 C-23 -100 -13 -125 0 -143Z" fill="#BB6E52" stroke="#8E4E3D" stroke-width="2"/>
       <path d="M-20 18 L20 18 M-24 -4 L24 -4" fill="none" stroke="#BFAE90" stroke-width="1.8"/>
       <circle cx="0" cy="-42" r="17" fill="#486B77" stroke="#D7CAAF" stroke-width="3.2"/>
       <circle cx="-5" cy="-46" r="3.6" fill="#DDE8E5" stroke="none"/>
       <path d="M-19 -66 C-10 -101 -17 -118 -8 -134" fill="none" stroke="#FFF8EA" stroke-width="3" opacity=".55"/>
     </g>
     <!-- launch smoke -->
     <g fill="#ECE4D5" opacity=".92">
       <circle cx="184" cy="280" r="18"/><circle cx="160" cy="287" r="14"/><circle cx="205" cy="291" r="16"/>
       <circle cx="137" cy="296" r="11"/><circle cx="228" cy="294" r="11" opacity=".8"/>
     </g>
     <g fill="#243F4D" opacity=".18"><circle cx="181" cy="283" r="7"/><circle cx="200" cy="291" r="6"/></g>`
  );

  const globalScene = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#DFE8E1"/>
     <circle cx="230" cy="148" r="116" fill="#D0DCCF" opacity=".65"/>
     <!-- routes around the globe -->
     <g fill="none" stroke="#4A6A6E" stroke-width="2" stroke-dasharray="3 8" ${strokes} opacity=".85">
       <path d="M74 121 C82 53 147 42 183 73"/>
       <path d="M293 76 C354 36 409 69 406 127"/>
       <path d="M413 178 C397 231 345 257 295 237"/>
       <path d="M141 229 C83 208 57 159 66 117"/>
       <path d="M101 212 C160 250 284 261 371 211" stroke="#B36A50" stroke-dasharray="2 7"/>
     </g>
     <!-- pins -->
     <g ${strokes} stroke="#2E4D52" stroke-width="2.2">
       <circle cx="184" cy="73" r="7" fill="#BC6F53"/><circle cx="184" cy="73" r="2.2" fill="#F4EAD7" stroke="none"/>
       <circle cx="406" cy="127" r="7" fill="#D1A863"/><circle cx="406" cy="127" r="2.2" fill="#F4EAD7" stroke="none"/>
       <circle cx="295" cy="237" r="7" fill="#6D907F"/><circle cx="295" cy="237" r="2.2" fill="#F4EAD7" stroke="none"/>
       <circle cx="66" cy="117" r="7" fill="#D1A863"/><circle cx="66" cy="117" r="2.2" fill="#F4EAD7" stroke="none"/>
       <circle cx="101" cy="212" r="7" fill="#567883"/><circle cx="101" cy="212" r="2.2" fill="#F4EAD7" stroke="none"/>
     </g>
     <!-- globe -->
     <g transform="rotate(-8 230 148)" ${strokes}>
       <circle cx="230" cy="148" r="90" fill="#6F96A1" stroke="#2F4E54" stroke-width="3.2"/>
       <path d="M162 106 C180 87 203 91 213 107 C220 121 206 136 190 140 C172 151 151 143 148 126 C147 118 152 111 162 106Z" fill="#D4BE92" stroke="none"/>
       <path d="M257 93 C276 79 303 99 311 120 C309 138 286 142 275 158 C259 165 250 151 258 135 C250 123 250 105 257 93Z" fill="#8FAE8C" stroke="none"/>
       <path d="M188 177 C206 169 225 181 228 198 C219 212 195 210 185 195Z" fill="#8FAE8C" stroke="none"/>
       <ellipse cx="178" cy="156" rx="13" ry="6" fill="#D4BE92" stroke="none" transform="rotate(-18 178 156)"/>
       <ellipse cx="294" cy="168" rx="8" ry="5" fill="#8FAE8C" stroke="none"/>
       <ellipse cx="230" cy="148" rx="31" ry="90" fill="none" stroke="#E9E2D0" stroke-width="1.5" opacity=".42"/>
       <ellipse cx="230" cy="148" rx="62" ry="90" fill="none" stroke="#E9E2D0" stroke-width="1.5" opacity=".36"/>
       <path d="M140 148 Q230 128 320 148 M146 118 Q230 98 314 118 M146 181 Q230 164 314 181" fill="none" stroke="#E9E2D0" stroke-width="1.4" opacity=".36"/>
       <path d="M157 113 C167 83 195 64 227 61" fill="none" stroke="#F4EFDF" stroke-width="2.2" opacity=".55"/>
       <path d="M124 34 L336 262" fill="none" stroke="#E9DDC3" stroke-width="1.5" stroke-dasharray="4 7" opacity=".55"/>
       <circle cx="124" cy="34" r="4" fill="#D2AA66" stroke="none"/><circle cx="336" cy="262" r="4" fill="#D2AA66" stroke="none"/>
     </g>
     <!-- paper aeroplane -->
     <g transform="translate(366 61) rotate(15)" ${strokes} stroke="#2E4D52" stroke-width="2.2">
       <path d="M-36 7 L39 -17 L5 6 L10 31 L-4 12Z" fill="#F6EEDD"/>
       <path d="M39 -17 L-4 12 L5 6Z" fill="#D8BE91"/>
       <path d="M-4 12 L10 31 L5 6" fill="none"/>
       <path d="M-52 16 Q-70 16 -76 30" fill="none" stroke-width="1.5" stroke-dasharray="2 6" opacity=".55"/>
     </g>
     <!-- foreground band -->
     <path d="M0 272 C72 252 148 257 214 268 C286 253 359 250 460 263 L460 300 L0 300Z" fill="#B8CCBD"/>
     <!-- coffee cup -->
     <g transform="translate(62 244)" ${strokes} stroke="#364F4A" stroke-width="2.3">
       <path d="M-27 -12 L27 -12 C25 15 15 25 0 25 C-15 25 -25 15 -27 -12Z" fill="#F5ECDB"/>
       <path d="M27 -4 C45 -5 47 15 25 17" fill="none" stroke-width="4.2"/>
       <ellipse cx="0" cy="-12" rx="27" ry="7" fill="#8B6A4C"/>
       <path d="M-8 -26 C-18 -35 -4 -39 -9 -49 M9 -26 C-1 -35 13 -39 8 -49" fill="none" stroke="#7B8F7D" stroke-width="2.2" opacity=".8"/>
     </g>
     <!-- cargo ship -->
     <g transform="translate(386 250)" ${strokes} stroke="#2E4C53" stroke-width="2.3">
       <rect x="-40" y="2" width="21" height="13" fill="#BC7054"/>
       <rect x="-17" y="2" width="22" height="13" fill="#D4AC69"/>
       <rect x="7" y="2" width="21" height="13" fill="#6B8D7F"/>
       <rect x="-26" y="-12" width="19" height="13" fill="#D4AC69"/>
       <rect x="-5" y="-12" width="19" height="13" fill="#77969D"/>
       <path d="M-48 16 L48 16 L36 33 L-37 33Z" fill="#36554F"/>
       <path d="M0 33 L0 44" fill="none"/>
       <path d="M-52 45 q13 -6 26 0 t26 0 t26 0 t26 0" fill="none" stroke="#6E9485" stroke-width="2"/>
       <rect x="26" y="-18" width="14" height="19" rx="2" fill="#F1E5D0"/>
     </g>
     <!-- leaves and dots -->
     <g ${strokes} stroke="#455F50" stroke-width="2">
       <path d="M185 284 C168 270 150 277 141 290 C160 296 177 294 185 284Z" fill="#8AA98A" stroke="none"/>
       <path d="M440 91 C425 76 431 57 447 48 C455 63 451 80 440 91Z" fill="#8AA98A" stroke="none"/>
     </g>
     <g fill="#F6EEDD"><circle cx="427" cy="45" r="2"/><circle cx="96" cy="68" r="2"/><circle cx="226" cy="31" r="1.5"/></g>`
  );

  // AI plate: neural network drawn as ordered layers inside a chip.
  const aiLayers = [
    [195, [130, 170]],
    [223, [115, 150, 185]],
    [249, [115, 150, 185]],
    [277, [131, 168]]
  ];
  const aiLinks = [];
  for (let l = 0; l < aiLayers.length - 1; l++) {
    for (const y1 of aiLayers[l][1]) {
      for (const y2 of aiLayers[l + 1][1]) {
        aiLinks.push(
          `<path d="M${aiLayers[l][0]} ${y1} L${aiLayers[l + 1][0]} ${y2}" fill="none" stroke="#9A8A6A" stroke-width="1.8" opacity=".65"/>`
        );
      }
    }
  }
  const aiNodes = aiLayers
    .map(([x, ys], li) =>
      ys
        .map((y, i) => {
          const col = ['#BC7054', '#D2AA66', '#6D9080', '#537886'][(li + i) % 4];
          const r = li === 0 || li === 3 ? 7 : 8;
          return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="#2E4C53" stroke-width="2.2"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#F5EBD8" opacity=".7" stroke="none"/>`;
        })
        .join('')
    )
    .join('');
  const aiPins = [];
  for (let i = 0; i < 5; i++) {
    const x = 173 + i * 28;
    aiPins.push(`<path d="M${x} 83 L${x} 61" fill="none" stroke="#324F57" stroke-width="3"/><circle cx="${x}" cy="59" r="4.5" fill="#D2AA66" stroke="#324F57" stroke-width="2"/>`);
    aiPins.push(`<path d="M${x} 217 L${x} 239" fill="none" stroke="#324F57" stroke-width="3"/><circle cx="${x}" cy="241" r="4.5" fill="#D2AA66" stroke="#324F57" stroke-width="2"/>`);
  }
  for (let i = 0; i < 4; i++) {
    const y = 103 + i * 32;
    aiPins.push(`<path d="M154 ${y} L131 ${y}" fill="none" stroke="#324F57" stroke-width="3"/><circle cx="129" cy="${y}" r="4.5" fill="#D2AA66" stroke="#324F57" stroke-width="2"/>`);
    aiPins.push(`<path d="M306 ${y} L329 ${y}" fill="none" stroke="#324F57" stroke-width="3"/><circle cx="331" cy="${y}" r="4.5" fill="#D2AA66" stroke="#324F57" stroke-width="2"/>`);
  }
  const ai = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#E6E6D8"/>
     <ellipse cx="230" cy="150" rx="196" ry="109" fill="none" stroke="#6C877B" stroke-width="1.5" stroke-dasharray="3 9" opacity=".45" transform="rotate(-11 230 150)"/>
     <!-- outer connections -->
     <g fill="none" stroke="#4F6E70" stroke-width="2" ${strokes}>
       <path d="M131 103 L110 103 C90 103 74 84 56 83"/>
       <path d="M131 199 C108 206 102 224 96 241"/>
       <path d="M331 103 L350 103 C368 103 374 94 383 94"/>
       <path d="M331 199 L354 216 C365 225 373 229 380 237"/>
     </g>
     <!-- speech bubble (left top) -->
     <g ${strokes} stroke="#2E4D52" stroke-width="2.4">
       <path d="M38 77 C38 62 50 54 66 54 L115 54 C132 54 143 63 143 78 C143 93 131 101 115 101 L94 101 L74 115 L80 101 C57 99 38 93 38 77Z" fill="#DDE7D8"/>
       <path d="M58 70 L116 70 M58 82 L98 82 M58 92 L82 92" fill="none" stroke="#567168" stroke-width="2.2" opacity=".75"/>
     </g>
     <!-- leaf (left bottom) -->
     <g ${strokes} stroke="#3B544B" stroke-width="2.3">
       <path d="M95 242 C90 256 80 266 62 272 C67 254 77 243 95 242Z" fill="#89A78A"/>
       <path d="M95 242 C108 237 117 224 118 211 C104 222 97 231 95 242Z" fill="#B3C6A7"/>
       <path d="M68 267 C100 264 126 251 145 235" fill="none" stroke="#6D8A66" stroke-width="2"/>
     </g>
     <!-- mirror (right top) -->
     <g ${strokes} stroke="#2E4D52" stroke-width="2.5">
       <path d="M411 144 L433 167" fill="none" stroke="#BC7054" stroke-width="10"/>
       <path d="M411 144 L433 167" fill="none" stroke="#2E4D52" stroke-width="2"/>
       <circle cx="385" cy="113" r="43" fill="#C6D8D3" stroke-width="3.2"/>
       <circle cx="385" cy="113" r="35" fill="none" stroke-width="1.4" opacity=".42"/>
       <path d="M369 100 C374 88 386 82 398 81" fill="none" stroke="#F3EEE0" stroke-width="3.2" opacity=".7"/>
       ${sparkle(386, 112, 12, '#D2AA66')}
       <circle cx="409" cy="126" r="3.5" fill="#F3E9D4" stroke="none"/>
     </g>
     <!-- three dots (right bottom) -->
     <g ${strokes} stroke="#2E4D52" stroke-width="2.3">
       <rect x="354" y="221" width="62" height="37" rx="15" fill="#E9D8B3"/>
       <circle cx="371" cy="240" r="3.5" fill="#4D6E72" stroke="none"/>
       <circle cx="385" cy="240" r="3.5" fill="#4D6E72" stroke="none"/>
       <circle cx="399" cy="240" r="3.5" fill="#4D6E72" stroke="none"/>
       <path d="M358 265 L344 280 L370 261" fill="#E9D8B3"/>
     </g>
     <!-- circuit chip -->
     <g ${strokes}>
       ${aiPins.join('')}
       <rect x="154" y="83" width="152" height="134" rx="21" fill="#324F57" stroke="#233F47" stroke-width="3.2"/>
       <rect x="166" y="95" width="128" height="110" rx="14" fill="#F2E9D7" stroke="#C7B898" stroke-width="2.2"/>
       ${aiLinks.join('')}
       ${aiNodes}
       <circle cx="166" cy="150" r="4" fill="#BC7054" stroke="#233F47" stroke-width="2"/>
       <circle cx="294" cy="150" r="4" fill="#BC7054" stroke="#233F47" stroke-width="2"/>
     </g>
     ${sparkle(230, 36, 7, '#D2AA66')}
     ${sparkle(56, 167, 5, '#BC7054')}
     ${sparkle(427, 55, 4, '#D2AA66')}
     ${sparkle(229, 275, 4.5, '#6D9080')}
     <g fill="#526F66"><circle cx="48" cy="127" r="2"/><circle cx="307" cy="262" r="1.6"/><circle cx="432" cy="205" r="1.5"/></g>`
  );

  const homeScene = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#DFE9DF"/>
     <circle cx="230" cy="137" r="128" fill="#E7D6B2" opacity=".55"/>
     <circle cx="230" cy="137" r="144" fill="none" stroke="#CDAF79" stroke-width="1.5" stroke-dasharray="2 9" opacity=".55"/>
     <!-- birds -->
     <g fill="none" stroke="#46615B" stroke-width="2" ${strokes}>
       <path d="M76 89 q10 -11 20 0 q10 -11 20 0"/><path d="M326 65 q8 -9 16 0 q8 -9 16 0"/>
       <path d="M373 87 q6 -7 12 0 q6 -7 12 0"/>
     </g>
     <!-- rolling green hills -->
     <path d="M0 239 C62 218 127 222 186 236 C254 217 330 221 460 233 L460 300 L0 300Z" fill="#A8C0A4"/>
     <path d="M0 263 C84 243 158 251 228 263 C302 245 378 246 460 255 L460 300 L0 300Z" fill="#84A689"/>
     <path d="M0 288 C100 272 184 282 268 290 C337 277 401 274 460 281 L460 300 L0 300Z" fill="#62866F"/>
     <!-- wind turbines -->
     <g ${strokes} stroke="#3E5B54" stroke-width="2.4">
       <path d="M54 239 L54 122" fill="none" stroke="#F4EDDF" stroke-width="5"/>
       <path d="M54 239 L54 122" fill="none" stroke="#3E5B54" stroke-width="1.4" opacity=".35"/>
       <g transform="translate(54 122)">
         <path d="M0 0 C-5 -21 -8 -34 -2 -47 C9 -36 8 -19 0 0Z" fill="#F5EEE0"/>
         <path d="M0 0 C21 -5 34 -8 47 -2 C36 9 19 8 0 0Z" fill="#F5EEE0"/>
         <path d="M0 0 C-9 20 -19 31 -35 34 C-31 21 -16 8 0 0Z" fill="#F5EEE0"/>
         <circle r="5.5" fill="#D4AC69" stroke="#3E5B54" stroke-width="2"/>
       </g>
       <path d="M405 233 L405 129" fill="none" stroke="#F4EDDF" stroke-width="5"/>
       <path d="M405 233 L405 129" fill="none" stroke="#3E5B54" stroke-width="1.4" opacity=".35"/>
       <g transform="translate(405 129) scale(.76)">
         <path d="M0 0 C-5 -21 -8 -34 -2 -47 C9 -36 8 -19 0 0Z" fill="#F5EEE0"/>
         <path d="M0 0 C21 -5 34 -8 47 -2 C36 9 19 8 0 0Z" fill="#F5EEE0"/>
         <path d="M0 0 C-9 20 -19 31 -35 34 C-31 21 -16 8 0 0Z" fill="#F5EEE0"/>
         <circle r="6" fill="#D4AC69" stroke="#3E5B54" stroke-width="2.4"/>
       </g>
     </g>
     <!-- little trees -->
     <g ${strokes} stroke="#3C574C" stroke-width="2">
       <path d="M22 250 L22 218 M22 232 L37 218 M22 230 L8 216" fill="none" stroke="#7D684F" stroke-width="3"/>
       <circle cx="22" cy="203" r="20" fill="#769B7E"/><circle cx="10" cy="218" r="15" fill="#89A886"/>
       <path d="M440 249 L440 219 M440 233 L453 220 M440 232 L427 218" fill="none" stroke="#7D684F" stroke-width="3"/>
       <circle cx="440" cy="203" r="20" fill="#769B7E"/><circle cx="451" cy="217" r="15" fill="#89A886"/>
     </g>
     <!-- earth -->
     <g ${strokes}>
       <circle cx="230" cy="142" r="89" fill="#6F97A2" stroke="#2F4E54" stroke-width="3.2"/>
       <path d="M163 100 C183 80 209 88 217 104 C224 118 207 134 192 138 C175 149 152 141 148 123 C146 114 153 106 163 100Z" fill="#8FAD8B" stroke="none"/>
       <path d="M259 91 C278 77 304 97 311 117 C310 135 288 140 277 156 C261 163 252 149 261 133 C252 121 252 103 259 91Z" fill="#D4BE92" stroke="none"/>
       <path d="M187 176 C205 167 223 178 227 196 C218 210 194 208 185 193Z" fill="#D4BE92" stroke="none"/>
       <path d="M277 176 C292 174 305 185 303 199 C291 211 274 204 270 190Z" fill="#8FAD8B" stroke="none"/>
       <ellipse cx="230" cy="142" rx="30" ry="89" fill="none" stroke="#E8E3D0" stroke-width="1.4" opacity=".4"/>
       <ellipse cx="230" cy="142" rx="61" ry="89" fill="none" stroke="#E8E3D0" stroke-width="1.4" opacity=".35"/>
       <path d="M141 142 Q230 119 319 142 M148 112 Q230 92 312 112 M148 175 Q230 155 312 175" fill="none" stroke="#E8E3D0" stroke-width="1.3" opacity=".35"/>
       <path d="M156 108 C168 81 193 65 222 60" fill="none" stroke="#F2EDDF" stroke-width="2.4" opacity=".6"/>
     </g>
     <!-- cupping leaves -->
     <g ${strokes} stroke="#3B564D" stroke-width="2.6">
       <path d="M104 275 C80 238 100 214 153 221 C139 238 122 256 104 275Z" fill="#7EA285"/>
       <path d="M109 268 C118 250 132 235 148 224" fill="none" stroke="#C5D5BA" stroke-width="2.2"/>
       <path d="M112 258 C122 250 126 242 131 235 M119 247 C129 243 135 239 139 234" fill="none" stroke="#C5D5BA" stroke-width="1.6"/>
       <path d="M356 277 C380 238 359 215 307 222 C321 239 338 256 356 277Z" fill="#96B28D"/>
       <path d="M351 270 C341 251 327 236 312 225" fill="none" stroke="#D2DEC6" stroke-width="2.2"/>
       <path d="M346 258 C337 250 332 242 327 235 M339 247 C329 243 323 239 319 234" fill="none" stroke="#D2DEC6" stroke-width="1.6"/>
       <path d="M118 277 C144 288 174 292 207 292" fill="none" stroke="#47654F" stroke-width="2.6"/>
       <path d="M340 277 C316 286 290 292 258 293" fill="none" stroke="#47654F" stroke-width="2.6"/>
     </g>
     <!-- small clean-energy sparks -->
     ${sparkle(142, 62, 5, '#D4AC69')}
     ${sparkle(311, 44, 5, '#D4AC69')}
     ${sparkle(92, 167, 4, '#8FAE8C')}
     <g fill="#D5AA65"><circle cx="186" cy="36" r="2"/><circle cx="351" cy="117" r="1.6"/><circle cx="405" cy="63" r="1.4"/><circle cx="63" cy="172" r="1.4"/></g>`
  );

  const city = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#E7DDC8"/>
     <circle cx="365" cy="55" r="55" fill="none" stroke="#D4A45F" stroke-width="1.3" opacity=".45"/>
     <circle cx="365" cy="55" r="36" fill="#D4A45F"/>
     <path d="M0 151 C58 129 121 132 174 143 C238 118 310 123 366 137 C402 126 434 128 460 136 L460 190 L0 190Z" fill="#C8BE9E"/>
     <!-- temple / ziggurat -->
     <g ${strokes} stroke="#5E513F" stroke-width="2.3">
       <path d="M190 162 L270 162 L255 142 L205 142Z" fill="#D4B27D"/>
       <path d="M205 142 L255 142 L244 125 L216 125Z" fill="#C8A36A"/>
       <path d="M216 125 L244 125 L236 110 L224 110Z" fill="#E4CFA6"/>
       <path d="M224 125 L236 125 L236 142 L224 142Z" fill="#7C644B" stroke-width="1.5"/>
       <path d="M207 152 L253 152 M229 152 L229 162 M219 134 L241 134 M228 134 L228 142" fill="none" stroke-width="1.2" opacity=".45"/>
     </g>
     <!-- town houses, left -->
     <g ${strokes} stroke="#62543F" stroke-width="2">
       <path d="M22 192 L22 148 L56 148 L56 136 L79 136 L79 159 L101 159 L101 148 L120 136 L142 148 L142 192Z" fill="#CDA273"/>
       <path d="M23 148 L56 121 L88 148Z" fill="#B97D5C"/>
       <path d="M101 148 L121 126 L142 148Z" fill="#D1AE79"/>
       <rect x="34" y="164" width="13" height="17" rx="2" fill="#7D6C57" stroke="none"/>
       <rect x="68" y="155" width="11" height="15" rx="2" fill="#E5C58B" stroke="none"/>
       <rect x="114" y="164" width="14" height="18" rx="2" fill="#7D6C57" stroke="none"/>
       <path d="M108 152 L111 164 M121 148 L121 162" fill="none" stroke-width="1.4" opacity=".7"/>
     </g>
     <!-- town houses, right -->
     <g ${strokes} stroke="#62543F" stroke-width="2">
       <path d="M310 188 L310 155 L332 144 L355 155 L355 144 L380 144 L380 167 L400 167 L400 142 L418 127 L442 142 L442 188Z" fill="#D1B080"/>
       <path d="M312 155 L333 134 L356 155Z" fill="#AE7657"/>
       <path d="M400 142 L419 120 L440 142Z" fill="#C69064"/>
       <rect x="318" y="164" width="12" height="16" rx="2" fill="#E5C58B" stroke="none"/>
       <rect x="362" y="156" width="11" height="15" rx="2" fill="#7D6C57" stroke="none"/>
       <rect x="410" y="155" width="13" height="17" rx="2" fill="#7D6C57" stroke="none"/>
       <rect x="424" y="166" width="10" height="15" rx="2" fill="#E5C58B" stroke="none"/>
     </g>
     <!-- city wall -->
     <g ${strokes} stroke="#5D5141" stroke-width="2.5">
       <path d="M16 222 L16 186 L444 186 L444 222Z" fill="#BD9362"/>
       <path d="M16 195 L444 195" fill="none" stroke="#E4D2AE" stroke-width="1.6" opacity=".55"/>
       ${Array.from({ length: 18 }, (_, i) => `<rect x="${20 + i * 24}" y="176" width="13" height="11" fill="#BD9362"/>`).join('')}
       <path d="M208 222 L208 203 C208 180 252 180 252 203 L252 222Z" fill="#48483F"/>
       <path d="M220 222 L220 205 C220 193 240 193 240 205 L240 222Z" fill="#6E5E49" stroke="none"/>
       <path d="M146 207 L146 197 C146 185 168 185 168 197 L168 207Z" fill="#6E5E49" stroke-width="1.7"/>
       <path d="M292 207 L292 197 C292 185 314 185 314 197 L314 207Z" fill="#6E5E49" stroke-width="1.7"/>
       <path d="M32 207 L32 197 C32 185 54 185 54 197 L54 207Z" fill="#6E5E49" stroke-width="1.7"/>
       <path d="M384 207 L384 197 C384 185 406 185 406 197 L406 207Z" fill="#6E5E49" stroke-width="1.7"/>
     </g>
     <!-- plaza & canal -->
     <path d="M0 222 C96 213 178 216 228 220 C292 213 368 216 460 221 L460 251 C362 243 284 253 226 255 C154 248 74 248 0 252Z" fill="#D9C5A3"/>
     <path d="M0 252 C90 245 168 249 226 258 C302 250 378 252 460 259 L460 300 L0 300Z" fill="#7698A2"/>
     <path d="M0 264 q22 -8 44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0" fill="none" stroke="#ADC6C5" stroke-width="1.6" opacity=".7"/>
     <path d="M0 287 q24 -9 48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0" fill="none" stroke="#CCDCD8" stroke-width="1.3" opacity=".5"/>
     <path d="M34 243 C94 232 166 236 214 244 C288 233 368 235 432 243" fill="none" stroke="#F1E5CB" stroke-width="1.8" stroke-dasharray="2 7" opacity=".7" ${strokes}/>
     <!-- palms -->
     <g ${strokes} stroke="#4D604B" stroke-width="2.2">
       <path d="M52 246 C58 222 48 203 55 180" fill="none" stroke="#8E7655" stroke-width="5"/>
       <path d="M55 181 C32 165 21 176 21 191 C37 190 48 187 55 181Z" fill="#6F9174"/>
       <path d="M55 181 C75 163 92 174 95 190 C78 191 64 188 55 181Z" fill="#7E9D7C"/>
       <path d="M55 181 C61 157 79 151 94 160 C82 170 68 177 55 181Z" fill="#5F846B"/>
       <path d="M55 181 C42 155 23 154 12 164 C27 173 43 179 55 181Z" fill="#87A582"/>
       <path d="M55 181 C56 160 50 146 44 138 C55 144 64 158 66 172Z" fill="#94AF8A"/>
       <path d="M432 226 C426 207 432 194 425 178" fill="none" stroke="#8E7655" stroke-width="4"/>
       <path d="M425 179 C406 169 400 180 402 191 C413 190 419 185 425 179Z" fill="#6F9174"/>
       <path d="M425 179 C440 164 454 170 458 182 C445 185 433 183 425 179Z" fill="#7E9D7C"/>
       <path d="M425 179 C421 161 407 158 397 166 C408 174 417 177 425 179Z" fill="#5F846B"/>
     </g>
     <!-- reed boat -->
     <g ${strokes} stroke="#4D5F4E" stroke-width="2.2">
       <path d="M305 270 C330 284 369 282 394 267 C381 283 363 291 342 291 C324 291 311 283 305 270Z" fill="#D5AF6F"/>
       <path d="M327 275 L327 248" fill="none" stroke="#7D684C" stroke-width="3"/>
       <path d="M326 251 C341 244 355 248 360 261 C343 263 333 260 326 251Z" fill="#F2E7D1"/>
       <path d="M331 279 L337 275 M348 281 L356 277 M365 278 L374 274" fill="none" stroke="#9A7B54" stroke-width="1.5"/>
     </g>
     <!-- citizens at the gate & goods -->
     <g fill="#3F5147">
       <circle cx="188" cy="223" r="6"/><path d="M178 247 C178 235 183 230 188 230 C195 230 200 237 201 247Z"/>
       <circle cx="283" cy="223" r="6"/><path d="M274 248 C274 236 279 231 284 231 C291 231 296 238 297 248Z"/>
     </g>
     <g fill="#B76C51" ${strokes} stroke="#6A4B3D" stroke-width="1.7">
       <circle cx="166" cy="235" r="5"/><path d="M157 257 C157 246 162 241 166 241 C172 241 176 247 177 257Z"/>
       <ellipse cx="177" cy="245" rx="8" ry="5" transform="rotate(28 177 245)" fill="#D6B27A"/>
       <ellipse cx="116" cy="247" rx="12" ry="9" fill="#C0795A"/>
       <path d="M108 240 L124 240" stroke="#F0DDC0" stroke-width="3"/>
       <rect x="130" y="249" width="24" height="20" rx="3" fill="#D4B27B"/>
       <path d="M133 254 L151 254 M133 260 L146 260" stroke="#8D7251" stroke-width="1.4" fill="none"/>
     </g>
     <g fill="none" stroke="#4B6255" stroke-width="1.8" ${strokes}>
       <path d="M148 82 q7 -7 14 0 q7 -7 14 0"/><path d="M92 108 q5 -5 10 0 q5 -5 10 0"/>
     </g>
     ${sparkle(394, 91, 5, '#D4A45F')}
     ${sparkle(87, 62, 4, '#B76C51')}
     <g fill="#F2E6CF"><circle cx="290" cy="42" r="2"/><circle cx="326" cy="92" r="1.4"/><circle cx="68" cy="44" r="1.4"/></g>`
  );

  const marxism = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#EADBC2"/>
     <circle cx="352" cy="72" r="84" fill="none" stroke="#D6A561" stroke-width="1.3" opacity=".45"/>
     <circle cx="352" cy="72" r="56" fill="#D6A561" opacity=".88"/>
     <path d="M0 214 C70 201 137 204 200 213 C278 201 354 204 460 212 L460 300 L0 300Z" fill="#D4C3A5"/>
     <!-- left factory -->
     <g ${strokes} stroke="#514E42" stroke-width="2.3">
       <path d="M36 214 L36 165 L49 152 L49 165 L63 152 L63 165 L78 152 L78 214Z" fill="#8D8574"/>
       <path d="M34 214 L34 126 L49 126 L49 214Z" fill="#65695B"/>
       <path d="M33 127 L50 127 L50 137 L33 137Z" fill="#B7644A"/>
       <rect x="57" y="172" width="10" height="13" fill="#E2C17D" stroke="none"/>
       <rect x="70" y="182" width="10" height="13" fill="#E2C17D" stroke="none"/>
       <circle cx="42" cy="112" r="11" fill="#F1E7D4" stroke="#A79B84" stroke-width="1.8"/>
       <circle cx="55" cy="97" r="14" fill="#F1E7D4" stroke="#A79B84" stroke-width="1.8"/>
       <circle cx="72" cy="84" r="11" fill="#F1E7D4" stroke="#A79B84" stroke-width="1.8"/>
     </g>
     <!-- right factory -->
     <g ${strokes} stroke="#514E42" stroke-width="2.3">
       <path d="M352 214 L352 164 L365 151 L365 164 L380 151 L380 164 L394 151 L394 164 L408 151 L408 214Z" fill="#99917F"/>
       <path d="M401 214 L401 117 L417 117 L417 214Z" fill="#6A6D5E"/>
       <path d="M400 118 L418 118 L418 129 L400 129Z" fill="#B7644A"/>
       <rect x="360" y="177" width="10" height="13" fill="#E2C17D" stroke="none"/>
       <rect x="375" y="187" width="10" height="13" fill="#E2C17D" stroke="none"/>
       <circle cx="408" cy="102" r="12" fill="#F1E7D4" stroke="#A79B84" stroke-width="1.8"/>
       <circle cx="425" cy="88" r="14" fill="#F1E7D4" stroke="#A79B84" stroke-width="1.8"/>
       <circle cx="441" cy="73" r="10" fill="#F1E7D4" stroke="#A79B84" stroke-width="1.8"/>
     </g>
     <!-- the red banner -->
     <g ${strokes} stroke="#594B3C" stroke-width="2.7">
       <path d="M174 250 L174 42" fill="none" stroke="#6C5843" stroke-width="5"/>
       <circle cx="174" cy="39" r="5" fill="#D4A762"/>
       <path d="M178 48 C211 37 243 56 274 46 C294 39 311 42 329 52 L322 113 C302 102 283 100 262 106 C232 114 207 94 178 102Z" fill="#B86048"/>
       <path d="M182 67 C213 59 239 73 268 66 C290 61 304 64 321 72 M181 87 C212 79 239 93 268 86 C291 80 306 84 325 94" fill="none" stroke="#DD9B7E" stroke-width="2.2" opacity=".65"/>
       <path d="M176 47 C203 83 193 127 175 155 C188 131 198 99 183 69" fill="#9E4F3C" stroke="none" opacity=".5"/>
     </g>
     ${sparkle(246, 77, 15, '#F3DEB6')}
     <circle cx="246" cy="77" r="20" fill="none" stroke="#F3DEB6" stroke-width="1.4" opacity=".55"/>
     <!-- the open book -->
     <g transform="translate(230 248) rotate(-2)" ${strokes}>
       <path d="M-113 -25 C-77 -36 -37 -31 0 -9 C37 -31 77 -36 113 -25 L107 27 C69 19 37 23 0 43 C-37 23 -69 19 -107 27Z" fill="#4D473C" stroke="#4D473C" stroke-width="4"/>
       <path d="M-108 -30 C-75 -40 -36 -35 0 -13 C36 -35 75 -40 108 -30 L102 21 C66 14 35 18 0 38 C-35 18 -66 14 -102 21Z" fill="#F3EAD8" stroke="#6D604C" stroke-width="2.4"/>
       <path d="M0 -13 L0 38" fill="none" stroke="#6D604C" stroke-width="2.2"/>
       <g fill="none" stroke="#A28B6A" stroke-width="2" opacity=".8">
         <path d="M-86 -15 L-25 -5 M-88 0 L-42 8 M-86 15 L-30 26 M-82 27 L-52 33"/>
         <path d="M86 -15 L25 -5 M88 0 L42 8 M86 15 L30 26 M82 27 L52 33"/>
       </g>
       <rect x="47" y="-26" width="7" height="42" rx="2" fill="#B7644A" stroke="none" transform="rotate(7 50 -5)"/>
     </g>
     <!-- 1848 date plate -->
     <g ${strokes}>
       <rect x="188" y="166" width="84" height="33" rx="10" fill="#D7AF6D" stroke="#655440" stroke-width="2.2"/>
       <text x="230" y="189" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="20" font-style="italic" font-weight="700" fill="#3D453F">1848</text>
     </g>
     <!-- quill and inkwell -->
     <g ${strokes} stroke="#4D4B40" stroke-width="2.1">
       <path d="M362 252 L362 276 C362 288 399 288 399 276 L399 252Z" fill="#46635D"/>
       <ellipse cx="380.5" cy="252" rx="18.5" ry="6.5" fill="#7C9A90"/>
       <path d="M382 254 C390 232 402 209 424 190 C427 210 411 236 386 255Z" fill="#EFE2CA"/>
       <path d="M389 248 C398 229 408 215 421 198" fill="none" stroke="#B49770" stroke-width="1.5"/>
       <path d="M383 250 C374 237 376 222 385 209 C391 223 390 237 383 250Z" fill="#E7D8BD" stroke="none"/>
     </g>
     <!-- workers and listeners -->
     <g ${strokes} stroke="#2E443D" stroke-width="1.8">
       <circle cx="88" cy="252" r="11" fill="#3E5B50"/>
       <path d="M58 300 C60 276 73 263 89 263 C107 263 121 279 123 300Z" fill="#3E5B50"/>
       <path d="M70 262 C79 252 95 252 105 262 C93 258 82 258 70 262Z" fill="#2E443D" stroke="none"/>
       <circle cx="137" cy="262" r="9" fill="#B46B50"/>
       <path d="M111 300 C113 281 124 271 137 271 C152 271 164 284 166 300Z" fill="#B46B50"/>
       <path d="M130 266 C132 255 144 255 146 266Z" fill="#7F4D3B" stroke="none"/>
       <circle cx="342" cy="263" r="9" fill="#D4B27B"/>
       <path d="M317 300 C319 282 330 273 342 273 C356 273 368 284 370 300Z" fill="#D4B27B"/>
       <circle cx="381" cy="259" r="10" fill="#526F69"/>
       <path d="M355 300 C357 278 369 269 381 269 C397 269 410 282 412 300Z" fill="#526F69"/>
     </g>
     <g fill="none" stroke="#4E6157" stroke-width="1.8" ${strokes}>
       <path d="M268 34 q7 -7 14 0 q7 -7 14 0"/><path d="M405 35 q6 -6 12 0 q6 -6 12 0"/>
     </g>
     <g fill="#D3AB68"><circle cx="300" cy="30" r="1.7"/><circle cx="88" cy="90" r="1.5"/><circle cx="149" cy="67" r="1.2"/><circle cx="436" cy="153" r="1.6"/></g>`
  );

  const health = wrap(
    '0 0 460 300',
    `<rect width="460" height="300" fill="#DFEAE7"/>
     <circle cx="230" cy="151" r="124" fill="#CBDFD7" opacity=".65"/>
     <circle cx="230" cy="151" r="124" fill="none" stroke="#688B80" stroke-width="1.3" stroke-dasharray="2 9" opacity=".45"/>
     <ellipse cx="230" cy="151" rx="208" ry="109" fill="none" stroke="#6E8E84" stroke-width="1.2" opacity=".24" transform="rotate(-12 230 151)"/>
     <!-- shield -->
     <g ${strokes}>
       <path d="M230 34 C259 52 281 54 300 58 L300 143 C300 193 269 229 230 250 C191 229 160 193 160 143 L160 58 C179 54 201 52 230 34Z" fill="#384F54" stroke="#2B4248" stroke-width="3" opacity=".97"/>
       <path d="M230 46 C253 61 272 63 289 66 L289 142 C289 185 263 216 230 235 C197 216 171 185 171 142 L171 66 C188 63 207 61 230 46Z" fill="#F4EEE1" stroke="#688C83" stroke-width="2.2"/>
       <rect x="214" y="88" width="32" height="92" rx="8" fill="#6D917F" stroke="none"/>
       <rect x="184" y="118" width="92" height="32" rx="8" fill="#6D917F" stroke="none"/>
       <path d="M176 151 L198 151 L208 128 L221 174 L234 139 L246 151 L284 151" fill="none" stroke="#B86349" stroke-width="3.2" opacity=".95"/>
       <circle cx="230" cy="81" r="5" fill="#D4AD6B" stroke="none"/>
     </g>
     <!-- syringe, left -->
     <g transform="rotate(-33 112 194)" ${strokes} stroke="#334E53" stroke-width="2.4">
       <path d="M52 194 L28 194" fill="none" stroke-width="2.2"/>
       <rect x="48" y="183" width="10" height="22" rx="4" fill="#D2AA68"/>
       <rect x="56" y="176" width="76" height="36" rx="7" fill="#F1E9D9"/>
       <rect x="74" y="181" width="34" height="26" rx="2" fill="#A9C7BF" stroke="none" opacity=".82"/>
       <path d="M88 178 L88 210 M98 178 L98 210" fill="none" stroke="#5D7B73" stroke-width="1.4" opacity=".7"/>
       <rect x="132" y="185" width="12" height="18" rx="3" fill="#D2AA68"/>
       <path d="M144 194 L176 194" fill="none" stroke="#516E74" stroke-width="2.4"/>
       <path d="M166 190 L171 194 L166 198" fill="none" stroke="#B86349" stroke-width="2.4"/>
     </g>
     <!-- vaccine vial, left lower -->
     <g transform="rotate(8 76 224)" ${strokes} stroke="#334E53" stroke-width="2.3">
       <rect x="61" y="186" width="32" height="68" rx="8" fill="#D0E1DC"/>
       <path d="M65 225 L89 225 L89 244 C89 249 85 252 80 252 L70 252 C65 252 61 249 61 244Z" fill="#7EA9A1" stroke="none"/>
       <rect x="68" y="176" width="18" height="13" rx="4" fill="#D2AA68"/>
       <rect x="66" y="201" width="22" height="19" rx="3" fill="#F7F0E4" stroke-width="1.7"/>
       <path d="M77 205 L77 216 M71.5 210.5 L82.5 210.5" fill="none" stroke="#B86349" stroke-width="2.2"/>
       <path d="M66 194 L66 245" fill="none" stroke="#F7F2E8" stroke-width="2.2" opacity=".6"/>
     </g>
     <!-- capsule pill, right -->
     <g transform="rotate(-35 372 195)" ${strokes} stroke="#334E53" stroke-width="2.5">
       <rect x="328" y="177" width="88" height="36" rx="18" fill="#E9D8B5"/>
       <path d="M372 177 L398 177 C408 177 416 185 416 195 C416 205 408 213 398 213 L372 213Z" fill="#B9664B"/>
       <path d="M346 185 C353 181 362 181 368 185" fill="none" stroke="#F8F1E5" stroke-width="2.6" opacity=".7"/>
       <path d="M372 177 L372 213" fill="none" stroke-width="1.7" opacity=".6"/>
     </g>
     <!-- petri dish, top right -->
     <g ${strokes} stroke="#334E53" stroke-width="2.4">
       <circle cx="385" cy="96" r="37" fill="#F3EEE2"/>
       <circle cx="385" cy="96" r="28" fill="#D7E5DE" stroke="#6F9388" stroke-width="1.7"/>
       <circle cx="374" cy="89" r="7" fill="#D2AA68" stroke="none" opacity=".85"/>
       <circle cx="395" cy="103" r="5" fill="#B9664B" stroke="none" opacity=".85"/>
       <circle cx="389" cy="83" r="4" fill="#6C9181" stroke="none"/>
       <circle cx="377" cy="108" r="3" fill="#6C9181" stroke="none" opacity=".7"/>
       <path d="M357 82 C360 68 371 61 385 60" fill="none" stroke="#FAF7EF" stroke-width="2.5" opacity=".75"/>
     </g>
     <!-- stylised virus particles -->
     <g fill="none" stroke="#B9664B" stroke-width="2.3" opacity=".8">
       <g transform="translate(67 79)">
         <circle r="14" fill="#F1DDD4"/>
         <path d="M0 -21 L0 -15 M0 15 L0 21 M-21 0 L-15 0 M15 0 L21 0 M-15 -15 L-10 -10 M10 10 L15 15 M15 -15 L10 -10 M-10 10 L-15 15"/>
         <circle cx="-4" cy="-3" r="2.3" fill="#B9664B" stroke="none"/><circle cx="5" cy="4" r="2.3" fill="#B9664B" stroke="none"/>
       </g>
       <g transform="translate(419 249) scale(.75)" opacity=".7">
         <circle r="15" fill="#F1DDD4"/>
         <path d="M0 -23 L0 -16 M0 16 L0 23 M-23 0 L-16 0 M16 0 L23 0 M-16 -16 L-11 -11 M11 11 L16 16 M16 -16 L11 -11 M-11 11 L-16 16"/>
         <circle cx="-3" cy="-3" r="2.5" fill="#B9664B" stroke="none"/><circle cx="4" cy="5" r="2.5" fill="#B9664B" stroke="none"/>
       </g>
       <circle cx="413" cy="154" r="4" fill="#D2AA68" stroke="none" opacity=".8"/>
       <circle cx="48" cy="161" r="3" fill="#6C9181" stroke="none" opacity=".8"/>
     </g>
     <!-- ECG strip -->
     <path d="M18 280 L106 280 L118 280 L127 268 L137 288 L147 255 L159 280 L230 280 L245 280 L254 270 L263 288 L274 262 L286 280 L442 280" fill="none" stroke="#B86349" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity=".82"/>
     <!-- leaves and sparkles -->
     <g ${strokes} stroke="#455F50" stroke-width="2">
       <path d="M51 270 C34 260 24 269 22 284 C40 286 48 280 51 270Z" fill="#88A78B" stroke="none"/>
       <path d="M51 270 C58 256 71 254 83 259 C75 273 63 277 51 270Z" fill="#A3BC99" stroke="none"/>
     </g>
     ${sparkle(147, 84, 6, '#D2AA68')}
     ${sparkle(327, 42, 5, '#B9664B')}
     ${sparkle(85, 44, 4, '#7D9F8D')}
     <g fill="#F5EFE3"><circle cx="190" cy="27" r="2"/><circle cx="247" cy="263" r="2"/><circle cx="290" cy="38" r="1.5"/><circle cx="329" cy="257" r="1.4"/></g>`
  );


  window.ART = {
    era: { ancient: ancientScene, early: earlyScene, modern: modernScene },
    events: {
      fire, farm, city, writing, money, empire, thinkers, voyage, science, enlightenment,
      steam, capital, marxism, electricity, information, genes, space, global: globalScene, health, ai, home: homeScene
    }
  };
  window.__ART_WRAP__ = wrap;
  window.__ART_STROKES__ = strokes;
  window.__ART_SPARKLE__ = sparkle;
})();
