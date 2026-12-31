import {margins} from './margins.js';
import {written} from './chapters.js';
import {portrait} from './visages.js';
import {stops} from './giverny.js';
import {gardenPage,gardenStyle,studied,subjects} from './carnet.js';
import {winterMap,winterNotes} from './decemberBook.js';
import {coastMap,coastNotes} from "./coastJournal.js";
import {miniature} from './paint.js';
import {goal,places,hasStudy,trips,nightStep,night,complete,morning} from './story.js';
import {memories,drawings} from './kinship.js';
import {levels} from './leap.js';
import {sketchTo} from './drawings.js';
import {whereabouts,greetedBy} from './mornings.js';
import {excursions} from './guide.js';
import {works,slots,slotWorld,miniMap} from './works.js';
import {plug} from './ny/plug.js';
import {stationList,instruments,currentPhase,cityBounds,response} from './score.js';
// Graphite studies. These strokes are shared by the margin sketches, atlas and
// the two motifs on the drawing spread, so their silhouettes stay recognisable.
const marks={
 vincent:'M-11 20L-2-22H1L12 20M-10 20L-8 20 -4 10M5 10L8 20H12M-1 6L1 18 2 9M-14 8H13L15 10H-15ZM-11 7V-14L10-15 11 8M-5-17H6M-8 2Q-4-3 0-3T8-1M-8 4Q-4 0 0 1T8 3M5-8a2 2 0 1 0 .1 0M-8-9l2-1M-5-6l4-1M-16 21L3 20M6 22L17 20',
 sun:'M-10 1C-11-8-3-12 5-9S11 2 8 6 -8 14-10 1M-8-5C4-14 15 2 4 9M0-15L1-20 M8-12l5-6 M14-6l5-2 M14 1l8 1 M13 7l5 4 M7 12l3 7 M0 14v8 M-8 12l-4 5 M-12 7l-6 2 M-14 0l-8-1 M-14-6l-6-3 M-7-12l-4-8',
 boy:'M-15 15L-14-7 0-20 15-6V14ZM-20-4L0-22 20-4M7-14V-21H11V-10M-5 15V4h8V15M-3-9h7v7h-7zM0-9V-2M-3-6h7M-10-2v9M9-2v9M-19 18l35-2',
 light:'M-2 17l-2 3H5L2 17 1 4M-2 17L-1 4 M-5 4L-9-11 -1-19 8-11 5 4ZM0-23V-19M-10-10H9M-8-8H8M-4-8L-2 4M4-8L2 4M-6 6H5M-10 21L10 20',
 gate:'M-16 16L-15-17H14L16 17 -16 16M-12 13L-12-13H11L12 13ZM-16-16l4 4 M14-17l-3 4 M11 13l5 4 M-16 16l4-3M-10 4Q-3-3 3 3L6 2 11 4 M-6-6q5-4 8-1t7-2',
 woman:'M-16 1Q0-6 16 1L15 12Q0 21-15 13ZM-16 1Q-1 9 16 1M-15 6Q-2 14 15 6M-9-1V-13H9V-2M-18-11L-8-19H7L18-10ZM1-10V-2M-14 10h4M-5 12V8M6 9v6M-15-14h28',
 wind:'M-9 13L-8-7H7L8 14M-12-7L-6-10 0-25 5-11 11-7ZM-17 16H19M-8 0L-18 6H-9M8 1L18 6H9M-16 6V16M16 7v9M-4 15V9Q0 4 4 9V15M0-4V2M0-26V-29M-3-27H3',
 grove:'M-9 18L-9 6C-16 11-16 0-12-13Q-9-23-8-19C-6-10 2 4-6 9L-8 3M4 17L4 10Q-3 11 1-4L4-12 Q6-10 10 5 9 10 5 11M-15 19L13 16M-7 4L-9-10M3 9L4-2',
 bridge:'M-23-1Q0-19 23-1M-22 6Q0-11 22 6M-18-4V4M-12-7V1M-5-9V-1M3-9V-2M10-7V1M16-5V3M-14 12Q0-11 14 12M-21 10Q-14 12-10 10T1 10M0 15Q4 14 8 16T20 14',
 pond:'M-19-3Q-12-8-5-3T9-3T21-3M-21 4Q-15-1-8 4T6 4T19 4M-13 12Q-9 7-2 11T9 11M-12-17L-4-12 5-18 M4-13L10-10 18-14',
 mirror:'M1-20C-19-20-18 20 0 20S18-21 1-20M1-16C-12-16-15 17 0 17S13-17 1-16M-7 5L4-8M-3 7L6-4',
 left:'M-17 14V-12H17V14ZM-12 9V-8H13V9ZM-12 4Q0 0 4 3T13 5M1-4Q3 0 6-4',
 right:'M-17 14V-12H17V14ZM-12 9V-8H13V9ZM-12 4L-4-1 0 2 7-4 13 1M-8-3l1-2',
};
const ink='#4b3b32',wine='#822f27';
const known={crows:'The wheat field',orbit:'The observatory',quay:'The harbour',almond:'The almond grove',vincent:'Vincent',mill:'The windmill',letter:'Letter Hill',gate:'The frame',light:'The lamp',woman:'The well',wind:'The church',boy:'The gabled house',grove:'The cypresses',bridge:'The bridge',pond:'The pond',mirror:'The mirror',left:'West gallery',right:'East gallery'};
const sites=['gate','vincent','light','woman','wind','boy','grove','bridge','pond','mill','letter',...Object.keys(excursions)].map(key=>[key,...places[key].slice(0,2)]);
// The long hall is folded on the plan: beyond the lamps the scale is smaller.
const plan=s=>{const z=Number(s.z)||0;return s.world===0&&z>7?7+(z-7)*8.5/32.5:z};
const gallery=[['gate',0,-11],['left',-12,-1],['right',12,-1],['square',-12,5],['hour',12,5],['mirror',0,15.5]];
marks.mill='M-11 20L-7-5 0-13 7-5 11 20ZM-16-19L16 13M16-19L-16 13M-4-7L-10-19 -16-19M4-7L17-13 16-19M4 1L12 13H16M-4 1L-16 8V13M-2 20V12H2V20';
marks.letter='M-21-9L0-21 21-9V16H-21ZM-21-9L21 16M-21 16L21-9M-21-9H21';
marks.crows='M-23-8Q-15-13-10-5Q-4-10 4-7M0-15Q7-18 10-10Q15-16 21-14M-12 21L-10 3M-10 12L-17 1M-10 8L-5 0M3 21V-3M3 10L-3 1M3 6L8-2M14 21V4L8-1M14 13L20 5';
marks.orbit='M-16 3C-24-15-4-25 9-17S19 5 7 11Q-8 20-16 3M-14 3C-24 13-16 17 2 6S25-19 10-14M0 13L-8 22M0 14L9 23M0-5L2-1 6 0 2 1 0 5-2 1-6 0-2-1Z';
marks.quay='M-21 7L-12 14H11L20 7ZM-3 5L-2-21 12 4ZM-6-13L-17 4H-7ZM-22 20Q-17 17-11 20T2 19T18 19';
marks.almond='M-22 19Q-10 9-7 1L-14-12M-7 1Q1-6 5-14M0-6L12 0 19-9M5-14Q-2-19 4-22Q7-25 9-19Q19-19 11-13Q10-6 5-14M-16-11Q-24-7-21-15Q-22-20-15-16Q-8-20-11-14Q-10-9-16-11M11 1Q17-5 18 2Q25 6 17 8Q9 12 12 5Q6 2 11 1';
marks.square='M-14-14H14V14H-14ZM-14 3H14M-5-14V14M4-14V14M-14-5H14';
marks.hour='M0-15a15 15 0 1 1-1 0ZM0-11V0L9 5';
marks.moment='M0-17L4-4 17 0 4 4 0 17-4 4-17 0-4-4Z';
marks.heron='M-21-14L-9-17Q-1-20 1-13C3-7-8-4-4 0Q5-7 16 6Q-8 9-9 0C-10-7 3-13-7-14ZM-7-17Q-4-19 6-14M-4 0Q0 4 13 5M0 7L-2 17H-6M5 7L7 12 5 17H2M-15 19H13';
marks.dragonfly='M-11 0L18 1M-9-2C-27-12-17-19-6-4C8-22 22-12-5-1M-9 2C-25 15-15 19-6 4C8 23 22 12-5 1M-12 0a2.1 2.1 0 1 1-4 0a2.1 2.1 0 1 1 4 0';
const icon=id=>'<path d="'+marks[id]+'"/><path opacity=".34" stroke-width=".66" transform="translate(.76 -.42) scale(.977 1.01)" d="'+marks[id]+'"/>';
const sketch=id=>'<svg aria-hidden="true" class="sketch" viewBox="-35 -31 70 60" style="width:160px;stroke-width:1.04;flex:none">'+icon(id)+'</svg>';
const style=`
.notebook{width:min(1000px,97vw)!important;height:min(94%,700px)!important;border-radius:0!important;box-shadow:none!important;color:var(--deep)!important;background:var(--linen)!important;-webkit-mask:var(--cut) 0 0/100% 100% no-repeat;mask:var(--cut) 0 0/100% 100% no-repeat}
#journal .tabs{border:0;padding:8px 18px 4px;gap:16px}#journal .tab{opacity:1;color:var(--deep);font:600 calc(18px*var(--read))/1.1 var(--body);min-height:42px;padding:4px 16px}
#journal .tab.chosen{color:var(--onp1);--dab:var(--p1)}
#folio .paper+.paper{box-shadow:none;border:0}
#folio .paper h2,#folio .board h2{font-size:calc(clamp(29px,4.4vw,44px)*(.6 + .4*var(--read)));color:var(--p1);text-wrap:balance}
#folio .paper p,#folio .paper .jb-note{font:500 calc(16.5px*var(--read))/1.45 var(--body);color:var(--deep)}
#folio .paper .small,#folio .jb-trips{color:var(--p1)}#folio .jb-rule{height:3px;background:var(--p1);-webkit-mask:var(--strokeB) 0 0/100% 100%;mask:var(--strokeB) 0 0/100% 100%}
#folio .thin[data-tab="2"]:not(.leaf *){display:none}
.story{height:100%;display:flex;flex-direction:column}.leaf{flex:1;min-height:0;overflow:auto;touch-action:pan-y;grid-template-columns:minmax(0,.82fr) minmax(0,1fr)}.leaf[hidden]{display:none}
.leaf .paper{padding:6px clamp(16px,3vw,40px) 10px;justify-content:center;gap:12px;min-width:0}.leaf.long .paper{justify-content:flex-start;padding-top:12px}
.leaf .plate{margin:0;width:100%;display:flex;flex-direction:column;align-items:center;gap:2px}.leaf .plate canvas{width:min(100%,46vh,330px);height:auto}.leaf .plate .sketch{width:min(80%,40vh,260px)!important;height:auto;color:var(--p1);opacity:1}
.leaf .plate figcaption{font:italic 500 calc(20px*(.6 + .4*var(--read)))/1.1 Ink,Georgia,serif;color:#4b3b32}
.leaf .number{font:600 calc(17px*var(--read))/1 Ink,Georgia,serif;color:var(--p1)}
#folio .leaf .lead{font-size:calc(clamp(17px,2.5vh,20px)*var(--read));line-height:1.42;text-wrap:pretty}#folio .leaf .why{font-style:italic;color:color-mix(in srgb,var(--p1) 70%,#1c2747);border-left:5px solid var(--p2);padding-left:13px;text-wrap:pretty}
.leaf #jb-sign{width:min(56%,190px);height:auto}
.leaf .gold{margin:4px 0 0 7px}.leaf .row{justify-content:flex-start;gap:12px 20px;padding-left:7px}.leaf .jb-works{width:100%}#folio .leaf .jb-works .thin{min-height:42px;font-size:14px}
.leaves{flex:none;display:flex;align-items:center;justify-content:center;gap:clamp(4px,1.6vw,20px);padding:0 12px 9px}
.leaves button{font:600 calc(15px*var(--read))/1.1 var(--body);color:var(--deep);padding:0 8px;min-height:44px;border-bottom:3px solid transparent}.leaves [aria-current=true]{color:var(--p1);border-color:var(--p2)}
.leaves .turn{min-width:48px;border:0;color:var(--p1)}.leaves .turn svg{width:30px;height:30px;stroke-width:2.6}.leaves #jb-prev svg{transform:scaleX(-1)}
@media(min-width:760px){.leaves .turn:first-child{margin-right:auto}.leaves .turn:last-child{margin-left:auto}}
#folio .thin,.notebook .thin{border:0!important;color:var(--deep)!important}
#folio .jb-garden{background:none!important}
#folio .atlas.jb-map{display:block;height:100%;padding:0;overflow:auto;touch-action:pan-x pan-y;position:relative}
#folio .atlas.jb-map>svg{width:max(100%,820px);height:auto!important;touch-action:pan-x pan-y;display:block}
#folio .atlas text{font:600 4.5px Georgia,serif;fill:var(--deep);stroke:#f3e8cd;stroke-width:1.3px;paint-order:stroke;stroke-linejoin:round}
#folio .atlas g[data-id]{color:#6d5a48}#folio .atlas g.done{color:#2b2430}#folio .atlas g.now{color:#8b2a1e}#folio .atlas g.now text{fill:#8b2a1e;font-size:5.2px}
#folio .atlas .jb-caption{position:sticky;left:0;bottom:0;padding:6px 18px 9px;color:var(--deep);background:linear-gradient(#0000,#efe3c6 40%);font:500 calc(15px*var(--read))/1.3 var(--body)}
@media(max-width:680px){.leaf{grid-template-columns:1fr!important}.leaf .plate canvas{width:min(62%,28vh)}.leaf .paper{justify-content:flex-start}.leaves{gap:2px;padding-inline:4px}.leaves button{padding:0 5px;font-size:13.5px}.leaves .turn{min-width:36px}}
#folio .jb-trips{grid-column:1/-1;color:#82361f;font:600 19px/1.1 Ink,Georgia,serif;padding:12px 0 4px}
#folio .jb-map{height:100%;display:grid;grid-template-columns:minmax(0,1fr) clamp(176px,24vw,242px);align-items:center;padding:0 clamp(8px,1.5vw,25px);gap:10px;overflow:auto}
#folio .jb-index{max-height:100%;overflow:auto;touch-action:pan-y;padding:16px 0}
#folio .jb-map>svg{width:100%;height:100%;min-height:0;touch-action:pan-y}
#folio .jb-map .jb-row{text-align:left;min-height:40px;padding:3px 4px;display:flex;align-items:center;gap:8px;font:500 clamp(17px,2.1vw,21px)/1.1 Ink,Georgia,serif;width:100%;border-bottom:1px dotted #92553742}
#folio .jb-map .current{font-weight:bold;background:#a6611015;color:#92271d}
#folio .jb-map .current i{color:#fff4d8;background:#8b3525}
#folio .jb-map .jb-row small{margin-left:auto;font-size:14px}
#folio .jb-map .jb-route{color:#8e341d;font:bold 17px/1.1 Ink,Georgia,serif;text-decoration:underline;text-underline-offset:3px;margin:0 0 8px;padding:3px;text-align:left}
#folio .jb-map i{color:#87422c;border:1px solid #954b308c;font:14px/21px Georgia,serif;width:23px;border-radius:50%;text-align:center;flex:none}
#folio .jb-map .jb-row:hover,#folio .thin:hover{background:#a25f241c}
#folio .jb-map g[data-id]{cursor:pointer}
#folio .jb-map g[data-id]:hover{color:#9e3327}
#folio .jb-caption{font:15px/1.35 system-ui;color:#654736}
#folio .jb-rule{height:1px;width:100%;background:#74513755}
#folio .jb-hand{font:italic 500 clamp(23px,3vw,30px)/1.09 Ink,Georgia,serif;color:#653524}
#folio .jb-index .jb-caption{padding:10px 0 0}
#folio .jb-works{width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 10px}
#folio .jb-works canvas{width:100%;height:auto;border-radius:2px;box-shadow:1px 3px 6px #67402142;margin-bottom:5px}
#folio .jb-works figcaption{font:17px/1.15 Ink,Georgia,serif;color:#51291f}
#folio figure{margin:0}
#folio .jb-note{padding-bottom:10px;border-bottom:1px solid #82513140;width:100%}
#folio .jb-swatch{display:flex;gap:9px;flex-wrap:wrap}
#folio .jb-swatch i{width:34px;height:29px;display:inline-block;border-radius:40% 24% 54% 26%;box-shadow:inset -2px -2px 3px #24111f47;transform:rotate(-7deg)}
#folio .jb-city g[data-id]:hover rect{stroke:#8b3525;stroke-width:.9}
#folio .jb-city i{border-radius:0}
#folio .jb-score{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
#folio .jb-score svg{stroke:#30220855;stroke-width:.7;stroke-linejoin:miter}
#folio .jb-print{width:min(100%,350px);padding:10px 12px 6px;background:#fffdf6;box-shadow:0 3px 8px #55320e44;align-self:center;transform:rotate(-1deg)}
#folio .jb-print svg{width:100%;height:auto;stroke:none}
#folio .jb-print figcaption{display:flex;align-items:center;justify-content:space-between;font:italic 600 21px Ink,Georgia,serif;color:#342f2b}
#folio .jb-print canvas{width:80px;height:32px}
#folio .jb-print [aria-current]{stroke:#28221f;stroke-width:1.15;stroke-linejoin:miter}
#folio .jb-print [aria-current].jb-rest{stroke-dasharray:1.5 1.5}
#folio .jb-listen{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 20px;width:100%}
#folio .jb-listen button{padding:0 6px;min-width:102px}
#folio .jb-listen button::before{content:'▶';margin-right:8px;font-size:12px}
#folio .jb-listen button.playing::before{content:'Ⅱ';font-weight:bold}
#folio .jb-duet-row{display:grid;align-items:center;grid-template-columns:37px repeat(4,26px);gap:10px;font:600 19px Ink,Georgia,serif}
#folio .jb-duet-row+.jb-duet-row{margin-top:9px}
#folio .jb-duet-row [aria-current]{outline:2px solid #34231b;outline-offset:2px;background:#fff9e9;transform:scale(1.09)}
#folio .jb-duet-row .jb-rest path{stroke-dasharray:3 2;stroke:#513f34}
#folio .jb-status{flex-basis:100%;text-align:center;min-height:1.3em;font:14px/1.3 system-ui}
@media(prefers-reduced-motion:no-preference){#folio .jb-duet-row span{transition:transform .12s}}
#folio .board{background:linear-gradient(to right,transparent 46%,#75412519 49.7%,#642a1933 50%,#fff5d426 50.3%,transparent 55%)}
#folio .board label{background-color:#ebdcbcdd;padding:3px 6px}
#folio .board .row{gap:7px}
@media(min-width:681px) and (max-height:530px){#folio .jb-index{padding:4px 0}#folio .jb-map .jb-row{min-height:36px}}
@media(max-width:680px){#folio .jb-keepsake{order:-1}}
@media(max-width:680px) and (orientation:portrait){
#folio .jb-map{grid-template-columns:1fr;grid-template-rows:minmax(191px,1fr) auto;gap:0;align-items:stretch}
#folio .jb-map>svg{height:100%}
#folio .jb-index{padding:3px 4px 12px;max-height:none;overflow:visible}
#folio .jb-legend{display:grid;grid-template-columns:repeat(2,1fr);column-gap:5px}
#folio .jb-index h3{display:none}
}
@media(max-width:430px){#folio .jb-map .jb-row{min-height:36px;font-size:17px;gap:6px;padding:2px}}
`;
function terrain(){
 const houses=[[-30,-28],[-10,-28],[-39,-34],[-45,-25],[-30,-42],[-19,-42],[-8,-43],[-43,-44],[-20,-5.9],[-7.6,-5.4],[9.2,-5],[18.6,-6.8],[13.7,-23.9],[13.2,-32],[4,-49],[16,-49],[40.7,-35],[44,-22],[37,-4]];
 return `<g stroke-width=".28">
 <path stroke="#705a43" stroke-width=".58" d="M-116-122H116V105H-116Z"/>
 <path stroke="#6b8491" fill="#709dae63" d="M113-88H86Q90-69 84-46L84-37 88-10 89-6H113"/>
 <g stroke="#6a6754" stroke-width=".49" opacity=".78">
 <path d="M-109-65L-92-91 -84-74 -73-87 -49-102 -40-92 -28-96M-99-81L-92-88 -90-84 -87-83 M-74-77L-59-94 -54-89M-72-75L-61-88 -52-76M-16-98L-8-89 2-103 15-91 34-102 44-89 70-100 88-90"/>
 <path d="M-99-31q10-6 24-1T-52-28M-99-28q10-6 24-1T-52-25M-99-25q10-6 24-1T-52-22M-91-8Q-73-12-51-4M-93-5Q-73-9-53-1"/>
 <path d="M-90 55Q-60 39-41 54T-1 62M-92 59Q-60 43-41 58T-1 66M-86 63Q-60 47-41 62T-1 70M48 74Q57 54 88 60T106 51M55 76Q61 59 88 64T107 56M64 76Q71 62 91 68T108 65"/>
 <path stroke="#47728c" d="M92-71l7-1 6 2M91-65l5-1 7 1M94-58l5-1 8 1M90-42h17M93-39h12M90-37h9M92-21l8 1 7-1"/>
 </g>
 <path stroke="#825225" stroke-opacity=".59" stroke-width="1.45" d="M45-61L51-73 44-81 39-95 49-106 61-104 70-91 74-55M-8-95L6-100 29-94 39-95M-68 44L-82 62 -79 76 -68 91 -49 87 -34 63 -34 41M-49 87L-16 88 4 81 29 57M-49-12Q-61-13-66-17L-79-16 -87-21 -99-16Q-111 31-68 44L-34 41 -15 45 0 37V28M-36-5Q-58 21-79-16L-69-45 -71-54 -50-73 -28-79 -8-95M-34 41Q-23 27-36-4M-25-35Q-18-51-20-63L-28-79Q-6-80 17-64L34-68 45-61 60-63 74-55 78-41 79-27 72-19Q79 7 64 29L62 49 39 52 29 57 4 47 0 37M39-29L51-30 57-37 78-41 85-41M51-15Q61-19 72-19M17-3L14 34 24 43 43 36 62 49Q86 68 103 22L94 11 72 4"/>
 <path fill="#83969a70" stroke="#53696b" d="M25-55Q28-49 25-43Q22-36 25-27C27-23 23-19 24-13Q27-8 24-2Q21 5 26 15L26 30L29 30Q31 22 28 16T28 1Q34-5 29-11T30-25C33-28 39-30 38-35Q37-42 31-43Q30-44 29-55"/>
 <g stroke="#725132" stroke-width="1.25" opacity=".4">
 <path d="M0 30C0 18 1 7 0-2S3-12 5-20M-49-12L-33-12 -24-13 -6-10 8-14 32-13 39-12 50-16M-20-25Q-20-17-18-12M-20-21Q0-17 18-14M1 17C-10 10-25 5-36-5Q-39-36-33-38L-6-35 8-41Q21-43 19-14M-6-9L-3-35M15-14Q22 4 0 6M37-13L31-22 36-30M-13-12Q-11 3 0 2"/>
 </g>`+houses.map(([x,z])=>`<g stroke="#7d5e43" fill="#b28b644d" transform="translate(${x} ${z}) rotate(${Math.round(9*Math.sin(x+z))})"><path d="M-3-2h6v4h-6zM-3 0h6M-3 0l1 2M0-2l.8 2M0 0l1 2"/></g>`).join('')+
 Array.from({length:34},(_,i)=>`<g stroke="#56604b" opacity=".64" transform="translate(${-49+(i*47%79)} ${(i%2===0?-49:19)+(i*47%9)}) scale(.087)"><path d="${marks.grove}" stroke-width="2.4"/></g>`).join('')+
 `<path opacity=".62" d="M-49 10 Q-39 17-28 15T-7 20M-47 8Q-37 14-28 13T-7 19M-37 7Q-34 11-28 10T-19 14 M6 18Q16 10 22 14 M7 20Q16 12 23 16M-48-33Q-41-22-46-8M41 11Q46-12 49 17M39 11Q43 1 44-5"/></g>`
}
function galleryPlan(){
 return '<g stroke-width=".12" stroke="#583f2c"><path stroke-width=".42" d="M-12.65-11.4H12.65V16H-12.65Z"/><path d="M-12.1-10.9H12.1V15.55H-12.1ZM-4-10.9H4M-3.68-10.9V15M3.68-10.9V15M-9.5-2.85h1V.9h-1zM8.5-2.85h1V.9h-1z"/><circle cy="2" r="3.5"/><circle cy="2" r="3.04"/><path d="M0-.9L.5 1.5 2.85 2 .5 2.5 0 4.8-.5 2.5-2.85 2-.5 1.5Z"/>'+
 [-5.8,5.8].flatMap(x=>[-10,-4,2,8,14].map(y=>`<rect x="${x-.65}" y="${y-.65}" fill="#96754d" width="1.3" height="1.3"/><circle cx="${x}" cy="${y}" r=".47" fill="#f3e4c5"/>`)).join('')+'</g>';
}

