// The demo's pictures: drawn, so that no real person gets an invented name.
const W = 900, H = 1200;
const page = (id, c, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><linearGradient id="b" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="${c.bg[0]}"/><stop offset="1" stop-color="${c.bg[1]}"/></linearGradient><linearGradient id="s" x1="0" y1="0" x2="1" y2="0"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#b)"/>${body}</svg>\n`;
const both = (d, fill) => `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#s)"/>`;
// Close up, from the front: hair, neck, face without features, coat with lapels.
const front = (c) => `<circle cx="450" cy="470" r="330" fill="${c.disc}"/>
${both(c.long ? "M262 470C250 250 340 170 450 170S650 250 638 470C642 640 676 770 690 900H210C224 770 258 640 262 470Z" : "M276 440C262 250 350 176 450 176S638 250 624 440C628 520 620 580 604 620H296C280 580 272 520 276 440Z", c.hair)}
${both("M392 560H508V760L450 830L392 760Z", c.skin)}<path d="M392 640C420 690 480 690 508 640V600H392Z" fill="#000" opacity=".16"/>
${both("M336 410C336 290 384 240 450 240S564 290 564 410C564 540 510 650 450 650S336 540 336 410Z", c.skin)}
<path d="${c.part}" fill="${c.hair}"/>
${both("M110 1200C112 960 150 850 270 806L392 750L450 860L508 750L630 806C750 850 788 960 790 1200Z", c.coat)}
<path d="M392 750L330 860L420 940L450 1090L480 940L570 860L508 750L450 860Z" fill="${c.lapel}"/><path d="M450 860L450 1200" stroke="#000" stroke-opacity=".3" stroke-width="4"/>`;
// Full length, walking.
const full = (c) => `<rect y="1010" width="${W}" height="190" fill="#000" opacity=".16"/><ellipse cx="450" cy="1092" rx="190" ry="20" fill="#000" opacity=".28"/>
${both("M408 700L394 1080H440L456 760L486 1080H532L508 700Z", c.legs)}<path d="M386 1072H442V1096H366C366 1082 376 1076 386 1072ZM484 1072H540C552 1076 560 1082 560 1096H484Z" fill="#111"/>
${both(c.long ? "M396 196C396 140 420 116 452 116S508 140 508 196C510 260 524 300 528 350H376C380 300 394 260 396 196Z" : "M402 190C402 140 422 118 452 118S502 140 502 190C502 214 498 228 492 240H412C406 228 402 214 402 190Z", c.hair)}
${both("M434 230H470V290H434Z", c.skin)}${both("M416 184C416 150 430 136 452 136S488 150 488 184S472 252 452 252S416 220 416 184Z", c.skin)}<path d="M414 184C416 146 430 130 452 130S490 146 490 184C478 160 462 154 440 158C428 162 418 170 414 184Z" fill="${c.hair}"/>
${both("M434 280L366 306C344 316 336 336 332 370L306 600L340 606L366 440L352 820H552L538 440L566 606L600 598L572 370C568 336 560 316 538 306L470 280L452 312Z", c.coat)}
<path d="M434 280L412 330L446 400L452 312L458 400L492 330L470 280L452 312Z" fill="${c.lapel}"/><path d="M362 560H544V584H362Z" fill="${c.lapel}"/>`;
// From behind.
const back = (c) => `<rect x="150" y="120" width="600" height="960" fill="${c.disc}"/>
${both("M390 560H510V780H390Z", c.skin)}
${both("M90 1200C96 950 150 860 280 812L390 772C420 800 480 800 510 772L620 812C750 860 804 950 810 1200Z", c.coat)}<path d="M390 772C420 800 480 800 510 772L524 800C480 838 420 838 376 800Z" fill="${c.lapel}"/><path d="M450 830V1200" stroke="#000" stroke-opacity=".25" stroke-width="4"/>
${both(c.long ? "M270 470C262 270 350 190 450 190S638 270 630 470C630 640 650 800 640 960C560 990 340 990 260 960C250 800 270 640 270 470Z" : "M290 430C282 270 360 196 450 196S618 270 610 430C612 530 580 620 540 660H360C320 620 288 530 290 430Z", c.hair)}
<path d="M450 200C420 330 420 520 440 ${c.long ? 960 : 650}M380 230C330 380 340 560 350 ${c.long ? 950 : 640}M520 230C570 380 560 560 552 ${c.long ? 950 : 640}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="6"/>`;
const looks = {
  giulia: { bg: ["#ff6a14", "#c93a00"], disc: "#ff8b3d", hair: "#4a2a1a", skin: "#e8b796", coat: "#1b1b1d", lapel: "#38383c", legs: "#2a2a2e", long: true, part: "M330 440C330 280 380 226 450 226S570 280 570 440C556 350 520 306 450 300C390 306 346 350 330 440Z" },
  anna: { bg: ["#23415f", "#0d1a29"], disc: "#3a6288", hair: "#121214", skin: "#b87f58", coat: "#e9e4da", lapel: "#cfc7b8", legs: "#d8d2c5", long: false, part: "M328 420C326 276 380 228 450 228S574 276 572 420C560 372 520 330 470 326C420 322 350 330 328 420Z" },
  sara: { bg: ["#9fb0a4", "#53665b"], disc: "#c2cec5", hair: "#d9b36c", skin: "#f0c8ab", coat: "#7a1f2b", lapel: "#5a141e", legs: "#2c2326", long: true, part: "M330 440C330 280 380 226 450 226S570 280 570 440C560 340 500 300 410 296C360 320 340 370 330 440Z" },
};
export const drawings = { giulia: [front, full, back], anna: [front, back, full], sara: [front, full] };
export const draw = (who, n) => page(who, looks[who], drawings[who][n](looks[who]));
export const SIZE = { w: W, h: H };
