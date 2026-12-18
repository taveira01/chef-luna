"use strict";
/* ===== helpers ===== */
const $ = (s, r = document) => r.querySelector(s);
const h = (tag, a = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className = v; else if (k === "style") e.style.cssText = v; else e.setAttribute(k, v === true ? "" : v); } for (const k of kids.flat()) if (k != null && k !== false) e.append(k instanceof Node ? k : document.createTextNode(String(k))); return e; };
const NS = "http://www.w3.org/2000/svg";
const S = (tag, a = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); kids.flat().forEach(k => k && e.append(k)); return e; };
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
let toastT; const toast = (m) => { document.querySelectorAll(".toast").forEach(t => t.remove()); const t = h("div", { class: "toast", role: "status" }, m); document.body.append(t); clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 2400); };
function confetti() { const c = h("div", { class: "confetti", "aria-hidden": "true" }); const cols = ["var(--lav)", "var(--yolk)", "var(--coral)", "var(--mint)"]; for (let i = 0; i < 40; i++) c.append(h("i", { style: `left:${Math.random() * 100}%;background:${cols[i % 4]};animation-delay:${Math.random() * .4}s` })); document.body.append(c); setTimeout(() => c.remove(), 2000); }

/* ===== catalog ===== */
const CAT = { br: ["Brasileños", "#ffb347"], as: ["Al horno", "#e8894a"], gr: ["A la parrilla", "#c9784b"], fr: ["Empanizados", "#f2b134"], mo: ["Salsas", "#e5604f"], ma: ["Pastas", "#f4c96a"], ar: ["Arroces y granos", "#f0d78c"], sa: ["Ensaladas", "#6cc48a"], la: ["Sándwiches", "#e7a45c"], sg: ["Bocadillos", "#eda65a"], si: ["Sopas", "#f1c27d"], ori: ["Asiáticos", "#d8743e"], mex: ["Latinos", "#e9783c"], med: ["Mediterráneos", "#d9a441"], ind: ["Indios y árabes", "#e39b2f"], fit: ["Fit y freidora de aire", "#7fcf9b"] };
const DIF = ["", "Fácil", "Medio", "Reto"];
let DISHES = [];
async function loadCatalog() {
  const txt = `#br|Brasileños
Galinhada goiana (arroz con pollo y cúrcuma);60;2;arroz cúrcuma pequi olla
Pollo con quimbombó;60;2;quimbombó okra minero polenta
Pollo guisado con papas;50;1;papa tomate caldo olla
Strogonoff de pollo;35;1;crema de leche champiñones kétchup
Fricassé de pollo;50;2;maíz crema gratinado papas pai
Pollo a la passarinho;40;2;ajo frito picada trozos
Pollo con catupiry;45;1;queso crema desmenuzado cremoso
Xinxim de gallina;60;2;maní castañas camarón seco aceite de dendê bahiano
Gallina a la cabidela;90;3;salsa oscura sangre vinagre
Pollo de campo en salsa;90;2;gallina de campo cocida achiote
Escondidinho de pollo;60;2;yuca puré gratinado
Pollo con polenta;50;2;polenta salsa de tomate
Pollo encebollado;30;1;cebolla sartén filete
Pollo a la parmesana;50;2;empanizado salsa de tomate queso gratinado
Pollo con yuca;60;1;yuca mandioca cocida
Pollo en salsa de maracuyá;40;2;maracuyá agridulce
Pollo con verduras en olla exprés;35;1;olla a presión zanahoria papa
Vatapá de pollo;60;3;pan leche de coco dendê maní
Moqueca de pollo;45;2;dendê leche de coco pimiento cilantro
Bobó de pollo;60;2;yuca leche de coco dendê
Pirão con pollo;50;2;harina de yuca caldo
Pollo con ora-pro-nóbis;50;2;ora-pro-nóbis minero hojas
#as|Al horno
Pollo entero al horno con hierbas;90;2;entero limón romero tomillo
Pollo al horno con papas;80;1;papa bandeja muslo
Pollo al horno con farofa;90;2;farofa relleno entero
Pollo rostizado de panadería;90;1;rostizado giratorio dorado entero
Pollo a la cerveza;80;2;cerveza horno salsa
Pollo a la lata;90;2;lata de cerveza de pie entero
Muslos al horno con miel y mostaza;50;1;miel mostaza muslo
Contramuslo al horno con naranja;55;1;naranja contramuslo
Alitas al horno barbacoa;45;1;alas barbacoa salsa
Pollo a la sal;90;2;costra de sal entero
Pollo relleno con farofa de tocino;100;3;tocino relleno entero
Pechuga rellena de espinaca y ricota;45;2;rollo espinaca ricota
Rollo de pollo;70;3;enrollado jamón queso
Pollo al horno con calabaza;60;1;calabaza zapallo
Pollo gratinado con queso crema;50;1;gratinado horno queso crema
Muslo al horno con pimentón y ajo;50;1;pimentón ajo muslo
Pollo al horno con limón y aceitunas;60;1;limón aceitunas
Pollo mariposa al horno;60;2;spatchcock abierto entero
Pollo en papillote con verduras;55;1;papel aluminio verduras
#gr|A la parrilla
Pechuga a la plancha con hierbas;20;1;filete plancha hierbas
Pollo a la plancha con limón y ajo;20;1;limón ajo filete
Brochetas de pollo;30;1;asado brocheta cubos
Corazones de pollo a la parrilla;25;1;corazón asado
Alitas a la parrilla;40;1;alas asado brasa
Pollo a la parrilla con chimichurri;25;1;chimichurri perejil
Pollo a la plancha con salsa de yogur;25;1;yogur hierbabuena
Pollito a la brasa;60;2;pollito asado entero
Pollo a la plancha con pesto;25;1;albahaca pesto
Contramuslo deshuesado a la plancha;30;1;contramuslo sin hueso
Pollo piri-piri;40;2;portugués guindilla picante
Pollo a la plancha con piña;30;1;piña tropical
Pollo a la plancha con cebolla;20;1;plancha cebolla sándwich
Medallón de pollo con tocino;30;1;tocino envuelto medallón
Filete de pollo en salsa madeira;35;2;vino madeira champiñones
Pollo con costra de parmesano;25;1;parmesano costra
Pollo a la plancha con pimentón ahumado;25;1;pimentón ahumado
Brochetas de pollo con verduras;35;1;pimiento cebolla brocheta
#fr|Empanizados y fritos
Milanesa de pollo;30;1;empanizado pan rallado huevo
Pollo frito estilo americano;45;2;suero de leche crujiente sur de EE. UU.
Nuggets caseros;35;1;nuggets niños empanizado
Tiras de pollo con cornflakes;30;1;cereal cornflakes crujiente
Pollo frito coreano;50;3;gochujang crujiente agridulce picante
Karaage;35;2;japonés salsa de soya jengibre fécula
Alitas búfalo;40;2;alas picantes salsa búfalo
Pollo empanizado con coco;35;1;coco rallado
Pollo empanizado con panko;30;1;panko crujiente
Croquetas de pollo;50;2;croqueta masa cocida
Bolitas de pollo con queso;45;2;bolitas rellenas queso
Pollo cordon bleu;50;2;relleno jamón queso empanizado
Pollo popcorn;30;1;palomitas trocitos
Schnitzel de pollo;30;1;fino empanizado limón alemán
Pollo frito con harina de maíz;40;1;harina de maíz crujiente
Katsu de pollo;35;2;japonés tonkatsu salsa
Pollo empanizado con parmesano y hierbas;30;1;parmesano hierbas
Tempura de pollo;30;2;tempura masa ligera japonés
#mo|Salsas y guisos
Pollo en salsa de tomate casera;40;1;salsa de tomate cubos
Pollo en salsa blanca;35;1;bechamel leche
Pollo en salsa de mostaza;30;1;mostaza crema
Pollo a la naranja;35;1;naranja agridulce
Pollo en salsa de gorgonzola;30;2;gorgonzola queso cremoso
Pollo con crema de maíz;40;1;maíz tierno cremoso
Pollo en salsa madeira con champiñones;35;2;vino madeira hongos
Pollo a la cacciatore;60;2;italiano tomate pimiento vino
Pollo al vino;120;3;coq au vin francés tocino
Pollo en salsa de pimiento;35;1;pimiento rojo
Pollo en salsa de cerveza y mostaza;45;2;cerveza mostaza
Pollo agridulce con piña;35;1;piña agridulce
Pollo en salsa de finas hierbas;30;1;finas hierbas crema
Pollo guisado con zanahoria y arvejas;45;1;arvejas guisantes zanahoria caldo
Pollo en salsa de tomate seco;35;1;tomate seco crema
Pollo piccata;30;2;limón alcaparras mantequilla
Pollo marsala;35;2;vino marsala hongos
Pollo al pesto cremoso;30;1;pesto crema de leche
Picadillo de pollo;35;1;cubitos salsa desmenuzado
#ma|Pastas
Pasta con pollo en salsa blanca;30;1;pasta salsa blanca
Lasaña de pollo;70;2;lasaña capas queso
Fettuccine Alfredo con pollo;30;1;alfredo parmesano crema
Penne con pollo y brócoli;30;1;penne brócoli
Ñoquis con pollo desmenuzado;60;2;ñoquis papa
Canelones de pollo;70;2;canelones rellenos
Espaguetis con pollo al pesto;25;1;espagueti pesto
Pasta al horno con pollo;50;1;horno gratinado pasta
Rondelli de pollo;70;3;rondelli rollitos
Ravioles de pollo;80;3;ravioles pasta fresca rellena
Pasta en una olla con pollo;30;1;una sola olla cremoso rápido
Tallarines con pollo y tomate seco;30;1;tallarines tomate seco
Crepas de pollo gratinadas;50;2;panqueques salsa gratinados
Penne arrabbiata con pollo;30;1;picante tomate guindilla
Pasta con pollo y queso crema;25;1;queso crema cremoso
Fusilli con pollo y calabacín;30;1;tornillos calabacín
Conchiglioni rellenos de pollo;60;2;conchas rellenas
Espaguetis carbonara con pollo;30;2;huevo parmesano tocino
Pasta con pollo cajún;30;2;cajún picante crema
#ar|Arroces y granos
Arroz con pollo brasileño;40;1;arroz una sola olla
Risotto de pollo con azafrán;45;2;risotto arborio azafrán
Risotto de pollo con limón;45;2;risotto limón
Arroz al horno con pollo;50;1;arroz horno gratinado
Paella de pollo;60;3;paella español azafrán pimiento
Arroz carretero de pollo;45;1;carretero gaúcho
Arroz a la griega con pollo;35;1;pasas zanahoria arvejas
Pollo con quinoa y verduras;35;1;quinoa saludable
Jambalaya de pollo;50;2;cajún salchicha arroz
Arroz cremoso de pollo;35;1;cremoso queso crema
Feijão tropeiro con pollo;45;2;frijoles harina de yuca minero
Cuscús paulista de pollo;60;2;cuscús harina de maíz molde
Cuscús nordestino con pollo;30;1;copos de maíz cuscusera
Baião de dois con pollo;50;2;frijol caupí queso coalho
Arroz biro-biro con pollo;35;1;papas pai huevo cebolla
Pollo con lentejas;45;1;lentejas
Arroz de gallina a la portuguesa;60;2;portugués chorizo
Risotto de pollo con hongos;45;2;risotto hongos shiitake
#sa|Ensaladas
Salpicón de pollo;30;1;mayonesa papas pai zanahoria pasas
Ensalada César con pollo;25;1;lechuga crutones parmesano aderezo césar
Ensalada de pollo con mango;20;1;mango tropical
Ensalada Cobb con pollo;30;1;tocino huevo aguacate
Ensalada de pasta con pollo;30;1;pasta fría
Ensalada de pollo con garbanzos;20;1;garbanzos
Ensalada tailandesa de pollo;25;2;maní limón picante
Ensalada de pollo con aguacate;20;1;aguacate palta
Ensalada de pollo con mayonesa de yogur;20;1;yogur ligera
Ensalada tibia de pollo y camote;35;1;camote batata tibia
Ensalada de quinoa con pollo;30;1;quinoa
Ensalada de pollo con fresas;20;1;fresas hojas
Ensalada oriental de pollo con ajonjolí;25;1;ajonjolí soya repollo
Ensalada coronation de pollo;25;1;curry mayonesa inglés
Bowl de pollo con arroz y verduras;30;1;bowl poke
Ensalada de pollo con naranja;20;1;naranja plancha
Ensalada de pollo con frijol carita;25;1;frijol carita
Larb de pollo;25;2;tailandés carne molida hierbabuena
#la|Sándwiches
Sándwich natural de pollo;15;1;pan de molde zanahoria mayonesa
Hamburguesa de pollo;30;1;burger pan
Wrap de pollo;20;1;tortilla enrollado
Bauru de pollo;20;1;pan francés queso tomate
Sándwich de pollo crujiente;40;2;empanizado pan brioche
Hot dog de pollo;25;1;perro caliente desmenuzado
Sándwich de pollo al horno;30;1;pan de molde horno
Beirute de pollo;25;1;pan árabe prensado
Pollo en pan pita;20;1;pan árabe
Club sándwich de pollo;25;1;tres pisos tocino
Panini de pollo con pesto;20;1;panini prensado
Pizza de pollo con catupiry;60;2;pizza masa queso crema
Bruschetta de pollo;20;1;pan italiano tomate
Croissant de pollo;20;1;croissant relleno
Pan de ajo relleno de pollo;30;1;pan de ajo
Sándwich X-pollo;25;1;lonchería hamburguesa
Tostada de pollo con queso;15;1;tostada rápida
Tapioca de pollo;15;1;tapioca almidón de yuca
Crepa de pollo;30;1;crepa rellena
#sg|Bocadillos y tartas
Coxinha de pollo;90;3;croqueta en forma de muslo masa fiesta
Empanadita de pollo (empada);80;2;tartaleta masa quebrada
Tarta de pollo de licuadora;60;1;licuadora masa fácil
Tarta de pollo con masa quebrada;80;2;masa quebrada relleno
Pastel frito de pollo;50;2;pastel frito feria
Sfiha de pollo;80;2;sfiha árabe masa
Empadão goiano;90;3;chorizo palmito queso
Quiche de pollo;60;2;quiche huevos crema
Tarta de pollo con palmito;70;2;palmito
Enrollados de pollo;60;2;masa enrollada
Risoles de pollo;80;3;risoles media luna
Pan relleno de pollo;90;2;pan casero trenzado
Calzone de pollo;70;2;calzone pizza cerrada
Pastel salado de pollo;60;1;pastel salado fiesta
Tarta de pollo con papa;60;1;puré de papa
Hojaldre de pollo;50;2;masa de hojaldre
Kibbeh de pollo;60;2;trigo kibbe
Muffin salado de pollo;40;1;muffin panecillo
Empanada al horno de pollo;60;2;empanada horneada
#si|Sopas y caldos
Canja de gallina (sopa con arroz);60;1;canja arroz caldo
Sopa de pollo con verduras;45;1;verduras caldo
Caldo de pollo con arracacha;45;1;arracacha crema
Sopa de fideos con pollo;40;1;fideos sopa
Crema de pollo con maíz;40;1;maíz crema
Sopa de pollo con frijol blanco;50;1;frijol blanco
Caldo verde con pollo;40;1;col rizada papa
Tom kha gai;35;2;tailandés leche de coco hierba limón
Sopa de pollo con cebada;60;1;cebada perlada
Sopa avgolemono;45;2;griego limón huevo
Caldo de pollo con calabaza y jengibre;40;1;calabaza jengibre
Pho de pollo;60;2;vietnamita fideos de arroz anís
Sopa de tortilla con pollo;45;2;mexicana tortilla
Ramen de pollo;60;3;ramen japonés huevo
Sopa de pollo con capeletis;40;1;capeletis
Sopa de pollo con quinoa;40;1;quinoa
#ori|Asiáticos
Pollo xadrez (pollo con pimientos y maní);30;1;pimiento maní soya
Yakisoba de pollo;40;2;fideos verduras soya
Pollo teriyaki;30;1;teriyaki brillante
Arroz frito con pollo;25;1;chaufa arroz huevo
Pollo agridulce chino;35;2;agridulce empanizado
Pollo Kung Pao;30;2;guindilla maní sichuan
Pollo con jengibre y cebolleta;25;1;jengibre cebolleta
Pad kra pao de pollo;20;2;albahaca tailandés huevo frito
Pad thai de pollo;40;2;fideos de arroz maní
Curry verde tailandés de pollo;40;2;curry verde leche de coco
Pollo satay;40;2;brocheta maní
Pollo laqueado con miel y soya;40;1;miel soya brillante
Pollo General Tso;40;2;empanizado picante dulce
Pollo con castañas de cajú;30;1;castañas de cajú anacardos
Yakitori;35;2;brocheta japonesa tare
Oyakodon;25;2;bol arroz huevo japonés
Pollo bulgogi;40;2;coreano pera ajonjolí
Gyozas de pollo;60;3;dumpling empanadilla china
Bao de pollo;90;3;pan al vapor
Lo mein de pollo;30;1;fideos de trigo chino
#mex|Latinos
Tacos de pollo;30;1;tortilla maíz cilantro
Burrito de pollo;35;1;tortilla frijoles arroz
Quesadilla de pollo;20;1;tortilla queso
Fajitas de pollo;30;1;pimiento cebolla tiras
Enchiladas de pollo;50;2;tortilla salsa roja horno
Tinga de pollo;45;2;chipotle desmenuzado
Nachos con pollo;25;1;totopos queso
Pollo a la brasa peruano;90;2;peruano asado ají
Ají de gallina;60;2;peruano crema amarilla pan
Arroz con pollo latino;50;2;latino arroz cerveza cilantro
Pollo en mole;90;3;mole chocolate chiles
Chimichanga de pollo;40;2;burrito frito
Burrito bowl de pollo;30;1;bol frijoles maíz
Pollo guisado cubano;60;2;cubano guiso papa
Tamales de pollo;120;3;masa de maíz hoja
Tacos de pollo al chipotle;30;1;chipotle ahumado
Empanada argentina de pollo;70;2;empanada masa horno
Pollo jerk jamaiquino;60;2;jamaiquino picante especias
#med|Mediterráneos y europeos
Pollo al limón italiano;40;1;pollo al limone
Souvlaki de pollo;35;1;griego brocheta
Gyros de pollo;40;2;griego pan pita tzatziki
Pollo a la provenzal;45;1;hierbas provenzales tomate
Pollo a la mediterránea;40;1;aceitunas tomate orégano
Saltimbocca de pollo;30;2;jamón crudo salvia
Pollo al horno a la portuguesa;60;1;portugués papa aceite de oliva
Pollo con chorizo y garbanzos;45;2;chorizo español
Pollo a la vasca;50;2;pimiento piperrada
Pollo a la normanda;50;2;manzana crema sidra francés
Pollo al vino blanco;45;2;vino blanco
Pollo con polenta cremosa y hongos;45;2;polenta hongos
Pollo Kiev;50;3;mantequilla de hierbas empanizado
Pollo Marbella;80;2;ciruelas aceitunas alcaparras
Pollo con feta y tomate;40;1;queso feta griego
Pollo griego con papas y orégano;70;1;griego papa orégano
Pollo a la jardinera;45;1;verduras arvejas
Pollo Marengo;50;2;francés tomate champiñones
Pollo Tetrazzini;50;2;pasta gratinada americano
#ind|Indios y árabes
Pollo tikka masala;50;2;indio salsa tomate crema
Pollo tandoori;60;2;yogur especias rojo
Butter chicken;50;2;murgh makhani mantequilla tomate
Pollo al curry con leche de coco;40;1;curry leche de coco
Biryani de pollo;80;3;arroz basmati especias
Pollo korma;45;2;anacardos crema suave
Pollo vindaloo;50;2;picante vinagre
Shawarma de pollo;40;2;árabe pan especias
Pollo con zaatar;40;1;zaatar tomillo ajonjolí
Kafta de pollo;35;1;brocheta molida árabe
Tajín de pollo con albaricoques;70;2;marroquí albaricoques
Kabsa de pollo;70;2;Arabia arroz especias
Musakhan;60;2;palestino zumaque cebolla
Pollo tikka en brocheta;40;2;brocheta yogur
Maafe de pollo;60;2;africano maní
Shish tawook;40;1;libanés ajo yogur
Joojeh kabab;45;2;persa azafrán limón
Pollo madrás;45;2;curry picante
#fit|Fit y freidora de aire
Pollo sazonado en freidora de aire;25;1;freidora de aire filete
Alitas en freidora de aire;30;1;freidora de aire alas
Pollo empanizado en freidora de aire;25;1;freidora de aire empanizado
Pollo desmenuzado para tuppers;30;1;cocido desmenuzado
Pollo con camote al horno;45;1;camote batata
Hamburguesa de pollo fit;25;1;fit hamburguesa
Panqueque de pollo con avena;25;1;avena panqueque
Omelette de pollo;15;1;huevos tortilla
Pollo con brócoli al vapor;20;1;vapor brócoli
Calabacín relleno de pollo;40;1;calabacín horno
Pizza con masa de pollo;40;2;baja en carbohidratos pizza
Pollo con verduras salteadas;20;1;salteado wok
Escondidinho de camote con pollo;50;1;camote gratinado
Strogonoff fit de pollo;30;1;yogur ligero
Pollo con cúrcuma;20;1;cúrcuma
Tupper de pollo con arroz integral;40;1;tupper integral
Wrap de lechuga con pollo;15;1;lechuga bajo en carbohidratos
Albóndigas de pollo en salsa de tomate;40;1;albóndigas salsa
Crepioca de pollo;15;1;crepioca tapioca huevo
Berenjena rellena de pollo;45;1;berenjena horno
`;
  let cat = "br"; const out = [];
  txt.split(/\r?\n/).forEach(line => { if (!line.trim()) return; if (line.startsWith("#")) { cat = line.slice(1).split("|")[0]; return; } const [name, min, dif, keys] = line.split(";"); out.push({ id: out.length + 1, name, min: num(min), dif: num(dif, 1), keys: keys || "", cat }); });
  DISHES = out;
}
const byId = (id) => DISHES.find(d => d.id === num(id));
const catalogForPrompt = () => DISHES.map(d => `${d.id}|${d.name}|${d.keys}`).join("\n");

/* ===== art ===== */
function rng(seed) { let s = seed * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function dishArt(d, size = 120) {
  const r = rng(d.id), hue = CAT[d.cat]?.[1] || "#f2b134";
  const svg = S("svg", { viewBox: "0 0 120 120", width: size, height: size, "aria-hidden": "true" });
  svg.append(S("ellipse", { cx: 60, cy: 66, rx: 52, ry: 46, fill: "rgba(43,39,84,.08)" }), S("circle", { cx: 60, cy: 60, r: 52, fill: "var(--plate)", stroke: "var(--plate-rim)", "stroke-width": 4 }), S("circle", { cx: 60, cy: 60, r: 38, fill: "none", stroke: "var(--plate-rim)", "stroke-width": 2 }));
  if (["mo", "si", "ind"].includes(d.cat)) svg.append(S("circle", { cx: 60, cy: 60, r: 34, fill: hue, opacity: .55 }));
  if (["ma", "ori"].includes(d.cat)) for (let i = 0; i < 6; i++) svg.append(S("path", { d: `M${34 + r() * 10} ${44 + i * 6} q12 ${-8 + r() * 16} 26 0 t26 0`, fill: "none", stroke: "#f6d68a", "stroke-width": 4, "stroke-linecap": "round" }));
  if (["ar", "br"].includes(d.cat)) for (let i = 0; i < 26; i++) svg.append(S("ellipse", { cx: 36 + r() * 48, cy: 70 + r() * 16, rx: 2.6, ry: 1.4, fill: "#fff8e6", stroke: "#ecdcb4", "stroke-width": .6, transform: `rotate(${r() * 180} ${36 + r() * 48} ${78})` }));
  if (["sa", "fit"].includes(d.cat)) for (let i = 0; i < 7; i++) { const x = 32 + r() * 56, y = 36 + r() * 46; svg.append(S("path", { d: `M${x} ${y} q8 -10 16 0 q-8 10 -16 0z`, fill: i % 3 ? "#7fcf8b" : "#5bb06d" })); }
  const g = S("g", { class: "wobble" });
  if (["la", "sg"].includes(d.cat)) {
    g.append(S("path", { d: "M30 66 q30 -34 60 0 z", fill: "#e6a95c" }), S("rect", { x: 30, y: 64, width: 60, height: 10, rx: 5, fill: "#f6d38c" }), S("path", { d: "M34 60 q26 -20 52 0", fill: "none", stroke: "#fff3d6", "stroke-width": 2, "stroke-dasharray": "2 5" }));
  } else {
    const n = d.cat === "gr" ? 1 : 1 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++) {
      const x = 46 + i * 20 + r() * 6, y = 52 + r() * 8, rot = -30 + r() * 60;
      const leg = S("g", { transform: `rotate(${rot} ${x} ${y})` });
      leg.append(S("rect", { x: x + 12, y: y - 2.5, width: 16, height: 5, rx: 2.5, fill: "#fff6e9" }), S("circle", { cx: x + 29, cy: y - 3, r: 3.6, fill: "#fff6e9" }), S("circle", { cx: x + 29, cy: y + 3, r: 3.6, fill: "#fff6e9" }),
        S("ellipse", { cx: x, cy: y, rx: 16, ry: 12, fill: hue }), S("ellipse", { cx: x - 4, cy: y - 4, rx: 6, ry: 3, fill: "#fff", opacity: .35 }));
      if (d.cat === "gr") [-6, 0, 6].forEach(o => leg.append(S("path", { d: `M${x - 10 + o} ${y - 8} l8 16`, stroke: "#7a3e1d", "stroke-width": 2, "stroke-linecap": "round", opacity: .6 })));
      if (d.cat === "fr") for (let k = 0; k < 8; k++) leg.append(S("circle", { cx: x - 12 + r() * 24, cy: y - 8 + r() * 16, r: 1.3, fill: "#a5621a", opacity: .5 }));
      g.append(leg);
    }
  }
  svg.append(g);
  for (let i = 0; i < 5; i++) svg.append(S("circle", { cx: 30 + r() * 60, cy: 30 + r() * 60, r: 1.8, fill: i % 2 ? "#3fa56a" : "#e5604f" }));
  return svg;
}
function lunaSVG(size = 64, talking = false) {
  // Luna: robozinha chef (visor escuro, olhos azuis sorridentes, cabelo loiro, chapéu com coroa dourada)
  const s = S("svg", { viewBox: "0 0 100 100", width: size, height: size, class: "luna" + (talking ? " talk" : ""), "aria-hidden": "true" });
  const f = S("g", { class: "float" });
  f.append(
    S("path", { d: "M24 56 q-6 22 6 34 q4 -10 2 -22z M76 56 q6 22 -6 34 q-4 -10 -2 -22z", fill: "#e8bf72" }),
    S("path", { d: "M27 50 q0 -14 23 -14 q23 0 23 14 q0 8 -4 10 l-38 0 q-4 -2 -4 -10z", fill: "#efcd86" }),
    S("circle", { cx: 50, cy: 60, r: 25, fill: "#f8f8fc", stroke: "#dcd8e6", "stroke-width": 1.5 }),
    S("rect", { x: 31, y: 50, width: 38, height: 22, rx: 11, fill: "#1e2233" }),
    S("path", { class: "eye", d: "M37 63 q5 -7 10 0", fill: "none", stroke: "#5fd4ff", "stroke-width": 3.2, "stroke-linecap": "round" }),
    S("path", { class: "eye", d: "M53 63 q5 -7 10 0", fill: "none", stroke: "#5fd4ff", "stroke-width": 3.2, "stroke-linecap": "round" }),
    S("path", { class: "mouth", d: "M46 68 q4 2.5 8 0", fill: "none", stroke: "#5fd4ff", "stroke-width": 2, "stroke-linecap": "round", opacity: .8 }),
    S("circle", { cx: 33, cy: 74, r: 3.2, fill: "#ff9aa2", opacity: .55 }), S("circle", { cx: 67, cy: 74, r: 3.2, fill: "#ff9aa2", opacity: .55 }),
    S("path", { d: "M30 34 q-8 -16 8 -18 q4 -10 14 -8 q10 -4 16 6 q14 2 8 20z", fill: "#ffffff", stroke: "#e6dfd3", "stroke-width": 1.5 }),
    S("rect", { x: 29, y: 31, width: 42, height: 10, rx: 4, fill: "#ffffff", stroke: "#e6dfd3", "stroke-width": 1.5 }),
    S("path", { d: "M43 39 l0 -6 l3.5 3 l3.5 -4.5 l3.5 4.5 l3.5 -3 l0 6z", fill: "#f4b52a", stroke: "#c98a12", "stroke-width": .8 }),
    S("path", { class: "sparkle", d: "M88 20 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z", fill: "var(--yolk)" }));
  s.append(f); return s;
}
/* cooking scenes for cook mode */
function scene(action) {
  const s = S("svg", { viewBox: "0 0 240 170", class: "scene", "aria-hidden": "true" });
  const steam = () => S("g", { class: "steam", fill: "none", stroke: "var(--muted)", "stroke-width": 4, "stroke-linecap": "round" }, S("path", { d: "M96 52 q-8 -10 0 -20 q8 -10 0 -20" }), S("path", { d: "M120 50 q-8 -10 0 -20 q8 -10 0 -20" }), S("path", { d: "M144 52 q-8 -10 0 -20 q8 -10 0 -20" }));
  const a = norm(action || "");
  if (/(assar|forno|gratin)/.test(a)) {
    s.append(S("rect", { x: 40, y: 30, width: 160, height: 120, rx: 18, fill: "var(--lav)" }), S("rect", { x: 58, y: 58, width: 124, height: 76, rx: 12, fill: "#2b2754" }),
      S("rect", { class: "glow", x: 64, y: 64, width: 112, height: 64, rx: 10, fill: "#ffb347", opacity: .8 }), S("ellipse", { cx: 120, cy: 112, rx: 36, ry: 10, fill: "#e8894a" }),
      S("circle", { cx: 66, cy: 44, r: 5, fill: "var(--yolk)" }), S("circle", { cx: 84, cy: 44, r: 5, fill: "var(--yolk)" }), S("rect", { x: 140, y: 40, width: 46, height: 8, rx: 4, fill: "var(--lav-soft)" }));
  } else if (/(fritar|dourar|grelh|selar|refog|saltear|chapa)/.test(a)) {
    s.append(steam(), S("rect", { x: 178, y: 104, width: 54, height: 12, rx: 6, fill: "#2b2754" }), S("ellipse", { cx: 110, cy: 112, rx: 76, ry: 26, fill: "#2b2754" }), S("ellipse", { cx: 110, cy: 106, rx: 66, ry: 18, fill: "#4a4580" }),
      S("g", { class: "sizzle", fill: "var(--yolk)" }, ...[70, 90, 112, 134, 152].map((x, i) => S("circle", { cx: x, cy: 100 + (i % 2) * 6, r: 3 }))),
      S("ellipse", { class: "wobble", cx: 104, cy: 102, rx: 26, ry: 10, fill: "#e8894a" }), S("ellipse", { class: "wobble", cx: 136, cy: 106, rx: 16, ry: 8, fill: "#f2b134" }));
  } else if (/(cozin|ferv|caldo|panela|pressao|ensop)/.test(a)) {
    s.append(steam(), S("rect", { x: 60, y: 62, width: 120, height: 86, rx: 18, fill: "var(--coral)" }), S("rect", { x: 50, y: 56, width: 140, height: 14, rx: 7, fill: "#2b2754" }),
      S("rect", { x: 36, y: 80, width: 24, height: 10, rx: 5, fill: "#2b2754" }), S("rect", { x: 180, y: 80, width: 24, height: 10, rx: 5, fill: "#2b2754" }), S("path", { class: "glow", d: "M80 156 q10 -14 20 0 q10 -14 20 0 q10 -14 20 0 q10 -14 20 0", fill: "none", stroke: "#ff7a3a", "stroke-width": 5, "stroke-linecap": "round" }));
  } else if (/(cort|pic|fati|desfi|ralar)/.test(a)) {
    s.append(S("rect", { x: 30, y: 100, width: 180, height: 40, rx: 14, fill: "#d9a46a" }), S("rect", { x: 30, y: 100, width: 180, height: 8, rx: 4, fill: "#e8bd86" }),
      ...[70, 96, 122].map(x => S("rect", { x, y: 84, width: 20, height: 18, rx: 5, fill: "#f6c98a" })),
      S("g", { class: "knife" }, S("path", { d: "M150 30 l60 0 l-8 44 l-52 0z", fill: "#dfe3f0" }), S("rect", { x: 196, y: 22, width: 34, height: 14, rx: 6, fill: "#2b2754" })));
  } else if (/(serv|montar|finaliz|decor)/.test(a)) {
    s.append(S("ellipse", { cx: 120, cy: 128, rx: 92, ry: 26, fill: "rgba(43,39,84,.1)" }), S("ellipse", { cx: 120, cy: 118, rx: 86, ry: 30, fill: "var(--plate)", stroke: "var(--plate-rim)", "stroke-width": 4 }),
      S("ellipse", { class: "wobble", cx: 112, cy: 108, rx: 34, ry: 16, fill: "#e8894a" }), S("circle", { cx: 150, cy: 112, r: 8, fill: "#6cc48a" }), S("circle", { cx: 84, cy: 116, r: 6, fill: "#e5604f" }),
      ...[[60, 50], [180, 40], [120, 28]].map(([x, y]) => S("path", { class: "sparkle", d: `M${x} ${y} l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z`, fill: "var(--yolk)" })));
  } else {
    s.append(S("path", { d: "M50 90 h140 q-6 60 -70 60 q-64 0 -70 -60z", fill: "var(--lav)" }), S("ellipse", { cx: 120, cy: 90, rx: 70, ry: 14, fill: "#f6d38c" }),
      S("g", { class: "whisk" }, S("rect", { x: 116, y: 10, width: 8, height: 60, rx: 4, fill: "#2b2754" }), S("path", { d: "M120 70 q-18 30 0 50 q18 -20 0 -50 M120 70 q-8 30 0 50 q8 -20 0 -50", fill: "none", stroke: "#dfe3f0", "stroke-width": 3 })));
  }
  return s;
}