function broadwayMap(s){
 const phase=currentPhase(s),[x,z]=miniMap(s).gate;
 const stops=[...stationList,{id:'gate',x,z,title:'The museum'}];
 const pins=stops.map(({id,title,x,z},i)=>{
   const active=i===phase;
   return `<g data-id="${id}" transform="translate(${x} ${z})">
    <title>${title}</title>
    <rect x="-3.8" y="-3.8" width="7.6" height="7.6" fill="${active?'#8b3525':'#fffdf5'}" stroke="#382f21" stroke-width=".43"/>
    <text text-anchor="middle" y="1.8" fill="${active?'#fff':'#32261d'}" style="font:bold 5.2px Georgia,serif">${i+1}</text>
   </g>`;
 }).join('');
 const rows=stops.map(({id,title},i)=>`<button data-id="${id}" class="jb-row ${i===phase?'current':''}"><i>${i+1}</i>${title}<small>${i<phase?'✓':i===phase?'Next':''}</small></button>`).join('');
 return `<div class="jb-map jb-city">
  <svg aria-label="Map of Broadway" viewBox="-53 -51 106 99">
   <g stroke="none">
    <rect x="-48" y="-46" width="96" height="89" fill="#fffdf5"/>
    <path d="M-39-46V43M-28-46V43M-12-46V43M0-46V43M17-46V43M29-46V43M38-46V43M-48-36H48M-48-23H48M-48-5H48M-48 4H48M-48 14H48M-48 26H48M-48 35H48" stroke="${instruments[2].hex}" stroke-width="1.9" stroke-linecap="butt"/>
    <path fill="${instruments[1].hex}" d="M-38-35h9v24h-9zM-22 8h9v5h-9zM1 27h11v7H1zM30-35h7v10h-7zM17-24h3v2h-3z"/>
    <path fill="${instruments[3].hex}" d="M-18-35h5v11h-5zM-38 15h9v10h-9zM23-13h5v7h-5zM30 7h7v10h-7zM-12 25h5v2h-5z"/>
    ${pins}
    <g transform="translate(${Number(s.x)||0} ${Number(s.z)||0})" pointer-events="none">
     <circle r="2.65" stroke="#fff" stroke-width="1.5"/><circle r="2.65" stroke="#8b2018" stroke-width=".85"/>
    </g>
   </g>
  </svg>
  <div class="jb-index"><h3>Broadway</h3><div class="jb-legend">${rows}</div>
  <p class="jb-caption">The red ring shows where you are. Choose a place to walk there. Steer yourself to cancel.</p></div>
 </div>`;
}

