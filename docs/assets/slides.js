
'use strict';
const DATA=JSON.parse(document.getElementById('data').textContent);
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=(inner)=>`<svg class="fx" viewBox="0 0 314 314" aria-hidden="true">${inner}</svg>`;
function effect(name){
  switch(name){
    case 'water':return svg(`<g fill="#54b9db" stroke="#197ca8" stroke-width="1.5"><path class="drop" d="M29 42C18 57 18 61 29 67C40 62 40 57 29 42Z"/><path class="drop" d="M282 51C274 63 273 68 282 72C291 68 290 63 282 51Z"/></g>`);
    case 'light':return svg(`<defs><linearGradient id="lightgrad" x1="1" y1="0" x2="0" y2="0"><stop stop-color="#ffd45d" stop-opacity=".88"/><stop offset="1" stop-color="#fff1a0" stop-opacity=".12"/></linearGradient></defs><path class="beam" d="M44 111 L-76 58 L-88 214 L43 178 Q26 145 44 111Z" fill="url(#lightgrad)"/><ellipse class="beam" cx="183" cy="258" rx="16" ry="16" fill="#fff6ad"/>`);
    case 'charge':return svg(`<g><rect x="57" y="116" width="73" height="42" rx="6" fill="#fff" stroke="#258a8c" stroke-width="3.5"/><rect x="130" y="127" width="5" height="20" rx="2" fill="#258a8c"/><rect class="charge-fill" x="65" y="124" width="57" height="26" rx="3" fill="#40a59c"/><path d="M97 119L85 139H95L90 156L105 135H95Z" fill="#e8b34b" stroke="#fcfbf2" stroke-width="1"/></g><g fill="#40a59c"><circle class="soft-pulse" cx="223" cy="228" r="3.6"/><circle class="soft-pulse" cx="236" cy="228" r="3.6"/><circle class="soft-pulse" cx="249" cy="228" r="3.6"/></g>`);
    case 'radio':return svg(`<g fill="none" stroke="#df9a31" stroke-linecap="round" stroke-width="5"><path class="wave" d="M239 38 Q257 32 260 14"/><path class="wave" d="M249 54 Q279 45 284 13"/><path class="wave" d="M261 68 Q303 55 312 14"/></g>`);
    case 'whistle':return svg(`<g fill="none" stroke="#e09a32" stroke-linecap="round" stroke-width="5"><path class="wave" d="M16 182 Q-1 197 7 215"/><path class="wave" d="M1 169 Q-28 193 -12 225"/><path class="wave" d="M-17 157 Q-57 193 -33 237"/></g>`);
    case 'warm':return svg(`<g fill="none" stroke="#e6a443" stroke-width="4" stroke-linecap="round"><path class="wave" d="M65 99 Q50 82 65 65 T65 32"/><path class="wave" d="M89 91 Q74 74 89 56 T89 24"/></g>`);
    case 'clean':return svg(`<g stroke="#289a9b" fill="none" stroke-width="3" stroke-linecap="round" class="soft-pulse"><path d="M60 34V58M48 46H72M92 15V31M84 23H100"/></g>`);
    case 'light-end':return svg(`<path class="beam" fill="#fff1a0" d="M103 254L-8 229L-12 308L101 276Z"/>`);
    default:return '';
  }
}
const checkIcons=[`<svg class="check-icon" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><rect x="13" y="31" width="27" height="58" rx="8"/><path d="M20 31V20H33V31M13 53H40M13 70H40"/><rect x="49" y="44" width="38" height="45" rx="5"/><ellipse cx="68" cy="44" rx="19" ry="7"/><path d="M49 67H87"/></svg>`,`<svg class="check-icon" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12H70V36H22Z M23 37V50M70 37V50"/><ellipse cx="46" cy="55" rx="35" ry="11"/><path d="M11 55Q14 83 37 83V93H65V83Q82 73 81 56"/></svg>`,`<svg class="check-icon" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><rect x="18" y="30" width="63" height="46" rx="7"/><path d="M81 45H90V61H81M35 53H48M42 46V60M61 53H72"/></svg>`];
const BLANKET_VIDEO="assets/blanket.mp4";
const BLANKET_POSTER="assets/blanket-poster.webp";
/* Purpose-built vector scenes. Geometry is animated, not the underlying raster artwork. */
const sceneDefs={
  3:{cycle:9,still:7.6,stages:[[0,'水道が止まったら？'],[2.1,'持ってきた水を使う'],[5.8,'飲み水を確保']],svg:`
    <rect width="600" height="370" rx="22" fill="#e9f2f3"/>
    <path d="M0 285H600V370H0Z" fill="#dce6e5"/>
    <g stroke="#29475b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M35 285H225V305H35Z" fill="#b8cbd0"/><path d="M61 305H198V370H61Z" fill="#f8faf8"/>
      <path d="M103 285V155Q103 127 132 127H168V151H135V285Z" fill="#9bb4bc"/><rect x="130" y="112" width="33" height="13" rx="6" fill="#7698a4"/><rect x="145" y="97" width="8" height="18" rx="4" fill="#7698a4"/>
      <path d="M167 160V184" stroke="#7899a1" stroke-dasharray="5 10"/>
      <circle cx="172" cy="205" r="20" fill="#fff5ee" stroke="#d46b54"/><path d="M163 196L181 214M181 196L163 214" stroke="#d46b54"/>
      <rect x="287" y="278" width="280" height="22" rx="6" fill="#b9a487"/><path d="M305 300V370M550 300V370" stroke="#9b896d" stroke-width="9"/>
      <g data-r="bottle" transform="translate(338 60)">
        <rect data-r="waterCap" x="25" y="0" width="37" height="21" rx="5" fill="#2c858a"/><path d="M25 20V32Q2 45 2 70V177Q2 192 18 192H69Q86 192 86 177V70Q86 45 62 32V20Z" fill="#f9fdff"/>
        <path d="M10 77H78V176Q78 184 68 184H20Q10 184 10 176Z" fill="#8fc9dd" stroke="none"/><rect x="4" y="83" width="80" height="56" rx="5" fill="#fff7df"/><path d="M18 97H69M18 111H59M18 125H64" stroke="#4893a8" stroke-width="4"/><path d="M14 48V66" stroke="#fff" stroke-width="6"/>
      </g>
      <path data-r="stream" d="M487 122 Q493 157 487 216" fill="none" stroke="#65b8d8" stroke-width="9" opacity="0"/>
      <path d="M454 215H536L525 278H466Z" fill="#fffdf7"/>
      <path data-r="cupfill" d="M462 261H529L526 275H466Z" fill="#89c9df" stroke="none" opacity="0"/>
      <path d="M454 215H536" stroke-width="5"/>
    </g>
    <g data-r="ok" opacity="0"><circle cx="546" cy="68" r="25" fill="#278779"/><path d="M533 68L542 77L560 57" fill="none" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`},
  4:{cycle:10,still:8.6,stages:[[0,'アルファ米は準備が必要'],[2,'表示に従って水を入れる'],[5.8,'待ち時間を守る']],svg:`
    <rect width="600" height="370" rx="22" fill="#fff1d6"/><rect y="285" width="600" height="85" fill="#e2caa5"/>
    <g stroke="#29475b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M190 125L332 125L350 282Q258 306 170 282Z" fill="#fdfdf7"/>
    <path d="M185 145H337L342 177H181Z" fill="#d8a34e"/><path d="M179 206Q260 190 343 206L350 282Q260 304 170 282Z" fill="#e4ba6f"/>
    <ellipse cx="259" cy="234" rx="56" ry="36" fill="#fff9e8"/><g stroke="#a8a18b" stroke-width="2" fill="#fff"><ellipse cx="234" cy="226" rx="8" ry="4" transform="rotate(23 234 226)"/><ellipse cx="260" cy="215" rx="8" ry="4" transform="rotate(-25 260 215)"/><ellipse cx="282" cy="236" rx="9" ry="4" transform="rotate(20 282 236)"/><ellipse cx="253" cy="249" rx="8" ry="4" transform="rotate(-23 253 249)"/></g>
    <g data-r="seal"><path d="M190 125H332" stroke="#263f52" stroke-width="12"/><path d="M208 119L216 131M225 119L233 131M242 119L250 131M259 119L267 131M276 119L284 131M293 119L301 131" stroke="#f7f1df" stroke-width="2"/></g>
    <g data-r="open" opacity="0"><ellipse cx="261" cy="126" rx="70" ry="14" fill="#657178"/><ellipse cx="261" cy="129" rx="54" ry="7" fill="#efe1b9" stroke="none"/></g>
    <g data-r="water" transform="translate(410 35) rotate(0 42 22)"><rect data-r="foodCap" x="23" y="0" width="35" height="20" rx="5" fill="#278b8d"/><path d="M23 20V35Q5 45 5 66V160Q5 174 20 174H62Q77 174 77 160V66Q77 45 58 35V20Z" fill="#fafdff"/><path d="M13 72H69V156Q69 166 60 166H22Q13 166 13 156Z" fill="#8fc9dd" stroke="none"/><rect x="7" y="84" width="68" height="36" rx="4" fill="#fff5dd"/><path d="M20 97H61M22 109H54" stroke="#488ba7" stroke-width="3"/></g>
    <path data-r="pour" d="M372 67Q297 95 273 132" stroke="#69b7db" stroke-width="8" fill="none" opacity="0"/>
    <g data-r="clock" opacity="0"><circle cx="470" cy="239" r="50" fill="#fffdf6"/><circle cx="470" cy="239" r="40" stroke="#b1c5c2" fill="none" stroke-width="3"/><path d="M470 239V211" stroke-width="5"/><path data-r="hand" d="M470 239H496" stroke="#d87959" stroke-width="5"/><circle cx="470" cy="239" r="5" fill="#29475b"/></g>
    </g>`},
  5:{cycle:11,still:8.8,stages:[[0,'水を流せないとき'],[2,'便袋をセット'],[5.8,'使用後は説明書に従って処理']],svg:`
    <rect width="600" height="370" rx="22" fill="#eaf2ef"/><rect y="287" width="600" height="83" fill="#d7e3df"/>
    <g stroke="#29475b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <rect x="71" y="66" width="121" height="120" rx="12" fill="#fcfdfa"/><path d="M69 76H193"/><rect x="143" y="83" width="32" height="9" rx="4" fill="#aabec3"/>
      <path d="M99 216Q104 262 155 278L147 316H269L258 279Q312 258 316 216Z" fill="#fffdf9"/>
      <ellipse cx="207" cy="207" rx="113" ry="47" fill="#c8d9dd"/><ellipse cx="207" cy="207" rx="88" ry="29" fill="#6f8d9a"/>
      <g data-r="bag" opacity="0"><path d="M122 199Q207 177 292 199L278 224Q207 253 136 224Z" fill="#344b56"/><ellipse cx="207" cy="202" rx="86" ry="22" fill="#455c66" stroke="#263f52"/><path d="M134 199L151 223M280 199L264 223" stroke="#6f848b" stroke-width="3"/></g>
      <path d="M89 205Q93 251 207 251Q321 251 325 205" fill="none" stroke="#fffdf9" stroke-width="13"/><ellipse cx="207" cy="207" rx="115" ry="46" fill="none" stroke-width="4"/>
      <g data-r="pack" transform="translate(390 80)"><rect x="0" y="0" width="137" height="104" rx="10" fill="#fff8e6"/><rect x="0" y="0" width="137" height="22" rx="7" fill="#d4a356"/><rect x="15" y="35" width="62" height="52" rx="7" fill="#344b56"/><path d="M24 44H65M24 53H59" stroke="#94a5a9" stroke-width="3"/><rect x="87" y="41" width="35" height="44" rx="4" fill="#e8cfa1"/><path d="M94 52H115M94 62H115" stroke="#8f7960" stroke-width="3"/></g>
      <g data-r="done" opacity="0"><path d="M434 226Q430 240 416 256Q392 295 415 311Q461 339 511 309Q530 290 499 251L486 226Z" fill="#344b56"/><path d="M434 226L444 210L462 218L480 210L486 226M432 226H488" stroke="#637c83"/><path d="M462 240V292" stroke="#435c64" stroke-width="3"/><circle cx="527" cy="238" r="23" fill="#278779" stroke="none"/><path d="M516 238L524 246L539 229" stroke="white" stroke-width="5" fill="none"/></g>
      <g data-r="noflush"><circle cx="328" cy="76" r="26" fill="#fff3e9" stroke="#d76c56"/><path d="M314 62L342 90" stroke="#d76c56" stroke-width="5"/><path d="M326 59V66M326 85V93" stroke="#7296a5" stroke-width="3"/></g>
      <path data-r="arrow" d="M381 137Q337 137 300 170" stroke="#d59742" stroke-width="5" stroke-dasharray="7 10" fill="none" opacity="0"/>
    </g>`},
  6:{cycle:9,still:6.2,stages:[[0,'停電で足元が見えない'],[2,'ライトを点灯'],[5.5,'足元を確認して移動']],svg:`
    <defs><clipPath id="hallClip"><rect width="600" height="370" rx="22"/></clipPath><radialGradient id="lampGlow"><stop stop-color="#fff5bf" stop-opacity=".97"/><stop offset="1" stop-color="#ffe9a2" stop-opacity=".12"/></radialGradient><mask id="hallMask"><rect width="600" height="370" fill="black"/><path data-r="coneMask" d="M103 183L565 68L600 370L103 214Z" fill="white"/></mask></defs>
    <g clip-path="url(#hallClip)"><rect width="600" height="370" fill="#213b50"/>
    <g id="hallDark" stroke="#304d5d" stroke-width="4" stroke-linejoin="round"><path d="M0 52L256 135H440L600 60V370H0Z" fill="#344a5b"/><path d="M0 370L256 237H440L600 370Z" fill="#293a4a"/><path d="M256 135H440V237H256Z" fill="#263b49"/><path d="M463 123L570 87V278L463 237Z" fill="#314657"/><path d="M330 156H393V237H330Z" fill="#1c3141"/><path d="M333 294L389 269L437 285L380 310Z" fill="#2d3c4a"/><path d="M333 294V320L380 336V310Z" fill="#293746"/><path d="M380 310L437 285V312L380 336Z" fill="#354453"/><path d="M466 329L484 317L513 323L494 338Z" fill="#435460"/></g>
    <g data-r="lit" opacity="0" mask="url(#hallMask)"><rect width="600" height="370" fill="#cbd4ca"/><g stroke="#738887" stroke-width="4" stroke-linejoin="round"><path d="M0 52L256 135H440L600 60V370H0Z" fill="#e2d7bb"/><path d="M0 370L256 237H440L600 370Z" fill="#bdad8f"/><path d="M256 135H440V237H256Z" fill="#e6ddc5"/><path d="M463 123L570 87V278L463 237Z" fill="#d6c299"/><path d="M330 156H393V237H330Z" fill="#82999a"/><path d="M333 294L389 269L437 285L380 310Z" fill="#e5bc78"/><path d="M333 294V320L380 336V310Z" fill="#b5874e"/><path d="M380 310L437 285V312L380 336Z" fill="#c99a5d"/><path d="M466 329L484 317L513 323L494 338Z" fill="#a68f72"/></g><path d="M103 183L565 68L600 370L103 214Z" fill="url(#lampGlow)" opacity=".5"/></g>
    <g stroke="#102d3f" stroke-width="4" stroke-linejoin="round" transform="translate(32 165)"><rect x="0" y="19" width="70" height="36" rx="14" fill="#3c999a"/><rect x="59" y="9" width="36" height="56" rx="9" fill="#7298a5"/><rect data-r="lens" x="87" y="16" width="10" height="42" rx="4" fill="#c3c6b7"/><rect x="23" y="16" width="24" height="9" rx="5" fill="#e0ad5c"/></g>
    <g data-r="mark" opacity="0" stroke="#fff0b8" stroke-width="4" fill="none" stroke-linecap="round"><path d="M330 262L318 252M388 251V237M445 266L459 251"/></g></g>`},
  7:{cycle:9,still:7.8,stages:[[0,'スマートフォンの電池が少ない'],[2,'ケーブルをつなぐ'],[4.1,'充電して連絡に備える']],svg:`
    <rect width="600" height="370" rx="22" fill="#e8f2ef"/><path d="M0 308H600V370H0Z" fill="#d7e4df"/>
    <g stroke="#29475b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <rect x="102" y="30" width="166" height="277" rx="24" fill="#304e60"/><rect x="114" y="51" width="142" height="228" rx="10" fill="#fafcf9"/><path d="M160 42H210" stroke="#9aafb8" stroke-width="4"/><circle cx="185" cy="293" r="5" fill="#b3c6cd"/>
    <rect x="138" y="117" width="88" height="45" rx="8" fill="none"/><path d="M226 130H234V149H226" fill="#29475b"/><rect data-r="fill" x="145" y="124" width="9" height="31" rx="4" fill="#d9755a" stroke="none"/>
    <path data-r="bolt" d="M188 172L166 211H184L178 239L206 196H187Z" fill="#dba94d" stroke="none" opacity="0"/>
    <rect x="388" y="166" width="139" height="111" rx="18" fill="#fdfdf5"/><rect x="388" y="174" width="17" height="95" rx="6" fill="#aec9c5" stroke="none"/><path d="M409 184H514" stroke="#d2e0dd" stroke-width="3"/>
    <circle cx="434" cy="250" r="5" fill="#248a84"/><circle cx="449" cy="250" r="5" fill="#248a84"/><circle cx="464" cy="250" r="5" fill="#248a84"/>
    <rect x="381" y="216" width="10" height="20" rx="3" fill="#29475b"/>
    <g data-r="cable" transform="translate(35 8)"><path d="M185 315V329Q185 350 212 350H335Q360 350 360 327V244Q360 226 381 226" fill="none" stroke="#29475b" stroke-width="6"/><rect x="174" y="306" width="22" height="22" rx="5" fill="#8099a3"/><rect x="179" y="299" width="12" height="9" rx="2" fill="#b8cbd1"/><rect x="370" y="216" width="20" height="20" rx="4" fill="#8099a3"/></g>
    </g>`},
  10:{cycle:10,still:8.6,stages:[[0,'小さく収納できるマット'],[2,'広げて使える大きさに'],[5.8,'硬い床で体を休める']],svg:`
    <rect width="600" height="370" rx="22" fill="#f7ecdc"/><rect y="231" width="600" height="139" fill="#e3d3ba"/><path d="M0 287H600M0 341H600" stroke="#d4c1a4" stroke-width="2"/>
    <g stroke="#29475b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="298" cy="327" rx="245" ry="22" fill="#c3b69c" opacity=".48" stroke="none"/>
    <path data-r="flat" d="M100 231L130 231L161 315L131 315Z" fill="#52a7a2"/>
    <path data-r="side" d="M131 315L161 315V326L131 326Z" fill="#2f7e7c"/>
    <g data-r="folds" opacity="0" stroke="#c4e5da" stroke-width="3"><path d="M160 236L190 309M216 236L246 309M272 236L302 309M328 236L358 309M384 236L414 309M440 236L470 309"/></g>
    <g data-r="roll" transform="translate(0 0)"><path d="M76 217H130Q153 217 153 270V303H76Z" fill="#44918f"/><ellipse cx="76" cy="260" rx="29" ry="43" fill="#83c8bc"/><ellipse cx="76" cy="260" rx="15" ry="25" fill="#3b8584"/><ellipse cx="76" cy="260" rx="6" ry="12" fill="#274f61"/></g>
    <g data-r="rest" opacity="0"><ellipse cx="323" cy="272" rx="157" ry="24" fill="#3f8480" opacity=".3" stroke="none"/><rect x="389" y="228" width="90" height="42" rx="13" fill="#f9e0a5" transform="rotate(7 389 228)"/><path d="M207 254L310 238L366 262L329 284L218 286Z" fill="#294f65"/><path d="M303 240Q338 217 379 228L402 253Q373 280 331 274Z" fill="#d9775d"/><path d="M356 250L325 258" stroke="#f0bb8e" stroke-width="14"/><circle cx="421" cy="239" r="30" fill="#f1bc91"/><path d="M398 223Q411 192 441 214L450 235Q437 216 424 222Q414 228 398 223Z" fill="#4f4440"/><path d="M425 239Q431 242 435 238" fill="none" stroke-width="2.7"/><path d="M214 261L174 267L160 279L178 286L224 280" fill="#f0bb8e"/></g>
    </g>`},
  2:{cycle:8,still:5.7,stages:[[0,'背負って両手を空ける'],[2.4,'家族と手をつなぐ'],[5,'安全を確かめながら歩く']],svg:`
    <rect width="600" height="370" rx="22" fill="#e8f2ed"/><path d="M0 291H600V370H0Z" fill="#d7dfd4"/><path d="M0 320H600" stroke="#aebfb5" stroke-width="3" stroke-dasharray="19 19"/>
    <path d="M0 178H600" stroke="#b4c7ba" stroke-width="13" stroke-linecap="round"/><path d="M50 178V291M236 178V291M423 178V291M565 178V291" stroke="#bac8bd" stroke-width="7"/>
    <g data-r="family" stroke="#29475b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="295" cy="320" rx="136" ry="12" fill="#99aaa0" opacity=".3" stroke="none"/>
      <g data-r="adultLegA"><path d="M240 230L231 280L213 311" stroke="#304e60" stroke-width="23" fill="none"/><path d="M211 308L196 316Q191 325 205 326H229L229 315Z" fill="#fdf8e9"/></g>
      <g data-r="adultLegB"><path d="M270 230L277 280L292 311" stroke="#304e60" stroke-width="23" fill="none"/><path d="M290 308L277 317Q275 325 287 326H307L307 314Z" fill="#fdf8e9"/></g>
      <path d="M195 126Q188 95 215 92L243 102V210H198Q178 193 184 151Z" fill="#e77e5e"/><path d="M199 137H224M199 154H218" stroke="#fff3d7" stroke-width="6"/>
      <path d="M230 118Q258 108 284 127L298 232H218Z" fill="#3a9090"/><path d="M225 126Q244 135 248 181" stroke="#d9785b" stroke-width="10" fill="none"/>
      <circle cx="260" cy="83" r="38" fill="#efba91"/><path d="M226 80Q220 35 259 35Q299 35 299 79Q279 65 268 54Q249 76 226 80Z" fill="#554640"/><circle cx="273" cy="83" r="3.5" fill="#29475b" stroke="none"/><path d="M270 99Q281 105 286 96" stroke-width="2.5" fill="none"/>
      <g data-r="freeArm"><path d="M231 141L205 189L181 178" stroke="#3a9090" stroke-width="20" fill="none"/><circle cx="180" cy="178" r="12" fill="#efba91"/></g>
      <path d="M284 144L308 191L335 224" stroke="#3a9090" stroke-width="20" fill="none"/><circle cx="335" cy="224" r="12" fill="#efba91"/>
      <g data-r="childLegA"><path d="M361 257L355 283L343 309" stroke="#304e60" stroke-width="16" fill="none"/><path d="M340 307L329 315Q325 322 337 322H353V310Z" fill="#fff8e8"/></g>
      <g data-r="childLegB"><path d="M387 257L391 284L406 310" stroke="#304e60" stroke-width="16" fill="none"/><path d="M405 308L395 315Q394 322 403 322H418V310Z" fill="#fff8e8"/></g>
      <rect x="339" y="174" width="37" height="68" rx="13" fill="#dda94b"/><path d="M354 180Q372 169 394 180L406 260H346Z" fill="#e7ae54"/><path d="M358 181L338 217" stroke="#d98a48" stroke-width="16" fill="none"/><circle cx="337" cy="222" r="10" fill="#efba91"/><path d="M395 190L415 221" stroke="#d98a48" stroke-width="16" fill="none"/><circle cx="415" cy="222" r="9" fill="#efba91"/>
      <circle cx="374" cy="143" r="30" fill="#efba91"/><path d="M345 140Q340 111 370 108Q401 107 406 141Q384 135 375 124Q361 139 345 140Z" fill="#554640"/><circle cx="383" cy="145" r="3" fill="#29475b" stroke="none"/><path d="M380 156Q387 160 392 153" stroke-width="2.5" fill="none"/>
    </g>`}
};
const sceneNames={2:'family',3:'water',4:'food',5:'toilet',6:'light',7:'charge',10:'mat',9:'video'};
const videoStages=[[0,'コンパクトに収納'],[1.3,'広げる'],[3.2,'肩から体を包む'],[5.2,'体を冷やさないために']];
function sceneVisual(s){
  if(s.n===9)return `<div class="visual motion-visual" data-scene="9"><div class="item-tag">${esc(s.label)}</div><div class="scene-frame video-frame"><video class="scene-video" muted playsinline loop preload="metadata" poster="${BLANKET_POSTER}" src="${BLANKET_VIDEO}" aria-label="保温シートを広げて体を包むコマ送りアニメーション"></video><img class="video-still" src="${BLANKET_POSTER}" alt="保温シートで体を包んでいる人"></div><div class="scene-bottom"><span class="scene-caption">コンパクトに収納</span><div class="scene-progress"><span></span></div><span class="scene-note">イラストアニメーション（使用イメージ）</span></div></div>`;
  const def=sceneDefs[s.n];
  if(def)return `<div class="visual motion-visual" data-scene="${s.n}"><div class="item-tag">${esc(s.label)}</div><div class="scene-frame"><svg viewBox="0 0 600 370" role="img" aria-label="${esc(s.label)}の使用イメージ" xmlns="http://www.w3.org/2000/svg">${def.svg}</svg></div><div class="scene-bottom"><span class="scene-caption">${esc(def.stages[0][1])}</span><div class="scene-progress"><span></span></div><span class="scene-note">使用イメージ</span></div></div>`;
  return `<div class="visual"><div class="item-tag">${esc(s.label)}</div><div class="art"><img src="${s.img}" alt="${esc(s.label)}">${effect(s.effect)}</div><div class="visual-label">${s.n===16?'家に置いておくもの':'持ち出し用品のイメージ'}</div></div>`;
}
const lim=(x)=>Math.max(0,Math.min(1,x));
const ease=(x)=>{x=lim(x);return x*x*(3-2*x)};
const ramp=(t,a,b)=>ease((t-a)/(b-a));
function updateScene(node,s,elapsed,quiet){
 const v=node.querySelector('[data-scene]');if(!v)return;
 const def=sceneDefs[s.n], video=s.n===9;
 const cycle=video?8.75:def.cycle;
 const t=quiet?(video?7.6:def.still):Math.max(0,elapsed)%cycle;
 const stages=video?videoStages:def.stages;
 const label=stages.filter(x=>x[0]<=t).at(-1)[1];const caption=v.querySelector('.scene-caption');if(caption.textContent!==label)caption.textContent=label;
 v.querySelector('.scene-progress span').style.transform=`scaleX(${quiet?1:t/cycle})`;
 if(video){
   // Keep the silent demonstration aligned after a network wait or a speed change.
   const movie=v.querySelector('video');
   if(narrated&&!quiet&&!movie.seeking&&movie.readyState>=2&&Math.abs(movie.currentTime-t)>0.45){
     movie.currentTime=t;
   }
   return;
 }
 const get=r=>v.querySelector(`[data-r="${r}"]`);
 const attr=(r,k,x)=>{const el=get(r);if(el)el.setAttribute(k,String(x));};
 const op=(r,x)=>attr(r,'opacity',x.toFixed(3));
 const tf=(r,x)=>attr(r,'transform',x);
 switch(s.n){
 case 2:{const u=quiet?0.45:t;const phase=Math.sin(u*3.2);const walk=ramp(t,2.5,5.8);tf('family',`translate(${quiet?24:-25+45*walk} ${quiet?0:Math.abs(phase)*-2.1})`);tf('adultLegA',`rotate(${phase*13} 240 230)`);tf('adultLegB',`rotate(${-phase*13} 270 230)`);tf('childLegA',`rotate(${phase*16} 361 257)`);tf('childLegB',`rotate(${-phase*16} 387 257)`);tf('freeArm',`rotate(${Math.sin(u*3.2)*5} 231 141)`);break;}
 case 3:{const tilt=ramp(t,2.1,3.5)-ramp(t,5.8,7.0);tf('bottle',`translate(${338+35*tilt} ${60-8*tilt}) rotate(${75*tilt} 45 80)`);op('waterCap',1-ramp(t,1.9,2.4)+ramp(t,6.8,7.4));op('stream',ramp(t,3.1,3.7)-ramp(t,5.6,5.9));const f=ramp(t,3.6,5.7);op('cupfill',f>0?1:0);const y=275-43*f;attr('cupfill','d',`M${466-7*f} ${y}H${526+7*f}L526 275H466Z`);op('ok',ramp(t,5.8,6.3));break;}
 case 4:{op('seal',1-ramp(t,1.3,2.0));op('open',ramp(t,1.3,2.0));const p=ramp(t,2.0,3.25)-ramp(t,5.2,6.1);tf('water',`translate(${410-69*p} ${35+12*p}) rotate(${-80*p} 42 22)`);op('foodCap',1-ramp(t,1.8,2.3)+ramp(t,5.9,6.5));op('pour',ramp(t,2.9,3.3)-ramp(t,5.0,5.3));op('clock',ramp(t,5.5,6.2));tf('hand',`rotate(${ramp(t,5.9,8.2)*260} 470 239)`);break;}
 case 5:{const p=ramp(t,1.8,3.65);op('bag',p*(1-ramp(t,5.8,6.7)));tf('bag',`translate(0 ${-46*(1-p)})`);op('arrow',ramp(t,1.3,2.0)-ramp(t,3.7,4.4));op('done',ramp(t,6.0,6.8));op('noflush',1-ramp(t,1.6,2.3)*.7);break;}
 case 6:{const p=ramp(t,1.7,2.8);op('lit',p);attr('lens','fill',p>.5?'#fff4b0':'#c3c6b7');op('mark',ramp(t,4.3,5.5));const shift=quiet?0:Math.sin((t-3)*1.15)*9*p;attr('coneMask','d',`M103 183L565 ${68+shift}L600 370L103 214Z`);break;}
 case 7:{const p=ramp(t,1.4,2.9);tf('cable',`translate(${35*(1-p)} ${8*(1-p)})`);const f=ramp(t,3.0,7.5);attr('fill','width',9+66*f);attr('fill','fill',f>.28?'#288a81':'#d9755a');op('bolt',ramp(t,2.7,3.4));break;}
 case 10:{const p=ramp(t,1.4,4.9);const x=130+365*p;attr('flat','d',`M100 231L${x} 231L${x+31} 315L131 315Z`);attr('side','d',`M131 315L${x+31} 315V326L131 326Z`);tf('roll',`translate(${365*p} 0)`);op('roll',1-ramp(t,4.7,5.3));op('folds',ramp(t,3.9,5.0));op('rest',ramp(t,5.6,6.5));break;}
 }
}
function syncVideo(reset=false){
 for(const v of document.querySelectorAll('.scene-video')){
  const active=v.closest('.slide')===nodes[current];
  if(!active||paused||quiet||document.hidden){v.pause();continue;}
  if(reset){try{v.currentTime=0}catch(e){}}
  v.playbackRate=speed;v.muted=true;
  const play=v.play();if(play&&play.catch)play.catch(e=>{if(e?.name!=='AbortError')v.closest('.video-frame').classList.add('media-failed');});
 }
}