/* ===== storage: viewer's private db + local fallback ===== */
const LS = "chef-luna-es-v2";
const st = { done: [], fav: [], recipes: {}, chat: [], notes: {}, plan: [] };
let dbDoc = null;
try { Object.assign(st, JSON.parse(localStorage.getItem(LS) || "{}")); } catch {}
let saving = false, again = false;
function persist() {
  try { localStorage.setItem(LS, JSON.stringify({ done: st.done, fav: st.fav, recipes: st.recipes, chat: st.chat.slice(-20), notes: st.notes, plan: st.plan, pantry: st.pantry, prefs: st.prefs, shop: st.shop })); } catch { try { st.recipes = {}; localStorage.setItem(LS, JSON.stringify({ done: st.done, fav: st.fav })); } catch {} }
  if (!dbDoc) return; if (saving) { again = true; return; }
  saving = true; dbDoc.set({ done: st.done.slice(), fav: st.fav.slice() }).catch(() => {}).finally(() => { saving = false; if (again) { again = false; persist(); } });
}
async function connectDb() {
  try {
    const [db, u] = await Promise.all([claude.use("db"), claude.use("user")]); const id = u ? await u.id() : null; if (!db || !id) return;
    dbDoc = db.collection("data/users/" + id).doc("progresso");
    const snap = await Promise.race([dbDoc.get(), new Promise((_, r) => setTimeout(() => r(0), 10000))]);
    if (snap.exists) { const v = snap.data(); st.done = [...new Set([...(v.done || []), ...st.done])]; st.fav = [...new Set([...(v.fav || []), ...st.fav])]; }
    persist(); render();
  } catch { dbDoc = null; }
}
const isDone = (id) => st.done.includes(id), isFav = (id) => st.fav.includes(id);
function toggle(list, id) { const i = st[list].indexOf(id); i >= 0 ? st[list].splice(i, 1) : st[list].push(id); persist(); return i < 0; }

/* ===== Claude ===== */
let sample = null, imagesOk = false, dict = null, tts = null;
const ERR = { not_granted: "La IA no tiene permiso en esta página.", rate_limited: "Muchas solicitudes seguidas. Espera un poquito.", image_rejected: "No pude leer esa foto. Prueba con otra en JPG o PNG.", invalid_json: "La respuesta llegó cortada. Inténtalo de nuevo.", refused: "No pude ayudar con eso. Inténtalo de otra forma.", session_expired: "Tu sesión expiró. Recarga la página.", sampling_disabled: "La IA no está disponible ahora.", cancelled: "Cancelado." };
const errMsg = (e) => ERR[e?.code] || "Falló la conexión. Inténtalo de nuevo.";
const recipeKey = (d, p) => (d.id ? d.id : "x:" + d.name) + "@" + p;
const RECIPE_PROMPT = (d, p) => `Você é a Chef Luna, chef de cozinha brasileira especialista em frango, didática e precisa.
Escreva a receita de "${d.name}"${d.keys ? ` (referências: ${d.keys})` : ""}${d.desc ? `. Descrição: ${d.desc}` : ""} para ${p} porções.
Regras: quantidades exatas em medidas caseiras e gramas; passos curtos e claros, um por ação, com tempo, intensidade do fogo ou temperatura do forno e o ponto certo de cada etapa (como saber que ficou pronto). Entre 5 e 10 passos. Use ingredientes fáceis de achar no Brasil.
Em "acao" use só uma destas palavras: cortar, temperar, misturar, refogar, fritar, grelhar, assar, cozinhar, servir.
Responda SOMENTE com JSON:
{"nome":"","descricao":"1 frase apetitosa","porcoes":${p},"tempo_total_min":0,"dificuldade":"Fácil|Médio|Desafio","ingredientes":[{"item":"","quantidade":""}],"passos":[{"titulo":"curto","instrucao":"","tempo_min":0,"acao":""}],"dicas":["",""],"harmoniza":"acompanhamento sugerido","busca_video":"termo curto para buscar vídeo"}`;