marks.pont=marks.bridge;marks.table=marks.vincent;marks.salon=marks.boy;
marks.roses='M-14 17V-4Q-14-19 0-19T14-4V17M-9 17V-4Q-9-13 0-13T9-4V17M-18 17H18M-13 5L-18-2M11 6L17-1';
marks.east='M-1 6Q-25-3-15-13Q-5-17 0 0Q12-24 18-11Q20-2 5 4Q16 14 8 15L1 7Q-12 21-12 9ZM-1-3L2 15';
marks.west='M0 19L-2-2Q-22-9-12-16L-2-9Q1-24 7-11L14-15Q18-6-2-2M0 18L-12 5Q-4 5 0 11M-1 17L11 1Q3 3-1 10';
function planGiverny(){
 const beds=[];
 for(let z of [-38,-50,-62])for(let x of [-30,-23,-16,-9,4,10,18,24]){
   beds.push(`<rect x="${x}" y="${z+1}" width="5" height="9.4" rx=".7" fill="${(x+z)%3?'#68925e4b':'#b4385942'}"/>`);
 }
 return `<g stroke="#715338" stroke-width=".28" fill="none">
 <path d="M-32-66H32V-30H-32ZM-17-66V-76H17V-66M-17-71H17M-13-65H13M-4-65V-30M4-65V-30M0-67L0-21" stroke-width=".6"/>
 ${beds.join('')}
 <path d="M-3-32H3M-3-39H3M-3-45H3M-3-52H3M-3-59H3" stroke-width="1" stroke="#54805e"/>
 <path d="M-2-30L-2-23C-34-21-26 20 0 20S27-22 2-23V-30M-3-28H3M-3-26H3"/>
 <path d="M-3-20C-24-14-21 18 2 16S19-22-3-20Z" stroke="#3f6977" fill="#709eac7a"/>
 <path d="M-17-6H17" stroke-width="2.6" stroke="#4c7771"/>
 <path d="M-17-6H17M-13-1h5m-4 2h3M3-12h6m-4 2h7M4 5h9M6 7h3" stroke="#e9ddc9" stroke-width=".7"/>
 ${Array.from({length:28},(_,i)=>`<path transform="translate(${i<14?-25:25} ${18-(i%14)*3.54}) scale(.13)" d="${marks.grove}" stroke-width="1.7" fill="#7093654a"/>`).join('')}
 </g>`
}
// The whole valley on one sheet. It starts as a pencil drawing. Whatever has
// been painted out there gets its colours here as well.
const valleyPaint={gate:['#c99a4a','#8a5a2c'],vincent:['#7fb3b0','#2f5f8f','#e0b45a'],light:['#ffcb41','#f29a2e','#fff1ac'],woman:['#c9592c','#2f5c9e','#e9d6a4'],wind:['#6bbdd8','#cfe8ee','#356fcd'],boy:['#f4bb3a','#c98a3c','#8a3b2a'],
 grove:['#2f5a3c','#4f7a4a','#1f3b2c'],bridge:['#8f959c','#b59a6c','#5e7183'],pond:['#3f7fae','#86bcd6','#f1c9cf'],mill:['#d9b56a','#8a5a30','#f3e3b8'],letter:['#3566b0','#e9d6a4','#f2b632'],crows:['#f2c230','#d99a25','#f7dc77'],orbit:['#1f4fa3','#ffd257','#5a8bd0'],quay:['#2f6fae','#f2b632','#7fb2d6'],almond:['#f4c9cf','#fff1ee','#7fb7ad']};
