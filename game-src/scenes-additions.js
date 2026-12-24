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