/* ===== router ===== */
let view = "inicio", cur = null, filter = "todos", query = "", portions = 4;
function go(v, d) { stopVoice(); view = v; if (d !== undefined) cur = d; render(); window.scrollTo(0, 0); }
document.querySelectorAll("#tabs button").forEach(b => b.addEventListener("click", () => go(b.dataset.v)));
function render() {
  document.querySelectorAll("#tabs button").forEach(b => b.dataset.v === view || (view === "prato" && b.dataset.v === "explorar") ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  const app = $("#app"); app.replaceChildren();
  const v = { inicio: vHome, explorar: vExplore, prato: vDish, foto: vPhoto, luna: vLuna, meus: vMine, despensa: vPantry, compras: vShopping }[view]();
  v.classList.add("view"); app.append(v);
}
const topbar = () => h("div", { class: "top" }, h("div", { class: "brand" }, lunaSVG(42), h("b", {}, "Chef Luna")), h("span", { class: "pill", title: "Platos que ya hiciste" }, "🍗 ", `${st.done.length}/${DISHES.length || 300}`));
let dishCard = (d) => h("button", { class: "dish", onclick: () => go("prato", d) },
  h("div", { class: "art", style: `background:color-mix(in srgb, ${CAT[d.cat][1]} 22%, var(--surface))` }, dishArt(d)),
  (st.notes[d.id]?.stars ? h("span", { class: "badge", style: "left:14px;right:auto;background:var(--yolk);color:#3b2a00" }, "★" + st.notes[d.id].stars) : null), isDone(d.id) ? h("span", { class: "badge" }, "hecho") : null,
  h("span", { class: "no" }, "#" + String(d.id).padStart(3, "0")),
  h("span", { class: "nm" }, d.name), h("span", { class: "meta" }, `${d.min} min · ${DIF[d.dif]}`));

/* ===== home ===== */
const GREETS = ["¡Hola! Soy Luna. Muéstrame una foto del plato o cuéntame qué quieres comer y te enseño a prepararlo.", "¿Qué tal pollo hoy? Tengo 300 recetas esperándote.", "¿Cocinamos? Háblame por voz o toma una foto del plato."];
function vHome() {
  const today = DISHES.length ? DISHES[(new Date().getDate() * 37 + new Date().getMonth() * 11) % DISHES.length] : null;
  const suggestions = DISHES.length ? [5, 61, 179, 221, 280, 128].map(i => DISHES[(i + new Date().getDate()) % DISHES.length]) : [];
  const ic = (bg, color, path) => h("span", { class: "ic", style: `background:${bg};color:${color}` }, (() => { const s = S("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2.2, "stroke-linecap": "round", "stroke-linejoin": "round" }); s.innerHTML = path; return s; })());
  return h("div", { class: "stack" }, topbar(),
 h("section", { class: "hero" }, lunaSVG(96, true), h("div", { class: "bubble" }, (userName() ? TL.hello(userName().split(" ")[0]) + " " : "") + GREETS[new Date().getDate() % GREETS.length])),
    h("div", { class: "actions" },
      h("button", { class: "act", onclick: () => go("foto") }, ic("var(--lav-soft)", "var(--lav)", '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'), "Foto del plato"),
      h("button", { class: "act", onclick: () => { go("luna"); setTimeout(() => $("#mic")?.click(), 50); } }, ic("var(--yolk-soft)", "#b07a00", '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'), "Hablar con Luna"),
      h("button", { class: "act", onclick: () => go("explorar") }, ic("var(--mint-soft)", "var(--mint)", '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>'), "Ver 300 platos")), pantryCta(),
    today ? h("section", { class: "card stack" }, h("div", { class: "row between" }, h("h2", {}, "Plato del día"), h("span", { class: "tag y" }, CAT[today.cat][0])),
      h("button", { class: "row", style: "background:transparent;padding:0;color:var(--ink);text-align:left;flex-wrap:nowrap", onclick: () => go("prato", today) }, dishArt(today, 96), h("div", { class: "stack", style: "gap:4px" }, h("h3", {}, today.name), h("span", { class: "muted small" }, `${today.min} min · ${DIF[today.dif]}`), h("span", { style: "color:var(--lav);font-weight:800" }, "Cocinar ahora →")))) : null,
    h("section", { class: "stack" }, h("div", { class: "row between" }, h("h2", {}, "Sugerencias de Luna"), h("button", { class: "plain", onclick: () => go("explorar") }, "Ver todos")), h("div", { class: "grid" }, suggestions.map(dishCard))),
    h("section", { class: "card stack" }, h("div", { class: "row between" }, h("h3", {}, "Tu reto de los 300 pollos"), h("b", {}, Math.round(st.done.length / 3) + "%")), h("div", { class: "prog" }, h("i", { style: `width:${st.done.length / (DISHES.length || 300) * 100}%` })), h("p", { class: "muted small" }, st.done.length ? `Ya hiciste ${st.done.length} platos. Te faltan ${(DISHES.length || 300) - st.done.length}.` : "Marca “Ya lo hice” en cada receta que prepares y sigue tu avance aquí.")));
}

/* ===== explore ===== */
function vExplore() {
  const grid = h("div", { class: "grid" });
  const count = h("p", { class: "muted small" });
  const paint = () => {
    const q = norm(query.trim());
    const list = DISHES.filter(d => (filter === "todos" || (filter === "rapidos" ? d.min <= 30 : filter === "feitos" ? isDone(d.id) : filter === "fav" ? isFav(d.id) : d.cat === filter)) && (!q || norm(d.name + " " + d.keys + " " + CAT[d.cat][0]).includes(q)));
    grid.replaceChildren(...list.slice(0, 120).map(dishCard));
    count.textContent = list.length ? `${list.length} platos${list.length > 120 ? " (mostrando 120; afina la búsqueda)" : ""}` : "No encontré ningún plato. Pregúntale a Luna: ella crea una receta desde cero.";
  };
  const search = h("input", { id: "busca", type: "search", placeholder: "Buscar: cremoso, freidora de aire, maíz, coreano…", value: query, oninput: (e) => { query = e.target.value; paint(); } });
  const chips = h("div", { class: "chips", role: "group", "aria-label": "Categorías" }, [["todos", "Todos"], ["rapidos", T2.quick], ["fav", "♥ Favoritos"], ["feitos", "✓ Ya lo hice"], ...Object.entries(CAT).map(([k, v]) => [k, v[0]])].map(([k, l]) => h("button", { class: "chip", "aria-pressed": String(filter === k), onclick: (e) => { filter = k; chips.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", "false")); e.currentTarget.setAttribute("aria-pressed", "true"); paint(); } }, l)));
  paint();
  return h("div", { class: "stack" }, topbar(), h("div", { class: "row between" }, h("h1", {}, "300 formas de cocinar pollo"), surpriseBtn()), search, chips, count, grid);
}

/* ===== dish ===== */
function vDish() {
  const d = cur; if (!d) return vExplore();
  const key = recipeKey(d, 4);
  const body = h("div", { class: "stack" });
  const status = h("p", { class: "status", role: "status" });
  const fav = h("button", { "aria-pressed": String(isFav(d.id)), onclick: (e) => { const on = toggle("fav", d.id); e.currentTarget.textContent = on ? "♥ Favorito" : "♡ Favorito"; e.currentTarget.setAttribute("aria-pressed", String(on)); toast(on ? "Guardado en favoritos" : "Quitado de favoritos"); } }, isFav(d.id) ? "♥ Favorito" : "♡ Favorito");
  const done = h("button", { class: isDone(d.id) ? "" : "yolk", onclick: (e) => { const on = toggle("done", d.id); if (on) { confetti(); toast(`¡Bien! ${st.done.length} de ${DISHES.length} platos hechos`); } e.currentTarget.textContent = on ? "✓ Ya lo hice" : "Marcar como hecho"; e.currentTarget.className = on ? "" : "yolk"; } }, isDone(d.id) ? "✓ Ya lo hice" : "Marcar como hecho");
  const portionCtl = portionStepper();
  const paintRecipe = (r) => {
    if (adaptHook(d, r, paintRecipe)) return;
    body.replaceChildren(adaptCard(d, r, paintRecipe));
    const ings = h("ul", { class: "ing" }, (r.ingredientes || []).map((it, i) => { const id = "ing-" + i; const li = h("li", {}, h("input", { type: "checkbox", id, onchange: (e) => li.classList.toggle("got", e.target.checked) }), h("label", { for: id }, String(it.item || "")), h("span", { class: "q" }, scaleQty(it.quantidade, portions / 4))); li.append(swapBtn(d, it, li)); return li; }));
    const steps = h("ol", { class: "steps" }, (r.passos || []).map((p, i) => h("li", {}, h("span", { class: "n" }, i + 1), h("div", {}, h("h3", {}, String(p.titulo || "")), h("p", {}, String(p.instrucao || "")), num(p.tempo_min) ? h("span", { class: "tag y", style: "display:inline-block;margin-top:6px" }, "⏱ " + num(p.tempo_min) + " min") : null))));
    const yt = "https://www.youtube.com/results?search_query=" + encodeURIComponent(r.busca_video || ("receita " + d.name));
    body.append(
      r.descricao ? h("p", { style: "font-weight:600" }, String(r.descricao)) : null,
      h("button", { class: "primary big", onclick: () => cookMode(d, r) }, "▶  Modo cocina con Luna"),
      h("p", { class: "muted small", style: "text-align:center;margin-top:-6px" }, "Paso a paso animado, narrado y con temporizador. O", h("a", { href: yt, target: "_blank", rel: "noopener" }, "mira videos en YouTube"), "."),
      h("section", { class: "card stack" }, h("div", { class: "row between" }, h("h2", {}, "Ingredientes"), h("span", { class: "muted small" }, `${portions} porciones`)), ings),
      shareBtn(d, r), ...proBlocks(r), h("section", { class: "card stack" }, h("h2", {}, "Paso a paso"), steps),
      (r.dicas || []).length || r.harmoniza ? h("section", { class: "card stack", style: "background:var(--yolk-soft)" }, h("div", { class: "row", style: "flex-wrap:nowrap" }, lunaSVG(48), h("h2", {}, "Consejos de Luna")), h("ul", { style: "margin:0;padding-left:20px" }, (r.dicas || []).map(x => h("li", {}, String(x))), r.harmoniza ? h("li", {}, "Sirve con: " + r.harmoniza) : null)) : null);
  };
  const load = async (fresh) => {
    const cached = st.recipes[key];
    if (cached && !fresh) return paintRecipe(cached);
    body.replaceChildren(h("div", { class: "card stack" }, h("div", { class: "stir" }, (() => { const s = S("svg", { viewBox: "0 0 56 56" }); s.append(S("path", { d: "M6 26 h44 q-2 24 -22 24 q-20 0 -22 -24z", fill: "var(--lav)" }), S("g", { class: "spoon" }, S("rect", { x: 26, y: 4, width: 4, height: 28, rx: 2, fill: "var(--yolk)" }))); return s; })(), loadingLine("Luna está escribiendo la receta…")), ...[90, 70, 85, 60].map(w => h("div", { class: "skel", style: `width:${w}%` }))));
    if (!sample) { body.replaceChildren(h("p", { class: "card" }, "No pude conectar con el servidor de Luna.")); return; }
    try {
      const r = await ai("recipe", { id: d.id || 0, name: d.name, keys: d.keys || "", desc: d.desc || "", portions: 4, fresh: !!fresh });
      if (!r || !Array.isArray(r.passos)) throw { code: "invalid_json" };
      st.recipes[key] = r; const keys = Object.keys(st.recipes); if (keys.length > 40) delete st.recipes[keys[0]]; persist();
      if (cur === d && view === "prato") paintRecipe(r);
    } catch (e) { if (cur === d && view === "prato") body.replaceChildren(h("div", { class: "card stack" }, h("p", { class: "status err" }, errMsg(e)), h("button", { onclick: () => load(true) }, "Intentar de nuevo"))); }
  };
  const hero = h("div", { class: "dhero", style: `background:radial-gradient(circle at 50% 40%, color-mix(in srgb, ${CAT[d.cat]?.[1] || "#f2b134"} 60%, var(--surface)), color-mix(in srgb, ${CAT[d.cat]?.[1] || "#f2b134"} 22%, var(--surface)))` }, dishArt(d, 220));
  const view_ = h("div", { class: "stack" },
    h("div", { class: "row between" }, h("button", { class: "plain", onclick: () => go(d.id ? "explorar" : "luna") }, "← Volver"), d.id ? h("span", { class: "muted small" }, "#" + String(d.id).padStart(3, "0") + " de " + DISHES.length) : h("span", { class: "tag m" }, "Creación de Luna")),
    hero, h("h1", {}, d.name), statTiles(d),
    h("div", { class: "tags" }, d.cat ? h("span", { class: "tag" }, CAT[d.cat][0]) : null, d.min ? h("span", { class: "tag y" }, "⏱ " + d.min + " min") : null, d.dif ? h("span", { class: "tag m" }, DIF[d.dif]) : null),
    d.id ? h("div", { class: "row" }, done, fav) : null,
    portionCtl, status, body, notesBox(d),
    h("button", { class: "plain", onclick: () => load(true) }, "↻ Pedir otra versión de la receta"));
  setTimeout(() => load(false), 0);
  return view_;
}

/* ===== cook mode ===== */
let narr = false, timerI = null;
function stopVoice() { try { tts?.stop(); } catch {} toBackground(); }
let audioCtx; function beep() { try { audioCtx = audioCtx || new AudioContext(); [0, .25, .5].forEach(t => { const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.frequency.value = 880; g.gain.value = .15; o.connect(g).connect(audioCtx.destination); o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + .15); }); navigator.vibrate?.(400); } catch {} }
function cookMode(d, r) { __cook = { d, r };
  const steps = r.passos || []; let i = 0;
  const wrap = h("div", { class: "cook", role: "dialog", "aria-modal": "true", "aria-label": "Modo cocina" });
  const close = () => { stopVoice(); wrap.remove(); document.removeEventListener("keydown", key); };
  const key = (e) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") show(i + 1); if (e.key === "ArrowLeft") show(i - 1); };
  document.addEventListener("keydown", key);
  const inner = h("div", { class: "in" }); wrap.append(inner); document.body.append(wrap);
  function show(n) {
    if (n < 0) return; toBackground();
    if (n >= steps.length) { finish(); return; }
    i = n; const p = steps[i], luna = lunaSVG(58, narr);
    let left = Math.round(num(p.tempo_min) * 60), running = false;
    const tb = h("b", {}, fmtT(left)); const tbox = h("div", { class: "timer" });
    const tbtn = h("button", { class: "yolk", onclick: () => { if (left <= 0) { left = Math.round(num(p.tempo_min) * 60); tbox.classList.remove("done"); } running = !running; tbtn.textContent = running ? "Pausar" : "Continuar"; clearInterval(timerI); __run = null; if (running) timerI = setInterval(() => { left--; __run = left > 0 ? { title: String(p.titulo || ""), left } : null; tb.textContent = fmtT(Math.max(0, left)); if (left <= 0) { clearInterval(timerI); __run = null; running = false; tbox.classList.add("done"); tbtn.textContent = "Reiniciar"; beep(); toast("¡Tiempo! Revisa el punto y sigue con el siguiente paso."); } }, 1000); } }, "Iniciar temporizador");
    tbox.append(h("span", { style: "font-size:24px" }, "⏱"), tb, tbtn);
    const narrBtn = tts ? h("button", { "aria-pressed": String(narr), onclick: () => { narr = !narr; if (!narr) tts.stop(); show(i); } }, narr ? "🔊 Narración activada" : "🔈 Narrar pasos") : null;
    inner.replaceChildren(
      h("div", { class: "row between" }, h("button", { class: "plain", onclick: close }, "✕ Salir"), h("b", {}, `Paso ${i + 1} de ${steps.length}`), narrBtn),
      h("div", { class: "bar" }, h("i", { style: `width:${(i + 1) / steps.length * 100}%` })),
      h("div", { class: "stage" }, scene(p.acao || p.titulo), h("div", { class: "lunamini" }, luna)),
      h("div", { class: "stepcard stack", style: "gap:8px" }, h("h2", {}, String(p.titulo || "")), h("p", {}, String(p.instrucao || ""))),
      num(p.tempo_min) ? tbox : null,
      h("div", { class: "nav2" }, h("button", { disabled: i === 0, onclick: () => show(i - 1) }, "← Volver"), h("button", { class: "primary", onclick: () => show(i + 1) }, i === steps.length - 1 ? "¡Terminé! 🎉" : "Siguiente paso →")));
    if (narr && tts) { luna.classList.add("talk"); tts.speak(`Paso ${i + 1}. ${p.titulo}. ${p.instrucao}`.slice(0, 1900), { language: "es", voice: "airy" }).catch(() => {}).finally(() => luna.classList.remove("talk")); }
  }
  function finish() {
    stopVoice();
    inner.replaceChildren(h("div", { class: "stack", style: "align-items:center;text-align:center;margin:auto 0" }, lunaSVG(140, true), h("h1", {}, "¡Quedó precioso!"), h("p", { class: "muted" }, `Terminaste ${d.name}. ¡Buen provecho!`),
      d.id && !isDone(d.id) ? h("button", { class: "yolk big", onclick: () => { toggle("done", d.id); confetti(); toast(`${st.done.length} de ${DISHES.length} platos hechos`); close(); render(); } }, "Marcar como hecho") : null,
      h("button", { class: "big", onclick: () => { close(); render(); } }, "Volver a la receta")));
    if (d.id && !isDone(d.id)) confetti();
  }
  show(0);
}
const fmtT = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/* ===== photo ===== */
const ph = { file: null, url: null, busy: false, result: null };
const PHOTO_PROMPT = () => `Você é a Chef Luna. Olhe a FOTO anexada. Diga se há frango no prato e qual prato é.
Compare com o catálogo abaixo (id|nome|palavras-chave) e escolha o mais parecido. Se nenhum servir bem, deixe "id" null e dê o nome do prato que você vê em "nome_visto".
Responda SOMENTE com JSON: {"tem_comida":true,"tem_frango":true,"id":null,"nome_visto":"","confianca":0-100,"alternativas":[ids, até 3],"o_que_vejo":"1 frase descrevendo ingredientes visíveis"}
CATÁLOGO:
${catalogForPrompt()}`;
function vPhoto() {
  const status = h("p", { class: "status", role: "status" });
  const setS = (m, e) => { status.textContent = m || ""; status.classList.toggle("err", !!e); };
  const pick = (f) => { if (!f || !f.type.startsWith("image/")) return setS("Elige una imagen.", true); if (ph.url) URL.revokeObjectURL(ph.url); ph.file = f; ph.url = URL.createObjectURL(f); ph.result = null; render(); };
  const drop = h("label", { class: "drop", ondragover: (e) => e.preventDefault(), ondrop: (e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); } },
    ph.url ? h("img", { src: ph.url, alt: "Foto del plato" }) : h("div", { class: "stack", style: "align-items:center;gap:6px;padding:16px" }, lunaSVG(90), h("h2", {}, "Toma una foto del plato"), h("span", { class: "muted small" }, "o elige de la galería")),
    ph.busy ? h("span", { class: "scanline" }) : null,
    h("input", { type: "file", accept: "image/*", capture: "environment", "aria-label": "Foto del plato", onchange: (e) => pick(e.target.files[0]) }));
  const goBtn = h("button", { class: "primary big", disabled: !ph.file || ph.busy, onclick: async () => {
    if (!sample) return setS("No pude conectar con el servidor de Luna.", true);
    if (!imagesOk) return setS("Aquí no se pueden enviar fotos. Descríbele el plato a Luna.", true);
    ph.busy = true; render();
    try { ph.result = await ai("photo", { image: await toDataURL(ph.file) }); }
    catch (e) { ph.result = { erro: errMsg(e) }; }
    finally { ph.busy = false; if (view === "foto") render(); }
  } }, ph.busy ? "Luna está mirando…" : "Descubrir el plato");
  const out = h("div", { class: "stack" });
  const r = ph.result;
  if (r?.erro) setS(r.erro, true);
  else if (r) {
    if (r.tem_comida === false) out.append(h("div", { class: "card" }, "No encontré comida en esa foto. Inténtalo de nuevo con el plato bien visible."));
    else {
      const main = byId(r.id);
      const custom = !main && r.nome_visto ? { name: String(r.nome_visto), desc: String(r.o_que_vejo || ""), cat: "br", min: 0, dif: 0 } : null;
      const hit = main || custom;
      out.append(h("section", { class: "card stack" },
        h("div", { class: "row", style: "flex-wrap:nowrap;align-items:flex-start" }, lunaSVG(54, true), h("div", { class: "bubble", style: "box-shadow:none;background:var(--lav-soft)" },
          r.tem_frango === false ? "Mmm, no vi pollo aquí, pero mira lo que encontré: " : "¡Lo encontré! ", hit ? `Parece ${hit.name}` : "No lo reconocí con seguridad.", r.confianca ? ` (${num(r.confianca)}% de certeza).` : ".", r.o_que_vejo ? " " + r.o_que_vejo : "")),
        hit ? h("button", { class: "primary big", onclick: () => go("prato", hit) }, "Ver cómo hacerlo →") : null,
        (r.alternativas || []).map(byId).filter(x => x && x !== main).length ? h("div", { class: "stack", style: "gap:8px" }, h("h3", {}, "También puede ser"), h("div", { class: "grid" }, (r.alternativas || []).map(byId).filter(x => x && x !== main).slice(0, 3).map(dishCard))) : null));
    }
  }
  return h("div", { class: "stack" }, topbar(), h("h1", {}, "¿Qué plato es este?"), drop, goBtn, status, out,
    !sample ? h("p", { class: "muted small" }, "A análise de fotos funciona com o app aberto no Claude.") : null);
}

/* ===== chat with Luna (text + voice) ===== */
const CHAT_RULES = () => `Você é a Chef Luna, chef de cozinha brasileira simpática, especialista em pratos de frango. Fale em português do Brasil, curto e caloroso (no máximo 3 frases).
O usuário descreve o que quer comer, um prato cujo nome não lembra, ingredientes que tem em casa, ou faz dúvidas de cozinha.
Use o catálogo de 300 pratos abaixo (id|nome|palavras-chave). Indique até 4 ids que combinam. Se o usuário descreve um prato e você sabe qual é, diga o nome.
Se nada do catálogo servir, crie um prato novo em "criacao" (nome e descrição curta).
Responda SOMENTE com JSON: {"resposta":"","pratos":[ids],"criacao":null}
CATÁLOGO:
${catalogForPrompt()}`;
const IDEAS = ["Quiero algo cremoso con maíz", "Tengo pollo, papa y queso", "Un plato rápido de 20 minutos", "Ese pollo frito coreano picante", "Algo ligero para la dieta", "Plato especial para visitas"];
let chatBusy = false, dictUI = null;
function vLuna() {
  const list = h("div", { class: "chat", "aria-live": "polite" });
  const paint = () => {
    list.replaceChildren(h("div", { class: "msg her" }, "Cuéntame qué quieres comer, como te salga. Yo descubro el plato y te enseño el paso a paso."));
    st.chat.forEach(m => {
      if (m.role === "user") return list.append(h("div", { class: "msg me" }, m.content));
      const box = h("div", { class: "msg her" }, m.resposta || "");
      const sugs = (m.pratos || []).map(byId).filter(Boolean);
      if (sugs.length || m.criacao) box.append(h("div", { class: "sugs" }, sugs.map(d => h("button", { class: "sug", onclick: () => go("prato", d) }, dishArt(d, 44), h("span", {}, d.name))),
        m.criacao?.nome ? h("button", { class: "sug", style: "background:var(--yolk-soft)", onclick: () => go("prato", { name: String(m.criacao.nome), desc: String(m.criacao.descricao || ""), cat: "br", min: 0, dif: 0, id: 0 }) }, lunaSVG(44), h("span", {}, "Creación de Luna: " + m.criacao.nome)) : null));
      list.append(box);
    });
    if (chatBusy) list.append(h("div", { class: "msg her" }, h("span", { class: "skel", style: "display:inline-block;width:80px" })));
  };
  const ta = h("textarea", { id: "chat-in", rows: 1, placeholder: "Ej.: pollo con salsa de naranja que comí en un restaurante…" });
  const send = async (text) => {
    text = String(text || ta.value).trim(); if (!text || chatBusy) return;
    if (!sample) { toast("No pude conectar con el servidor de Luna."); return; }
    ta.value = ""; st.chat.push({ role: "user", content: text.slice(0, 500) }); chatBusy = true; paint(); list.lastChild.scrollIntoView({ behavior: "smooth", block: "end" });
    const turns = [{ role: "user", content: CHAT_RULES() }];
    st.chat.slice(-10).forEach(m => turns.push(m.role === "user" ? { role: "user", content: m.content } : { role: "assistant", content: JSON.stringify({ resposta: m.resposta, pratos: m.pratos, criacao: m.criacao }) }));
    try { const r = await ai("chat", { history: st.chat.slice(-10) }); st.chat.push({ role: "luna", resposta: String(r?.resposta || ""), pratos: (r?.pratos || []).map(num).filter(Boolean).slice(0, 4), criacao: r?.criacao || null }); if (narr && tts && r?.resposta) tts.speak(String(r.resposta), { language: "es", voice: "airy" }).catch(() => {}); }
    catch (e) { st.chat.push({ role: "luna", resposta: errMsg(e), pratos: [] }); }
    chatBusy = false; persist(); if (view === "luna") { paint(); list.lastChild.scrollIntoView({ behavior: "smooth", block: "end" }); }
  };
  const mic = h("button", { id: "mic", class: "mic", "aria-label": "Hablar con Luna", hidden: !dict }, (() => { const s = S("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2.2, "stroke-linecap": "round" }); s.innerHTML = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'; return s; })());
  let listening = false, base = "";
  mic.addEventListener("click", () => {
    if (!dict) return;
    if (listening) { dict.stop().catch(() => {}); return; }
    base = ta.value ? ta.value.trim() + " " : "";
    dict.start().catch(e => { if (e?.code === "not_granted") { mic.hidden = true; toast("Micrófono no permitido. Puedes escribir."); } });
  });
  dictUI = {
    partial: (text) => { ta.value = base + text; },
    final: (text) => { base += text + " "; ta.value = base; },
    state: (state) => { const was = listening; listening = state === "listening"; mic.classList.toggle("on", listening); mic.setAttribute("aria-label", listening ? "Dejar de escuchar" : "Hablar con Luna"); if (was && state === "idle" && ta.value.trim()) send(); }
  };
  ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
  paint();
  return h("div", { class: "stack" }, topbar(),
    h("div", { class: "row between" }, h("h1", {}, "Habla con Luna"), st.chat.length ? h("button", { class: "plain", onclick: () => { st.chat = []; persist(); render(); } }, "Nueva conversación") : null),
    !st.chat.length ? h("div", { class: "ideas" }, IDEAS.map(t => h("button", { class: "chip", onclick: () => send(t) }, t))) : null,
    list,
    h("div", { class: "composer" }, ta, mic, h("button", { class: "primary", style: "height:52px", onclick: () => send() }, "Enviar")),
    tts ? h("label", { class: "row small muted", style: "font-weight:700" }, h("input", { type: "checkbox", id: "narr", style: "width:20px;height:20px", checked: narr, onchange: (e) => { narr = e.target.checked; } }), "Luna responde en voz alta") : null,
    !dict ? h("p", { class: "muted small" }, "El micrófono funciona en Chrome y Safari. Aquí, escribe tu mensaje.") : null);
}

/* ===== mine ===== */
function vMine() {
  const favs = st.fav.map(byId).filter(Boolean), done = st.done.map(byId).filter(Boolean);
  const byCat = Object.keys(CAT).map(k => [k, DISHES.filter(d => d.cat === k).length, done.filter(d => d.cat === k).length]);
  return h("div", { class: "stack" }, topbar(), h("div", { class: "row between" }, h("h1", {}, "Mi cuaderno"), installBtn()), accountCard(), levelCard(), prefsCard(), planSection(),
    h("section", { class: "card stack" }, h("div", { class: "row between" }, h("h2", {}, "Reto de los 300"), h("b", { style: "font-family:var(--display);font-size:24px" }, `${done.length}/${DISHES.length}`)), h("div", { class: "prog" }, h("i", { style: `width:${done.length / (DISHES.length || 300) * 100}%` })),
      h("div", { class: "stack", style: "gap:8px" }, byCat.map(([k, tot, got]) => h("div", { class: "row between small", style: "flex-wrap:nowrap" }, h("span", { style: "font-weight:700" }, CAT[k][0]), h("span", { class: "muted", style: "font-variant-numeric:tabular-nums" }, `${got}/${tot}`))))),
    h("section", { class: "stack" }, h("h2", {}, "Favoritos"), favs.length ? h("div", { class: "grid" }, favs.map(dishCard)) : h("p", { class: "muted" }, "Toca ♡ Favorito en las recetas que te encanten.")),
    h("section", { class: "stack" }, h("h2", {}, "Ya lo hice"), done.length ? h("div", { class: "grid" }, done.slice().reverse().map(dishCard)) : h("p", { class: "muted" }, "Los platos que marques como hechos aparecen aquí.")),
    h("p", { class: "muted small" }, dbDoc ? "Tu progreso se guarda en tu cuenta y solo tú lo ves." : "Tu progreso se guarda en este dispositivo."));
}

/* ===== versão independente: IA pelo servidor, voz do navegador ===== */
const LANG = /^es/i.test(navigator.language || "") ? navigator.language : "es-ES";
async function ai(kind, payload) {
  let r;
  try { r = await fetch("/api/luna", { method: "POST", headers: { "content-type": "application/json", "x-luna-key": getKey() }, credentials: "same-origin", body: JSON.stringify({ kind, ...payload }) }); }
  catch { throw { code: "upstream_error" }; }
  const j = await r.json().catch(() => ({ code: "upstream_error" }));
  if (!r.ok) { if (j && j.login) window.__needLogin = true; throw j; }
  return j;
}
function toDataURL(file) {
  return new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => { const s = Math.min(1, 1280 / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL("image/jpeg", 0.85)); };
    img.onerror = () => { URL.revokeObjectURL(u); rej({ code: "image_rejected" }); };
    img.src = u;
  });
}
function webDictation() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  let rec = null; const cb = { p: () => {}, f: () => {}, s: () => {} };
  return {
    onPartial: (f) => { cb.p = f; }, onFinal: (f) => { cb.f = f; }, onState: (f) => { cb.s = f; },
    start() {
      return new Promise((resolve, reject) => {
        rec = new SR(); rec.lang = LANG; rec.interimResults = true; rec.continuous = false;
        rec.onstart = () => { cb.s({ state: "listening" }); resolve(); };
        rec.onresult = (e) => { let interim = ""; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) cb.f({ text: t.trim() }); else interim += t; } if (interim) cb.p({ text: interim }); };
        rec.onerror = (e) => { if (e.error === "not-allowed" || e.error === "service-not-allowed") reject({ code: "not_granted" }); };
        rec.onend = () => cb.s({ state: "idle", reason: "stopped" });
        try { rec.start(); } catch { reject({ code: "dismissed" }); }
      });
    },
    stop() { rec?.stop(); return Promise.resolve(); }
  };
}
function webTTS() {
  if (!("speechSynthesis" in window)) return null;
  return {
    speak(text) { return new Promise((res) => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = LANG; const v = speechSynthesis.getVoices().find(v => v.lang.replace("_", "-").startsWith("es")); if (v) u.voice = v; u.onend = u.onerror = () => res(); speechSynthesis.speak(u); }); },
    stop() { speechSynthesis.cancel(); }
  };
}

/* ===== recursos profissionais: acesso, compartilhar, tela ligada, offline ===== */
const I18N = {
  pt: {
    err: { access: "Código de acesso inválido.", config: "O servidor está sem a chave da IA configurada.", budget: "A Luna atingiu o limite de hoje. Volte amanhã.", offline: "Você está sem internet. O catálogo funciona; a Luna precisa de conexão.", image_rejected: "Use uma foto JPG, PNG ou WebP de até 4 MB.", invalid_request: "Pedido inválido. Recarregue a página." },
    accessTitle: "Bem-vinda à cozinha da Luna", accessText: "Digite o código de acesso que você recebeu na compra.", accessPh: "Seu código", accessBtn: "Entrar", accessChecking: "Conferindo…",
    share: "Compartilhar lista de compras", copied: "Lista copiada", shopping: "Lista de compras", screenOn: "Tela ficará ligada enquanto você cozinha.",
    offline: "Sem internet", online: "Conectado de novo", update: "Nova versão da Luna disponível", reload: "Atualizar",
  },
  es: {
    err: { access: "Código de acceso inválido.", locked: "Demasiados intentos fallidos. Espera 15 minutos y vuelve a intentarlo.", config: "El servidor no tiene la clave de la IA configurada.", budget: "Luna alcanzó el límite de hoy. Vuelve mañana.", offline: "No tienes internet. El catálogo funciona; Luna necesita conexión.", image_rejected: "Usa una foto JPG, PNG o WebP de hasta 4 MB.", invalid_request: "Solicitud inválida. Recarga la página." },
    accessTitle: "Bienvenida a la cocina de Luna", accessText: "Escribe el código de acceso que recibiste con tu compra.", accessPh: "Tu código", accessBtn: "Entrar", accessChecking: "Verificando…",
    share: "Compartir lista de compras", copied: "Lista copiada", shopping: "Lista de compras", screenOn: "La pantalla quedará encendida mientras cocinas.",
    offline: "Sin internet", online: "Conectado de nuevo", update: "Nueva versión de Luna disponible", reload: "Actualizar",
  },
};
const T = I18N[(document.documentElement.lang || "pt").slice(0, 2)] || I18N.pt;
Object.assign(ERR, T.err);
const KEY_LS = "chef-luna-key";
const getKey = () => { try { return localStorage.getItem(KEY_LS) || ""; } catch { return ""; } };
const setKey = (k) => { try { k ? localStorage.setItem(KEY_LS, k) : localStorage.removeItem(KEY_LS); } catch {} };

function showAccess(message) {
  if ($("#access")) return;
  const input = h("input", { id: "access-code", autocomplete: "one-time-code", placeholder: T.accessPh, maxlength: 100 });
  const status = h("p", { class: "status err", role: "alert" }, message || "");
  const btn = h("button", { class: "primary big", type: "submit" }, T.accessBtn);
  const box = h("div", { id: "access", class: "cook", role: "dialog", "aria-modal": "true", "aria-labelledby": "access-title" },
    h("form", { class: "in", style: "justify-content:center;align-items:center;text-align:center", onsubmit: async (e) => {
      e.preventDefault(); const code = input.value.trim(); if (!code) return;
      btn.disabled = true; btn.textContent = T.accessChecking; setKey(code);
      try { await ai("ping", {}); box.remove(); toast("✓"); }
      catch (err) { status.textContent = errMsg(err); btn.disabled = false; btn.textContent = T.accessBtn; }
    } }, lunaSVG(130, true), h("h1", { id: "access-title" }, T.accessTitle), h("p", { class: "muted" }, T.accessText), input, btn, status));
  document.body.append(box); setTimeout(() => input.focus(), 50);
}

const _ai = ai;
ai = async function (kind, payload) {
  if (!navigator.onLine) throw { code: "offline" };
  try { return await _ai(kind, payload); }
  catch (e) { if (e?.code === "access" && kind !== "ping") { setKey(""); showAccess(T.err.access); } throw e; }
};

function shareBtn(d, r) {
  const text = `${T.shopping} — ${d.name}\n` + (r.ingredientes || []).map(i => `• ${i.item}${i.quantidade ? ` (${i.quantidade})` : ""}`).join("\n");
  return h("button", { onclick: async () => {
    try { if (navigator.share) { await navigator.share({ title: d.name, text }); return; } } catch (e) { if (e?.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(text); toast(T.copied); } catch { toast(text.slice(0, 120)); }
  } }, "🛒 " + T.share);
}

let wakeLock = null;
async function keepAwake(on) {
  try { if (on && "wakeLock" in navigator) { wakeLock = await navigator.wakeLock.request("screen"); } else { await wakeLock?.release(); wakeLock = null; } } catch {}
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && $(".cook[aria-label]") && !wakeLock) keepAwake(true); });
new MutationObserver(() => {
  const cooking = !!document.querySelector('.cook[aria-label]:not(#access)');
  if (cooking && !wakeLock) { keepAwake(true); document.querySelector(".cook .primary")?.focus(); }
  if (!cooking && wakeLock) keepAwake(false);
}).observe(document.body, { childList: true });

addEventListener("offline", () => toast(T.offline));
addEventListener("online", () => toast(T.online));

if (false && "serviceWorker" in navigator && location.protocol === "https:" || location.hostname === "localhost") {
  navigator.serviceWorker?.register("sw.js").then(reg => {
    reg.addEventListener("updatefound", () => {
      const nw = reg.installing; nw?.addEventListener("statechange", () => {
        if (nw.state === "installed" && navigator.serviceWorker.controller) {
          const bar = h("div", { class: "toast", role: "status" }, T.update + " ", h("button", { class: "yolk", style: "padding:4px 10px;margin-left:8px", onclick: () => location.reload() }, T.reload));
          document.body.append(bar);
        }
      });
    });
  }).catch(() => {});
}

/* ===== v2.1: voz sem as mãos, notas, filtros, surpresa, dicas ===== */
const I18N2 = {
  pt: {
    voiceOn: "🎙 Comandos de voz ligados", voiceOff: "🎙 Comandos de voz",
    voiceHelp: "Diga: “próximo”, “voltar”, “repetir”, “cronômetro” ou “sair”.",
    heard: "Ouvi", quick: "⚡ Até 30 min", surprise: "🎲 Me surpreenda",
    notes: "Minhas notas", notesPh: "Ex.: usei menos sal, a família amou…", saved: "Nota salva", stars: "Sua avaliação",
    tips: ["Separe todos os ingredientes antes de começar.", "Seque bem o frango para ele dourar em vez de cozinhar no vapor.", "Frango pronto: 74 °C no centro, sem partes rosadas.", "Deixe a carne descansar 5 minutos antes de cortar.", "Sal no frango com antecedência deixa a carne mais saborosa.", "Panela bem quente e sem amontoar: o segredo do dourado."],
    cmd: { next: /(pr[oó]xim|seguinte|avan[cç]a|continua|pr[oó]ximo passo)/, prev: /(volta|anterior|atr[aá]s)/, repeat: /(repet|de novo|outra vez)/, timer: /(cron[oô]metro|timer|marca o tempo|inicia)/, exit: /(sair|fechar|terminar)/ },
  },
  es: {
    voiceOn: "🎙 Comandos de voz activos", voiceOff: "🎙 Comandos de voz",
    voiceHelp: "Di: “siguiente”, “atrás”, “repetir”, “temporizador” o “salir”.",
    heard: "Escuché", quick: "⚡ Hasta 30 min", surprise: "🎲 Sorpréndeme",
    notes: "Mis notas", notesPh: "Ej.: usé menos sal, a la familia le encantó…", saved: "Nota guardada", stars: "Tu valoración",
    tips: ["Prepara todos los ingredientes antes de empezar.", "Seca bien el pollo para que se dore en vez de cocerse al vapor.", "Pollo listo: 74 °C en el centro, sin partes rosadas.", "Deja reposar la carne 5 minutos antes de cortarla.", "Salar el pollo con anticipación lo hace más sabroso.", "Sartén bien caliente y sin amontonar: el secreto del dorado."],
    cmd: { next: /(siguiente|pr[oó]ximo|avanza|contin[uú]a|sigue)/, prev: /(atr[aá]s|anterior|vuelve|volver)/, repeat: /(repet|otra vez|de nuevo)/, timer: /(temporizador|cron[oó]metro|timer|inicia)/, exit: /(salir|cerrar|terminar)/ },
  },
};
const T2 = I18N2[(document.documentElement.lang || "pt").slice(0, 2)] || I18N2.pt;

/* --- dicas que giram enquanto a receita carrega --- */
function loadingLine(first) {
  const p = h("p", { style: "font-weight:700", "aria-live": "polite" }, first);
  let i = Math.floor(Math.random() * T2.tips.length);
  const t = setInterval(() => { if (!p.isConnected) return clearInterval(t); p.textContent = "💡 " + T2.tips[i++ % T2.tips.length]; }, 4000);
  return p;
}

/* --- notas e estrelas por prato --- */
function notesBox(d) {
  if (!d?.id) return null;
  const n = st.notes[d.id] || { stars: 0, text: "" };
  const save = () => { st.notes[d.id] = n; if (!n.stars && !n.text) delete st.notes[d.id]; persist(); };
  const starsRow = h("div", { class: "row", role: "radiogroup", "aria-label": T2.stars });
  const paint = () => starsRow.replaceChildren(...[1, 2, 3, 4, 5].map(s => h("button", { class: "plain", role: "radio", "aria-checked": String(n.stars === s), "aria-label": s + "★", style: `font-size:26px;padding:2px 4px;color:${s <= n.stars ? "var(--yolk)" : "var(--line)"}`, onclick: () => { n.stars = n.stars === s ? 0 : s; save(); paint(); } }, "★")));
  paint();
  let tm;
  const ta = h("textarea", { id: "notes-" + d.id, rows: 2, placeholder: T2.notesPh, maxlength: 600, oninput: (e) => { n.text = e.target.value; clearTimeout(tm); tm = setTimeout(() => { save(); toast(T2.saved); }, 800); } });
  ta.value = n.text;
  return h("section", { class: "card stack" }, h("h2", {}, T2.notes), h("span", { class: "muted small", style: "font-weight:700" }, T2.stars), starsRow, ta);
}

/* --- prato surpresa --- */
function surpriseBtn() {
  return h("button", { class: "yolk", onclick: () => {
    const pool = DISHES.filter(x => !isDone(x.id)); const list = pool.length ? pool : DISHES;
    go("prato", list[Math.floor(Math.random() * list.length)]);
  } }, T2.surprise);
}

/* --- comandos de voz no modo cozinha (mãos livres) --- */
const CookVoice = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, on = false;
  const act = (said) => {
    const s = norm(said); const cook = document.querySelector('.cook[aria-label]'); if (!cook) return stop();
    const btns = [...cook.querySelectorAll(".nav2 button")];
    toast(`${T2.heard}: “${said.trim().slice(0, 40)}”`);
    if (T2.cmd.next.test(s)) btns[1]?.click();
    else if (T2.cmd.prev.test(s)) btns[0]?.click();
    else if (T2.cmd.repeat.test(s)) { const t = cook.querySelector(".stepcard"); if (t && tts) tts.speak(t.innerText.slice(0, 1500), { language: (document.documentElement.lang || "pt").slice(0, 2) }).catch(() => {}); }
    else if (T2.cmd.timer.test(s)) cook.querySelector(".timer button")?.click();
    else if (T2.cmd.exit.test(s)) cook.querySelector(".row.between button.plain")?.click();
  };
  function start() {
    if (!SR || on) return; on = true;
    rec = new SR(); rec.lang = typeof LANG !== "undefined" ? LANG : (document.documentElement.lang === "es" ? "es-ES" : "pt-BR");
    rec.continuous = true; rec.interimResults = false;
    rec.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) act(e.results[i][0].transcript); };
    rec.onerror = (e) => { if (e.error === "not-allowed" || e.error === "service-not-allowed") { on = false; toast(ERR.not_granted || "🎙 ✕"); } };
    rec.onend = () => { if (on && document.querySelector('.cook[aria-label]')) { try { rec.start(); } catch {} } else on = false; refresh(); };
    try { rec.start(); toast(T2.voiceHelp); } catch { on = false; }
    refresh();
  }
  function stop() { on = false; try { rec?.stop(); } catch {} refresh(); }
  function refresh() { const b = document.querySelector("#cook-voice"); if (b) { b.textContent = on ? T2.voiceOn : T2.voiceOff; b.setAttribute("aria-pressed", String(on)); b.className = on ? "yolk" : ""; } }
  function inject() {
    const cook = document.querySelector('.cook[aria-label]'); if (!cook) { if (on) stop(); return; }
    if (!SR || cook.querySelector("#cook-voice")) return;
    const bar = cook.querySelector(".bar"); if (!bar) return;
    bar.before(h("button", { id: "cook-voice", style: "align-self:flex-start", onclick: () => on ? stop() : start() }, on ? T2.voiceOn : T2.voiceOff));
    refresh();
  }
  return { inject };
})();
new MutationObserver(() => CookVoice.inject()).observe(document.body, { childList: true, subtree: true });

/* ===== v2.3: cronômetros em segundo plano, cardápio da semana, tour, instalar ===== */
const I18N3 = {
  pt: {
    timerDone: "Pronto!", timerLeft: "Cronômetro", dismiss: "Fechar cronômetro",
    plan: "Cardápio da semana", planEmpty: "Monte um cardápio de 7 dias com pratos que você ainda não fez.", planMake: "Montar cardápio", planNew: "🔀 Novo cardápio", swap: "Trocar", days: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"],
    list: "Lista de compras da semana", listPending: (n) => `${n} prato(s) ainda sem receita aberta: abra cada um para incluir os ingredientes.`, listEmpty: "Abra as receitas do cardápio para montar a lista.",
    tour: [["Oi, eu sou a Luna!", "Sou sua chef particular de frango. Tenho 300 pratos para cozinhar com você."], ["Foto ou voz", "Tire uma foto de um prato e eu digo qual é. Ou me conte o que você quer comer."], ["Passo a passo comigo", "No modo cozinha eu narro, marco o tempo e você me comanda pela voz, sem tocar na tela."], ["Desafio dos 300", "Marque cada prato que fizer e acompanhe seu progresso. Vamos?"]],
    next: "Próximo", start: "Começar a cozinhar", skip: "Pular", install: "📲 Instalar app", installed: "App instalado!",
  },
  es: {
    timerDone: "¡Listo!", timerLeft: "Temporizador", dismiss: "Cerrar temporizador",
    plan: "Menú de la semana", planEmpty: "Arma un menú de 7 días con platos que aún no has hecho.", planMake: "Armar menú", planNew: "🔀 Nuevo menú", swap: "Cambiar", days: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
    list: "Lista de compras de la semana", listPending: (n) => `${n} plato(s) aún sin receta abierta: ábrelos para incluir sus ingredientes.`, listEmpty: "Abre las recetas del menú para armar la lista.",
    tour: [["¡Hola, soy Luna!", "Soy tu chef personal de pollo. Tengo 300 platos para cocinar contigo."], ["Foto o voz", "Toma una foto de un plato y te digo cuál es. O cuéntame qué quieres comer."], ["Paso a paso conmigo", "En el modo cocina narro, marco el tiempo y me das órdenes con la voz, sin tocar la pantalla."], ["Reto de los 300", "Marca cada plato que prepares y sigue tu progreso. ¿Vamos?"]],
    next: "Siguiente", start: "Empezar a cocinar", skip: "Saltar", install: "📲 Instalar app", installed: "¡App instalada!",
  },
};
const T3 = I18N3[(document.documentElement.lang || "pt").slice(0, 2)] || I18N3.pt;

/* --- cronômetros que continuam rodando fora do passo --- */
let __run = null;
const Timers = (() => {
  const list = []; let box = null, tick = null;
  const ensureBox = () => { if (box?.isConnected) return box; box = h("div", { id: "timers", "aria-live": "polite", style: "position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:max(10px,env(safe-area-inset-right,0px));z-index:35;display:flex;flex-direction:column;gap:6px;align-items:flex-end" }); document.body.append(box); return box; };
  const paint = () => {
    ensureBox().replaceChildren(...list.map(t => h("div", { class: "pill", style: `box-shadow:var(--shadow);${t.left <= 0 ? "background:var(--coral);color:#fff" : ""}` },
      "⏱ ", h("span", { style: "max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" }, t.title || T3.timerLeft), " ", h("b", {}, t.left > 0 ? fmtT(t.left) : T3.timerDone),
      h("button", { class: "plain", "aria-label": T3.dismiss, style: "padding:0 4px;color:inherit", onclick: () => { list.splice(list.indexOf(t), 1); paint(); } }, "✕"))));
    if (!list.length) { clearInterval(tick); tick = null; }
  };
  return {
    add(title, left) {
      list.push({ title, left }); paint();
      if (!tick) tick = setInterval(() => { for (const t of list) if (t.left > 0 && --t.left === 0) { beep(); toast(`⏱ ${t.title}: ${T3.timerDone}`); } paint(); }, 1000);
    },
  };
})();
function toBackground() { clearInterval(timerI); if (__run && __run.left > 0) Timers.add(__run.title, __run.left); __run = null; }

/* --- cardápio da semana --- */
function makePlan() {
  const pool = DISHES.filter(d => !isDone(d.id)); const src = pool.length >= 7 ? pool : DISHES;
  const favs = st.fav.map(byId).filter(d => d && !isDone(d.id));
  const picked = [], cats = new Set();
  const shuffled = [...favs.sort(() => Math.random() - .5).slice(0, 2), ...src.slice().sort(() => Math.random() - .5)];
  for (const d of shuffled) { if (picked.length === 7) break; if (picked.some(p => p.id === d.id)) continue; if (cats.has(d.cat) && shuffled.length > 30 && picked.length < 6) continue; picked.push(d); cats.add(d.cat); }
  st.plan = picked.map(d => d.id); persist();
}
function swapDay(i) {
  const used = new Set(st.plan); const options = DISHES.filter(d => !used.has(d.id) && !isDone(d.id));
  const pick = (options.length ? options : DISHES)[Math.floor(Math.random() * (options.length || DISHES.length))];
  st.plan[i] = pick.id; persist();
}
function weekShopping() {
  const items = new Map(); let pending = 0;
  for (const id of st.plan) {
    const key = Object.keys(st.recipes).find(k => k.startsWith(id + "@"));
    if (!key) { pending++; continue; }
    for (const ing of st.recipes[key].ingredientes || []) {
      const name = String(ing.item || "").trim(); if (!name) continue;
      const k = norm(name); const cur = items.get(k) || { name, qty: [] };
      if (ing.quantidade) cur.qty.push(String(ing.quantidade)); items.set(k, cur);
    }
  }
  return { items: [...items.values()].sort((a, b) => a.name.localeCompare(b.name)), pending };
}
function planSection() {
  const wrap = h("section", { class: "card stack", id: "plan" });
  const paint = () => {
    if (!st.plan?.length) { wrap.replaceChildren(h("h2", {}, T3.plan), h("p", { class: "muted" }, T3.planEmpty), h("button", { class: "primary", onclick: () => { makePlan(); paint(); } }, T3.planMake)); return; }
    const start = new Date().getDay();
    const rows = st.plan.map((id, i) => { const d = byId(id); if (!d) return null; return h("div", { class: "row", style: "flex-wrap:nowrap" },
      h("b", { style: "width:38px;flex:none;color:var(--lav)" }, T3.days[(start + i) % 7]),
      h("button", { class: "sug", style: "flex:1;min-width:0", onclick: () => go("prato", d) }, dishArt(d, 40), h("span", { style: "overflow:hidden;text-overflow:ellipsis" }, d.name)),
      h("button", { class: "plain", "aria-label": `${T3.swap}: ${d.name}`, onclick: () => { swapDay(i); paint(); } }, "🔀")); });
    const { items, pending } = weekShopping();
    const text = `${T3.list}\n` + items.map(it => `• ${it.name}${it.qty.length ? ` (${it.qty.join(" + ")})` : ""}`).join("\n");
    wrap.replaceChildren(
      h("div", { class: "row between" }, h("h2", {}, T3.plan), h("button", { class: "plain", onclick: () => { makePlan(); paint(); } }, T3.planNew)),
      ...rows.filter(Boolean),
      h("div", { class: "row between", style: "margin-top:8px" }, h("h3", {}, "🛒 " + T3.list), h("button", { class: "chip", onclick: () => go("compras") }, T5.bySection)),
      items.length ? h("ul", { class: "small", style: "margin:0;padding-left:20px;columns:2;column-gap:20px" }, items.map(it => h("li", {}, it.name, it.qty.length ? h("span", { class: "muted" }, ` (${it.qty.join(" + ")})`) : null))) : h("p", { class: "muted small" }, T3.listEmpty),
      pending && items.length ? h("p", { class: "muted small" }, T3.listPending(pending)) : null,
      items.length ? h("button", { onclick: async () => { try { if (navigator.share) { await navigator.share({ title: T3.list, text }); return; } } catch (e) { if (e?.name === "AbortError") return; } try { await navigator.clipboard.writeText(text); toast(T.copied); } catch { toast(text.slice(0, 120)); } } }, "📤 " + T.share) : null);
  };
  paint(); return wrap;
}

/* --- tour de boas-vindas (só na primeira vez) --- */
function maybeOnboard() {
  let seen = false; try { seen = localStorage.getItem("chef-luna-tour") === "1"; } catch {}
  if (seen || $("#access")) return;
  let i = 0; const done = () => { try { localStorage.setItem("chef-luna-tour", "1"); } catch {} box.remove(); };
  const box = h("div", { id: "tour", class: "cook", role: "dialog", "aria-modal": "true", "aria-labelledby": "tour-title" });
  const paint = () => {
    const [title, text] = T3.tour[i], last = i === T3.tour.length - 1;
    box.replaceChildren(h("div", { class: "in", style: "justify-content:center;align-items:center;text-align:center" },
      h("div", { class: "stepcard stack", style: "align-items:center" }, lunaSVG(150, true), h("h1", { id: "tour-title" }, title), h("p", { style: "font-size:19px;max-width:30ch" }, text)),
      h("div", { class: "row", "aria-hidden": "true" }, T3.tour.map((_, k) => h("span", { style: `width:${k === i ? 22 : 8}px;height:8px;border-radius:4px;background:${k === i ? "var(--lav)" : "var(--line)"};transition:width .3s` }))),
      h("button", { class: last ? "yolk big" : "primary big", onclick: () => { if (last) done(); else { i++; paint(); } } }, last ? T3.start : T3.next),
      last ? null : h("button", { class: "plain", onclick: done }, T3.skip)));
    box.querySelector(".big")?.focus();
  };
  document.body.append(box); paint();
}

/* --- botão instalar (Android/Chrome) --- */
let installEvt = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; if (view === "meus" || view === "inicio") render(); });
addEventListener("appinstalled", () => { installEvt = null; toast(T3.installed); });
const installBtn = () => installEvt ? h("button", { class: "yolk", onclick: async () => { installEvt.prompt(); await installEvt.userChoice.catch(() => {}); installEvt = null; render(); } }, T3.install) : null;