function daubs(id,on){
 let k=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,9);const r=()=>(k=Math.imul(k,1664525)+1013904223>>>0)/4294967296,c=valleyPaint[id]||['#c9a76a'];
 const big={crows:19,quay:15,orbit:14,almond:14,mill:11,letter:11}[id]||6.4,n=big>10?74:26;let out='';
 if(!on)return '';
 for(let i=0;i<n;i++){const a=r()*6.283,q=Math.sqrt(r())*big,x=q*Math.cos(a)*1.2,y=q*Math.sin(a),l=big>10?2+3*r():1.2+1.9*r(),t=(id==='crows'?-.25:id==='quay'||id==='pond'?0:a+1.57)+(r()-.5)*.7;
  out+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${(l*Math.cos(t)*.5-.3).toFixed(1)} ${(l*Math.sin(t)*.5-.4).toFixed(1)} ${(l*Math.cos(t)).toFixed(1)} ${(l*Math.sin(t)).toFixed(1)}" stroke="${c[i%c.length]}" stroke-width="${(.9+1.1*r()).toFixed(1)}" opacity="${(.72+.28*r()).toFixed(2)}"/>`}
 return out
}
function valleyMap(s){
 const next=goal(s),doneAt=id=>id==='gate'?true:complete(s,id==='boy'?'dawn':id==='woman'?'well':id==='orbit'?'chart':id);
 const left=['woman','boy','grove','pond','vincent','crows','orbit'],pins=sites.map(([id,x,y])=>{
  const on=doneAt(id),now=id===next,side=left.includes(id)?-1:1,big=!!excursions[id]||id==='mill'||id==='letter';
  return {id,paint:`<g transform="translate(${x} ${y})">${daubs(id,on)}</g>`,pin:`<g data-id="${id}" class="${now?'now':on?'done':''}" role="button" tabindex="0" aria-label="${known[id]}${now?', next':on?', painted':''}. Walk there." transform="translate(${x} ${y})" stroke="currentColor">
   <circle r="6.6" fill="#0000" stroke="none"/>${now?'<circle r="5.6" fill="#f4bb3a99" stroke="#8b3525" stroke-width=".7"/>':'<circle r="4.3" fill="#f3e8cde8" stroke="none"/>'}
   <g transform="scale(${big?.2:.165})" stroke-width="1.8">${icon(id)}</g>
   <text x="${side*6.2}" y="1.4" text-anchor="${side<0?'end':'start'}">${known[id]}</text></g>`}});
 return `<div class="jb-map atlas" tabindex="-1"><svg aria-label="Map of the valley" viewBox="-121 -127 242 237">${pins.map(p=>p.paint).join('')}${terrain()}${pins.map(p=>p.pin).join('')}
  <g class="here" transform="translate(${Number(s.x)||0} ${Number(s.z)||0})" pointer-events="none"><circle r="2.1" fill="#b3262c" stroke="#fff6df" stroke-width=".8"/><circle r="3.1" stroke="#b3262c" stroke-width=".45"/></g></svg>
  <p class="jb-caption">The red dot is me. Tap a place to walk there.</p></div>`
}
function mapPage(state,overview){
 if(state.world===3)return winterMap(state);
 if(state.world===5)return coastMap(state);
 if(state.world===4)return plug.live?plug.live.mapPage():broadwayMap(state);
 if(state.world===1)return valleyMap(state);
 const garden=state.world===2;
 const valley=state.world===1,spots=garden?Object.entries(miniMap(state)).map(([key,[x,z]])=>[key,x,z]):valley?sites:gallery;
 if(garden){
   const order=[...subjects,'heron','salon','west','east','gate'];
   spots.sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]));
 }
 const label=id=>garden?stops[id]:!valley&&slots.includes(id)?works[slotWorld(id,state)].by:!valley&&id==='gate'?'Vincent van Gogh':known[id];
 const next=valley||garden?goal(state):'';
 const outside=id=>!!excursions[id]||id==='mill'||id==='letter';
 const wide=valley&&(overview??(outside(next)||Math.abs(state.x)>51||state.z< -55||state.z>31));
 const size=garden?.143:valley ? wide?.182:.149 : .068;
 const map=spots.map(([id,x,y],i)=>{
    if(valley&&!wide&&outside(id))return "";
    const scale=outside(id)?.358:size;
    const wash=garden&&studied(state,id)?'#b6c8a9':'#ebd9b6';
    const neg=['boy','woman','grove','left','moment','west','table'].includes(id);
    return `<g data-id="${id}" transform="translate(${x} ${y}) scale(${scale})" stroke="currentColor">
      ${next===id?'<circle r="30" fill="#cb8f3859" stroke="#ab461f" stroke-width="3"/>':''}
      <title>${label(id)}</title>
      <circle r="26" fill="${wash}" opacity=".95" stroke="none"/>
      <g stroke-width="1.7">${icon(garden&&id==='moment'?'dragonfly':id)}</g>
      <circle cx="${neg?-29:29}" cy="0" r="12" stroke-width="1" fill="#f2e3bf"/>
      <text x="${neg?-29:29}" y="7" text-anchor="middle" fill="#563025" stroke="none" style="font: bold 21px Georgia,serif">${i+1}</text>
    </g>`;
 }).join('');
 const you=`<g transform="translate(${Number(state.x)||0} ${plan(state)}) scale(${size})" pointer-events="none"><circle r="10" stroke="#ffedd1" stroke-width="3" fill="#94251e"/><circle r="14" stroke="#92271d" stroke-width="1.8"/></g>`;
 const tripsHead=valley?'<div class="jb-trips">Out in the valley · '+trips.filter(k=>hasStudy(state,k)).length+' / 4</div>':'';
 const ix=spots.map(([id],i)=>(valley&&id===trips[0]?tripsHead:'')+`<button data-id="${id}" class="jb-row ${id===next?'current':''}"><i>${i+1}</i>${label(id)}${garden&&studied(state,id)?'<small>✓</small>':''}${valley?'<small>'+(id===next?'Next':complete(state,id==='boy'?'dawn':id==='woman'?'well':id==='orbit'?'chart':id)?'✓':'')+'</small>':''}</button>`).join('');
 return `<div class="jb-map"><svg aria-label="Map" viewBox="${garden?'-36 -78 72 103':valley?(wide?'-121 -127 242 237':'-52 -56 104 90'):'-16 -14 32 33'}">${garden?planGiverny():valley?terrain():galleryPlan()}${map}${you}</svg><div class="jb-index"><h3>${garden?'Giverny':valley?(wide?'The whole valley':'The village'):'The museum'}</h3>${valley?'<button class="jb-route" id="widen">'+(wide?'Show the village':'Show the whole valley')+'</button>':''}<div class="jb-legend">${ix}</div><p class="jb-caption"><b style="color:#932419">●</b> You are here. Choose a place to walk there. Steer yourself to cancel.</p></div></div>`;
}