function slideHeader(s){return `<header class="top"><span class="tag">${esc(s.section)}</span><span class="brand">防災リュックの中身</span></header>`;}
function render(s){let body='';
 if(s.type==='cover')body=`<span class="brand">そなえて！　動く防災図鑑</span><div class="cover-image"><img src="${s.img}" alt="リュックと防災用品"></div><div class="cover-copy"><span class="tag">${esc(s.eyebrow)}</span><h1 class="cover-title">${esc(s.title)}</h1><p>${esc(s.body)}</p><div class="cover-rule"></div></div><span class="cover-note">見て、知って、わが家の備えを考えよう。</span>`;
 else if(s.type==='tool')body=`${slideHeader(s)}<h1 class="title">${esc(s.title)}</h1><div class="tool-grid">${sceneVisual(s)}<div class="body-area"><div class="why-label">${s.n===20?'今日からできること':'どうして必要？'}</div><div class="reason">${esc(s.body)}</div><div class="tip ${s.question?'quiz':''}"><div class="tip-heading">${s.question?'ちょっと考えてみよう':'準備のポイント'}${s.question?'<span class="think-time">まもなく答えが表示されます</span>':''}</div>${s.question?`<div class="question">${esc(s.question)}</div>`:''}<div class="tip-text">${esc(s.tip)}</div></div></div></div>`;
 else if(s.type==='check')body=`${slideHeader(s)}<h1 class="title">${esc(s.title)}</h1><div class="check-grid">${s.items.map((a,i)=>`<article class="check-card" style="--delay:${i*.18}s"><div class="check-num">${i+1}</div>${checkIcons[i]}<h2>${esc(a.title)}</h2><p>${esc(a.body)}</p></article>`).join('')}</div>`;
 else if(s.type==='product')body=`${slideHeader(s)}<h1 class="title">${esc(s.title)}</h1><p class="subtitle">${esc(s.subtitle)}</p><div class="product-grid"><div class="product-photo"><img src="${s.img}" alt="防災セットのイメージイラスト"><div class="product-note">${esc(s.note)}</div></div><div class="product-info"><div class="ref-price">税込参考価格</div><div class="price-line"><span class="price">${esc(s.price)}</span><span class="yen">円（税込）</span></div><p class="product-body">${esc(s.body)}</p><div class="buy-bottom"><div class="product-tip"><div class="tip-heading">追加したいもの</div>${esc(s.tip)}</div><a class="qr-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><img src="${s.qr}" alt="商品購入ページのQRコード"><span>公式販売ページ</span></a></div></div></div>`;
 return `<section class="slide ${s.type}" style="--accent:${s.color}" data-effect="${esc(s.effect)}" aria-label="${esc(s.title)}" aria-hidden="true" inert>${body}${s.source?`<div class="source">${esc(s.source)}</div>`:''}</section>`;
}
$('slides').innerHTML=DATA.map(render).join('');const nodes=[...document.querySelectorAll('.slide')];
let current=0,elapsed=0,last=performance.now(),paused=false,speed=1,menuOpen=false,wasPaused=false,controlsTimer,toastTimer,transitionTimer;
let quiet=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
const voiceButton=$('narration'), audio=$('slide-voice');
let narrated=false;
const voice=audio && window.createSlideVoice?.(audio,()=>{
  setNarrated(false);
  notify('声を再生できませんでした。もう一度、読み上げをオンにしてね。');
});
function setNarrated(value){
  narrated=value;
  voiceButton.setAttribute('aria-pressed',String(value));
  $('narration-label').textContent=value?'読み上げオン':'読み上げオフ';
}
if(voiceButton){
  if(!voice || !audio.canPlayType('audio/mpeg')){
    voiceButton.disabled=true;
    $('narration-label').textContent='読み上げ未対応';
  }else{
    voiceButton.onclick=()=>{
      setNarrated(!narrated);
      if(narrated){
        // Start in this tap so the browser can authorize the rest of the show.
        show(current);
        if(paused)notify('再生すると、このページの最初から読み上げます。');
      }else voice.stop();
    };
  }
}
function syncMedia(reset=false){
  voice?.sync(paused||document.hidden,speed);
  syncVideo(reset);
}
$('motion').checked=quiet;document.body.classList.toggle('quiet',quiet);
function resize(){const scale=Math.min($('viewport').clientWidth/1600,$('viewport').clientHeight/900);$('stage').style.setProperty('--scale',scale);}
window.addEventListener('resize',resize);resize();
function show(index){
 const old=nodes[current];clearTimeout(transitionTimer);
 nodes.forEach((node,i)=>{node.classList.remove('active','leaving');node.setAttribute('aria-hidden','true');node.inert=true;const q=node.querySelector('.quiz');if(q)q.classList.remove('revealed');});
 const next=(index+DATA.length)%DATA.length;
 if(old&&next!==current){old.classList.add('leaving');transitionTimer=setTimeout(()=>old.classList.remove('leaving'),600);}
 document.querySelectorAll('.scene-video').forEach(v=>{v.pause();try{v.currentTime=0}catch(e){}});
 current=next;elapsed=0;last=performance.now();const node=nodes[current];node.classList.add('active');node.setAttribute('aria-hidden','false');node.inert=false;
 $('chapter').textContent=DATA[current].section;$('counter').textContent=`${String(current+1).padStart(2,'0')} / ${DATA.length}`;
 document.querySelectorAll('#slide-list button').forEach((b,i)=>b.setAttribute('aria-current',String(i===current)));
 if(narrated)voice.select(DATA[current].n);
 update();syncMedia(true);
}
function update(){const dur=DATA[current].duration;const fraction=Math.max(0,Math.min(1,elapsed/dur));$('progress').style.transform=`scaleX(${fraction})`;$('timer').textContent=paused?'一時停止中':`次へ ${Math.max(0,Math.ceil((dur-elapsed)/speed))} 秒`;
 const q=nodes[current].querySelector('.quiz');if(q&& (elapsed>=4||quiet))q.classList.add('revealed');updateScene(nodes[current],DATA[current],elapsed,quiet);}