/* ===== v2.5: ficha de chef, troca de ingrediente, dúvida no preparo, níveis e conquistas ===== */
const I18N4 = {
  pt: {
    mise: "Mise en place", miseHint: "Deixe tudo pronto antes de ligar o fogo.", mistakes: "Erros comuns", chefTouch: "Toque de chef",
    nutrition: "Por porção (estimativa)", kcal: "kcal", prot: "proteína", carb: "carbo", fat: "gordura",
    swap: "Trocar", swapTitle: (x) => `Sem ${x}? Use:`, swapLoading: "Pensando em substitutos…", useThis: "Usar este", swapped: "Ingrediente trocado na receita",
    ask: "💬 Dúvida neste passo", askPh: "Ex.: o frango soltou muita água, e agora?", askSend: "Perguntar", asking: "A Luna está pensando…",
    levels: ["Aprendiz", "Ajudante de cozinha", "Cozinheira", "Sous-chef", "Chef", "Chef estrelada"], levelOf: (n, next) => next ? `Faltam ${next} pratos para o próximo nível` : "Nível máximo! Você completou o desafio.",
    badges: "Conquistas", badgeCat: (c) => `Mestre: ${c}`, badgeFirst: "Primeiro prato", badgeTen: "10 pratos", badgeFifty: "50 pratos", badgeStreak: "3 favoritos", locked: "bloqueada",
    newLevel: (l) => `🎉 Novo nível: ${l}!`,
  },
  es: {
    mise: "Mise en place", miseHint: "Deja todo listo antes de encender el fuego.", mistakes: "Errores comunes", chefTouch: "Toque de chef",
    nutrition: "Por porción (estimación)", kcal: "kcal", prot: "proteína", carb: "carbos", fat: "grasa",
    swap: "Cambiar", swapTitle: (x) => `¿Sin ${x}? Usa:`, swapLoading: "Pensando en sustitutos…", useThis: "Usar este", swapped: "Ingrediente cambiado en la receta",
    ask: "💬 Duda en este paso", askPh: "Ej.: el pollo soltó mucha agua, ¿y ahora?", askSend: "Preguntar", asking: "Luna está pensando…",
    levels: ["Aprendiz", "Ayudante de cocina", "Cocinera", "Sous-chef", "Chef", "Chef con estrella"], levelOf: (n, next) => next ? `Te faltan ${next} platos para el siguiente nivel` : "¡Nivel máximo! Completaste el reto.",
    badges: "Logros", badgeCat: (c) => `Maestra: ${c}`, badgeFirst: "Primer plato", badgeTen: "10 platos", badgeFifty: "50 platos", badgeStreak: "3 favoritos", locked: "bloqueado",
    newLevel: (l) => `🎉 ¡Nuevo nivel: ${l}!`,
  },
};
const T4 = I18N4[(document.documentElement.lang || "pt").slice(0, 2)] || I18N4.pt;
let __cook = null;

/* --- ficha técnica de chef --- */
function proBlocks(r) {
  const out = [];
  const n = r.nutricao;
  if (n && (n.kcal || n.proteina_g)) out.push(h("section", { class: "card stack", style: "gap:10px" }, h("span", { class: "muted small", style: "font-weight:700" }, T4.nutrition),
    h("div", { style: "display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;text-align:center" },
      [[n.kcal, T4.kcal, "var(--coral)"], [n.proteina_g + " g", T4.prot, "var(--mint)"], [n.carbo_g + " g", T4.carb, "var(--yolk)"], [n.gordura_g + " g", T4.fat, "var(--lav)"]].map(([v, l, c]) =>
        h("div", { style: `background:var(--lav-soft);border-radius:16px;padding:10px 4px` }, h("b", { style: `display:block;font-family:var(--display);font-size:20px;color:${c};font-variant-numeric:tabular-nums` }, String(v)), h("span", { class: "small muted" }, l))))));
  if (r.mise_en_place?.length) out.push(h("section", { class: "card stack" }, h("h2", {}, "🔪 " + T4.mise), h("p", { class: "muted small" }, T4.miseHint),
    h("ul", { class: "ing" }, r.mise_en_place.map((x, i) => { const id = "mise-" + i; const li = h("li", {}, h("input", { type: "checkbox", id, onchange: (e) => li.classList.toggle("got", e.target.checked) }), h("label", { for: id }, String(x))); return li; }))));
  if (r.toque_chef) out.push(h("section", { class: "card stack", style: "background:linear-gradient(135deg,var(--lav-soft),var(--yolk-soft))" }, h("div", { class: "row", style: "flex-wrap:nowrap" }, lunaSVG(48), h("h2", {}, "✨ " + T4.chefTouch)), h("p", { style: "font-weight:600" }, String(r.toque_chef))));
  if (r.erros_comuns?.length) out.push(h("section", { class: "card stack" }, h("h2", {}, "⚠️ " + T4.mistakes), h("ul", { style: "margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px" }, r.erros_comuns.map(x => h("li", {}, String(x))))));
  return out;
}

/* --- trocar ingrediente com IA --- */
function swapBtn(d, it, li) {
  return h("button", { class: "plain", style: "padding:2px 6px;font-size:13px", "aria-label": `${T4.swap}: ${it.item}`, onclick: async (e) => {
    const btn = e.currentTarget; if (li.querySelector(".swapbox")) return li.querySelector(".swapbox").remove();
    const box = h("div", { class: "swapbox stack", style: "flex-basis:100%;gap:6px;padding:8px 0 2px" }, h("span", { class: "muted small" }, T4.swapLoading));
    li.style.flexWrap = "wrap"; li.append(box); btn.disabled = true;
    try {
      const r = await ai("swap", { dish: d.name, item: it.item, qty: it.quantidade || "" });
      box.replaceChildren(h("b", { class: "small" }, T4.swapTitle(it.item)), ...(r.opcoes || []).map(o => h("div", { class: "sug", style: "flex-direction:column;align-items:flex-start;gap:2px" },
        h("span", {}, h("b", {}, o.item), o.quantidade ? ` — ${o.quantidade}` : ""), o.observacao ? h("span", { class: "muted small" }, o.observacao) : null,
        h("button", { class: "chip", style: "margin-top:4px", onclick: () => { it.item = o.item; it.quantidade = o.quantidade || it.quantidade; li.querySelector("label").textContent = o.item; li.querySelector(".q").textContent = it.quantidade || ""; box.remove(); persist(); toast(T4.swapped); } }, T4.useThis))));
    } catch (err) { box.replaceChildren(h("span", { class: "status err" }, errMsg(err))); }
    finally { btn.disabled = false; }
  } }, "↔ " + T4.swap);
}

/* --- dúvida no meio do preparo --- */
function injectCookHelp() {
  const cook = document.querySelector('.cook[aria-label]'); if (!cook || !__cook) return;
  const card = cook.querySelector(".stepcard"); if (!card || card.querySelector(".askbox")) return;
  const out = h("p", { class: "bubble", style: "display:none;font-size:16px" });
  const input = h("input", { placeholder: T4.askPh, maxlength: 300, "aria-label": T4.ask });
  const send = async () => {
    const q = input.value.trim(); if (!q) return;
    out.style.display = "block"; out.textContent = T4.asking; input.disabled = true;
    try {
      const r = await ai("help", { dish: __cook.d.name, step: card.innerText.slice(0, 480), question: q });
      out.textContent = r.resposta; input.value = "";
      if (tts && narr) tts.speak(r.resposta, { language: (document.documentElement.lang || "pt").slice(0, 2) }).catch(() => {});
    } catch (e) { out.textContent = errMsg(e); }
    finally { input.disabled = false; }
  };
  input.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); send(); } });
  const form = h("div", { class: "row", style: "flex-wrap:nowrap" }, input, h("button", { class: "primary", onclick: send }, T4.askSend));
  form.hidden = true;
  card.append(h("div", { class: "askbox stack", style: "gap:8px;margin-top:6px" }, h("button", { class: "plain", style: "align-self:flex-start;padding:4px 0;color:var(--lav)", onclick: () => { form.hidden = !form.hidden; if (!form.hidden) input.focus(); } }, T4.ask), form, out));
}
new MutationObserver(injectCookHelp).observe(document.body, { childList: true, subtree: true });

/* --- níveis e conquistas --- */
const LEVEL_AT = [0, 5, 20, 60, 150, 300];
function levelInfo(n = st.done.length) {
  let i = 0; while (i < LEVEL_AT.length - 1 && n >= LEVEL_AT[i + 1]) i++;
  return { i, name: T4.levels[i], next: i < LEVEL_AT.length - 1 ? LEVEL_AT[i + 1] - n : 0, pct: i < LEVEL_AT.length - 1 ? (n - LEVEL_AT[i]) / (LEVEL_AT[i + 1] - LEVEL_AT[i]) : 1 };
}
function levelCard() {
  const L = levelInfo(), done = new Set(st.done);
  const badges = [
    [T4.badgeFirst, "🍗", st.done.length >= 1], [T4.badgeTen, "🔟", st.done.length >= 10], [T4.badgeFifty, "🏅", st.done.length >= 50], [T4.badgeStreak, "💜", st.fav.length >= 3],
    ...Object.entries(CAT).map(([k, v]) => [T4.badgeCat(v[0]), "👑", DISHES.filter(d => d.cat === k).every(d => done.has(d.id))]),
  ];
  return h("section", { class: "card stack" },
    h("div", { class: "row", style: "flex-wrap:nowrap" }, lunaSVG(56, true), h("div", { class: "stack", style: "gap:4px;flex:1;min-width:0" }, h("h2", {}, L.name), h("span", { class: "muted small" }, T4.levelOf(st.done.length, L.next)))),
    h("div", { class: "prog" }, h("i", { style: `width:${Math.round(L.pct * 100)}%` })),
    h("h3", {}, T4.badges),
    h("div", { style: "display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px" }, badges.map(([name, icon, got]) => h("div", { title: got ? name : `${name} (${T4.locked})`, style: `text-align:center;padding:10px 4px;border-radius:16px;background:${got ? "var(--yolk-soft)" : "var(--lav-soft)"};opacity:${got ? 1 : .45}` }, h("div", { style: "font-size:26px;filter:" + (got ? "none" : "grayscale(1)") }, icon), h("div", { class: "small", style: "font-weight:700;line-height:1.2" }, name)))));
}
// comemora quando sobe de nível
let __lastLevel = levelInfo().i;
const __toggle = toggle;
toggle = function (list, id) { const r = __toggle(list, id); const now = levelInfo().i; if (list === "done" && now > __lastLevel) { setTimeout(() => { confetti(); toast(T4.newLevel(T4.levels[now])); }, 600); } __lastLevel = now; return r; };

/* ===== v3.0: Cozinha Inteligente — com o que tenho, adaptar, porções grátis, compras por seção ===== */
const I18N5 = {
  pt: {
    ctaTitle: "Cozinhar com o que tenho", ctaText: "Diga o que tem na geladeira e a Luna mostra o que dá para fazer agora.",
    pantryTitle: "O que tem na sua cozinha?", pantryHint: "Toque nos itens ou digite. Sal, óleo, alho e cebola já contam.", addPh: "Ex.: batata, queijo, creme de leite", add: "Adicionar", listen: "🎙 Falar", listening: "Ouvindo…", clear: "Limpar", seeDishes: "Ver pratos que consigo fazer", searching: "A Luna está olhando sua despensa…",
    common: ["batata", "queijo", "creme de leite", "tomate", "milho", "arroz", "macarrão", "pimentão", "cenoura", "limão", "ovo", "requeijão", "bacon", "mandioca", "brócolis", "iogurte", "mel", "shoyu", "leite de coco", "farinha de rosca"],
    uses: "Usa", missing: "Falta", nothingMissing: "Você tem tudo!", creation: "Criação da Luna", results: "Você consegue fazer", needItems: "Adicione pelo menos um ingrediente.",
    portions: "Porções", fewer: "Menos porções", more: "Mais porções", adjust: "ajuste a gosto",
    adaptTitle: "Adaptar esta receita", adaptPh: "Outra restrição (ex.: sem cebola)", adaptBtn: "Adaptar", adapting: "Adaptando para você…",
    restr: ["Sem lactose", "Sem glúten", "Low carb", "Menos gordura", "Sem pimenta", "Alergia a amendoim", "Alergia a ovo"],
    adapted: (x) => `Adaptada para: ${x}`, changes: "O que mudou", original: "Ver receita original", forYou: "adaptada para você",
    impossible: "Não dá para adaptar este prato", tryThese: "Estes pratos já atendem:",
    allergy: "Receita adaptada. Em caso de alergia, confira sempre o rótulo de cada ingrediente.",
    adaptFail: "Não consegui adaptar agora. Esta é a receita original: confira os ingredientes antes de cozinhar.",
    prefsTitle: "Minhas restrições", prefsHint: "Todas as receitas já vêm adaptadas para você.", prefsNone: "Nenhuma restrição marcada.",
    bySection: "🧾 Lista por seção", shopTitle: "Lista de compras", shopEmpty: "Monte o cardápio da semana e abra as receitas para criar a lista.", clearList: "Limpar lista", confirmClear: "Toque de novo para limpar", cleared: "Lista limpa", back: "← Voltar",
    sections: { acougue: "🥩 Açougue", horti: "🥬 Hortifrúti", lati: "🧀 Laticínios e ovos", temp: "🧂 Temperos", merc: "🛒 Mercearia" },
  },
  es: {
    ctaTitle: "Cocinar con lo que tengo", ctaText: "Dime qué hay en tu nevera y Luna te muestra qué puedes hacer ahora.",
    pantryTitle: "¿Qué hay en tu cocina?", pantryHint: "Toca los ingredientes o escribe. Sal, aceite, ajo y cebolla ya cuentan.", addPh: "Ej.: papa, queso, crema de leche", add: "Agregar", listen: "🎙 Hablar", listening: "Escuchando…", clear: "Limpiar", seeDishes: "Ver platos que puedo hacer", searching: "Luna está mirando tu despensa…",
    common: ["papa", "queso", "crema de leche", "tomate", "maíz", "arroz", "pasta", "pimiento", "zanahoria", "limón", "huevo", "queso crema", "tocino", "yuca", "brócoli", "yogur", "miel", "salsa de soya", "leche de coco", "pan rallado"],
    uses: "Usa", missing: "Falta", nothingMissing: "¡Tienes todo!", creation: "Creación de Luna", results: "Puedes preparar", needItems: "Agrega al menos un ingrediente.",
    portions: "Porciones", fewer: "Menos porciones", more: "Más porciones", adjust: "ajusta al gusto",
    adaptTitle: "Adaptar esta receta", adaptPh: "Otra restricción (ej.: sin cebolla)", adaptBtn: "Adaptar", adapting: "Adaptando para ti…",
    restr: ["Sin lactosa", "Sin gluten", "Low carb", "Menos grasa", "Sin picante", "Alergia al maní", "Alergia al huevo"],
    adapted: (x) => `Adaptada para: ${x}`, changes: "Qué cambió", original: "Ver receta original", forYou: "adaptada para ti",
    impossible: "No se puede adaptar este plato", tryThese: "Estos platos ya cumplen:",
    allergy: "Receta adaptada. En caso de alergia, revisa siempre la etiqueta de cada ingrediente.",
    adaptFail: "No pude adaptarla ahora. Esta es la receta original: revisa los ingredientes antes de cocinar.",
    prefsTitle: "Mis restricciones", prefsHint: "Todas las recetas llegan adaptadas para ti.", prefsNone: "Ninguna restricción marcada.",
    bySection: "🧾 Lista por sección", shopTitle: "Lista de compras", shopEmpty: "Arma el menú de la semana y abre las recetas para crear la lista.", clearList: "Vaciar lista", confirmClear: "Toca otra vez para vaciar", cleared: "Lista vacía", back: "← Volver",
    sections: { acougue: "🥩 Carnicería", horti: "🥬 Frutas y verduras", lati: "🧀 Lácteos y huevos", temp: "🧂 Especias", merc: "🛒 Despensa" },
  },
};
const T5 = I18N5[(document.documentElement.lang || "pt").slice(0, 2)] || I18N5.pt;
st.pantry = Array.isArray(st.pantry) ? st.pantry : [];
st.prefs = st.prefs && typeof st.prefs === "object" ? st.prefs : { restr: [] };
if (!Array.isArray(st.prefs.restr)) st.prefs.restr = [];
st.shop = st.shop && typeof st.shop === "object" ? st.shop : { checked: {} };

/* --- porções sem gastar IA: escala os números das quantidades --- */
const FRAC = { "¼": .25, "½": .5, "¾": .75, "⅓": 1 / 3, "⅔": 2 / 3 };
function fmtNum(x) {
  if (x >= 10) return String(Math.round(x));
  const whole = Math.floor(x), rest = x - whole;
  const near = [[0, ""], [.25, "¼"], [1 / 3, "⅓"], [.5, "½"], [2 / 3, "⅔"], [.75, "¾"], [1, ""]].reduce((a, b) => Math.abs(b[0] - rest) < Math.abs(a[0] - rest) ? b : a);
  const w = whole + (near[0] === 1 ? 1 : 0);
  return (w ? String(w) : "") + (near[1] ? (w ? " " : "") + near[1] : "") || "0";
}
function scaleQty(q, f) {
  q = String(q || ""); if (!q || Math.abs(f - 1) < 1e-9) return q;
  const re = /(\d+)\s+(\d+)\/(\d+)|(\d+)\/(\d+)|(\d+(?:[.,]\d+)?)|([¼½¾⅓⅔])/g;
  let found = false;
  const out = q.replace(re, (m, a, b, c, d, e, n, uf) => {
    found = true;
    const v = a ? +a + b / c : d ? d / e : n ? parseFloat(n.replace(",", ".")) : FRAC[uf];
    return fmtNum(v * f);
  });
  if (found) return out;
  return /gosto|gusto/i.test(q) ? q : `${q} · ${T5.adjust}`;
}
function portionStepper() {
  const set = (p) => { portions = Math.max(1, Math.min(20, p)); render(); };
  return h("div", { class: "row", role: "group", "aria-label": T5.portions },
    h("span", { class: "muted small", style: "font-weight:700" }, T5.portions),
    h("button", { class: "chip", "aria-label": T5.fewer, disabled: portions <= 1, onclick: () => set(portions - 1), style: "width:40px" }, "−"),
    h("b", { style: "min-width:28px;text-align:center;font-family:var(--display);font-size:20px;font-variant-numeric:tabular-nums", "aria-live": "polite" }, String(portions)),
    h("button", { class: "chip", "aria-label": T5.more, disabled: portions >= 20, onclick: () => set(portions + 1), style: "width:40px" }, "+"));
}

/* --- Cozinhar com o que tenho --- */
function pantryCta() {
  return h("button", { class: "card", onclick: () => go("despensa"), style: "display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:center;text-align:left;width:100%;background:linear-gradient(120deg,var(--mint-soft),var(--lav-soft));color:var(--ink)" },
    fridgeArt(64), h("div", { class: "stack", style: "gap:4px" }, h("h2", {}, T5.ctaTitle), h("span", { class: "muted small", style: "font-weight:600" }, T5.ctaText)), h("span", { style: "font-size:24px;color:var(--lav)" }, "→"));
}
function fridgeArt(size) {
  const s = S("svg", { viewBox: "0 0 64 64", width: size, height: size, "aria-hidden": "true" });
  s.append(S("rect", { x: 14, y: 4, width: 36, height: 56, rx: 8, fill: "var(--surface)", stroke: "var(--lav)", "stroke-width": 3 }), S("path", { d: "M14 26h36", stroke: "var(--lav)", "stroke-width": 3 }),
    S("rect", { x: 40, y: 12, width: 4, height: 8, rx: 2, fill: "var(--lav)" }), S("rect", { x: 40, y: 32, width: 4, height: 10, rx: 2, fill: "var(--lav)" }),
    S("circle", { class: "sparkle", cx: 24, cy: 44, r: 5, fill: "var(--coral)" }), S("circle", { class: "sparkle", cx: 32, cy: 50, r: 4, fill: "var(--mint)" }), S("circle", { class: "sparkle", cx: 26, cy: 15, r: 4, fill: "var(--yolk)" }));
  return s;
}
let pantryResult = null, pantryBusy = false;
function vPantry() {
  const items = st.pantry;
  const status = h("p", { class: "status", role: "status" });
  const chipsBox = h("div", { style: "display:flex;flex-wrap:wrap;gap:8px" });
  const paintChips = () => chipsBox.replaceChildren(...items.map(x => h("button", { class: "chip", "aria-pressed": "true", "aria-label": `${x} ✕`, onclick: () => { st.pantry = items.filter(i => i !== x); persist(); render(); } }, x + "  ✕")));
  paintChips();
  const addItems = (txt) => { String(txt).split(/[,;\n]| e | y /).map(s => s.trim().toLowerCase()).filter(Boolean).slice(0, 25).forEach(s => { if (!items.includes(s)) items.push(s); }); st.pantry = items.slice(0, 25); persist(); render(); };
  const input = h("input", { id: "pantry-in", placeholder: T5.addPh, maxlength: 120, style: "flex:1 1 200px", onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); addItems(input.value); } } });
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = SR ? h("button", { class: "yolk", style: "white-space:nowrap", onclick: () => {
    const rec = new SR(); rec.lang = typeof LANG !== "undefined" ? LANG : "pt-BR"; rec.interimResults = false;
    mic.textContent = T5.listening; mic.disabled = true;
    rec.onresult = (e) => addItems(e.results[0][0].transcript);
    rec.onerror = (e) => { if (e.error === "not-allowed") toast(ERR.not_granted); };
    rec.onend = () => { mic.textContent = T5.listen; mic.disabled = false; };
    try { rec.start(); } catch { mic.disabled = false; }
  } }, T5.listen) : null;
  const common = h("div", { style: "display:flex;flex-wrap:wrap;gap:8px" }, T5.common.filter(c => !items.includes(c)).map(c => h("button", { class: "chip", onclick: () => addItems(c) }, "+ " + c)));
  const search = async () => {
    if (!items.length) { status.textContent = T5.needItems; status.classList.add("err"); return; }
    pantryBusy = true; pantryResult = null; render();
    try { pantryResult = await ai("pantry", { items }); }
    catch (e) { pantryResult = { erro: errMsg(e) }; }
    pantryBusy = false; if (view === "despensa") render();
  };
  const results = h("div", { class: "stack" });
  if (pantryBusy) results.append(h("div", { class: "card stack" }, h("div", { class: "stir" }, fridgeArt(56), loadingLine(T5.searching)), ...[85, 60, 75].map(w => h("div", { class: "skel", style: `width:${w}%` }))));
  else if (pantryResult?.erro) results.append(h("p", { class: "status err" }, pantryResult.erro));
  else if (pantryResult) {
    results.append(h("h2", {}, T5.results));
    for (const p of pantryResult.pratos || []) {
      const d = byId(p.id); if (!d) continue;
      const pct = p.usa.length + p.falta.length ? p.usa.length / (p.usa.length + p.falta.length) : 1;
      results.append(h("button", { class: "card", onclick: () => go("prato", d), style: "display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center;text-align:left;width:100%;color:var(--ink)" },
        h("div", { style: `border-radius:16px;background:color-mix(in srgb, ${CAT[d.cat][1]} 22%, var(--surface))` }, dishArt(d, 72)),
        h("div", { class: "stack", style: "gap:6px;min-width:0" }, h("h3", {}, d.name), h("div", { class: "prog", style: "height:8px" }, h("i", { style: `width:${Math.round(pct * 100)}%` })),
          p.usa.length ? h("span", { class: "small", style: "font-weight:600" }, `✓ ${T5.uses}: ${p.usa.join(", ")}`) : null,
          h("span", { class: "small", style: `font-weight:600;color:${p.falta.length ? "var(--coral)" : "var(--mint)"}` }, p.falta.length ? `🛒 ${T5.missing}: ${p.falta.join(", ")}` : `★ ${T5.nothingMissing}`))));
    }
    if (pantryResult.criacao) results.append(h("button", { class: "card", onclick: () => go("prato", { id: 0, name: pantryResult.criacao.nome, desc: pantryResult.criacao.descricao, cat: "br", min: 0, dif: 0 }), style: "display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center;text-align:left;width:100%;color:var(--ink);background:var(--yolk-soft)" },
      lunaSVG(64, true), h("div", { class: "stack", style: "gap:4px" }, h("span", { class: "tag y", style: "align-self:flex-start" }, T5.creation), h("h3", {}, pantryResult.criacao.nome), pantryResult.criacao.descricao ? h("span", { class: "muted small" }, pantryResult.criacao.descricao) : null)));
  }
  return h("div", { class: "stack" }, topbar(),
    h("button", { class: "plain", style: "align-self:flex-start", onclick: () => go("inicio") }, T5.back),
    h("section", { class: "hero" }, fridgeArt(84), h("div", { class: "stack", style: "gap:6px" }, h("h1", {}, T5.pantryTitle), h("p", { class: "muted small", style: "font-weight:600" }, T5.pantryHint))),
    h("section", { class: "card stack" }, chipsBox, h("div", { class: "row" }, input, h("div", { class: "row", style: "flex:none" }, h("button", { onclick: () => addItems(input.value) }, T5.add), mic)), common,
      items.length ? h("button", { class: "plain", style: "align-self:flex-start", onclick: () => { st.pantry = []; pantryResult = null; persist(); render(); } }, T5.clear) : null),
    h("button", { class: "primary big", disabled: pantryBusy, onclick: search }, "🔎 " + T5.seeDishes), status, results);
}