const shapes=['M2 2h22v22H2Z','M8 1h10v24H8Z','M2 3h6v20H2ZM10 3h6v20h-6ZM18 3h6v20h-6Z','M1 8h10v10H1ZM15 8h10v10H15Z'];
const toneName=id=>instruments[id]?.name||'Rest';
const shape=id=>`<svg aria-hidden="true" viewBox="0 0 26 26"><title>${toneName(id)}</title><path fill="${instruments[id]?.hex||'#fff'}" d="${shapes[id]}"/></svg>`;

// Keep every coloured footprint, but sketch the line through more widely
// spaced points. Quadratic curves stay inside the left part of the sheet.
function journey(trail){
 const {x:halfWidth,top,bottom}=cityBounds;
 const anchors=[];
 const marks=trail.map(([x,z,hue],i)=>{
   const u=8+Math.round(82*(x+halfWidth)/(2*halfWidth)),v=5+Math.round(78*(z-top)/(bottom-top));
   const prev=anchors[anchors.length-1];
   if(!prev||Math.hypot(u-prev[0],v-prev[1])>=7||i===trail.length-1)anchors.push([u,v]);
   return `<rect x="${u-1.3}" y="${v-1.3}" width="2.6" height="2.6" fill="${instruments[hue].hex}"/>`;
 }).join('');
 if(anchors.length<2)return marks;
 let d='M'+anchors[0];
 for(let i=1;i<anchors.length;i++){
   const [x,y]=anchors[i-1],[u,v]=anchors[i];
   const bend=Math.sin(i*1.6)*1.25;
   d+='Q'+(x+bend).toFixed(1)+' '+(y-bend).toFixed(1)+' '+(x+u)/2+' '+(y+v)/2;
 }
 d+='L'+anchors[anchors.length-1];
 return marks+`<path d="${d}" stroke="#fffdf3" stroke-width="1.4"/><path d="${d}" stroke="#2b2838" stroke-width=".58"/>`;
}

// The four improvised notes fill the large blocks. Piet leaves his last
// square unpainted. Its dashed outline is visible only during the rest.
function duetPrint(s){
 const notes=s.score?.answers?.[3];
 if(currentPhase(s)!==4||notes?.length!==4)return '';
 const colour=hue=>instruments[Number(hue)]?.hex||'#d9d7d1';
 const reply=response(notes);
 const blocks=[[9,8,14,10],[48,8,10,10],[64,20,14,11],[29,33,9,15],[29,61,17,12],[9,61,14,12],[80,79,16,9],[99,48,13,12]];
 const row=(who,tones,offset)=>`<div class="jb-duet-row jb-score" role="list" aria-label="${who}"><b aria-hidden="true">${who}</b>${tones.map((id,j)=>
  `<span role="listitem" class="${id?'':'jb-rest'}" data-beat="${2*j+offset}" aria-label="${who} · ${j+1} · ${toneName(id)}">${shape(id)}</span>`).join('')}</div>`;
 return `<figure class="jb-print">
  <svg role="img" aria-label="Our duet. Four notes and my steps through Broadway." viewBox="0 0 120 94">
   <rect width="120" height="94" fill="#fff"/>
   <path d="M8 0V94M24 0V94M28 0V94M47 0V94M63 0V94M79 0V94M97 0V32M97 78V94M112 0V32M112 78V94M0 7H120M0 19H120M0 32H120M0 49H90M0 60H85M0 74H92M0 78H120M0 89H120" stroke="${colour(2)}" stroke-width="2" stroke-linecap="butt"/>
   <path fill="${colour(1)}" d="M0 20h7v11H0zM48 75h14v13H48zM105 8h6v10h-6zM16 48h4v2h-4z"/>
   <path fill="${colour(3)}" d="M80 20h16v6H80zM33 77h4v2h-4zM104 88h3v2h-3z"/>
   ${blocks.map(([x,y,w,h],i)=>{
      const hue=(i%2?reply:notes)[Math.floor(i/2)];
      return `<rect data-beat="${i}" class="${hue?'':'jb-rest'}" x="${x}" y="${y}" width="${w}" height="${h}" fill="${hue?colour(hue):'none'}"/>`;
   }).join('')}
   <path fill="#d9d7d1" d="M13 64h7v5h-7zM29 38h9v6h-9zM80 27h16v4H80zM30 6h7v2h-7zM64 50h14v9H64z"/>
   ${journey(s.score.trail||[])}
  </svg>
  <figcaption>Piet Mondrian ${s.mark?.length?'<canvas class="jb-duet-sign" width="214" height="83" aria-label="My mark"></canvas>':'<span>Du</span>'}</figcaption>
 </figure>
 <div class="jb-listen">
  <button class="thin" type="button" aria-label="Play the duet">Play</button>
  <div>${row('You',notes,0)}${row('Piet',reply,1)}</div>
  <div class="jb-status" role="status" aria-atomic="true">Piet’s last square is a rest.</div>
 </div>`;
}

function broadwayNotes(s){
 const phase=currentPhase(s);
 const lines=[
   'Each time Piet plays a note a shape lights up. Can I answer with the same colours in the same order?',
   'I can hear the bass over in the blue blocks. Some of the notes have changed places.',
   'Piet only remembers the river’s reflection. Perhaps he hears the music backwards too.',
   'Piet has put down his hands. For the first time he is waiting for me to begin.',
   'I made up four notes. Piet dared to improvise. On the right he left room for something we haven’t heard yet.'
 ];
 const key=[1,2,3].map(id=>`<div class="jb-score">${shape(id)}${instruments[id].name}</div>`).join('');
 const row=(title,notes)=>`<div class="jb-note"><p>${title}</p><div class="jb-score" role="img" aria-label="${notes.map(toneName).join(', ')}">${notes.map(shape).join('')}</div></div>`;
 const answers=s.score?.answers||[];
 const entries=stationList.slice(0,phase).map(({title},i)=>row(title,answers[i]||[])).join('');
 return `<div class="spread"><div class="paper">
  <div class="small">Piet Mondrian · ${phase} of 4</div><h2>${works[4].title}</h2>
  <p class="jb-hand">${lines[phase]}</p>
  ${key}
  <div class="jb-rule"></div>
 ${s.world===1?'<div class="small">'+night.filter(n=>complete(s,n.key)).length+' / '+night.length+' · '+nightStep(s).title+'</div>':''}
 <p id="jb-hint"></p>
  <div class="row"><button class="thin" data-tab="1">Show the map</button><button class="thin" data-tab="${phase===4?3:2}">${phase===4?'Studio':'Draw'}</button></div>
 </div><div class="paper">
  <div class="small">${phase===4?'Our duet':'My answers'}</div>
  ${duetPrint(s)||entries||'<p>Here I draw every phrase I play with Piet.</p>'+sketch('square')}
  ${phase===4?'<p class="jb-caption">My steps became a line through Piet’s streets.</p>':''}
 </div></div>`;
}