function tick(now){
 if(!paused&&!document.hidden){
   const delta=Math.max(0,Math.min((now-last)/1000,0.25));
   elapsed=narrated?voice.advance(elapsed,delta,speed):elapsed+delta*speed;
   if(elapsed>=DATA[current].duration)show(current+1);else update();
 }
 last=now;requestAnimationFrame(tick);
}
function setPaused(v){paused=v;document.body.classList.toggle('paused',paused);$('pause').textContent=paused?'▶ 再生':'Ⅱ 一時停止';$('pause').setAttribute('aria-label',paused?'再生':'一時停止');last=performance.now();update();syncMedia();}
function notify(s){$('toast').textContent=s;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2500);}
function showControls(){ $('controls').classList.add('show');clearTimeout(controlsTimer);controlsTimer=setTimeout(()=>{if(!menuOpen){$('controls').classList.remove('show');if($('controls').contains(document.activeElement))document.activeElement.blur();}},4500);}
function openMenu(){if(menuOpen)return;wasPaused=paused;setPaused(true);menuOpen=true;$('menu').hidden=false;$('open-menu').setAttribute('aria-expanded','true');showControls();}
function closeMenu(){if(!menuOpen)return;menuOpen=false;$('menu').hidden=true;$('open-menu').setAttribute('aria-expanded','false');setPaused(wasPaused);showControls();}
async function full(){try{if(document.fullscreenElement){await document.exitFullscreen();}else if(document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen();}else notify('ブラウザの全画面表示をお使いください');}catch(e){notify('ブラウザの全画面表示をお使いください');}showControls();}
$('slide-list').innerHTML=DATA.map((s,i)=>`<button data-index="${i}"><span>${String(i+1).padStart(2,'0')}</span>${esc(s.type==='cover'?'この道具、何のため？':s.title)}</button>`).join('');
$('slide-list').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;show(Number(b.dataset.index));closeMenu();});
$('prev').onclick=()=>{show(current-1);showControls()};$('next').onclick=()=>{show(current+1);showControls()};$('pause').onclick=()=>{if(menuOpen){closeMenu();setPaused(!wasPaused)}else setPaused(!paused);showControls()};$('full').onclick=full;$('open-menu').onclick=()=>menuOpen?closeMenu():openMenu();$('close-menu').onclick=closeMenu;$('show-controls').onclick=showControls;
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'全画面解除':'全画面';resize();});
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{speed=Number(b.dataset.speed);document.querySelectorAll('[data-speed]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));update();syncMedia()});
$('motion').onchange=()=>{quiet=$('motion').checked;document.body.classList.toggle('quiet',quiet);update();syncVideo()};
document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;if(e.key==='Escape'&&menuOpen){closeMenu();return;}if(e.key==='ArrowRight'||e.key==='ArrowDown'||e.key==='PageDown'){e.preventDefault();show(current+1)}else if(e.key==='ArrowLeft'||e.key==='ArrowUp'||e.key==='PageUp'){e.preventDefault();show(current-1)}else if(e.code==='Space'&&document.activeElement?.tagName!=='BUTTON'&&document.activeElement?.tagName!=='A'){e.preventDefault();setPaused(!paused)}else if(e.key.toLowerCase()==='f'){e.preventDefault();full()}else if(e.key.toLowerCase()==='m'){e.preventDefault();menuOpen?closeMenu():openMenu()}else if(e.key==='Home'){e.preventDefault();show(0)}else return;showControls()});
document.addEventListener('pointermove',showControls,{passive:true});document.addEventListener('visibilitychange',()=>{last=performance.now();syncMedia()});
window.addEventListener('pagehide',()=>setPaused(true));
document.querySelectorAll('a[data-mode]').forEach(link=>link.addEventListener('click',()=>setPaused(true)));
show(0);showControls();requestAnimationFrame(tick);