/* --- adaptar receita e restrições salvas --- */
const adaptKey = (d, restr) => `adapt:${d.id || norm(d.name)}:${norm(restr)}`;
function runAdapt(d, base, restr, paint) {
  return ai("adapt", { id: d.id || 0, name: d.name, restriction: restr }).then(res => {
    if (cur !== d || view !== "prato") return;
    if (res.possivel) { const k = adaptKey(d, restr); st.recipes[k] = res; persist(); paint({ ...res, __adapt: restr, __base: base }); }
    else paint({ ...base, __impossible: res, __restr: restr });
  });
}
function adaptHook(d, r, paint) {
  if (r.__adapt || r.__impossible || r.__fail || r.__manual || r.__pending || !st.prefs.restr.length) return false;
  const restr = st.prefs.restr.join(", "), cached = st.recipes[adaptKey(d, restr)];
  if (cached) { paint({ ...cached, __adapt: restr, __base: r, __auto: true }); return true; }
  runAdapt(d, r, restr, (x) => paint({ ...x, __auto: true })).catch(() => { if (cur === d && view === "prato") paint({ ...r, __fail: true }); });
  paint({ ...r, __pending: restr }); // mostra a receita original com o aviso "adaptando…"
  return true;
}
function adaptCard(d, r, paint) {
  if (r.__pending) return h("div", { class: "card stack", style: "background:var(--lav-soft)" }, h("div", { class: "stir" }, lunaSVG(48, true), loadingLine(T5.adapting)));
  if (r.__fail) return h("p", { class: "card", style: "background:var(--yolk-soft);font-weight:700" }, "⚠️ " + T5.adaptFail);
  if (r.__adapt) return h("div", { class: "card stack", style: "background:var(--mint-soft)" },
    h("div", { class: "row between" }, h("b", {}, "✓ " + T5.adapted(r.__adapt)), r.__auto ? h("span", { class: "tag m" }, T5.forYou) : null),
    r.alergia ? h("p", { style: "font-weight:700;color:var(--coral)" }, "⚠️ " + T5.allergy) : null,
    r.trocas?.length ? h("div", { class: "stack", style: "gap:4px" }, h("span", { class: "small muted", style: "font-weight:700" }, T5.changes), ...r.trocas.map(t => h("span", { class: "small" }, h("s", { class: "muted" }, t.de), "  →  ", h("b", {}, t.para)))) : null,
    h("button", { class: "plain", style: "align-self:flex-start;padding:4px 0", onclick: () => paint({ ...r.__base, __manual: true }) }, T5.original));
  const box = h("div", { class: "card stack" });
  if (r.__impossible) box.append(h("p", { style: "font-weight:700" }, `${T5.impossible}: ${r.__impossible.motivo || r.__restr}`), h("span", { class: "small muted" }, T5.tryThese),
    h("div", { class: "grid" }, (r.__impossible.alternativas || []).map(byId).filter(Boolean).map(dishCard)));
  const status = h("p", { class: "status", role: "status" });
  const custom = h("input", { placeholder: T5.adaptPh, maxlength: 120 });
  const go2 = async (restr) => {
    restr = String(restr || "").trim(); if (!restr) return;
    const cached = st.recipes[adaptKey(d, restr)];
    if (cached) return paint({ ...cached, __adapt: restr, __base: r.__base || r });
    box.querySelectorAll("button").forEach(b => b.disabled = true); status.textContent = T5.adapting;
    try { await runAdapt(d, r.__base || r, restr, paint); } catch (e) { status.textContent = errMsg(e); status.classList.add("err"); box.querySelectorAll("button").forEach(b => b.disabled = false); }
  };
  box.append(h("h3", {}, "🥗 " + T5.adaptTitle), h("div", { style: "display:flex;flex-wrap:wrap;gap:8px" }, T5.restr.map(x => h("button", { class: "chip", onclick: () => go2(x) }, x))),
    h("div", { class: "row", style: "flex-wrap:nowrap" }, custom, h("button", { onclick: () => go2(custom.value) }, T5.adaptBtn)), status);
  return box;
}
function prefsCard() {
  const has = (x) => st.prefs.restr.includes(x);
  const toggleR = (x) => { st.prefs.restr = has(x) ? st.prefs.restr.filter(y => y !== x) : [...st.prefs.restr, x].slice(0, 6); persist(); render(); };
  const custom = h("input", { placeholder: T5.adaptPh, maxlength: 60, onkeydown: (e) => { if (e.key === "Enter" && custom.value.trim()) { e.preventDefault(); toggleR(custom.value.trim()); } } });
  const extra = st.prefs.restr.filter(x => !T5.restr.includes(x));
  return h("section", { class: "card stack" }, h("h2", {}, "🥗 " + T5.prefsTitle), h("p", { class: "muted small" }, st.prefs.restr.length ? T5.prefsHint : T5.prefsNone),
    h("div", { style: "display:flex;flex-wrap:wrap;gap:8px" }, [...T5.restr, ...extra].map(x => h("button", { class: "chip", "aria-pressed": String(has(x)), onclick: () => toggleR(x) }, (has(x) ? "✓ " : "") + x))), custom);
}

/* --- lista de compras por seção --- */
const SECTION_WORDS = {
  acougue: ["frango", "pollo", "peito", "pechuga", "coxa", "muslo", "sobrecoxa", "contramuslo", "asa", "ala", "bacon", "tocino", "linguica", "chorizo", "presunto", "jamon", "carne", "coracao", "corazon", "galinha", "gallina"],
  horti: ["tomate", "cebola", "cebolla", "alho", "ajo", "batata", "papa", "pimentao", "pimiento", "limao", "limon", "cenoura", "zanahoria", "salsinha", "perejil", "coentro", "cilantro", "cebolinha", "cebolleta", "alface", "lechuga", "brocolis", "brocoli", "abobrinha", "calabacin", "mandioca", "yuca", "aipim", "gengibre", "jengibre", "laranja", "naranja", "abacaxi", "pina", "manga", "abobora", "calabaza", "espinafre", "espinaca", "cogumelo", "champignon", "hongo", "maca", "manzana", "berinjela", "berenjena", "quiabo", "camote", "batata-doce", "pepino", "repolho", "col", "hortela", "hierbabuena", "manjericao", "albahaca", "salsao", "apio", "milho verde", "abacate", "aguacate", "morango", "fresa"],
  lati: ["queijo", "queso", "leite", "leche", "creme de leite", "crema", "manteiga", "mantequilla", "iogurte", "yogur", "requeijao", "catupiry", "ovo", "huevo", "parmesao", "parmesano", "ricota", "mussarela", "mozzarella", "nata"],
  temp: ["sal", "pimenta", "pimienta", "paprica", "pimenton", "oregano", "cominho", "comino", "curry", "acafrao", "azafran", "curcuma", "louro", "laurel", "ervas", "hierbas", "alecrim", "romero", "tomilho", "tomillo", "canela", "noz-moscada", "nuez moscada", "colorau", "achiote", "chimichurri", "garam", "zaatar"],
};
function sectionOf(name) { const n = " " + norm(name) + " "; for (const [k, words] of Object.entries(SECTION_WORDS)) if (words.some(w => n.includes(" " + w) || n.includes(w + " "))) return k; return "merc"; }
function sumQty(list) {
  const byUnit = new Map(), other = [];
  for (const q of list) {
    const m = /^\s*(\d+(?:[.,]\d+)?)\s*([a-zA-Zçãéíóú.]*)\s*$/.exec(q);
    if (m) { const u = m[2].toLowerCase(); byUnit.set(u, (byUnit.get(u) || 0) + parseFloat(m[1].replace(",", "."))); } else other.push(q);
  }
  return [...[...byUnit].map(([u, v]) => `${fmtNum(v)}${u ? " " + u : ""}`), ...other].join(" + ");
}
function vShopping() {
  const groups = {};
  for (const id of st.plan || []) {
    const key = Object.keys(st.recipes).find(k => k.startsWith(id + "@")); if (!key) continue;
    for (const ing of st.recipes[key].ingredientes || []) {
      const name = String(ing.item || "").trim(); if (!name) continue;
      const sec = sectionOf(name), k = norm(name);
      groups[sec] ??= new Map(); const g = groups[sec].get(k) || { name, qty: [] };
      if (ing.quantidade) g.qty.push(String(ing.quantidade)); groups[sec].set(k, g);
    }
  }
  const order = ["acougue", "horti", "lati", "temp", "merc"].filter(s => groups[s]?.size);
  const clearBtn = h("button", { class: "plain", onclick: (e) => { const b = e.currentTarget; if (!b.dataset.armed) { b.dataset.armed = "1"; b.textContent = T5.confirmClear; b.style.color = "var(--coral)"; return; } st.shop.checked = {}; st.plan = []; persist(); toast(T5.cleared); render(); } }, T5.clearList);
  return h("div", { class: "stack" }, topbar(),
    h("div", { class: "row between" }, h("button", { class: "plain", onclick: () => go("meus") }, T5.back), order.length ? clearBtn : null),
    h("h1", {}, "🧾 " + T5.shopTitle),
    order.length ? null : h("p", { class: "card muted" }, T5.shopEmpty),
    ...order.map(sec => {
      const items = [...groups[sec].values()].sort((a, b) => (!!st.shop.checked[norm(a.name)] - !!st.shop.checked[norm(b.name)]) || a.name.localeCompare(b.name));
      return h("section", { class: "card stack", style: "gap:4px" }, h("h2", {}, T5.sections[sec]),
        h("ul", { class: "ing" }, items.map((it, i) => { const id = `shop-${sec}-${i}`, k = norm(it.name), got = !!st.shop.checked[k];
          return h("li", { class: got ? "got" : "" }, h("input", { type: "checkbox", id, checked: got, onchange: () => { got ? delete st.shop.checked[k] : (st.shop.checked[k] = true); persist(); render(); } }), h("label", { for: id }, it.name), it.qty.length ? h("span", { class: "q" }, sumQty(it.qty)) : null); })));
    }));
}

/* ===== v3.1: entrada con Hotmart (nombre + email) ===== */
const TL = {
  title: "Bienvenida a la cocina de Luna",
  text: "Escribe el mismo email que usaste para comprar en Hotmart y listo.",
  name: "Tu nombre", email: "Email de la compra", enter: "Entrar", checking: "Verificando tu compra…",
  hello: (n) => `¡Hola, ${n}!`, codeLink: "¿Tienes un código de acceso?", help: "¿No encuentras tu acceso? Revisa el correo de confirmación de Hotmart y usa ese mismo email.",
  account: "Mi cuenta", logout: "Cerrar sesión", loggedOut: "Sesión cerrada",
  err: {
    not_buyer: "No encontramos una compra con este email. Usa el mismo email de tu compra en Hotmart.",
    revoked: "Este acceso fue cancelado (reembolso o cancelación de la compra). Si crees que es un error, escríbenos.",
    invalid_login: "Escribe un email válido.",
    config: "El acceso todavía no está configurado. Inténtalo más tarde.",
  },
};
Object.assign(ERR, TL.err);
const NAME_LS = "chef-luna-name";
const userName = () => { try { return localStorage.getItem(NAME_LS) || ""; } catch { return ""; } };

function showLogin(message) {
  if ($("#access")) return;
  const name = h("input", { id: "login-name", autocomplete: "name", placeholder: TL.name, maxlength: 80, value: PRE.name || userName() });
  const email = h("input", { id: "login-email", type: "email", autocomplete: "email", inputmode: "email", placeholder: TL.email, maxlength: 254, value: PRE.email });
  const status = h("p", { class: "status err", role: "alert" }, message && message !== ERR.access ? message : "");
  const btn = h("button", { class: "primary big", type: "submit" }, TL.enter);
  const box = h("div", { id: "access", class: "cook", role: "dialog", "aria-modal": "true", "aria-labelledby": "login-title" },
    h("form", { class: "in", style: "justify-content:center;align-items:stretch;text-align:center;max-width:440px", onsubmit: async (e) => {
      e.preventDefault(); status.textContent = "";
      const n = name.value.trim(), m = email.value.trim();
      if (!/^\S+@\S+\.\S+$/.test(m)) { status.textContent = TL.err.invalid_login; return; }
      btn.disabled = true; btn.textContent = TL.checking;
      try {
        const r = await fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ name: n, email: m }) });
        const j = await r.json().catch(() => ({ code: "upstream_error" }));
        if (!r.ok) { if (j && j.login) window.__needLogin = true; throw j; }
        try { if (n) localStorage.setItem(NAME_LS, n.slice(0, 40)); localStorage.setItem("chef-luna-email", m.slice(0, 254)); } catch {}
        window.__needLogin = false; box.remove(); confetti(); toast(n ? TL.hello(n.split(" ")[0]) : "¡Bienvenida a la cocina de Luna!"); render();
      } catch (err) {
        if (err?.code === "not_buyer" && FROM_PURCHASE && (box.__tries = (box.__tries || 0) + 1) <= 5) {
          let s = 6; status.style.color = "var(--muted)"; status.textContent = TL.confirming(s);
          const t = setInterval(() => { if (!box.isConnected) return clearInterval(t); s--; status.textContent = TL.confirming(s); if (s <= 0) { clearInterval(t); box.querySelector("form").requestSubmit(); } }, 1000);
          return;
        }
        status.style.color = ""; status.textContent = err?.code === "not_buyer" && FROM_PURCHASE ? TL.slow : errMsg(err); btn.disabled = false; btn.textContent = TL.enter;
      }
    } },
      loginHero(), FROM_PURCHASE ? h("p", { class: "card", role: "status", style: "background:var(--mint-soft);color:var(--mint);font-weight:800;text-align:center;padding:12px" }, TL.paid) : null, h("h1", { id: "login-title" }, TL.title), h("p", { class: "muted" }, TL.text),

      h("label", { class: "stack", style: "gap:6px;text-align:left;font-weight:700" }, TL.email, email),
      btn, status,
      h("p", { class: "muted small" }, TL.help),
      h("button", { type: "button", class: "plain", onclick: () => { box.remove(); __showCode(); } }, TL.codeLink)));
  document.body.append(box); setTimeout(() => email.focus(), 50);
}
const __showCode = showAccess;
showAccess = function (msg) { return window.__needLogin ? showLogin(msg) : __showCode(msg); };

function accountCard() {
  let n = userName(); try { n = n || localStorage.getItem("chef-luna-email") || ""; } catch {} if (!n) return null;
  return h("section", { class: "card row between" }, h("div", { class: "stack", style: "gap:2px" }, h("span", { class: "muted small", style: "font-weight:700" }, TL.account), h("b", {}, n)),
    h("button", { class: "plain", onclick: async () => {
      await fetch("/api/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
      try { localStorage.removeItem(NAME_LS); localStorage.removeItem("chef-luna-email"); localStorage.removeItem("chef-luna-key"); } catch {}
      toast(TL.loggedOut); window.__needLogin = true; render(); showLogin();
    } }, TL.logout));
}

/* ===== v3.3: telas completas ===== */
const I18N7 = {
  pt: { hi: (n) => n ? `Olá, ${n}! 👋` : "Olá! 👋", what: "O que vamos cozinhar hoje?", searchPh: "Buscar entre 300 pratos…", go: "Buscar",
    q: ["⚡ Rápidos", "🥗 Fit", "🔥 Assados", "🎲 Surpresa"], recipes: "receitas", cats: "categorias", done: "feitos",
    categories: "Categorias", seeAll: "Ver todos", today: "Prato do dia", quick: "Prontos em até 30 min", popular: "Favoritos da comunidade", level: "Seu nível", tip: "Dica da chef de hoje",
    cook: "Cozinhar agora", min: "min", diff: "dificuldade", serves: "porções", cat: "categoria", fav: "Favoritar", unfav: "Tirar dos favoritos" },
  es: { hi: (n) => n ? `¡Hola, ${n}! 👋` : "¡Hola! 👋", what: "¿Qué cocinamos hoy?", searchPh: "Buscar entre 300 platos…", go: "Buscar",
    q: ["⚡ Rápidos", "🥗 Fit", "🔥 Al horno", "🎲 Sorpresa"], recipes: "recetas", cats: "categorías", done: "hechos",
    categories: "Categorías", seeAll: "Ver todos", today: "Plato del día", quick: "Listos en 30 min o menos", popular: "Favoritos de la comunidad", level: "Tu nivel", tip: "Consejo de la chef de hoy",
    cook: "Cocinar ahora", min: "min", diff: "dificultad", serves: "porciones", cat: "categoría", fav: "Agregar a favoritos", unfav: "Quitar de favoritos" },
};
const T7 = I18N7[(document.documentElement.lang || "pt").slice(0, 2)] || I18N7.pt;
const CAT_ICON = { br: "🍲", as: "🔥", gr: "🍢", fr: "🍗", mo: "🥘", ma: "🍝", ar: "🍚", sa: "🥗", la: "🥪", sg: "🥟", si: "🍜", ori: "🥢", mex: "🌮", med: "🫒", ind: "🍛", fit: "💪" };
const nameNow = () => { try { return (localStorage.getItem("chef-luna-name") || "").split(" ")[0]; } catch { return ""; } };
const daySeed = () => { const t = new Date(); return t.getFullYear() * 400 + t.getMonth() * 32 + t.getDate(); };
const dots = (n) => h("span", { class: "dots", "aria-label": DIF[n] }, [1, 2, 3].map(i => h("i", { class: i <= n ? "on" : "" })));

/* cartão de prato completo: arte, coração, tempo, dificuldade, estrelas */
dishCard = (d) => {
  const favBtn = h("span", { class: "fav", role: "button", tabindex: "0", "aria-label": isFav(d.id) ? T7.unfav : T7.fav, onclick: (e) => { e.stopPropagation(); const on = toggle("fav", d.id); favBtn.textContent = on ? "♥" : "♡"; toast(on ? "♥" : "♡"); }, onkeydown: (e) => { if (e.key === "Enter") e.currentTarget.click(); } }, isFav(d.id) ? "♥" : "♡");
  return h("button", { class: "dish", onclick: () => go("prato", d) },
    h("div", { class: "art", style: `background:radial-gradient(circle at 50% 45%, color-mix(in srgb, ${CAT[d.cat][1]} 38%, var(--surface)), color-mix(in srgb, ${CAT[d.cat][1]} 14%, var(--surface)))` }, dishArt(d),
      h("div", { class: "over" }, h("span", { class: "mini" }, `⏱ ${d.min} ${T7.min}`), st.notes[d.id]?.stars ? h("span", { class: "mini" }, "★ " + st.notes[d.id].stars) : null)),
    favBtn, isDone(d.id) ? h("span", { class: "badge", style: "top:14px;left:14px;right:auto" }, "✓") : null,
    h("span", { class: "no" }, `${CAT_ICON[d.cat]} ${CAT[d.cat][0]}`),
    h("span", { class: "nm" }, d.name),
    h("span", { class: "meta", style: "display:flex;align-items:center;gap:6px" }, dots(d.dif), DIF[d.dif]));
};

function statTiles(d) {
  if (!d.id) return null;
  return h("div", { class: "tiles" },
    h("div", { class: "tile" }, h("span", { class: "e" }, "⏱"), h("b", {}, `${d.min}`), h("span", {}, T7.min)),
    h("div", { class: "tile" }, h("span", { class: "e" }, "🔥"), h("b", {}, DIF[d.dif]), h("span", {}, T7.diff)),
    h("div", { class: "tile" }, h("span", { class: "e" }, "👥"), h("b", {}, String(portions)), h("span", {}, T7.serves)),
    h("div", { class: "tile" }, h("span", { class: "e" }, CAT_ICON[d.cat]), h("b", { style: "font-size:12px" }, CAT[d.cat][0]), h("span", {}, T7.cat)));
}

function loginHero() {
  const plates = h("div", { class: "plates", "aria-hidden": "true" });
  [[4, "left:-18px;top:18px"], [98, "right:-16px;top:4px"], [206, "right:6px;bottom:-14px"], [140, "left:4px;bottom:-18px"]].forEach(([id, pos]) => { const a = dishArt(DISHES[id] || DISHES[0], 92); a.style.cssText = pos; plates.append(a); });
  return h("div", { class: "loginhero" }, plates, lunaSVG(150, true), h("span", { class: "tagline" }, "👑 +300 · Chef Luna"));
}

function vHome() {
  const seed = daySeed();
  const today = DISHES.length ? DISHES[(seed * 37) % DISHES.length] : null;
  const quick = DISHES.filter(d => d.min <= 30).sort((a, b) => ((a.id * 7 + seed) % 53) - ((b.id * 7 + seed) % 53)).slice(0, 10);
  const popular = [5, 61, 179, 221, 280, 128, 33, 150].map(i => DISHES[(i + seed) % DISHES.length]).filter(Boolean);
  const search = h("input", { id: "home-search", placeholder: T7.searchPh, "aria-label": T7.searchPh, onkeydown: (e) => { if (e.key === "Enter") { query = search.value; filter = "todos"; go("explorar"); } } });
  const quickActs = [() => { filter = "rapidos"; query = ""; go("explorar"); }, () => { filter = "fit"; query = ""; go("explorar"); }, () => { filter = "as"; query = ""; go("explorar"); },
    () => { const pool = DISHES.filter(x => !isDone(x.id)); go("prato", pool[Math.floor(Math.random() * pool.length)] || DISHES[0]); }];
  const L = typeof levelInfo === "function" ? levelInfo() : null;
  const tips = (typeof T2 !== "undefined" && T2.tips) || [];
  return h("div", { class: "stack", style: "gap:20px" }, topbar(),
    h("section", { class: "hx" },
      lunaSVG(104, true),
      h("p", { class: "hi" }, T7.hi(nameNow())), h("h1", {}, T7.what),
      h("div", { class: "search" }, h("span", { "aria-hidden": "true" }, "🔎"), search, h("button", { onclick: () => { query = search.value; filter = "todos"; go("explorar"); } }, T7.go)),
      h("div", { class: "quick" }, T7.q.map((t, i) => h("button", { onclick: quickActs[i] }, t)))),
    h("div", { class: "stats" },
      h("div", { class: "stat" }, h("b", {}, String(DISHES.length || 300)), h("span", {}, T7.recipes)),
      h("div", { class: "stat" }, h("b", {}, String(Object.keys(CAT).length)), h("span", {}, T7.cats)),
      h("div", { class: "stat" }, h("b", { style: "color:var(--mint)" }, String(st.done.length)), h("span", {}, T7.done))),
    h("section", { class: "stack", style: "gap:10px" }, h("div", { class: "sechead" }, h("h2", {}, T7.categories), h("button", { class: "plain", onclick: () => { filter = "todos"; go("explorar"); } }, T7.seeAll)),
      h("div", { class: "hscroll" }, Object.entries(CAT).map(([k, v]) => h("button", { class: "cat", onclick: () => { filter = k; query = ""; go("explorar"); } },
        h("span", { class: "ico", style: `background:color-mix(in srgb, ${v[1]} 28%, var(--surface))` }, CAT_ICON[k]), v[0])))),
    typeof pantryCta === "function" ? pantryCta() : null,
    today ? h("button", { class: "feature", onclick: () => go("prato", today) },
      h("div", { class: "art", style: `background:radial-gradient(circle at 50% 50%, color-mix(in srgb, ${CAT[today.cat][1]} 40%, var(--surface)), var(--lav-soft))` }, h("span", { class: "badge2" }, "⭐ " + T7.today), dishArt(today, 170)),
      h("div", { class: "body" }, h("h2", {}, today.name), h("div", { class: "chiprow" }, h("span", { class: "mini" }, `⏱ ${today.min} ${T7.min}`), h("span", { class: "mini y" }, DIF[today.dif]), h("span", { class: "mini g" }, `${CAT_ICON[today.cat]} ${CAT[today.cat][0]}`)),
        h("span", { style: "background:var(--lav);color:var(--lav-ink);display:block;text-align:center;border-radius:16px;padding:12px;font-family:var(--display);font-weight:800;margin-top:4px" }, T7.cook + " →"))) : null,
    h("section", { class: "stack", style: "gap:10px" }, h("div", { class: "sechead" }, h("h2", {}, "⚡ " + T7.quick), h("button", { class: "plain", onclick: () => { filter = "rapidos"; go("explorar"); } }, T7.seeAll)), h("div", { class: "hscroll" }, quick.map(dishCard))),
    L ? h("button", { class: "card", onclick: () => go("meus"), style: "display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center;text-align:left;color:var(--ink);width:100%" }, lunaSVG(56),
      h("div", { class: "stack", style: "gap:6px" }, h("span", { class: "muted small", style: "font-weight:700" }, T7.level), h("b", { style: "font-family:var(--display);font-size:18px" }, L.name), h("div", { class: "prog" }, h("i", { style: `width:${Math.round(L.pct * 100)}%` })))) : null,
    h("section", { class: "stack", style: "gap:10px" }, h("div", { class: "sechead" }, h("h2", {}, "💛 " + T7.popular), h("button", { class: "plain", onclick: () => { filter = "todos"; go("explorar"); } }, T7.seeAll)), h("div", { class: "hscroll" }, popular.map(dishCard))),
    tips.length ? h("section", { class: "card tipcard" }, h("span", { style: "font-size:34px" }, "💡"), h("div", { class: "stack", style: "gap:4px" }, h("b", {}, T7.tip), h("span", { class: "small", style: "font-weight:600" }, tips[seed % tips.length]))) : null);
}

/* ===== v3.5: depois do pagamento, abrir direto no login ===== */
// Links aceitos: https://TU-APP/?compra=1  ·  https://TU-APP/#entrar  ·  opcionais: &email=...&nombre=...
const PRE = (() => {
  const q = new URLSearchParams(location.search);
  const fromPurchase = q.has("compra") || q.has("purchase") || location.hash === "#entrar";
  const email = String(q.get("email") || q.get("buyer_email") || "").trim().slice(0, 254);
  const name = String(q.get("nombre") || q.get("name") || q.get("buyer_name") || "").trim().slice(0, 80);
  // tira e-mail e nome do endereço na hora (não ficam no histórico nem em prints)
  if (location.search || location.hash === "#entrar") { try { history.replaceState(null, "", location.pathname); } catch {} }
  return { fromPurchase, email: /^\S+@\S+\.\S+$/.test(email) ? email : "", name };
})();
const FROM_PURCHASE = PRE.fromPurchase;
Object.assign(TL, {
  paid: "✅ ¡Pago confirmado! Entra para empezar a cocinar con Luna.",
  confirming: (s) => `Estamos confirmando tu pago con Hotmart… volvemos a intentar en ${s} s.`,
  slow: "Tu pago todavía no llegó. Puede tardar unos minutos: inténtalo de nuevo en un momento con el mismo email de la compra.",
});
// quem chega da compra vê o login direto, mesmo antes de a IA ser chamada
if (FROM_PURCHASE) window.__needLogin = true;

/* ===== v4.0: Luna sin IA de pago — recetas dentro de la app y respuestas listas (todo gratis) ===== */
const RB = {}; // recetas cargadas por id
const loadedCats = new Set();
function parseRecipes(txt) {
  const out = []; let r = null;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.trim(); if (!line || line.startsWith("#")) continue;
    if (line.startsWith("=")) {
      const [id, tags, nut, ...desc] = line.slice(1).split("|");
      const [kcal, p, c, g] = (nut || "").split(",").map(Number);
      r = { id: Number(id), tags: (tags || "").split(",").filter(Boolean), descricao: desc.join("|"), ingredientes: [], passos: [], dicas: [], erros_comuns: [], toque_chef: "", harmoniza: "", nutricao: kcal ? { kcal, proteina_g: p, carbo_g: c, gordura_g: g } : null, porcoes: 4 };
      out.push(r); continue;
    }
    if (!r) continue;
    if (line.startsWith("*")) { r.toque_chef = line.slice(1).trim(); continue; }
    if (line.startsWith("!")) { r.erros_comuns.push(line.slice(1).trim()); continue; }
    if (line.startsWith(">")) { const v = line.slice(1).trim(); r.harmoniza = v === "—" ? "" : v; continue; }
    const parts = line.split("|");
    if (parts.length >= 4 && /^[a-z]+$/.test(parts[0])) { r.passos.push({ acao: parts[0], titulo: parts[1], instrucao: parts[2], tempo_min: Number(parts[3]) || 0 }); continue; }
    if (line.includes("=")) { r.ingredientes = line.split(";").map(s => { const [item, ...q] = s.split("="); return { item: item.trim(), quantidade: q.join("=").trim() }; }).filter(i => i.item); }
  }
  return out;
}
async function loadCat(cat) {
  if (loadedCats.has(cat)) return;
  try {
    const t = await fetch(`recetas/${cat}.txt`).then(r => r.ok ? r.text() : "");
    for (const r of parseRecipes(t)) { const d = byId(r.id); RB[r.id] = { ...r, nome: d?.name || "", tempo_total_min: d?.min || 0, dificuldade: DIF[d?.dif] || "", busca_video: d ? "receta " + d.name : "", dicas: r.toque_chef ? [r.toque_chef] : [], mise_en_place: [] }; }
    loadedCats.add(cat);
  } catch {}
}
async function localRecipe(d) { if (!d?.id) return null; await loadCat(d.cat); return RB[d.id] ? structuredClone(RB[d.id]) : null; }
let allLoaded = null;
const loadAll = () => (allLoaded ??= Promise.all(Object.keys(CAT).map(loadCat)));