function notesPage(s){
 if(s.world===1)return storyPages(s);
 if(s.world===3)return winterNotes(s);
 if(s.world===5)return coastNotes(s);
 if(s.world===4)return plug.live?plug.live.notesPage():broadwayNotes(s);
 const notes=[];
 if(s.mirror)notes.push('In the mirror I was holding the book. I had put it down myself.');
 if(s.vincent)notes.push('Vincent handed me his brush. For a while his hand could rest.');
 if(s.light)notes.push('A loop of sun yellow was enough. Now the lamp is burning.');
 if(s.woman)notes.push('The woman’s rope has snapped. The mill needs both wind and sailcloth.');
 if(s.wind)notes.push('I followed the wind with my brush over the church. The whole night moved.');
 if(hasStudy(s,'bridge'))notes.push('I crossed the stream on an arch of oil paint. A boat with a little lantern came by.');
 if(hasStudy(s,'grove'))notes.push(s.art.find(a=>a.tag==='grove').vision==='cup'?'I knew the bowl. But who was it who sat across from me?':'When I looked away, their faces became a single bowl of light.');
 else if(s.grove)notes.push('Only one cypress turns towards the easel. The smell of resin wakes a memory.');
 if(s.mill)notes.push('The wind took hold of the canvas. The mill twisted a new rope.');
 if(s.well)notes.push('We lifted the bucket together. I was given a jug for the almond tree.');
 if(s.letter)notes.push('A letter to Theo hid the seal of the observatory.');
 if(s.boy)notes.push('There was a sheet of paper on the table by the gabled house. The boy had begun to draw a sun.');
 if(s.star)notes.push('I drew a star. The boy tried to draw a sun.');
 if(s.returned)notes.push('Vincent remembers the sun from before he painted the night.');
 if(s.linked)notes.push('Two hands, one movement. How do I give the boy a stroke of his own?');
 if(s.crows)notes.push('In the wheat the wings drew black strokes against the gold.');
 if(s.confide)notes.push('Before he painted, Vincent went down a coal mine to preach. He came up with a pencil.');
 if(s.doubt)notes.push('Twelve chairs for one friend. The boy and I sat down in two of them, so that somebody would have.');
 if(s.theo)notes.push('There was a Vincent before him. He walked past his own name every Sunday.');
 if(s.chart)notes.push('In the telescope I saw eleven lights become a sail, a wing and a branch.');
 if(s.orbit)notes.push('High above the village is a sky of brass and wet paint.');
 if(s.quay)notes.push('In the harbour the lanterns were lit in the water. A boat set out.');
 if(s.almond)notes.push('The wind carried petals from the almond trees.');
 if(hasStudy(s,'pond'))notes.push('In the water one hand went to the star and one to the flower.');
 if(s.stone)notes.push('We climbed all the way up to the stone. It was smaller than the boy had thought. Then Vincent let go of his hand.');
 if(s.finished&&s.dawn)notes.push(s.art?.some(a=>a.tag==='dawn'&&a.vision==='flower')?'On the windowsill grows a sunflower.':'The boy’s morning stays in the water.');
 if(s.epilogue)notes.push('He signs his pictures Vincent. Now I know the other reason.');
 if(s.allAwake)notes.push('Seventeen good mornings. Brother Matthieu rang the bell for it.');
 const finds=Object.entries(margins).filter(([id])=>s.finds?.[id]);
 const history=s.world===1?'<div class="small">From art history · '+finds.length+' / 4</div>'+
   (finds.length?finds.map(([,m])=>'<p class="jb-note"><b>'+m.title+'</b><br><span class="jb-caption">'+m.date+'</span><br>'+m.fact+'</p>').join(''):
    '<p class="jb-caption">Look for a lone spark on a small pedestal along the paths.</p>'):'';
 if(!notes.length)notes.push('I remember the colour of the scarf. Why don’t I remember the face?');
 for(let n=2;n<=5;n++)if(s.discoveries?.[n])notes.push(works[n].done);
 const heading=s.world>1?works[s.world].title:s.world?'The Starry Night':s.finished?'Back in the gallery':'The museum';
 const lead=s.world>1?works[s.world].lead:s.finished?'Which of the strokes was his own?':s.boy?'There is a sun inside this night.':s.vincent?'What can you see from the valley?':'Somebody has left a frame open.';
 const picture=s.world>1?['','','pond','right','square','hour'][s.world]:s.boy?'sun':s.wind?'wind':s.vincent?'vincent':'gate';
 const gallery=found(s),n=Object.values(s.drawings||{}).flat().length;
 return `<div class="spread jb-notes"><div class="paper">
   <div class="small">Efterbild</div><h2>${heading}</h2>${sketch(picture)}
   <p class="jb-hand" style="font-size:clamp(23px,3vw,30px);line-height:1.13">${lead}</p>
   <div class="jb-rule"></div>
 ${s.world===1?'<div class="small">'+night.filter(n=>complete(s,n.key)).length+' / '+night.length+' · '+nightStep(s).title+'</div>':''}
 <p id="jb-hint"></p>
   <div class="row"><button class="thin" data-tab="1">Show the map</button><button class="thin" data-tab="2">Draw</button>${gallery?'<button class="thin" data-go="jb-found">Drawings · '+n+' of 9</button>':''}</div>
 </div><div class="paper">${roundList(s)}<div class="small">In the margin</div>
 ${notes.reverse().map(n=>'<p class="jb-note">'+n+'</p>').join('')}
 ${history}
 ${notes.length<3?sketch(s.world?'grove':'mirror'):''}
 </div>${gallery}</div>`;
}