/* --- palabras --- */
const STOP = new Set("de del la las el los un una unos unas y o con sin para por que me mi quiero algo tengo hay en a al lo le se es como mas muy pero tambien hacer hago cocinar plato platos receta recetas pollo comida casa hoy algun alguna favor".split(" "));
const words = (s) => norm(s).replace(/[^a-z0-9ñ\s]/g, " ").split(/\s+/).filter(w => w.length > 2 && !STOP.has(w)).map(w => w.replace(/(es|s)$/, ""));
const BASICS = ["sal", "aceite", "agua", "ajo", "cebolla", "pimienta", "pollo", "pechuga", "muslo", "contramuslo", "alita", "presa", "limon"];
const isBasic = (item) => BASICS.some(b => norm(item).includes(b));

function scoreDish(d, ws) {
  const name = norm(d.name), keys = norm(d.keys), ing = RB[d.id] ? norm(RB[d.id].ingredientes.map(i => i.item).join(" ")) : "", cat = norm(CAT[d.cat][0]);
  let s = 0;
  for (const w of ws) { if (name.includes(w)) s += 3; if (keys.includes(w)) s += 2; if (ing.includes(w)) s += 1.5; if (cat.includes(w)) s += 1; }
  return s;
}

/* --- con lo que tengo --- */
async function localPantry(items) {
  await loadAll();
  const have = items.map(norm);
  const res = DISHES.map(d => {
    const r = RB[d.id]; if (!r) return null;
    const usa = [], falta = [];
    for (const i of r.ingredientes) {
      if (isBasic(i.item)) continue;
      const n = norm(i.item);
      const hit = have.find(h => n.includes(h) || h.split(" ").some(w => w.length > 3 && n.includes(w)));
      hit ? usa.push(i.item) : falta.push(i.item);
    }
    return usa.length ? { id: d.id, usa: [...new Set(usa)].slice(0, 5), falta: falta.slice(0, 4), s: usa.length * 3 - falta.length } : null;
  }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 5).map(({ s, ...x }) => x);
  return { pratos: res, criacao: res.length ? null : { nome: "Pollo salteado con lo que tienes", descricao: "Saltea el pollo en cubos con " + items.slice(0, 4).join(", ") + ", ajo y cebolla; termina con un chorrito de limón." } };
}

/* --- adaptar a una dieta --- */
const DIETS = [
  { re: /lactos|lacteo|leche|queso/, tag: "sl", bad: ["crema de leche", "leche", "queso", "mantequilla", "yogur", "mozzarella", "parmesano", "catupiry", "ricota", "requesón", "nata"], sw: { "crema de leche": "crema de coco", "leche": "bebida vegetal sin azúcar", "mantequilla": "aceite de oliva", "yogur": "yogur de coco", "queso": "levadura nutricional (o queso vegano)", "mozzarella": "queso vegano", "parmesano": "levadura nutricional", "catupiry": "queso crema vegano", "ricota": "tofu firme desmenuzado", "nata": "crema de coco" } },
  { re: /gluten|celiac|trigo/, tag: "sg", bad: ["fettuccine", "penne", "fusilli", "tallarines", "lasaña", "canelón", "canelones", "conchiglioni", "ravioles", "capeletis", "ñoquis", "ramen", "lo mein", "yakisoba", "pan árabe", "pan pita", "pan de molde", "brioche", "baguette", "ciabatta", "hojaldre", "croissant", "burgol", "tortillas grandes", "pan francés", "panes", "láminas", "placas", "tapas de empanada", "masa de", "harina", "pan rallado", "pan", "pasta", "espagueti", "fideos", "salsa de soya", "tortilla de trigo", "masa", "cerveza", "panko", "trigo"], sw: { "harina": "harina de arroz o fécula de maíz", "pan rallado": "copos de maíz triturados (sin gluten)", "panko": "copos de maíz triturados (sin gluten)", "pasta": "pasta sin gluten", "espagueti": "espagueti sin gluten", "fideos": "fideos de arroz", "salsa de soya": "tamari sin gluten", "tortilla de trigo": "tortilla de maíz", "pan": "pan sin gluten", "cerveza": "cerveza sin gluten", "masa": "masa sin gluten", "trigo": "quinoa" }, def: "versión sin gluten (revisa la etiqueta)" },
  { re: /low ?carb|carbohidrat|keto|cetog/, tag: "lc", bad: ["fettuccine", "penne", "fusilli", "tallarines", "lasaña", "canelón", "canelones", "conchiglioni", "ravioles", "capeletis", "ñoquis", "ramen", "lo mein", "yakisoba", "pan árabe", "pan pita", "pan de molde", "brioche", "baguette", "ciabatta", "hojaldre", "croissant", "burgol", "tortillas grandes", "pan francés", "panes", "láminas", "placas", "tapas de empanada", "masa de", "arroz", "papa", "pasta", "espagueti", "pan", "harina", "azúcar", "maíz", "tortilla", "yuca", "camote", "fideos", "miel"], sw: { "arroz": "arroz de coliflor", "papa": "coliflor o calabacín", "pasta": "fideos de calabacín", "espagueti": "espaguetis de calabacín", "pan": "hojas de lechuga", "harina": "harina de almendra", "azúcar": "eritritol (o nada)", "maíz": "pimiento en cubos", "tortilla": "hoja de lechuga grande", "yuca": "coliflor", "camote": "calabaza", "fideos": "fideos de calabacín", "miel": "endulzante sin azúcar" }, def: "verduras (calabacín, coliflor o lechuga) en lugar de la masa" },
  { re: /grasa|ligero|light|dieta|caloria|adelgaz/, tag: "lig", bad: ["crema de leche", "mantequilla", "aceite para freír", "tocino", "queso", "mozzarella", "mayonesa", "nata"], sw: { "crema de leche": "yogur natural (al final, sin hervir)", "mantequilla": "1 cdta de aceite de oliva", "aceite para freír": "horno o freidora de aire", "tocino": "pechuga de pavo", "queso": "queso fresco light", "mozzarella": "mozzarella light", "mayonesa": "yogur natural con limón", "nata": "yogur natural" } },
  { re: /picante|pique|chile|aji|enchil/, tag: null, bad: ["chile", "chipotle", "guindilla", "pimienta de cayena", "ají", "gochujang", "jalapeño", "picante"], sw: { "chile": "pimiento dulce", "chipotle": "pimentón ahumado dulce", "guindilla": "pimiento dulce", "pimienta de cayena": "pimentón dulce", "ají": "pimiento amarillo dulce", "gochujang": "pasta de tomate con miel", "jalapeño": "pimiento verde", "picante": "suave" } },
  { re: /man[ií]|cacahuate|cacahuete/, tag: null, allergy: true, bad: ["maní", "cacahuate", "mantequilla de maní"], sw: { "maní": "semillas de girasol tostadas", "cacahuate": "semillas de girasol tostadas", "mantequilla de maní": "tahini" } },
  { re: /huevo/, tag: null, allergy: true, bad: ["huevo", "huevos", "mayonesa"], sw: { "huevo": "1 cda de fécula + 3 cdas de agua (para empanizar)", "huevos": "fécula disuelta en agua", "mayonesa": "yogur natural" } },
  { re: /mariscos|camar[oó]n|marisco/, tag: null, allergy: true, bad: ["camarón", "camarones"], sw: { "camarón": "omitir (más maní o castañas)", "camarones": "omitir" } },
];
async function localAdapt(d, restriction) {
  const r = await localRecipe(d);
  const t = norm(restriction);
  if (/sin pollo|vegetari|vegan/.test(t)) {
    await loadAll();
    return { possivel: false, motivo: "Todas nuestras recetas llevan pollo: es el corazón del recetario.", alternativas: DISHES.filter(x => RB[x.id]?.tags.includes("lig")).slice(0, 3).map(x => x.id) };
  }
  if (!r) throw { code: "no_ai" };
  const rules = DIETS.filter(x => x.re.test(t));
  if (!rules.length) return { possivel: true, trocas: [], alergia: /alerg/.test(t), ...r, descricao: (r.descricao || "") + " Revisa los ingredientes según tu restricción: no encontramos un cambio automático para ella." };
  const trocas = []; let alergia = /alerg/.test(t);
  const ingredientes = r.ingredientes.map(i => {
    let item = i.item;
    for (const rule of rules) {
      if (rule.allergy) alergia = true;
      if (rule.tag && r.tags.includes(rule.tag)) continue;
      const n = norm(item);
      const bad = rule.bad.find(b => n.includes(norm(b)));
      if (bad) { const to = rule.sw[bad] || rule.sw[Object.keys(rule.sw).find(k => n.includes(norm(k)))] || rule.def || "omitir"; trocas.push({ de: item, para: to }); item = to.charAt(0).toUpperCase() + to.slice(1); break; }
    }
    return { ...i, item };
  });
  const passos = r.passos.map(p => { let s = p.instrucao; for (const tr of trocas) s = s.replace(new RegExp(tr.de.split(" ")[0], "ig"), tr.para.split(" (")[0]); return { ...p, instrucao: s }; });
  return { possivel: true, alergia, trocas, ...r, ingredientes, passos };
}

/* --- cambiar un ingrediente --- */
const SWAPS = [
  [/crema de leche|nata/, [["Yogur natural", "la misma cantidad", "Más ligero; agrégalo al final sin hervir."], ["Crema de coco", "la misma cantidad", "Sin lactosa, sabor suave a coco."], ["Leche + 1 cda de fécula", "1 taza", "Espesa sin crema."]]],
  [/queso crema|catupiry|requeij/, [["Ricota con un poco de leche", "la misma cantidad", "Más ligera."], ["Queso fresco batido", "la misma cantidad", "Textura parecida."]]],
  [/mozzarella|queso/, [["Queso fresco o blanco", "la misma cantidad", "Funde menos, sabor suave."], ["Parmesano rallado", "la mitad", "Más sabor con menos cantidad."]]],
  [/mantequilla/, [["Aceite de oliva", "3/4 de la cantidad", "Sin lactosa."], ["Margarina", "la misma cantidad", "Resultado muy parecido."]]],
  [/pan rallado|panko/, [["Copos de maíz triturados", "la misma cantidad", "Más crujiente y sin gluten."], ["Harina de maíz", "la misma cantidad", "Capa fina y dorada."], ["Avena en hojuelas", "la misma cantidad", "Más fibra."]]],
  [/harina/, [["Fécula de maíz", "la mitad", "Espesa más."], ["Harina de arroz", "la misma cantidad", "Sin gluten."]]],
  [/crema de coco|leche de coco/, [["Crema de leche", "la misma cantidad", "Pierde el sabor a coco."], ["Leche + 1 cda de mantequilla", "la misma cantidad", "Más ligera."]]],
  [/salsa de soya|soya|shoyu/, [["Tamari", "la misma cantidad", "Sin gluten."], ["Sal + 1 cdta de azúcar morena", "a gusto", "Si no tienes nada parecido."]]],
  [/vino/, [["Caldo de pollo + 1 cda de vinagre", "la misma cantidad", "Sin alcohol."], ["Jugo de uva", "la misma cantidad", "Más dulce."]]],
  [/cerveza/, [["Caldo de pollo", "la misma cantidad", "Sin alcohol."], ["Cerveza sin alcohol", "la misma cantidad", "Igual sabor."]]],
  [/limon/, [["Vinagre", "la mitad", "Más ácido."], ["Jugo de naranja", "el doble", "Más suave y dulce."]]],
  [/miel/, [["Azúcar morena", "la misma cantidad", "Igual dulzor."], ["Jarabe de maple", "la misma cantidad", "Sabor más intenso."]]],
  [/arroz/, [["Quinoa", "la misma cantidad", "Más proteína."], ["Arroz de coliflor", "el doble", "Bajo en carbohidratos."]]],
  [/papa|patata/, [["Camote", "la misma cantidad", "Más dulce."], ["Yuca", "la misma cantidad", "Más consistente."], ["Coliflor", "la misma cantidad", "Bajo en carbohidratos."]]],
  [/huevo/, [["1 cda de fécula + 3 cdas de agua", "por huevo", "Para empanizar o ligar."], ["Yogur natural", "3 cdas por huevo", "Para masas."]]],
  [/pechuga/, [["Muslo deshuesado", "la misma cantidad", "Más jugoso."], ["Solomillo de pollo", "la misma cantidad", "Igual de tierno."]]],
  [/muslo|contramuslo/, [["Pechuga", "la misma cantidad", "Más magra; cocina menos tiempo."]]],
  [/tomate/, [["Tomate en lata", "la misma cantidad", "Más práctico."], ["Pasta de tomate + agua", "2 cdas + 1/2 taza", "Sabor concentrado."]]],
  [/maiz|elote/, [["Arvejas", "la misma cantidad", "Color y dulzor."], ["Pimiento en cubos", "la misma cantidad", "Bajo en carbohidratos."]]],
  [/champi|hongo/, [["Berenjena en cubos", "la misma cantidad", "Textura parecida."], ["Calabacín", "la misma cantidad", "Más suave."]]],
];
function localSwap(item) {
  const n = norm(item);
  const hit = SWAPS.find(([re]) => re.test(n));
  const opts = hit ? hit[1] : [["Un ingrediente de textura parecida", "la misma cantidad", "Elige algo similar en sabor y consistencia."], ["Omitirlo", "—", "Si no es el ingrediente principal, la receta funciona igual."]];
  return { opcoes: opts.map(([item, quantidade, observacao]) => ({ item, quantidade, observacao })) };
}

/* --- dudas mientras cocinas --- */
const FAQ = [
  [/(agua|jugo|suelta|solt|hervid|cocid.*agua)/, "Sube el fuego y no muevas el pollo: deja que el líquido se evapore. Cocina en tandas para no amontonar y en 2 o 3 minutos empieza a dorar."],
  [/(cocid|crudo|rosad|listo|hecho|punto|temperatura)/, "El pollo está listo cuando el centro llega a 74 °C, el jugo sale transparente y no hay partes rosadas junto al hueso. Si dudas, corta la pieza más gruesa."],
  [/(seco|duro|chiclos|correos)/, "Para que no quede seco: no lo cocines de más, usa muslo si puedes, y deja reposar 5 minutos antes de cortar. Si ya está seco, sírvelo con más salsa."],
  [/(cort|separ|granul|grumos)/, "Si la salsa se cortó, apaga el fuego y bate con una cucharada de agua fría o un poco de crema. La próxima vez agrega los lácteos con el fuego bajo y sin hervir."],
  [/(espes|aguad|liquid|ralo)/, "Para espesar: disuelve 1 cda de fécula de maíz en un poco de agua fría y agrégala hirviendo suave, revolviendo 1 minuto. O deja reducir sin tapa."],
  [/(sal|salad)/, "Si quedó salado: agrega una papa en trozos y cocina 10 minutos, o suma más líquido sin sal (agua, crema o tomate). Un toque de limón también ayuda."],
  [/(quem|pegad|pego|fondo)/, "Si se pegó: no raspes el fondo. Pasa todo lo que no está quemado a otra olla y sigue allí. Baja el fuego y revuelve más seguido."],
  [/(aceite|salpic|fuego|llama)/, "Si el aceite se prende fuego, apaga la hornalla y tapa la olla. ¡Nunca uses agua! Para que no salpique, seca bien el pollo antes de freír."],
  [/(congel|descongel|helad)/, "Descongela en la nevera de un día para otro, o en agua fría dentro de una bolsa cerrada cambiando el agua cada 30 minutos. Nunca a temperatura ambiente."],
  [/(marin|adob|cuanto tiempo|reposar)/, "Marina al menos 30 minutos y como máximo 24 horas en la nevera. Con mucho limón o vinagre, no pases de 4 horas porque la carne se ablanda demasiado."],
  [/(dorad|dorar|color|crujient)/, "Para dorar: seca el pollo, usa sartén bien caliente y no lo muevas los primeros 3 minutos. Para crujiente, fríe en tandas o usa horno a 220 °C."],
  [/(horno|freidora|air ?fryer)/, "En la freidora de aire: 180 °C, sin amontonar, dando vuelta a la mitad. Muslos 22–25 min, pechuga en cubos 12–15 min, alitas 25 min."],
  [/(guard|nevera|refriger|dura|sobr)/, "El pollo cocido dura 3 días en la nevera en recipiente cerrado y 3 meses congelado. Recalienta hasta que esté bien caliente en el centro."],
];
function localHelp(q) { const n = norm(q); const hit = FAQ.find(([re]) => re.test(n)); return { resposta: hit ? hit[1] : "Buena pregunta. Cocina a fuego medio, prueba la sal al final y recuerda que el pollo está listo a 74 °C en el centro. Si me cuentas qué ves en la olla, te ayudo mejor." }; }

/* --- conversar con Luna sin IA --- */
async function localChat(history) {
  const last = [...(history || [])].reverse().find(m => m.role === "user")?.content || "";
  const n = norm(last);
  const faq = FAQ.find(([re]) => re.test(n));
  await loadAll();
  const ws = words(last);
  let pool = DISHES;
  for (const rule of DIETS) if (rule.tag && rule.re.test(n)) pool = pool.filter(d => RB[d.id]?.tags.includes(rule.tag));
  if (/rapid|rapido|minutos|prisa/.test(n)) pool = pool.filter(d => d.min <= 30);
  const ranked = pool.map(d => [d, scoreDish(d, ws)]).filter(([, s]) => s > 0 || !ws.length).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([d]) => d.id);
  const ids = ranked.length ? ranked : pool.slice(0, 4).map(d => d.id);
  const resposta = faq && !ranked.length ? faq[1] : faq ? faq[1] + " Y mira estas recetas:" : ids.length ? "¡Mira lo que encontré para ti! Toca un plato para ver la receta completa." : "No encontré algo así. Prueba con un ingrediente o el tipo de plato que quieres.";
  return { resposta, pratos: ids, criacao: null };
}

/* --- receta de "Creación de Luna" sin IA: la receta del catálogo más parecida --- */
async function localCreation(name, desc) {
  await loadAll();
  const ws = words(name + " " + desc);
  const best = DISHES.map(d => [d, scoreDish(d, ws)]).sort((a, b) => b[1] - a[1])[0]?.[0];
  const r = best ? await localRecipe(best) : null;
  if (!r) throw { code: "no_ai" };
  return { ...r, descricao: `Basada en «${best.name}», la receta más parecida de tu recetario.` };
}

/* --- desvío: primero gratis, la IA gratuita solo donde ayuda (foto/charla) --- */
const FALLBACK_CODES = new Set(["no_ai", "rate_limited", "budget", "upstream_error", "offline", "config", "refused", "invalid_json"]);
const __aiNet = ai;
ai = async function (kind, p) {
  if (kind === "recipe") { const d = p.id ? byId(p.id) : null; const lr = d ? await localRecipe(d) : null; if (lr) return lr; }
  if (kind === "swap") return localSwap(p.item);
  if (kind === "help") { try { return await __aiNet(kind, p); } catch (e) { if (FALLBACK_CODES.has(e?.code)) return localHelp(p.question); throw e; } }
  try { return await __aiNet(kind, p); }
  catch (e) {
    if (!FALLBACK_CODES.has(e?.code)) throw e;
    if (kind === "pantry") return localPantry(p.items || []);
    if (kind === "adapt") return localAdapt(p.id ? byId(p.id) : { id: 0, name: p.name }, p.restriction);
    if (kind === "chat") return localChat(p.history);
    if (kind === "recipe") return localCreation(p.name, p.desc || "");
    if (kind === "photo") throw { code: "photo_free_off" };
    throw e;
  }
};
Object.assign(ERR, { photo_free_off: "Reconocer fotos necesita la IA gratuita de Google, que no está activada o llegó al límite de hoy. Escríbele a Luna qué plato es y te ayuda igual.", no_ai: "Esta función necesita la IA gratuita, que no está activada. Usa la búsqueda o «Cocinar con lo que tengo»." });
loadAll(); // precarga el recetario en segundo plano (y queda disponible sin internet)


/* ===== v5.0 · Funciones nuevas 1/6: receta con una foto o un audio ===== */
st.prefs.likes = Array.isArray(st.prefs.likes) ? st.prefs.likes : [];
st.prefs.seen = Array.isArray(st.prefs.seen) ? st.prefs.seen : [];
const FRIDGE = ["papa", "queso", "crema de leche", "tomate", "maíz", "arroz", "pasta", "pimiento", "zanahoria", "limón", "huevo", "queso crema", "tocino", "jamón", "yuca", "brócoli", "coliflor", "calabacín", "espinaca", "champiñones", "camote", "lechuga", "pepino", "aguacate", "mango", "piña", "naranja", "frijoles", "garbanzos", "leche", "mantequilla", "yogur", "pan", "tortillas", "miel", "salsa de soya", "leche de coco", "pan rallado", "berenjena", "cebolleta"];
const ING_STOP = new Set("picado picada picados picadas cortado cortada cubos rodajas grande grandes mediano mediana pequeño pequeña unidad unidades fresco fresca frescos frescas entero entera molido molida rallado rallada cocido cocida deshuesado deshuesada sin piel trozos tiras gusto taza tazas cucharada cucharadas cdas cdta pizca puñado hoja hojas diente dientes rama ramas filete filetes presas muslos muslo contramuslo contramuslos pechuga pechugas alitas pollo gallina caldo agua sal aceite pimienta ajo cebolla limon blanco blanca negro negra rojo roja verde amarillo dulce extra virgen opcional".split(" "));
let ING_WORDS = null;
async function ingWords() {
  if (ING_WORDS) return ING_WORDS; await loadAll(); const s = new Set();
  for (const r of Object.values(RB)) for (const i of r.ingredientes) for (const w of norm(String(i.item).replace(/\(.*?\)/g, "")).replace(/[^a-z0-9ñ\s]/g, " ").split(/\s+/)) if (w.length > 3 && !ING_STOP.has(w) && !STOP.has(w)) s.add(w);
  return (ING_WORDS = s);
}
// lo que la persona dijo o escribió -> ingredientes que reconocemos
async function itemsFromText(text) {
  const n = " " + norm(text).replace(/[^a-z0-9ñ\s]/g, " ").replace(/\s+/g, " ") + " ";
  const out = []; let rest = n;
  for (const f of [...FRIDGE, ...T5.common].sort((a, b) => b.length - a.length)) { const k = norm(f); if (rest.includes(" " + k + " ") || rest.includes(" " + k + "s ") || rest.includes(" " + k + "es ")) { if (!out.includes(f)) out.push(f); rest = rest.split(k).join(" "); } }
  const iw = await ingWords();
  for (const w of rest.split(" ")) { if (w.length < 4 || STOP.has(w)) continue; const sing = w.replace(/(es|s)$/, ""); const hit = iw.has(w) ? w : iw.has(sing) ? sing : null; if (hit && !out.some(o => norm(o).includes(hit))) out.push(hit); }
  return out.slice(0, 15);
}
async function dishFromText(text) {
  await loadAll(); const ws = words(text); if (!ws.length) return null;
  const best = DISHES.map(d => { const nm = norm(d.name); let s = 0; for (const w of ws) if (nm.includes(w)) s += 3; return [d, s]; }).sort((a, b) => b[1] - a[1])[0];
  return best && best[1] >= 3 && best[1] >= ws.length * 3 * 0.6 ? best[0] : null;
}
// Claude dentro de la app (solo donde está disponible): mira la foto de verdad
let __samp = null;
const lunaSample = () => (__samp ??= (async () => { try { if (typeof claude === "undefined" || !claude?.use) return null; return await Promise.race([claude.use("sample"), new Promise(r => setTimeout(() => r(null), 9000))]); } catch { return null; } })());
const dataURLtoBlob = (u) => { const [m, b] = u.split(","); const bin = atob(b); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: (/data:(.*?);/.exec(m) || [])[1] || "image/jpeg" }); };
const VISION_PROMPT = () => `Eres la Chef Luna. Mira la FOTO. Puede ser (a) un plato de comida o (b) una nevera, despensa, mesada o ingredientes sueltos.
Si es un plato, compáralo con el catálogo (id|nombre|palabras clave) y elige el más parecido. Si son ingredientes, lista en español los ingredientes que se ven (máximo 12, nombres simples como "papa", "queso", "tomate").
Responde SOLO con JSON: {"tipo":"plato|ingredientes|nada","id":null,"nome_visto":"","confianca":0,"alternativas":[],"ingredientes":[],"o_que_vejo":"1 frase"}
CATÁLOGO:
${catalogForPrompt()}`;
async function seePhoto(dataURL) {
  // 1) servidor de Luna (versión publicada) · 2) Claude en la app · 3) la persona marca lo que ve
  try { const r = await ai("photo", { image: dataURL, modo: "auto" }); if (r && (r.id || r.nome_visto || (r.ingredientes || []).length || r.tem_comida === false)) return r; } catch {}
  const s = await lunaSample();
  let canImg = true; try { canImg = !!(await s?.limits?.())?.images; } catch { canImg = false; }
  if (s && canImg) { try { const r = await s.json(VISION_PROMPT(), { images: [dataURLtoBlob(dataURL)] }); if (r && typeof r === "object") return r; } catch (e) { if (e?.code && e.code !== "not_granted") console.warn("vision", e.code); } }
  return { manual: true };
}
function resultCard(p) {
  const d = byId(p.id); if (!d) return null;
  const kc = RB[d.id]?.nutricao?.kcal;
  const pct = p.usa?.length + p.falta?.length ? p.usa.length / (p.usa.length + p.falta.length) : 1;
  return h("button", { class: "card", onclick: () => go("prato", d), style: "display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center;text-align:left;width:100%;color:var(--ink)" },
    h("div", { style: `border-radius:16px;background:color-mix(in srgb, ${CAT[d.cat][1]} 22%, var(--surface))` }, dishArt(d, 72)),
    h("div", { class: "stack", style: "gap:6px;min-width:0" }, h("h3", {}, d.name),
      h("div", { class: "chiprow" }, h("span", { class: "mini" }, `⏱ ${d.min} min`), kc ? h("span", { class: "mini y" }, `🔥 ${kc} kcal`) : null, h("span", { class: "mini g" }, DIF[d.dif])),
      p.usa ? h("div", { class: "prog", style: "height:8px" }, h("i", { style: `width:${Math.round(pct * 100)}%` })) : null,
      p.usa?.length ? h("span", { class: "small", style: "font-weight:600" }, `✓ ${T5.uses}: ${p.usa.join(", ")}`) : null,
      p.falta ? h("span", { class: "small", style: `font-weight:600;color:${p.falta.length ? "var(--coral)" : "var(--mint)"}` }, p.falta.length ? `🛒 ${T5.missing}: ${p.falta.join(", ")}` : `★ ${T5.nothingMissing}`) : null));
}
function resultsBlock(res, title) {
  const cards = (res?.pratos || []).map(resultCard).filter(Boolean);
  const out = h("div", { class: "stack" });
  if (title) out.append(h("h2", {}, title));
  if (cards.length) out.append(...cards);
  if (res?.criacao) out.append(h("button", { class: "card", onclick: () => go("prato", { id: 0, name: res.criacao.nome, desc: res.criacao.descricao, cat: "br", min: 0, dif: 0 }), style: "display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center;text-align:left;width:100%;color:var(--ink);background:var(--yolk-soft)" },
    lunaSVG(64, true), h("div", { class: "stack", style: "gap:4px" }, h("span", { class: "tag y", style: "align-self:flex-start" }, T5.creation), h("h3", {}, res.criacao.nome), res.criacao.descricao ? h("span", { class: "muted small" }, res.criacao.descricao) : null)));
  return out;
}
ph.mode = ph.mode || "foto"; ph.picked = ph.picked || [];
const voice = { text: "", busy: false, on: false, res: null, dish: null, items: [] };
async function recipesFromItems(items) { try { const r = await ai("pantry", { items }); if ((r?.pratos || []).length) return r; } catch {} return localPantry(items); }
async function runVoice(text) {
  text = String(text || "").trim(); if (!text) return;
  voice.text = text; voice.busy = true; voice.res = null; voice.dish = null; render();
  try {
    const [items, dish] = await Promise.all([itemsFromText(text), dishFromText(text)]);
    voice.items = items; voice.dish = dish;
    voice.res = items.length ? await recipesFromItems(items) : dish ? null : await localChat([{ role: "user", content: text }]).then(r => ({ pratos: (r.pratos || []).map(id => ({ id })) }));
  } catch { voice.res = { pratos: [] }; }
  voice.busy = false; if (view === "foto") render();
}
vPhoto = function () {
  const status = h("p", { class: "status", role: "status" });
  const setS = (m, e) => { status.textContent = m || ""; status.classList.toggle("err", !!e); };
  const seg = h("div", { class: "chips", role: "tablist", style: "justify-content:center" },
    [["foto", "📸 Con una foto"], ["audio", "🎙 Con un audio"]].map(([k, l]) => h("button", { class: "chip", role: "tab", "aria-selected": String(ph.mode === k), "aria-pressed": String(ph.mode === k), style: "font-size:16px;padding:10px 18px", onclick: () => { ph.mode = k; render(); } }, l)));
  const head = h("div", { class: "stack", style: "gap:6px;text-align:center;align-items:center" }, h("h1", {}, "Tu receta con una foto o un audio"), h("p", { class: "muted", style: "font-weight:600;max-width:34ch" }, "Muéstrale a Luna tu nevera, tu despensa o un plato, o dile lo que tienes. Ella te da la receta."));
  const out = h("div", { class: "stack" });
  let body;
  if (ph.mode === "foto") {
    const pick = (f) => { if (!f || !f.type.startsWith("image/")) return setS("Elige una imagen.", true); if (ph.url) URL.revokeObjectURL(ph.url); ph.file = f; ph.url = URL.createObjectURL(f); ph.result = null; ph.picked = []; render(); };
    const drop = h("label", { class: "drop", ondragover: (e) => e.preventDefault(), ondrop: (e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); } },
      ph.url ? h("img", { src: ph.url, alt: "Tu foto" }) : h("div", { class: "stack", style: "align-items:center;gap:6px;padding:16px" }, fridgeArt(84), h("h2", {}, "Toma una foto"), h("span", { class: "muted small", style: "font-weight:700" }, "de tu nevera, tu despensa o un plato · o elige de la galería")),
      ph.busy ? h("span", { class: "scanline" }) : null,
      h("input", { type: "file", accept: "image/*", capture: "environment", "aria-label": "Tomar o elegir una foto", onchange: (e) => pick(e.target.files[0]) }));
    const goBtn = h("button", { class: "primary big", disabled: !ph.file || ph.busy, onclick: async () => {
      ph.busy = true; ph.result = null; render();
      try { ph.result = await seePhoto(await toDataURL(ph.file)); }
      catch (e) { ph.result = { erro: errMsg(e) }; }
      if ((ph.result?.ingredientes || []).length) { ph.picked = ph.result.ingredientes.map(x => String(x).toLowerCase()).slice(0, 15); ph.result.recs = await recipesFromItems(ph.picked); }
      ph.busy = false; if (view === "foto") render();
    } }, ph.busy ? "Luna está mirando tu foto…" : "✨ Ver recetas con esta foto");
    body = [drop, goBtn];
    const r = ph.result;
    if (r?.erro) setS(r.erro, true);
    else if (r?.manual || (r && r.tipo === "nada")) {
      // sin IA disponible: la persona marca en 2 toques lo que se ve en la foto
      const chips = h("div", { style: "display:flex;flex-wrap:wrap;gap:8px" }, [...new Set([...ph.picked, ...FRIDGE])].map(x => h("button", { class: "chip", "aria-pressed": String(ph.picked.includes(x)), onclick: () => { ph.picked = ph.picked.includes(x) ? ph.picked.filter(y => y !== x) : [...ph.picked, x]; ph.result.recs = null; render(); } }, (ph.picked.includes(x) ? "✓ " : "+ ") + x)));
      const extra = h("input", { placeholder: "¿Algo más? Ej.: champiñones, crema", maxlength: 120, onkeydown: async (e) => { if (e.key === "Enter") { e.preventDefault(); const more = await itemsFromText(extra.value); ph.picked = [...new Set([...ph.picked, ...(more.length ? more : extra.value.split(/[,;]/).map(s => s.trim().toLowerCase()).filter(Boolean))])]; render(); } } });
      out.append(h("section", { class: "card stack" }, h("div", { class: "row", style: "flex-wrap:nowrap;align-items:flex-start" }, lunaSVG(54, true), h("div", { class: "bubble", style: "box-shadow:none;background:var(--lav-soft)" }, "¡Linda foto! Toca lo que se ve en ella y te digo qué cocinar ahora mismo.")), chips, extra,
        h("button", { class: "primary big", disabled: !ph.picked.length, onclick: async () => { ph.result.recs = await recipesFromItems(ph.picked); render(); } }, `🍳 Ver recetas con ${ph.picked.length || "lo que marqué"}${ph.picked.length ? " ingrediente" + (ph.picked.length > 1 ? "s" : "") : ""}`)));
      if (r.recs) out.append(resultsBlock(r.recs, T5.results));
    } else if (r?.recs) {
      out.append(h("section", { class: "card stack" }, h("div", { class: "row", style: "flex-wrap:nowrap;align-items:flex-start" }, lunaSVG(54, true), h("div", { class: "bubble", style: "box-shadow:none;background:var(--lav-soft)" }, "Vi en tu foto: " + ph.picked.join(", ") + ". ¡Con eso salen estas recetas!"))), resultsBlock(r.recs, T5.results));
    } else if (r) {
      if (r.tem_comida === false) out.append(h("div", { class: "card" }, "No encontré comida en esa foto. Inténtalo de nuevo con la comida bien visible."));
      else {
        const main = byId(r.id); const custom = !main && r.nome_visto ? { name: String(r.nome_visto), desc: String(r.o_que_vejo || ""), cat: "br", min: 0, dif: 0, id: 0 } : null; const hit = main || custom;
        const alts = (r.alternativas || []).map(byId).filter(x => x && x !== main).slice(0, 3);
        out.append(h("section", { class: "card stack" },
          h("div", { class: "row", style: "flex-wrap:nowrap;align-items:flex-start" }, lunaSVG(54, true), h("div", { class: "bubble", style: "box-shadow:none;background:var(--lav-soft)" }, "¡Lo encontré! ", hit ? `Parece ${hit.name}` : "No lo reconocí con seguridad.", r.confianca ? ` (${num(r.confianca)}% de certeza).` : ".", r.o_que_vejo ? " " + r.o_que_vejo : "")),
          hit ? h("button", { class: "primary big", onclick: () => go("prato", hit) }, "Ver cómo hacerlo →") : null,
          alts.length ? h("div", { class: "stack", style: "gap:8px" }, h("h3", {}, "También puede ser"), h("div", { class: "grid" }, alts.map(dishCard))) : null));
      }
    }
  } else {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const live = h("p", { class: "bubble", style: "min-height:52px", "aria-live": "polite" }, voice.text || "Ej.: «Tengo pollo, papa, queso y crema» o «quiero un strogonoff».");
    const ta = h("textarea", { rows: 2, placeholder: "O escríbelo aquí…", maxlength: 300 });
    const big = h("button", { class: "mic" + (voice.on ? " on" : ""), "aria-label": voice.on ? "Dejar de escuchar" : "Hablar con Luna", style: "width:96px;height:96px;margin:0 auto", hidden: !SR, onclick: () => {
      if (voice.on) { try { voice.rec?.stop(); } catch {} return; }
      const rec = new SR(); voice.rec = rec; rec.lang = typeof LANG !== "undefined" ? LANG : "es-ES"; rec.interimResults = true; rec.continuous = false; let said = "";
      rec.onstart = () => { voice.on = true; big.classList.add("on"); live.textContent = "Te escucho…"; };
      rec.onresult = (e) => { said = [...e.results].map(x => x[0].transcript).join(" "); live.textContent = said; };
      rec.onerror = (e) => { if (e.error === "not-allowed" || e.error === "service-not-allowed") setS("Micrófono no permitido. Puedes escribirlo abajo.", true); };
      rec.onend = () => { voice.on = false; big.classList.remove("on"); if (said.trim()) runVoice(said); };
      try { rec.start(); } catch { setS("No pude abrir el micrófono. Escríbelo abajo.", true); }
    } }, (() => { const s = S("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2.2, "stroke-linecap": "round", style: "width:44px;height:44px" }); s.innerHTML = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'; return s; })());
    body = [h("section", { class: "card stack", style: "align-items:stretch;text-align:center" }, big, h("b", {}, SR ? (voice.on ? "Te escucho… habla normal" : "Toca y dime qué tienes o qué quieres comer") : "Escribe qué tienes o qué quieres comer"), live,
      h("div", { class: "composer" }, ta, h("button", { class: "primary", style: "height:52px", onclick: () => runVoice(ta.value) }, "Enviar")),
      h("div", { class: "ideas", style: "justify-content:center" }, ["Tengo papa, queso y crema", "Arroz, tomate y pimiento", "Quiero algo cremoso", "Un strogonoff"].map(t => h("button", { class: "chip", onclick: () => runVoice(t) }, t))))];
    if (voice.busy) out.append(h("div", { class: "card stack" }, h("div", { class: "stir" }, fridgeArt(56), loadingLine("Luna está pensando tu receta…"))));
    else {
      if (voice.dish) out.append(h("section", { class: "card stack" }, h("div", { class: "row", style: "flex-wrap:nowrap;align-items:flex-start" }, lunaSVG(54, true), h("div", { class: "bubble", style: "box-shadow:none;background:var(--lav-soft)" }, `¡Ya sé! Hablas de ${voice.dish.name}.`)), h("button", { class: "primary big", onclick: () => go("prato", voice.dish) }, "Ver la receta →")));
      if (voice.items.length && voice.res) out.append(h("p", { class: "muted small", style: "font-weight:700" }, "Entendí: " + voice.items.join(", ")));
      if (voice.res) out.append(resultsBlock(voice.res, voice.items.length ? T5.results : "Mira lo que encontré para ti"));
    }
  }
  return h("div", { class: "stack" }, topbar(), head, seg, ...body, status, out);
};
lunaSample();

/* ===== F2 · Receta con lo que te gusta, lo que tienes y el tiempo que tienes ===== */
if (!Array.isArray(st.prefs.likes)) st.prefs.likes = [];
if (typeof st.prefs.maxMin !== "number") st.prefs.maxMin = 0;
const TIME_OPTS = [[20, "⚡ 20 min"], [30, "30 min"], [45, "45 min"], [60, "1 hora"], [0, "Sin prisa"]];
const LIKE_STYLES = [["cremoso", "🧀 Cremoso"], ["crujiente", "🍗 Crujiente"], ["ligero", "🥗 Ligero"], ["picante", "🌶 Picante"]];
const LIKE_OPTS = () => [...LIKE_STYLES, ...Object.keys(CAT).map(k => ["cat:" + k, `${CAT_ICON[k]} ${CAT[k][0]}`])];
function likeHit(d, like) {
  const r = RB[d.id], txt = norm(d.name + " " + d.keys + " " + (r ? r.ingredientes.map(i => i.item).join(" ") : ""));
  if (like.startsWith("cat:")) return d.cat === like.slice(4);
  if (like === "cremoso") return /crema|cremos|queso|catupiry|requeson|gratin|bechamel|strogonoff/.test(txt);
  if (like === "crujiente") return d.cat === "fr" || /crocan|crujien|empaniz|frito|freidora|apanad|panko/.test(txt);
  if (like === "ligero") return d.cat === "sa" || d.cat === "fit" || !!r?.tags.includes("lig") || (r?.nutricao?.kcal || 999) <= 400;
  if (like === "picante") return !!r?.tags.includes("pic") || /picante|chile|chipotle|jalape|aji|curry|pimienta de cayena/.test(txt);
  return false;
}
function restrOk(d) {
  const r = RB[d.id]; if (!r) return true;
  const rs = norm(st.prefs.restr.join(" ")), ing = norm(r.ingredientes.map(i => i.item).join(" "));
  if (/picante/.test(rs) && (r.tags.includes("pic") || /chile|chipotle|jalape|cayena|guindilla|gochujang/.test(ing))) return false;
  if (/mani/.test(rs) && /mani|cacahu/.test(ing)) return false;
  if (/huevo/.test(rs) && /huevo|yema|clara|mayonesa|alioli/.test(ing)) return false;
  if (/marisco|camaron/.test(rs) && /camaron|langost|mejillon|salsa de ostras/.test(ing)) return false;
  // sin gluten / sin lactosa: solo recetas marcadas como aptas (revisadas ingrediente por ingrediente)
  if (/gluten/.test(rs) && !r.tags.includes("sg")) return false;
  if (/lactosa/.test(rs) && !r.tags.includes("sl")) return false;
  return true;
}
function restrBonus(d) {
  const r = RB[d.id]; if (!r) return 0; const rs = norm(st.prefs.restr.join(" ")); let b = 0;
  if (/lactosa/.test(rs)) b += r.tags.includes("sl") ? 3 : -3;
  if (/gluten/.test(rs)) b += r.tags.includes("sg") ? 3 : -3;
  if (/low carb/.test(rs)) b += r.tags.includes("lc") ? 4 : -2;
  if (/grasa/.test(rs)) b += r.tags.includes("lig") ? 3 : -1;
  return b;
}
const fitsTime = (d, max) => !max || (d.min || 0) <= max;
// Ranking propio de Luna: une lo que tienes + lo que te gusta + tu tiempo + tus restricciones
async function smartPantry(items, opts = {}) {
  await loadAll();
  const max = opts.maxMin ?? st.prefs.maxMin, likes = opts.likes ?? st.prefs.likes, have = (items || []).map(norm).filter(Boolean);
  const seen = new Set(st.prefs.seen || []);
  const rows = DISHES.map(d => {
    const r = RB[d.id]; if (!r || !fitsTime(d, max) || !restrOk(d)) return null;
    const usa = [], falta = [];
    for (const i of r.ingredientes) {
      if (isBasic(i.item)) continue;
      const n = norm(i.item);
      const hit = have.find(x => n.includes(x) || x.split(" ").some(w => w.length > 3 && n.includes(w)));
      hit ? usa.push(i.item) : falta.push(i.item);
    }
    if (have.length && !usa.length) return null;
    const hits = likes.filter(l => likeHit(d, l)), likeN = hits.length, likeW = hits.reduce((a, l) => a + (l.startsWith("cat:") ? 5 : 3), 0);
    if (!have.length && likes.length && !likeN) return null;
    let s = usa.length * 3 - falta.length * (have.length ? 1 : 0.3) + likeW + (likeN > 1 ? 2 : 0) + restrBonus(d);
    if (isFav(d.id)) s += 1.5; if (!seen.has(d.id)) s += 1; if (max) s += (max - d.min) / 60;
    return { id: d.id, usa: have.length ? [...new Set(usa)].slice(0, 5) : undefined, falta: have.length ? falta.slice(0, 4) : undefined, s };
  }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 6).map(({ s, ...x }) => x);
  return { pratos: rows };
}
// Si existe el servidor de Luna, sus resultados se filtran por tiempo y restricciones y se completan con el ranking propio
async function prefPantry(items) {
  const own = await smartPantry(items);
  let srv = null; try { srv = await ai("pantry", { items, tempo_max_min: st.prefs.maxMin || null, gostos: st.prefs.likes.map(l => LIKE_OPTS().find(o => o[0] === l)?.[1] || l), restricoes: st.prefs.restr }); } catch {}
  const ok = (srv?.pratos || []).filter(p => { const d = byId(p.id); return d && fitsTime(d, st.prefs.maxMin) && restrOk(d); });
  const ids = new Set(ok.map(p => p.id));
  const pratos = [...ok, ...own.pratos.filter(p => !ids.has(p.id))].slice(0, 6);
  return { pratos, criacao: pratos.length ? null : srv?.criacao || (items.length ? { nome: "Pollo salteado con lo que tienes", descricao: "Saltea el pollo en cubos con " + items.slice(0, 4).join(", ") + ", ajo y cebolla; termina con un chorrito de limón." } : null) };
}
recipesFromItems = (items) => prefPantry(items);

function momentCard() {
  const setT = (m) => { st.prefs.maxMin = m; persist(); render(); };
  const togL = (l) => { const L = st.prefs.likes; st.prefs.likes = L.includes(l) ? L.filter(x => x !== l) : [...L, l].slice(0, 6); persist(); render(); };
  const rs = st.prefs.restr;
  return h("section", { class: "card stack" },
    h("h2", {}, "⏱ ¿Cuánto tiempo tienes hoy?"),
    h("div", { style: "display:flex;flex-wrap:wrap;gap:8px" }, TIME_OPTS.map(([m, l]) => h("button", { class: "chip", "aria-pressed": String(st.prefs.maxMin === m), onclick: () => setT(m) }, (st.prefs.maxMin === m ? "✓ " : "") + l))),
    h("h2", {}, "😋 ¿Qué te gusta?"),
    h("p", { class: "muted small" }, "Marca lo que te provoca. Luna pone primero los platos que más te gustan."),
    h("div", { style: "display:flex;flex-wrap:wrap;gap:8px" }, LIKE_OPTS().map(([k, l]) => h("button", { class: "chip", "aria-pressed": String(st.prefs.likes.includes(k)), onclick: () => togL(k) }, (st.prefs.likes.includes(k) ? "✓ " : "") + l))),
    h("h2", {}, "🥗 ¿Alguna restricción?"),
    h("div", { style: "display:flex;flex-wrap:wrap;gap:8px" }, T5.restr.map(x => h("button", { class: "chip", "aria-pressed": String(rs.includes(x)), onclick: () => { st.prefs.restr = rs.includes(x) ? rs.filter(y => y !== x) : [...rs, x].slice(0, 6); persist(); render(); } }, (rs.includes(x) ? "✓ " : "") + x))));
}

vPantry = function () {
  const items = st.pantry;
  const status = h("p", { class: "status", role: "status" });
  const chipsBox = h("div", { style: "display:flex;flex-wrap:wrap;gap:8px" });
  chipsBox.replaceChildren(...items.map(x => h("button", { class: "chip", "aria-pressed": "true", "aria-label": `${x} ✕`, onclick: () => { st.pantry = items.filter(i => i !== x); persist(); render(); } }, x + "  ✕")));
  const addItems = (txt) => { String(txt).split(/[,;\n]| e | y /).map(s => s.trim().toLowerCase()).filter(Boolean).slice(0, 25).forEach(s => { if (!items.includes(s)) items.push(s); }); st.pantry = items.slice(0, 25); persist(); render(); };
  const input = h("input", { id: "pantry-in", placeholder: T5.addPh, maxlength: 120, style: "flex:1 1 200px", onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); addItems(input.value); } } });
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = SR ? h("button", { class: "yolk", style: "white-space:nowrap", onclick: () => {
    const rec = new SR(); rec.lang = typeof LANG !== "undefined" ? LANG : "es-419"; rec.interimResults = false;
    mic.textContent = T5.listening; mic.disabled = true;
    rec.onresult = (e) => addItems(e.results[0][0].transcript);
    rec.onerror = (e) => { if (e.error === "not-allowed") toast(ERR.not_granted); };
    rec.onend = () => { mic.textContent = T5.listen; mic.disabled = false; };
    try { rec.start(); } catch { mic.disabled = false; }
  } }, T5.listen) : null;
  const common = h("div", { style: "display:flex;flex-wrap:wrap;gap:8px" }, T5.common.filter(c => !items.includes(c)).map(c => h("button", { class: "chip", onclick: () => addItems(c) }, "+ " + c)));
  const search = async () => {
    if (!items.length && !st.prefs.likes.length) { status.textContent = "Marca lo que te gusta o agrega lo que tienes en casa."; status.classList.add("err"); return; }
    pantryBusy = true; pantryResult = null; render();
    try { pantryResult = await prefPantry(items); } catch (e) { pantryResult = { erro: errMsg(e) }; }
    pantryBusy = false; if (view === "despensa") render();
  };
  const tl = TIME_OPTS.find(o => o[0] === st.prefs.maxMin)?.[1];
  const results = h("div", { class: "stack" });
  if (pantryBusy) results.append(h("div", { class: "card stack" }, h("div", { class: "stir" }, fridgeArt(56), loadingLine(T5.searching)), ...[85, 60, 75].map(w => h("div", { class: "skel", style: `width:${w}%` }))));
  else if (pantryResult?.erro) results.append(h("p", { class: "status err" }, pantryResult.erro));
  else if (pantryResult) {
    if ((pantryResult.pratos || []).length || pantryResult.criacao) results.append(resultsBlock(pantryResult, st.prefs.maxMin ? `Hecho para ti · listo en ${tl}` : "Hecho para ti"));
    else results.append(h("p", { class: "card" }, `No encontré platos en ${tl || "ese tiempo"} con eso. Prueba con más tiempo o con menos filtros.`));
  }
  return h("div", { class: "stack" }, topbar(),
    h("button", { class: "plain", style: "align-self:flex-start", onclick: () => go("inicio") }, T5.back),
    h("section", { class: "hero" }, fridgeArt(84), h("div", { class: "stack", style: "gap:6px" }, h("h1", {}, "Tu receta: lo que te gusta, lo que tienes y tu tiempo"), h("p", { class: "muted small", style: "font-weight:600" }, T5.pantryHint))),
    momentCard(),
    h("section", { class: "card stack" }, h("h2", {}, "🧺 ¿Qué tienes en casa?"), chipsBox, h("div", { class: "row" }, input, h("div", { class: "row", style: "flex:none" }, h("button", { onclick: () => addItems(input.value) }, T5.add), mic)), common,
      items.length ? h("button", { class: "plain", style: "align-self:flex-start", onclick: () => { st.pantry = []; pantryResult = null; persist(); render(); } }, T5.clear) : null),
    h("button", { class: "primary big", disabled: pantryBusy, onclick: search }, "🔎 " + T5.seeDishes), status, results);
};