// The Starry Night as an art book: a plate to the left, words to the right.
// It opens at what comes next. Everything before it can be leafed back to.
function storyPages(s){
 const done=written(s),finds=Object.entries(margins).filter(([id])=>s.finds?.[id]),n=(s.art||[]).length,step=nightStep(s);
 const leaf=(name,left,right,cls='')=>`<div class="spread leaf ${cls}" data-leaf="${name}" hidden><div class="paper">${left}</div><div class="paper">${right}</div></div>`;
 const walk=places[step.site]?'<button class="gold" data-walk="'+step.site+'">Walk there</button>':step.site==='book'?'<button class="gold" data-tab="2">Join the drawings</button>':'';
 const plates=done.map((c,i)=>leaf(c.id,
  `<figure class="plate"><canvas width="520" height="520" data-face="${c.who}" role="img" aria-label="A pencil sketch of ${c.who==='The boy'?'the boy':c.who==='The woman by the well'?'the woman by the well':c.who}"></canvas><figcaption>${c.who}</figcaption></figure>`,
  `<div class="number">${i+1}</div><h2>${c.title}</h2><p class="lead">${c.what(s)}</p><p class="why">${c.why}</p>`));
 const next=leaf('next',`<figure class="plate">${sketch(marks[step.site]?step.site:'sun')}</figure>`,
  `${morning(s)&&!s.allAwake?roundList(s):''}<div class="number">Next</div><h2>${step.title}</h2><p class="lead">${step.clue}</p>${walk}`);
 const works=leaf('works',`<h2>My paintings</h2><p>${n?'My mark is on every one of them.':'What I paint in the valley is kept here.'}</p>${s.mark?.length?'<canvas id="jb-sign" width="428" height="166"></canvas>':''}<div class="row"><button class="thin" id="jb-puzzles">Practise the puzzles</button>${n?'<button class="thin" id="jb-undo-art">Undo the latest work</button>':''}</div>`,
  n?'<div class="jb-works"></div>':sketch('vincent'),'long');
 const history=leaf('history',`<h2>What is true</h2><p>Vincent van Gogh painted The Starry Night in June 1889, from memory, at the asylum in Saint-Rémy. The people and the conversations here are made up. These things are not.</p><p class="jb-caption">${finds.length} of 4 found. Look for a lone spark on a small pedestal along the paths.</p>`,
  finds.length?finds.map(([,m])=>'<div class="jb-note"><h3>'+m.title+'</h3><p class="jb-caption">'+m.date+'</p><p>'+m.fact+'</p></div>').join(''):sketch('window'),'long');
 const kept=found(s),drawn=kept?`<div class="spread leaf long" data-leaf="drawings" hidden>${kept}</div>`:'';
 return `<div class="story">${plates.join('')}${next}${works}${drawn}${history}
  <nav class="leaves"><button class="turn" id="jb-prev" aria-label="Previous page">${arrow}</button><button data-to="${done[0]?.id||'next'}">The story</button><button data-to="next">Next</button><button data-to="works">My paintings</button>${kept?'<button data-to="drawings">Drawings</button>':''}<button data-to="history">What is true</button><button class="turn" id="jb-next" aria-label="Next page">${arrow}</button></nav></div>`
}
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>';
let openAt='next';
function bindStory(host,s,{target,show,undoArt,night,practice,puzzles}){
 const leaves=[...host.querySelectorAll('.leaf')],prev=host.querySelector('#jb-prev'),next=host.querySelector('#jb-next');
 let at=Math.max(0,leaves.findIndex(l=>l.dataset.leaf===openAt));
 if(at===0&&leaves[0]?.dataset.leaf!==openAt)at=leaves.findIndex(l=>l.dataset.leaf==='next');
 function turn(i){
   if(!leaves.length)return;at=Math.max(0,Math.min(leaves.length-1,i));openAt=leaves[at].dataset.leaf;
   leaves.forEach((l,j)=>l.hidden=j!==at);prev.disabled=!at;next.disabled=at===leaves.length-1;host.scrollTop=0;
   const plate=leaves[at].querySelector('[data-face]');if(plate&&!plate.dataset.drawn){plate.dataset.drawn=1;portrait(plate,plate.dataset.face,{sketch:true})}
   const special=['next','works','drawings','history'].includes(openAt)?openAt:null;
   for(const b of host.querySelectorAll('[data-to]')){const on=special?b.dataset.to===special:!['next','works','drawings','history'].includes(b.dataset.to);b.setAttribute('aria-current',String(on))}
 }
 prev.onclick=()=>turn(at-1);next.onclick=()=>turn(at+1);
 for(const b of host.querySelectorAll('[data-to]'))b.onclick=()=>turn(leaves.findIndex(l=>l.dataset.leaf===b.dataset.to));
 for(const b of host.querySelectorAll('[data-walk]'))b.onclick=()=>{openAt='next';target(b.dataset.walk)};
 let from=null;const story=host.querySelector('.story');
 if(story)story.onpointerdown=e=>{from=[e.clientX,e.clientY]};
 if(story)story.onpointerup=e=>{if(!from)return;const dx=e.clientX-from[0],dy=e.clientY-from[1];from=null;if(Math.abs(dx)>56&&Math.abs(dx)>1.8*Math.abs(dy))turn(at+(dx<0?1:-1))};
 host.querySelector('#jb-puzzles').onclick=()=>puzzles?.();
 paintings(host,s,undoArt,night,practice);turn(at)
}
// Who has had a good morning, and where the others are.
function roundList(s){
 if(s.world!==1||!morning(s)||s.allAwake)return '';
 const all=Object.entries(whereabouts),left=all.filter(([id])=>!greetedBy(s,id)),done=all.length-left.length;
 return '<div class="small">Good mornings · '+done+' / '+all.length+'</div><ul class="jb-round">'+left.map(([,[name,at]])=>'<li><b>'+name+'</b> '+at+'</li>').join('')+'</ul>';
}
// The sheets that were lying about in the memories, three in each.
function found(s){
 const walked=Object.keys(memories).filter(id=>s[memories[id].flag]||s.drawings?.[id]?.length||s.recall?.[id]!==undefined);
 if(s.world!==1||!walked.length)return '';
 const n=Object.values(s.drawings||{}).flat().length;
 return '<div class="paper jb-found"><div class="small">Drawings from the memories · '+n+' / 9</div>'+walked.map(id=>{
  const mine=s.drawings?.[id]||[];
  return '<h3>'+memories[id].title+'</h3><p class="jb-caption">'+memories[id].place+'</p><div class="jb-sheets">'+levels[id].finds.map(([k])=>mine.includes(k)?
   '<figure><canvas width="560" height="392" data-sheet="'+k+'" role="img" aria-label="'+drawings[k][0]+'"></canvas><figcaption><b>'+drawings[k][0]+'</b>'+drawings[k][1]+'</figcaption></figure>':
   '<figure class="lost"><div aria-hidden="true">?</div><figcaption>Still lying in there somewhere.</figcaption></figure>').join('')+'</div>'+
   (s[memories[id].flag]?'<button class="thin" data-memory="'+id+'">Walk through it again</button>':'')}).join('')+'</div>';
}