/* ===== F3 · Recetas siempre distintas, nivel chef ===== */
if (!Array.isArray(st.prefs.seen)) st.prefs.seen = [];
if (typeof st.prefs.salt !== "number") st.prefs.salt = Math.floor(Math.random() * 1e6);
const seenSet = () => new Set([...st.prefs.seen, ...st.done]);
function markSeen(id) { id = num(id); if (!id || st.prefs.seen.includes(id)) return; st.prefs.seen.push(id); persist(); }
const _go3 = go;
go = function (v, d) { if (v === "prato" && d?.id) markSeen(d.id); return _go3(v, d); };
// Orden propio de cada persona: así nadie recibe la misma secuencia y nunca se repite hasta ver las 300
function myOrder() { const s = st.prefs.salt; return DISHES.slice().sort((a, b) => ((a.id * 7919 + s) % 10007) - ((b.id * 7919 + s) % 10007)); }
function nextNew(skip = 0) {
  const seen = seenSet(), list = myOrder().filter(d => !seen.has(d.id) && fitsTime(d, st.prefs.maxMin) && restrOk(d));
  const pool = list.length ? list : myOrder().filter(d => !seen.has(d.id));
  if (!pool.length) return null;
  const chef = pool.filter(d => d.dif >= 2);
  // 1 de cada 3 días Luna sugiere una receta nivel chef
  const pickChef = chef.length && daySeed() % 3 === 0;
  return (pickChef ? chef : pool)[skip % (pickChef ? chef : pool).length];
}
let newSkip = 0;
function newForYouCard() {
  const d = nextNew(newSkip); if (!d) return h("section", { class: "card stack", style: "background:var(--mint-soft)" }, h("h2", {}, "👑 ¡Cocinaste las 300!"), h("p", { class: "small" }, "Ya viste todo el recetario. Pídele a Luna una creación nueva en el chat."));
  const total = DISHES.length || 300, seenN = Math.min(total, seenSet().size);
  const secret = h("p", { class: "small", style: "font-weight:600;margin:0" }, "");
  loadCat(d.cat).then(() => { const t = RB[d.id]?.toque_chef; if (t) secret.textContent = "🤫 Secreto de chef: " + (t.length > 110 ? t.slice(0, 107) + "…" : t); });
  return h("section", { class: "card stack", style: "background:linear-gradient(135deg,var(--lav-soft),var(--yolk-soft));gap:10px" },
    h("div", { class: "sechead" }, h("h2", {}, "🆕 Receta nueva para ti"), h("span", { class: "mini" }, `${seenN}/${total} descubiertas`)),
    h("button", { class: "card", onclick: () => go("prato", d), style: "display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center;text-align:left;width:100%;color:var(--ink)" },
      h("div", { style: `border-radius:16px;background:color-mix(in srgb, ${CAT[d.cat][1]} 22%, var(--surface))` }, dishArt(d, 76)),
      h("div", { class: "stack", style: "gap:6px;min-width:0" }, h("h3", {}, d.name),
        h("div", { class: "chiprow" }, h("span", { class: "mini" }, `⏱ ${d.min} min`), h("span", { class: "mini y" }, d.dif >= 2 ? "👨‍🍳 Nivel chef" : DIF[d.dif]), h("span", { class: "mini g" }, `${CAT_ICON[d.cat]} ${CAT[d.cat][0]}`)), secret)),
    h("div", { class: "prog", style: "height:8px" }, h("i", { style: `width:${Math.round(seenN / total * 100)}%` })),
    h("div", { class: "row" }, h("span", { class: "muted small", style: "font-weight:600;flex:1" }, `Te faltan ${total - seenN} recetas que nunca viste. Ninguna se repite.`),
      h("button", { class: "plain", onclick: () => { newSkip++; render(); } }, "Otra nueva ↻")));
}
const _vHome3 = vHome;
vHome = function () {
  const el = _vHome3();
  try { const stats = el.querySelector(".stats"); const c = newForYouCard(); stats ? stats.after(c) : el.append(c); } catch {}
  return el;
};
surpriseBtn = function () {
  return h("button", { class: "yolk", onclick: () => { const d = nextNew(Math.floor(Math.random() * 50)) || DISHES[Math.floor(Math.random() * DISHES.length)]; go("prato", d); } }, T2.surprise);
};
// Filtros extra en «300 platos» (F4 agrega el de calorías)
const EXP_FILTERS = [["nuevas", "🆕 Nuevas para ti", (d) => !seenSet().has(d.id)], ["chef", "👨‍🍳 Nivel chef", (d) => d.dif >= 2]];
vExplore = function () {
  const grid = h("div", { class: "grid" });
  const count = h("p", { class: "muted small" });
  const paint = () => {
    const q = norm(query.trim()), xf = EXP_FILTERS.find(f => f[0] === filter);
    const list = DISHES.filter(d => (filter === "todos" || (xf ? xf[2](d) : filter === "rapidos" ? d.min <= 30 : filter === "feitos" ? isDone(d.id) : filter === "fav" ? isFav(d.id) : d.cat === filter)) && (!q || norm(d.name + " " + d.keys + " " + CAT[d.cat][0]).includes(q)));
    const sorted = filter === "nuevas" ? myOrder().filter(d => list.includes(d)) : list;
    grid.replaceChildren(...sorted.slice(0, 120).map(dishCard));
    count.textContent = sorted.length ? `${sorted.length} platos${sorted.length > 120 ? " (mostrando 120; afina la búsqueda)" : ""}` : filter === "nuevas" ? "¡Ya viste todas! Pídele a Luna una creación nueva." : "No encontré ningún plato. Pregúntale a Luna: ella crea una receta desde cero.";
  };
  const search = h("input", { id: "busca", type: "search", placeholder: "Buscar: cremoso, freidora de aire, maíz, coreano…", value: query, oninput: (e) => { query = e.target.value; paint(); } });
  const chips = h("div", { class: "chips", role: "group", "aria-label": "Categorías" }, [["todos", "Todos"], ...EXP_FILTERS.map(f => [f[0], f[1]]), ["rapidos", T2.quick], ["fav", "♥ Favoritos"], ["feitos", "✓ Ya lo hice"], ...Object.entries(CAT).map(([k, v]) => [k, v[0]])].map(([k, l]) => h("button", { class: "chip", "aria-pressed": String(filter === k), onclick: (e) => { filter = k; chips.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", "false")); e.currentTarget.setAttribute("aria-pressed", "true"); paint(); } }, l)));
  paint();
  return h("div", { class: "stack" }, topbar(), h("div", { class: "row between" }, h("h1", {}, "300 formas de cocinar pollo"), surpriseBtn()), search, chips, count, grid);
};

/* ===== F4 · Calorías en cada receta ===== */
const KC = (d) => (d && (RB[d.id]?.nutricao?.kcal || d.kcal)) || 0;
let kcalReady = false, kcalStarted = false;
function startKcal() {
  if (kcalStarted || !DISHES.length) return; kcalStarted = true;
  loadAll().then(() => {
    DISHES.forEach(d => { const k = RB[d.id]?.nutricao?.kcal; if (k) d.kcal = k; });
    kcalReady = true;
    const a = document.activeElement, typing = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName);
    if (!typing && (view === "inicio" || view === "explorar" || view === "menu") && !document.querySelector(".cook")) render();
  });
}
const _render4 = render;
render = function () { const r = _render4.apply(this, arguments); try { startKcal(); } catch {} return r; };

const _dishCard4 = dishCard;
dishCard = (d) => {
  const el = _dishCard4(d), k = KC(d);
  if (k) { const over = el.querySelector(".over"); if (over) over.append(h("span", { class: "mini" }, `🔥 ${k} kcal`)); }
  return el;
};
const _statTiles4 = statTiles;
statTiles = function (d) {
  const el = _statTiles4(d), k = KC(d);
  if (el && k) { const t = el.children[3]; if (t) t.replaceWith(h("div", { class: "tile" }, h("span", { class: "e" }, "⚡"), h("b", {}, String(k)), h("span", {}, "kcal/porción"))); }
  return el;
};
const _proBlocks4 = proBlocks;
proBlocks = function (r) {
  const out = _proBlocks4(r), k = r?.nutricao?.kcal;
  if (k && out[0]) out[0].append(h("p", { class: "small", style: "font-weight:700;margin:0" }, `🍽 ${portions} ${portions > 1 ? "porciones" : "porción"} = ${Math.round(k * portions)} kcal en total · ${k <= 400 ? "🟢 Ligera" : k <= 550 ? "🟡 Moderada" : "🟠 Contundente"}`));
  return out;
};
EXP_FILTERS.push(["ligeros", "🔥 Hasta 400 kcal", (d) => { const k = KC(d); return k > 0 && k <= 400; }]);

/* ===== F5 · Lista de compras (sale sola de las recetas, sin abrirlas antes) ===== */
if (!Array.isArray(st.shop.ids)) st.shop.ids = [];      // [{id, por}] recetas agregadas a mano
if (!Array.isArray(st.shop.extra)) st.shop.extra = [];  // productos escritos a mano
if (!st.shop.checked || typeof st.shop.checked !== "object") st.shop.checked = {};
if (typeof st.shop.usePlan !== "boolean") st.shop.usePlan = true;
const SHOP_SOURCES = []; // F6 agrega el menú de los días elegidos
const inShop = (id) => st.shop.ids.some(x => x.id === id);
function addToShop(d, por) {
  if (!d?.id) return false;
  const cur = st.shop.ids.find(x => x.id === d.id);
  if (cur) cur.por = por || cur.por; else st.shop.ids.push({ id: d.id, por: por || portions || 4 });
  persist(); return true;
}
function shopRecipes() {
  const out = new Map();
  const add = (id, por, why) => { const d = byId(id); if (!d) return; const c = out.get(d.id); if (c) { c.por += por; c.why.add(why); } else out.set(d.id, { d, por, why: new Set([why]) }); };
  st.shop.ids.forEach(x => add(x.id, x.por || 4, "receta"));
  if (st.shop.usePlan) (st.plan || []).forEach(id => add(id, 4, "menú de la semana"));
  for (const src of SHOP_SOURCES) for (const x of src() || []) add(x.id, x.por || 4, x.why || "menú");
  return [...out.values()];
}
const SKIP_ING = /^(agua|agua caliente|agua tibia|hielo)$/;
function shopGroups(recs) {
  const groups = {};
  for (const { d, por } of recs) {
    const r = RB[d.id]; if (!r) continue;
    const base = r.porcoes || 4;
    for (const ing of r.ingredientes || []) {
      const name = String(ing.item || "").trim(); if (!name || SKIP_ING.test(norm(name))) continue;
      const sec = sectionOf(name), k = norm(name);
      groups[sec] ??= new Map(); const g = groups[sec].get(k) || { name, qty: [], from: new Set() };
      if (ing.quantidade) g.qty.push(scaleQty(String(ing.quantidade), por / base).replace(/ · .*$/, ""));
      g.from.add(d.name); groups[sec].set(k, g);
    }
  }
  for (const x of st.shop.extra) { const k = norm(x); groups.merc ??= new Map(); if (!groups.merc.has(k) && !Object.values(groups).some(g => g.has(k))) groups.merc.set(k, { name: x, qty: [], from: new Set(["a mano"]), extra: true }); }
  return groups;
}
const SHOP_ORDER = ["acougue", "horti", "lati", "temp", "merc"];
function shopText(groups) {
  return "🛒 Mi lista de compras · Chef Luna\n" + SHOP_ORDER.filter(s => groups[s]?.size).map(s => `\n${T5.sections[s]}\n` + [...groups[s].values()].map(it => `${st.shop.checked[norm(it.name)] ? "✓" : "•"} ${it.name}${it.qty.length ? ` (${sumQty(it.qty)})` : ""}`).join("\n")).join("\n");
}
let shopLoaded = false, shopBack = "inicio";
let openShop = function () { go("compras"); };
vShopping = function () {
  if (!shopLoaded) { loadAll().then(() => { shopLoaded = true; if (view === "compras") render(); }); return h("div", { class: "stack" }, topbar(), h("div", { class: "card stack" }, h("div", { class: "stir" }, fridgeArt(56), loadingLine("Luna está armando tu lista…")))); }
  const recs = shopRecipes(), groups = shopGroups(recs);
  const order = SHOP_ORDER.filter(s => groups[s]?.size);
  const all = order.flatMap(s => [...groups[s].values()]), got = all.filter(it => st.shop.checked[norm(it.name)]).length;
  const addIn = h("input", { id: "shop-add", placeholder: "Agregar algo más (ej.: detergente, frutas)", maxlength: 60, style: "flex:1 1 180px", onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); addExtra(); } } });
  const addExtra = () => { const v = addIn.value.trim(); if (!v) return; v.split(/[,;]/).map(s => s.trim()).filter(Boolean).forEach(s => { if (!st.shop.extra.includes(s)) st.shop.extra.push(s); }); persist(); render(); };
  const clearBtn = h("button", { class: "plain", onclick: (e) => { const b = e.currentTarget; if (!b.dataset.armed) { b.dataset.armed = "1"; b.textContent = T5.confirmClear; b.style.color = "var(--coral)"; return; } st.shop.checked = {}; st.shop.ids = []; st.shop.extra = []; st.shop.usePlan = false; SHOP_CLEAR.forEach(f => f()); persist(); toast(T5.cleared); render(); } }, T5.clearList);
  const share = h("button", { class: "primary", onclick: async () => {
    const text = shopText(groups);
    try { if (navigator.share) { await navigator.share({ title: "Lista de compras", text }); return; } } catch (e) { if (e?.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(text); toast("Lista copiada: pégala en WhatsApp"); } catch { toast("No pude copiar. Mantén presionada la lista para copiarla."); }
  } }, "📤 Enviar / copiar lista");
  const recRows = recs.map(({ d, por, why }) => h("div", { class: "row", style: "flex-wrap:nowrap" },
    h("button", { class: "sug", style: "flex:1;min-width:0", onclick: () => go("prato", d) }, dishArt(d, 36), h("span", { style: "overflow:hidden;text-overflow:ellipsis" }, `${d.name} · ${por} porc.`)),
    h("span", { class: "muted small", style: "flex:none" }, [...why].join(", ")),
    st.shop.ids.some(x => x.id === d.id) ? h("button", { class: "plain", "aria-label": `Quitar ${d.name}`, onclick: () => { st.shop.ids = st.shop.ids.filter(x => x.id !== d.id); persist(); render(); } }, "✕") : null));
  return h("div", { class: "stack" }, topbar(),
    h("div", { class: "row between" }, h("button", { class: "plain", onclick: () => go(shopBack === "compras" ? "inicio" : shopBack) }, T5.back), all.length ? clearBtn : null),
    h("h1", {}, "🛒 Tu lista de compras"),
    all.length ? h("section", { class: "card stack", style: "gap:8px" },
      h("div", { class: "row between" }, h("b", {}, `${got} de ${all.length} en el carrito`), share),
      h("div", { class: "prog", style: "height:8px" }, h("i", { style: `width:${all.length ? Math.round(got / all.length * 100) : 0}%` }))) : null,
    recs.length ? h("section", { class: "card stack", style: "gap:6px" }, h("h2", {}, `🍽 Para ${recs.length} receta${recs.length > 1 ? "s" : ""}`), ...recRows,
      (st.plan || []).length ? h("label", { class: "row small", style: "font-weight:600" }, h("input", { type: "checkbox", checked: st.shop.usePlan, onchange: (e) => { st.shop.usePlan = e.target.checked; persist(); render(); } }), "Incluir el menú de la semana de «Guardados»") : null) :
      h("section", { class: "card stack" }, h("p", { style: "font-weight:600;margin:0" }, "Tu lista está vacía."), h("p", { class: "muted small", style: "margin:0" }, "Abre cualquier receta y toca «🛒 Agregar a la lista». Luna suma todo y lo separa por sección del súper."),
        h("button", { onclick: () => { filter = "todos"; go("explorar"); } }, "Ver las 300 recetas")),
    ...order.map(sec => {
      const items = [...groups[sec].values()].sort((a, b) => (!!st.shop.checked[norm(a.name)] - !!st.shop.checked[norm(b.name)]) || a.name.localeCompare(b.name));
      return h("section", { class: "card stack", style: "gap:4px" }, h("h2", {}, T5.sections[sec]),
        h("ul", { class: "ing" }, items.map((it, i) => { const id = `shop-${sec}-${i}`, k = norm(it.name), on = !!st.shop.checked[k];
          return h("li", { class: on ? "got" : "" }, h("input", { type: "checkbox", id, checked: on, onchange: () => { on ? delete st.shop.checked[k] : (st.shop.checked[k] = true); persist(); render(); } }), h("label", { for: id }, it.name),
            it.qty.length ? h("span", { class: "q" }, sumQty(it.qty)) : it.extra ? h("button", { class: "plain", "aria-label": `Quitar ${it.name}`, onclick: () => { st.shop.extra = st.shop.extra.filter(x => norm(x) !== k); persist(); render(); } }, "✕") : null); })));
    }),
    h("section", { class: "card stack" }, h("h2", {}, "➕ Algo más"), h("div", { class: "row" }, addIn, h("button", { onclick: addExtra }, T5.add))));
};
const SHOP_CLEAR = [];
// Botón en cada receta
const _shareBtn5 = shareBtn;
shareBtn = function (d, r) {
  const orig = _shareBtn5(d, r);
  if (!d?.id) return orig;
  const add = h("button", { class: inShop(d.id) ? "" : "yolk", onclick: () => { const was = inShop(d.id); addToShop(d, portions); add.className = ""; add.textContent = "✓ En tu lista · Ver lista"; if (was) openShop("prato"); else toast(`Agregado: ${d.name} (${portions} porciones)`); } }, inShop(d.id) ? "✓ En tu lista · Ver lista" : "🛒 Agregar a la lista de compras");
  return h("div", { class: "row", style: "gap:8px" }, add, orig);
};
// Acceso en el inicio
function shopCta() {
  const n = shopRecipes().length;
  return h("button", { class: "card", onclick: () => openShop("inicio"), style: "display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:center;text-align:left;width:100%;color:var(--ink);background:var(--mint-soft)" },
    h("span", { style: "font-size:40px" }, "🛒"), h("div", { class: "stack", style: "gap:4px" }, h("h2", {}, "Lista de compras"), h("span", { class: "muted small", style: "font-weight:600" }, n ? `${n} receta${n > 1 ? "s" : ""} en la lista · lista por sección del súper` : "Arma tu lista en 1 toque desde cualquier receta")), h("span", { style: "font-size:24px;color:var(--mint)" }, "→"));
}
const _vHome5 = vHome;
vHome = function () { const el = _vHome5(); try { const anchor = [...el.children].find(c => c.textContent.includes("Receta nueva para ti")) || el.querySelector(".stats"); const c = shopCta(); anchor ? anchor.after(c) : el.append(c); } catch {} return el; };
const _go5 = go;
go = function (v, d) { if (v === "compras" && view !== "compras") shopBack = view; return _go5(v, d); };
openShop = function () { go("compras"); };
// El menú de la semana de «Guardados» ya no depende de abrir cada receta antes
const _weekShopping5 = weekShopping;
weekShopping = function () {
  if (!st.plan?.length || st.plan.some(id => !RB[id])) return _weekShopping5();
  const groups = shopGroups((st.plan || []).map(id => ({ d: byId(id), por: 4 })).filter(x => x.d));
  const items = SHOP_ORDER.flatMap(s => groups[s] ? [...groups[s].values()] : []).filter(it => !it.extra).map(it => ({ name: it.name, qty: it.qty.length ? [sumQty(it.qty)] : [] }));
  return { items: items.sort((a, b) => a.name.localeCompare(b.name)), pending: 0 };
};

/* ===== F6 · Desayuno, almuerzo y cena para todos los días del año ===== */
if (!st.prefs.menuSwap || typeof st.prefs.menuSwap !== "object") st.prefs.menuSwap = {};
if (!Array.isArray(st.shop.menuDays)) st.shop.menuDays = [];
const MEALS = [["d", "☕ Desayuno"], ["a", "🍽 Almuerzo"], ["c", "🌙 Cena"]];
const BREAK_RE = /sandwich|wrap|bauru|beirute|pan pita|club|panini|bruschetta|croissant|x-pollo|tostada|tapioca|crepa|crepioca|muffin|quesadilla|panqueque|omelette|pan de ajo|bocadillo|arepa/;
const LIGHT_CATS = new Set(["sa", "si", "fit", "ori", "mex", "med", "gr", "la"]);
let menuPools = null;
function pools() {
  if (menuPools && menuPools.n === DISHES.length) return menuPools;
  const isB = (d) => d.min <= 40 && (BREAK_RE.test(norm(d.name)) || d.cat === "la");
  const B = DISHES.filter(isB), rest = DISHES.filter(d => !isB(d));
  // Tres grupos sin platos en común: así el almuerzo y la cena nunca se cruzan
  const C = rest.filter(d => d.min <= 45 && LIGHT_CATS.has(d.cat));            // cena más liviana y rápida
  const inC = new Set(C.map(d => d.id)), noC = rest.filter(d => !inC.has(d.id));
  const W = noC.filter(d => d.min >= 60 || (d.dif >= 2 && d.min >= 50));                       // almuerzo de fin de semana: con más tiempo, nivel chef
  const inW = new Set(W.map(d => d.id));
  const A = noC.filter(d => !inW.has(d.id));                                  // almuerzo de lunes a viernes
  return (menuPools = { n: DISHES.length, B, W, A, C });
}
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const permCache = new Map();
function perm(list, key) {
  const k = key + ":" + list.length; if (permCache.has(k)) return permCache.get(k);
  const a = list.slice(), r = rng([...k].reduce((s, c) => (s * 31 + c.charCodeAt(0)) | 0, st.prefs.salt || 7));
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  permCache.set(k, a); return a;
}
const pad2 = (n) => String(n).padStart(2, "0");
const dKey = (dt) => `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
const dayOfYear = (dt) => Math.round((new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()) - new Date(dt.getFullYear(), 0, 1)) / 864e5);
const isWeekend = (dt) => dt.getDay() === 0 || dt.getDay() === 6;
function weekendIndex(dt) { const n = dayOfYear(dt); return Math.floor((n + new Date(dt.getFullYear(), 0, 1).getDay()) / 7) * 2 + (dt.getDay() === 0 ? 1 : 0); }
function menuFor(dt) {
  const P = pools(), y = dt.getFullYear(), n = dayOfYear(dt), key = dKey(dt), sw = st.prefs.menuSwap;
  const B = perm(P.B, "B" + y), A = perm(P.A, "A" + y), W = perm(P.W, "W" + y), C = perm(P.C, "C" + y);
  const d = byId(sw[key + ":d"]) || B[n % B.length];
  const a = byId(sw[key + ":a"]) || (isWeekend(dt) ? W[weekendIndex(dt) % W.length] : A[n % A.length]);
  let c = byId(sw[key + ":c"]) || C[n % C.length];
  if (c && a && c.id === a.id) c = C[(n + 1) % C.length];
  return { d, a, c };
}
function swapMeal(dt, m) {
  const P = pools(), cur = menuFor(dt), list = m === "d" ? P.B : m === "a" ? (isWeekend(dt) ? P.W : P.A) : P.C;
  const taken = new Set([cur.d?.id, cur.a?.id, cur.c?.id]), seen = seenSet();
  const opts = list.filter(x => !taken.has(x.id)), fresh = opts.filter(x => !seen.has(x.id));
  const pool = fresh.length ? fresh : opts; const pick = pool[Math.floor(Math.random() * pool.length)];
  if (pick) { st.prefs.menuSwap[dKey(dt) + ":" + m] = pick.id; persist(); }
}
const DOW = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MON = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const fmtDay = (dt) => `${DOW[dt.getDay()]} ${dt.getDate()} de ${MON[dt.getMonth()]}`;
const todayDt = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
const addDays = (dt, k) => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + k);
let menuDay = null;
// La lista de compras puede incluir días del menú
SHOP_SOURCES.push(() => st.shop.menuDays.flatMap(k => { const [y, m, dd] = k.split("-").map(Number); const dt = new Date(y, m - 1, dd); if (dt < todayDt()) return []; const x = menuFor(dt); return [x.d, x.a, x.c].filter(Boolean).map(d => ({ id: d.id, por: 4, why: "menú " + dt.getDate() + "/" + (dt.getMonth() + 1) })); }));
SHOP_CLEAR.push(() => { st.shop.menuDays = []; });
function addDaysToShop(dts) { let n = 0; for (const dt of dts) { const k = dKey(dt); if (!st.shop.menuDays.includes(k)) { st.shop.menuDays.push(k); n++; } } st.shop.menuDays = st.shop.menuDays.filter(k => k >= dKey(todayDt())).slice(-31); persist(); return n; }
function mealRow(dt, m, label, d, compact) {
  if (!d) return null;
  const k = KC(d);
  return h("div", { class: "row", style: "flex-wrap:nowrap;gap:10px" },
    h("button", { class: "sug", style: "flex:1;min-width:0;text-align:left", onclick: () => go("prato", d) }, dishArt(d, compact ? 40 : 56),
      h("span", { class: "stack", style: "gap:2px;min-width:0" }, h("span", { class: "muted small", style: "font-weight:700" }, label), h("b", { style: "overflow:hidden;text-overflow:ellipsis" }, d.name),
        compact ? null : h("span", { class: "small muted" }, `⏱ ${d.min} min${k ? ` · 🔥 ${k} kcal` : ""}${d.dif >= 2 ? " · 👨‍🍳 nivel chef" : ""}`))),
    compact ? null : h("button", { class: "plain", "aria-label": `Cambiar ${label}`, onclick: () => { swapMeal(dt, m); render(); } }, "🔀"));
}
function vMenu() {
  const dt = menuDay || todayDt(), today = todayDt(), x = menuFor(dt);
  const total = [x.d, x.a, x.c].reduce((s, d) => s + (KC(d) || 0), 0);
  const monday = addDays(dt, -((dt.getDay() + 6) % 7)), week = [...Array(7)].map((_, i) => addDays(monday, i));
  const setDay = (d) => { menuDay = d; render(); };
  const dateIn = h("input", { type: "date", id: "menu-date", value: dKey(dt), min: `${today.getFullYear()}-01-01`, max: `${today.getFullYear() + 1}-12-31`, style: "flex:1 1 160px", onchange: (e) => { const [y, m, d] = String(e.target.value).split("-").map(Number); if (y && m && d) setDay(new Date(y, m - 1, d)); } });
  const inList = st.shop.menuDays.includes(dKey(dt));
  return h("div", { class: "stack" }, topbar(),
    h("button", { class: "plain", style: "align-self:flex-start", onclick: () => go("inicio") }, T5.back),
    h("section", { class: "hero" }, lunaSVG(84, true), h("div", { class: "stack", style: "gap:6px" }, h("h1", {}, "Tu menú de todo el año"), h("p", { class: "muted small", style: "font-weight:600" }, "Desayuno, almuerzo y cena para cada día, fines de semana incluidos. Toca 🔀 para cambiar un plato."))),
    h("div", { class: "row", style: "gap:8px" }, h("button", { class: "chip", "aria-label": "Día anterior", onclick: () => setDay(addDays(dt, -1)) }, "◀"), dateIn, h("button", { class: "chip", "aria-label": "Día siguiente", onclick: () => setDay(addDays(dt, 1)) }, "▶"),
      dKey(dt) !== dKey(today) ? h("button", { class: "chip", onclick: () => setDay(today) }, "Hoy") : null),
    h("div", { class: "chips", role: "group", "aria-label": "Semana" }, week.map(w => h("button", { class: "chip", "aria-pressed": String(dKey(w) === dKey(dt)), onclick: () => setDay(w) }, `${DOW[w.getDay()].slice(0, 3)} ${w.getDate()}`))),
    h("section", { class: "card stack", style: "gap:12px" },
      h("div", { class: "row between" }, h("h2", { style: "text-transform:capitalize" }, (dKey(dt) === dKey(today) ? "Hoy · " : "") + fmtDay(dt)), isWeekend(dt) ? h("span", { class: "mini y" }, "Fin de semana") : null),
      ...MEALS.map(([m, l]) => mealRow(dt, m, l, x[m])),
      total ? h("p", { class: "small", style: "font-weight:700;margin:0" }, `🔥 Total del día: ${total} kcal por persona`) : null),
    h("section", { class: "card stack", style: "gap:8px" }, h("h2", {}, "🛒 Compras del menú"),
      h("div", { class: "row", style: "gap:8px" },
        h("button", { class: inList ? "" : "yolk", onclick: () => { if (inList) return go("compras"); addDaysToShop([dt]); toast("Día agregado a la lista de compras"); render(); } }, inList ? "✓ Día en la lista · Ver" : "Agregar este día"),
        h("button", { onclick: () => { const n = addDaysToShop(week.filter(w => w >= today)); toast(n ? `${n} día${n > 1 ? "s" : ""} agregado${n > 1 ? "s" : ""} a la lista` : "La semana ya está en la lista"); go("compras"); } }, "Agregar la semana")),
      h("p", { class: "muted small", style: "margin:0" }, "Luna suma los ingredientes y los separa por sección del súper.")));
}
function menuTodayCard() {
  const dt = todayDt(), x = menuFor(dt);
  return h("section", { class: "card stack", style: "gap:8px;background:var(--yolk-soft)" },
    h("div", { class: "sechead" }, h("h2", {}, "📅 Tu menú de hoy"), h("button", { class: "plain", onclick: () => { menuDay = null; go("menu"); } }, "Ver el año →")),
    ...MEALS.map(([m, l]) => mealRow(dt, m, l, x[m], true)));
}
const _vHome6 = vHome;
vHome = function () { const el = _vHome6(); try { const anchor = [...el.children].find(c => c.textContent.includes("Receta nueva para ti")) || el.querySelector(".stats"); const c = menuTodayCard(); anchor ? anchor.before(c) : el.append(c); } catch {} return el; };
const _render6 = render;
render = function () {
  if (view !== "menu") return _render6.apply(this, arguments);
  document.querySelectorAll("#tabs button").forEach(b => b.dataset.v === "inicio" ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  const app = $("#app"); app.replaceChildren(); const v = vMenu(); v.classList.add("view"); app.append(v);
  try { startKcal(); } catch {}
};
/* ===== F7: fuentes y seguridad (revisión 18/12) ===== */
const SAFE7 = {
  line: "🌡️ Punto seguro: el pollo está listo cuando llega a 74 °C en la parte más gruesa. Sin termómetro, corta: el jugo sale claro y no queda nada rosado.",
  tips: [
    "Marina siempre en la nevera, nunca a temperatura ambiente.",
    "No laves el pollo crudo: el agua salpica bacterias y no las elimina; solo la cocción las elimina.",
    "La marinada que tocó pollo crudo no se usa como salsa, salvo que hierva antes.",
    "Guarda en la nevera antes de 2 horas (1 hora si hace más de 32 °C). Cocido, dura 3 a 4 días en la nevera y 2 a 6 meses congelado.",
    "Alergias: los filtros revisan los ingredientes de la receta, no las marcas. Si tienes alergia o celiaquía, revisa la etiqueta de cada producto (salsas, caldos, embutidos).",
  ],
  src: [
    "Calorías y nutrientes: calculados ingrediente por ingrediente con la Tabla Brasileña de Composición de Alimentos TACO (NEPA-Unicamp, 4.ª y 2.ª ed.) y la tabla Nutritive Value of Foods del USDA (HG-72). Condimentos y salsas industriales usan valores de referencia.",
    "Seguridad alimentaria: guía del Servicio de Inocuidad de los Alimentos del USDA (FSIS), Kitchen Companion.",
    "Son estimaciones por porción (receta para 4). Cambian según la marca, el corte y si el pollo lleva piel.",
  ],
};
const _proBlocks7 = proBlocks;
proBlocks = function (r) {
  const out = _proBlocks7(r);
  out.push(h("section", { class: "card stack", style: "gap:8px;background:var(--mint-soft, var(--lav-soft))" }, h("p", { class: "small", style: "margin:0;font-weight:700" }, SAFE7.line)));
  const det = h("details", { class: "card", style: "padding:14px 16px" },
    h("summary", { style: "font-weight:800;cursor:pointer" }, "📚 Fuentes y seguridad"),
    h("ul", { class: "small", style: "margin:10px 0 6px;padding-left:18px;display:grid;gap:6px" }, SAFE7.tips.map(t => h("li", {}, t))),
    h("p", { class: "small muted", style: "margin:8px 0 4px;font-weight:700" }, r && r.id ? "De dónde salen los números" : "Esta receta la creó Luna"),
    r && r.id ? h("ul", { class: "small muted", style: "margin:0;padding-left:18px;display:grid;gap:6px" }, SAFE7.src.map(t => h("li", {}, t)))
      : h("p", { class: "small muted", style: "margin:0" }, "Sus calorías son una estimación de la IA, no de las tablas oficiales. Sigue el punto seguro de 74 °C."));
  out.push(det);
  return out;
};

/* ===== boot ===== */
(async () => {
  $("#app").append(h("div", { class: "stack", style: "align-items:center;padding-top:80px" }, lunaSVG(120), h("p", { class: "muted", style: "font-weight:700" }, "Preparando la cocina…")));
  try { await loadCatalog(); } catch { $("#app").replaceChildren(h("p", { class: "card" }, "No pude cargar el catálogo de platos. Recarga la página.")); return; }
  render();
  sample = { standalone: true }; imagesOk = true;
  dict = webDictation();
  if (dict) { const live = () => view === "luna" && dictUI; dict.onPartial(({ text }) => live() && dictUI.partial(text)); dict.onFinal(({ text }) => live() && dictUI.final(text)); dict.onState(({ state }) => live() && dictUI.state(state)); }
  tts = webTTS();
  _ai("ping", {}).catch((e) => { if (e?.code === "access") showAccess(); });
  if (FROM_PURCHASE) setTimeout(() => showAccess(), 150); else setTimeout(maybeOnboard, 400);
  render();
})();