function preview(c,lines,isMark){
  const g=c.getContext('2d'), w=c.width,h=c.height;
  if(!isMark){const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#1a2636');gr.addColorStop(1,'#34445c');g.fillStyle=gr;g.fillRect(0,0,w,h)}
  const pts=lines.flat();if(!pts.length)return;
  const ax=pts.map(p=>p[0]*(isMark?2.54:1)),ay=pts.map(p=>p[1]);
  const x0=Math.min(...ax),x1=Math.max(...ax),y0=Math.min(...ay),y1=Math.max(...ay);
  const midX=(x0+x1)/2,midY=(y0+y1)/2;
  const sc=Math.min(w*.8/Math.max(.018,x1-x0),h*.78/Math.max(.018,y1-y0));
  g.lineCap='round';g.lineJoin='round';
  for(const path of lines){
    for(let i=1;i<path.length;i++){
      const a=path[i-1],p=path[i];g.lineWidth=isMark?4.5:Math.min(16,Math.max(3,(p[2]||8)*.72));
      g.strokeStyle=isMark?ink:p[3]||'#eeb965';g.beginPath();g.moveTo(w/2+sc*(a[0]*(isMark?2.54:1)-midX),h/2+sc*(a[1]-midY));g.lineTo(w/2+sc*(p[0]*(isMark?2.54:1)-midX),h/2+sc*(p[1]-midY));g.stroke();
    }
  }
}

function atlasOfArt(host,s,undoArt,night,practice){
 const art=(s.art||[]).slice().reverse();
 const duet=duetPrint(s);
 const palette=Array.from(document.querySelectorAll('#paints .swatch'));
 host.innerHTML=`<div class="spread"><div class="paper">
 <div class="small">My mark</div><h2>Studio</h2>
 ${s.mark?.length?'<canvas id="jb-sign" width="428" height="166" style="width:76%;align-self:center"></canvas>':sketch('sun')}
 <p>${s.mark?.length?'My mark is on the works I have left in the valley.':'When I bring my first work to life, I leave my mark here.'}</p>
 <div class="jb-rule"></div><div class="small">Colours from the canvas</div>
 <div class="jb-swatch" aria-hidden="true"></div><p class="jb-caption" id="jb-pigments"></p>
 <p>Let your hand rest in a slow stroke for thicker paint. Try spreading it with the palette knife.</p>
 </div><div class="paper ${duet?'jb-keepsake':''}"><div class="small">${duet?'Our duet on Broadway':'Own works'}</div>
 ${duet}
 ${duet&&art.length?'<div class="jb-rule"></div><div class="small">The Starry Night</div>':''}
 ${art.length?'<button class="thin" id="jb-undo-art">Undo the latest work</button><div class="jb-works"></div>':duet?'':'<h3>An empty page</h3><p>The works you sign in The Starry Night are kept here.</p>'+sketch('vincent')}
 </div></div>`;
 const names=[];
 for(const col of palette){
    const sw=document.createElement('i');sw.style.background=col.style.getPropertyValue('--color');
    names.push(col.title);host.querySelector('.jb-swatch').append(sw);
 }
 host.querySelector('#jb-pigments').textContent=names.join(' · ');
 paintings(host,s,undoArt,night,practice)
}
const tags={chart:'Eleven lights',well:'Water from the well',mill:'The windmill',letter:'The letter to Theo',dawn:'Morning in the window',grove:'The cypresses',bridge:'The stone bridge',crows:'The crow’s way',orbit:'The star’s orbit',quay:'Three lights',almond:'Almond Blossom',pond:'Two hands',light:'The lamp’s flame',wind:'Wind over the church',star:'The boy’s star',boy:'The boy’s star'};
const kinds={sun:'The sun',wind:'Whirl',cypress:'Cypress',ink:'Free study'};
function paintings(host,s,undoArt,night,practice){
 const art=(s.art||[]).slice().reverse();
 if(s.mark?.length)preview(host.querySelector('#jb-sign'),s.mark,true);
 if(art.length&&host.querySelector('.jb-works')){
    host.querySelector('#jb-undo-art').onclick=()=>undoArt();
    for(const [i,item] of art.entries()){
       const tile=document.createElement('figure'),cap=document.createElement('figcaption'),c=document.createElement('canvas');
       c.width=312;c.height=198;cap.textContent=(art.length-i)+' · '+(tags[item.tag]||kinds[item.kind]||'Study');
       if(!miniature(c,item,night))preview(c,item.knots||[],false);
       tile.append(c,cap);
       if(practice&&s.world===1&&tags[item.tag]){
        const again=document.createElement('button');
        again.className='thin';again.textContent='Practise again';again.setAttribute('aria-label','Practise again · '+tags[item.tag]);
        again.onclick=()=>practice(item.tag==='boy'?'star':item.tag);
        tile.append(again)
       }
       host.querySelector('.jb-works').append(tile)
    }
 }
}

// Coordinates are stored as pairs of 12-bit integers in one number per point.
// A phone can rotate between strokes without losing the position on the spread.
function pencilPage(host,state,save){
 host.innerHTML='<div class="board"><h2>Two drawings, one hand</h2><canvas id="pencil" aria-label="Draw on the sheet"></canvas><label aria-live="polite"></label><div class="row"><button class="thin" id="jb-back">Undo</button><button class="thin" id="jb-clear">Clear the sheet</button></div></div>';
 const c=host.querySelector('canvas'),g=c.getContext('2d');
 const info=host.querySelector('label'),back=host.querySelector('#jb-back'),clear=host.querySelector('#jb-clear');
 if(!Array.isArray(state.notes))state.notes=[];
 const notes=state.notes;
 const ready=state.boy&&state.vincent&&state.returned&&state.star;
 let w,h,r,active=null,id=null,mask=0;
 const xy=k=>[(k>>12)/4095*w,(k&4095)/4095*h];
 function label(){
   if(hasStudy(state,'dawn'))info.textContent=state.finished?'Now the boy draws with his own hand.':nightStep(state).clue;
   else if(state.linked&&hasStudy(state,'pond'))info.textContent='One hand is free. Take the sheet to the boy.';
   else if(state.linked&&state.returned&&!state.finished)info.textContent=hasStudy(state,'bridge')?'The same movement in both hands. What do they look like in the mill pond?':'Something glimmers under the stone bridge. Follow the trail east.';
   else if(state.linked)info.textContent='The same movement in both hands.';
   else info.textContent=ready?'Draw a line between the easel and the sun.':'Draw freely on the sheet. Your lines are saved in the book.';
   clear.disabled=back.disabled=!notes.length;
 }
 function motif(x,path){
    g.save();g.translate(w*x,h*.5);g.scale(r/24,r/24);
    g.strokeStyle=state.linked?wine:ink;
    const p=new Path2D(marks[path]);g.lineWidth=1.04;g.stroke(p);g.globalAlpha=.4;g.translate(.88,-.43);g.lineWidth=.68;g.stroke(p);g.restore();
 }
 function segment(a,b,check=false){
   const [x,y]=xy(a),[u,v]=xy(b);
   g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
   if(ready&&check&&!state.linked){
      const dx=u-x,dy=v-y,L=dx*dx+dy*dy||1;
      for(const [i,cx] of [w*.25,w*.75].entries()){
        const t=Math.max(0,Math.min(1,((cx-x)*dx+(h*.5-y)*dy)/L));
        if(Math.hypot(x+t*dx-cx,y+t*dy-h*.5)<r*1.13)mask|=1<<i;
      }
   }
 }
 function paint(){
   const rect=c.getBoundingClientRect();w=rect.width;h=rect.height;
   if(!w||!h)return;
   const d=Math.min(2,window.devicePixelRatio||1);c.width=Math.round(w*d);c.height=Math.round(h*d);
   g.setTransform(d,0,0,d,0,0);g.lineJoin=g.lineCap='round';
   r=Math.min(w*.155,h*.28,85);
   if(state.vincent)motif(.25,'vincent');
   if(state.boy)motif(.75,'sun');
   g.lineWidth=1.78;g.strokeStyle='#47362dda';
   for(const path of notes)for(let i=0;i<path.length;i++)segment(path[i-1]??path[i],path[i]);
 }
 function add(e){
   const rect=c.getBoundingClientRect();
   const q=n=>Math.max(0,Math.min(4095,Math.round(n*4095)));
   const point=(q((e.clientX-rect.left)/rect.width)<<12)|q((e.clientY-rect.top)/rect.height);
   const p=active.at(-1);
   if(p!==undefined){
      const [x,y]=xy(p),[a,b]=xy(point);
      if(Math.hypot(x-a,y-b)<1.9)return;
   }
   if(active.length>=1250)return;
   segment(p??point,point,true);active.push(point);
 }
 c.onpointerdown=e=>{
   if(active||e.button!==0)return;e.preventDefault();c.setPointerCapture(e.pointerId);id=e.pointerId;active=[];mask=0;notes.push(active);
   add(e);label();
 };
 c.onpointermove=e=>{if(active&&e.pointerId===id)add(e)};
 const finish=e=>{
   if(!active||id!==e.pointerId)return;
   if(e.type==='pointerup')add(e);
   if(mask===3&&!state.linked)state.linked=true;
   active=null;id=null;label();paint();save();
 };
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=finish;
 back.onclick=()=>{if(!active){notes.pop();label();paint();save()}};
 clear.onclick=()=>{if(!active){notes.length=0;label();paint();save()}};
 label();paint();const ro=new ResizeObserver(paint);ro.observe(c);
 return ()=>{ro.disconnect();if(active)save()};
}

// Audio owns the clock. startDuet(onNote, onEnd, offset) returns a cancel
// function. onNote(row, j) alternates Du (1) and Piet (0) for j = 0..3,
// including Piet's rest. Resume at the next interleaved beat (offset 0..7).
function duetControls(host,startDuet){
 const button=host.querySelector('.jb-listen button');
 if(!button)return;
 if(!startDuet){button.hidden=true;return}
 const status=host.querySelector('.jb-status'),idle=status.textContent;
 let session,next=0;
 function label(text){
   button.textContent=text;
   button.setAttribute('aria-label',text+' the duet');
   button.classList.toggle('playing',!!session)
 }
 function clearBeat(){
   for(const node of host.querySelectorAll('[data-beat][aria-current]'))node.removeAttribute('aria-current')
 }
 function stop(){
   const active=session;
   session=null;
   active?.cancel?.();
   clearBeat();next=0;status.textContent=idle;label('Play');
 }
 // Keep the game-wide Space shortcut from suppressing native activation.
 button.onkeydown=e=>{if(e.code==='Space')e.stopPropagation()};
 button.onclick=()=>{
   if(session){
     const active=session;
     session=null;
     active.cancel?.();
     label('Continue');status.textContent='The duet is paused.';
     return
   }
   const run=session={};
   label('Pause');
   run.cancel=startDuet((row,j)=>{
     if(session!==run)return;
     clearBeat();
     const beat=2*j+(row===0?1:0);
     next=Math.min(7,beat+1);
     for(const node of host.querySelectorAll(`[data-beat="${beat}"]`)){
       node.setAttribute('aria-current','step');
       const note=node.getAttribute('aria-label');
       if(note)status.textContent=note
     }
   },()=>{
     if(session!==run)return;
     session=null;stop()
   },next)
 };
 return stop
}

// Coming back from practising a painting, the book lies open at the paintings.
export const openPaintings=()=>{openAt='works'};
export function initBook({state,save,close,target,step,undoArt,startDuet,night,practice,puzzles,relive=()=>{}}){
 const host=document.getElementById('folio');
 const tabs=[...document.querySelectorAll('#journal .tab')];
 const css=document.createElement('style');css.textContent=style+gardenStyle;document.head.append(css);
 let detach,stopDuet;
 function show(tab=0,overview){
   show.stopDuet();
   host.parentElement.classList.toggle('afterglow',!!state.afterglow);
   detach?.();detach=null;
   const i=Number(tab)||0;
   tabs.forEach((b,j)=>{b.classList.toggle('chosen',i===j);b.setAttribute('aria-pressed',String(i===j))});
   if(i===1){
     host.innerHTML=mapPage(state,overview);
     const widen=host.querySelector('#widen');
     if(widen)widen.onclick=()=>show(1,widen.textContent==='Show the whole valley');

   }else if(i===2)detach=pencilPage(host,state,save);
   else if(i===3)atlasOfArt(host,state,undoArt,night,practice);
   else if(state.world===2)gardenPage(host,state,target,show);
   else{
     host.innerHTML=notesPage(state);
     if(state.world===1)bindStory(host,state,{target,show,undoArt,night,practice,puzzles});
     else if(state.world===4&&plug.live)plug.live.bind(host,{target});
     else host.querySelector('#jb-hint').textContent=step();
     for(const b of host.querySelectorAll('[data-tab]'))b.onclick=()=>show(+b.dataset.tab);
     for(const c of host.querySelectorAll('[data-sheet]'))sketchTo(c,c.dataset.sheet);
     for(const b of host.querySelectorAll('[data-memory]'))b.onclick=()=>relive(b.dataset.memory);
     for(const b of host.querySelectorAll('[data-go]'))b.onclick=()=>host.querySelector('.'+b.dataset.go)?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
   }
   if(i===1||i===0&&state.world===5)for(const a of host.querySelectorAll('[data-id]')){a.onclick=()=>target(a.dataset.id);if(a.tagName==='g')a.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();target(a.dataset.id)}}}
   if(i===1&&state.world===1){const m=host.querySelector('.atlas'),dot=m?.querySelector('.here');if(dot&&m.getBoundingClientRect){const a=dot.getBoundingClientRect(),b=m.getBoundingClientRect();m.scrollTop+=a.top-b.top-b.height/2;m.scrollLeft+=a.left-b.left-b.width/2}}
   const signature=host.querySelector('.jb-duet-sign');
   if(signature)preview(signature,state.mark,true);
   stopDuet=duetControls(host,startDuet);
   host.scrollTop=0;
 }
 // The main game can close the journal via Escape, a shortcut or a menu.
 show.stopDuet=()=>stopDuet?.();
 tabs.forEach((b,j)=>b.onclick=()=>show(j));
 document.getElementById('shut').onclick=()=>{show.stopDuet();detach?.();detach=null;close()};
 return show;
}
