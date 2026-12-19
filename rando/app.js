
// La randonnée dans la page de Godille (remise au propre, 19.12.2026) : ce script, écrit chaque matin dans rando/app.js,
// est lu par la page de Godille quand on choisit « Randonnée ». La page lui prête ses écrans (le conseil et la liste, la
// page d'une course, deux groupes de « Mes réglages ») et sa carte ; il dessine dans des « shadow roots » : son style ne
// touche pas celui de Godille, et inversement (les couleurs, mode sombre compris, viennent de la page). Les courses sont
// dans liste.json ; la page de chacune (fiche/N.html) et son conseil (conseil/N.html) sont lus à la demande. Le lieu de
// départ et le trajet maximum sont ceux de Godille ; les autres réglages de la randonnée restent dans le navigateur sous
// leur propre clé (godille-essai-rando). Rien n'est envoyé.
window.GodilleRando=function(H){
"use strict";
// V : l'heure du passage qui a fait la liste, ajoutée à chaque fichier lu ensuite, pour ne jamais mêler une liste du jour et
// des morceaux de page de la veille gardés par le navigateur (les numéros des courses changent chaque matin).
var BASE="rando/",V="",CLE_R="godille-essai-rando",TR=null,C=[],TUILES=[],CSS="/* Dans la page de Godille (rando/app.js, remise au propre du 19.12.2026) : chaque place prêtée par la page a son\n   propre « shadow root » avec ce style ; les couleurs (mode sombre compris) et les polices viennent de la page. */\n:host{display:block}\n*{box-sizing:border-box}\na{color:var(--bleu)}\n.r{font:400 17px/1.5 var(--body);color:var(--ink)}\n.ico{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}\n.essai{margin:26px 0 0;font-size:14px;line-height:1.4;color:var(--muted)}\n.carte{margin-top:16px;background:var(--surface);border:1px solid var(--line);border-radius:10px;overflow:hidden}\n.scene{position:relative;height:242px}\n.scene .fond{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}\n.sur{position:absolute;left:16px;top:16px;margin:0;color:#fff;font:600 16px/1.15 \"Barlow Condensed\",sans-serif;letter-spacing:.14em;text-transform:uppercase;text-shadow:0 1px 3px rgba(0,0,0,.35)}\n.score{position:absolute;right:12px;top:12px;width:58px;height:58px;border-radius:50%;background:var(--rouge);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-decoration:none}\n.score b{font:700 28px/1 \"Barlow Condensed\",sans-serif}.score small{font:600 9px/1.2 \"Barlow Condensed\",sans-serif;letter-spacing:.12em;text-transform:uppercase}\n.panneau{position:absolute;left:14px;right:14px;bottom:0;padding-bottom:24px}\n.poteau{position:absolute;left:16px;top:0;bottom:0;width:7px;background:#9aa0a6}\n.plaque{position:relative;display:block;width:fit-content;margin:0 0 4px;padding:3px 10px;background:#fff;color:#111;font:700 17px/1.15 \"Barlow Condensed\",sans-serif;text-transform:uppercase;border-radius:2px;box-shadow:0 1px 2px rgba(0,0,0,.25)}\n.plaque span,.fleche .t{font-weight:600;text-transform:none}\n.fleche{position:relative;display:inline-block;max-width:100%;overflow:hidden;padding:8px 54px 9px 12px;background:#f2c200;color:#111;font:700 32px/1.05 \"Barlow Condensed\",sans-serif;text-transform:uppercase;white-space:nowrap;clip-path:polygon(0 0,calc(100% - 26px) 0,100% 50%,calc(100% - 26px) 100%,0 100%)}\n.fleche .t{font-size:.72em;margin-left:.45em}\n.fleche i{position:absolute;right:0;top:0;bottom:0;width:36px;background:linear-gradient(#fff 0 33%,#1f5fae 33% 67%,#fff 67%)}\n.corps{padding:14px 16px 16px;display:flex;flex-direction:column;gap:12px}\n.essentiel{margin:0;display:flex;flex-wrap:wrap;gap:4px 18px;font-weight:600}\n.essentiel span{display:inline-flex;align-items:center;gap:6px}\n.stats{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;text-align:center}\n.stats p{margin:0;padding:6px 0;border:1px solid var(--line);border-radius:8px}\n.stats b{display:block;font:700 22px/1.1 \"Barlow Condensed\",sans-serif;text-transform:uppercase;white-space:nowrap}.stats span{font-size:12px;color:var(--muted);white-space:nowrap}\n.danger{position:relative;margin:0;padding:10px 12px 10px 22px;border-radius:8px;background:var(--alerte);color:var(--alerte-texte);font-size:15px;line-height:1.4;overflow:hidden}\n.danger::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:8px;background:repeating-linear-gradient(-45deg,#12222e 0 6px,#f2c200 6px 12px)}\n.danger a{color:inherit;font-weight:600}\n.petit{margin:0;font-size:14px;color:var(--muted)}\n.voir{display:flex;justify-content:space-between;align-items:center;padding-top:12px;border-top:1px solid var(--line);color:var(--ink);text-decoration:none;font:700 18px/1.2 \"Barlow Condensed\",sans-serif;text-transform:uppercase;letter-spacing:.03em}\nh2.titre{margin:28px 0 0;display:flex;align-items:center;gap:10px;font:700 28px/1 \"Barlow Condensed\",sans-serif;text-transform:uppercase}\nh2.titre i{width:26px;height:12px;background:linear-gradient(#fff 0 30%,#1f5fae 30% 70%,#fff 70%);box-shadow:0 0 0 1px #c9c1b3}\n.groupe{margin:22px 0 0;display:flex;align-items:center;gap:8px;font:700 17px/1.2 \"Barlow Condensed\",sans-serif;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}\n.raye{width:14px;height:14px;border-radius:3px;background:repeating-linear-gradient(-45deg,#12222e 0 3px,#f2c200 3px 6px);flex:none}\n.liste{margin-top:10px;background:var(--surface);border:1px solid var(--line);border-radius:10px;overflow:hidden}\n.ligne{display:flex;align-items:center;gap:12px;padding:12px 14px;border-top:1px solid var(--line);color:var(--ink);text-decoration:none}\n.ligne:first-child{border-top:0}.ligne .n{width:20px;font-size:13px;color:var(--muted)}\n.ligne .nom{display:block;font:700 20px/1.1 \"Barlow Condensed\",sans-serif;text-transform:uppercase}\n.ligne .sous{display:block;font-size:14px;color:var(--muted);margin-top:2px}\n.ligne .sc{font:700 28px/1 \"Barlow Condensed\",sans-serif;color:var(--rouge)}\n.ligne.hors .nom{color:var(--muted)}\ndetails.repli{margin-top:22px}details.repli summary{cursor:pointer;list-style:none;font:700 17px/1.2 \"Barlow Condensed\",sans-serif;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}\n.sources{margin:26px 0 0;font-size:12px;line-height:1.5;color:var(--muted)}\n.retour{display:inline-block;margin-top:12px;padding:6px 0;color:var(--ink);text-decoration:none;font:700 18px/1.2 \"Barlow Condensed\",sans-serif;text-transform:uppercase}\n.section{display:flex;flex-direction:column;gap:8px}\n.section h3{margin:0;font:700 17px/1.2 \"Barlow Condensed\",sans-serif;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}\n.legende{margin:0;display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;color:var(--muted)}.legende span{display:inline-flex;align-items:center;gap:5px}\n.legende i{width:14px;height:6px;border-radius:3px}\n.puces{display:flex;flex-wrap:wrap;gap:6px}.puce{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--line);border-radius:20px;font-size:14px;background:var(--cadre)}\n.puce.non{background:var(--alerte);color:var(--alerte-texte);border-color:#e9d27a}\n.plus-crit>.sous{border-top:1px solid var(--line);background:var(--cadre)}\n.plus-crit>.sous>.ligne-reg>summary{min-height:50px;padding-left:30px;font-size:16px}\n.plus-crit>.sous .nom{font-weight:500}\n.plus-crit>.sous .options,.plus-crit>.sous .note,.plus-crit>.sous .compte,.plus-crit>.sous .plage-bloc,.plus-crit>.sous .rose-choix{padding-left:64px}\n.plus-crit[open]>summary .val{visibility:hidden}\n.ligne-reg>summary{display:flex;align-items:center;gap:12px;min-height:56px;padding:10px 14px;cursor:pointer;list-style:none;font-size:17px}\n.ligne-reg>summary::-webkit-details-marker{display:none}\n.ligne-reg>summary>.ico{width:22px;height:22px}\n.ligne-reg .nom{flex:1 1 auto;min-width:0;font-weight:600}\n.ligne-reg .val{flex:0 1 auto;min-width:0;color:var(--muted);font-size:16px;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.ligne-reg>summary::after{content:\"\";flex:none;width:8px;height:8px;margin:0 4px 0 2px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(-45deg);transition:transform .15s}\n.ligne-reg[open]>summary::after{transform:rotate(45deg)}\n.options{display:grid;padding:0 14px 6px 48px}\n.options button{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:8px 0;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:400 16px/1.3 \"IBM Plex Sans\",sans-serif;text-align:left;cursor:pointer}\n.options button::after{content:\"\";margin-left:auto;width:22px;height:22px;flex:none;border:1.5px solid var(--line);border-radius:50%}\n.options button[aria-pressed=\"true\"]{font-weight:700}\n.options button[aria-pressed=\"true\"]::after{content:\"✓\";border-color:var(--ink);background:var(--ink);color:var(--bg);font-size:14px;line-height:20px;text-align:center}\n.options button .nb{margin-left:auto;color:var(--muted);font-weight:400;font-size:15px;white-space:nowrap}\n.options button:has(.nb)::after{margin-left:12px}\n.plage-bloc{padding:6px 24px 0 48px}\n.echelle{display:flex;gap:0;margin:2px 14px 4px 48px;border:1.5px solid var(--ink);border-radius:9px;overflow:hidden;width:max-content}\n.echelle button{padding:7px 12px;border:0;background:none;color:var(--ink);font:600 14px/1.2 \"IBM Plex Sans\",sans-serif;cursor:pointer}\n.echelle button+button{border-left:1.5px solid var(--ink)}\n.echelle button[aria-pressed=\"true\"]{background:var(--ink);color:var(--bg)}\n.plage{position:relative;height:40px;--a:0;--b:1}\n.plage .rail{position:absolute;left:0;right:0;top:18px;height:4px;border-radius:2px;background:var(--line)}\n.plage .rail i{position:absolute;top:0;bottom:0;left:calc(var(--a) * 100%);right:calc((1 - var(--b)) * 100%);border-radius:2px;background:var(--ink)}\n.plage input{position:absolute;top:7px;left:-13px;width:calc(100% + 26px);height:26px;margin:0;background:none;-webkit-appearance:none;appearance:none;pointer-events:none}\n.plage input:focus{outline:none}\n.plage input::-webkit-slider-runnable-track{height:26px;background:none;border:0}\n.plage input::-webkit-slider-thumb{-webkit-appearance:none;pointer-events:auto;width:26px;height:26px;border-radius:50%;border:2px solid var(--ink);background:var(--surface);box-shadow:0 1px 3px rgba(0,0,0,.25);cursor:grab}\n.plage input:focus-visible::-webkit-slider-thumb{outline:3px solid var(--bleu);outline-offset:1px}\n.plage input::-moz-range-track{background:none;border:0}\n.plage input::-moz-range-thumb{pointer-events:auto;width:22px;height:22px;border-radius:50%;border:2px solid var(--ink);background:var(--surface);cursor:grab}\n.marques{position:relative;height:20px;font-size:13px;color:var(--muted)}\n.marques span{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap}\n.carte-reg .compte{margin:0;padding:6px 14px 8px 48px;font-size:15px;font-weight:600}\n.rose-choix{display:grid;grid-template-columns:repeat(3,64px);gap:8px;padding:6px 14px 4px 48px}\n.rose-choix button{height:44px;border:1.5px solid var(--line);border-radius:10px;background:none;color:var(--ink);font:600 16px/1 \"IBM Plex Sans\",sans-serif;cursor:pointer}\n.rose-choix button[aria-pressed=\"true\"]{border-color:var(--ink);background:var(--ink);color:var(--bg)}\n.rose-choix .toutes{font-size:13px;font-weight:500}\n.auto{white-space:nowrap}.auto .ico{width:16px;height:16px;vertical-align:-3px;margin-right:3px}\n.plus{display:block;width:100%;margin-top:8px;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:600 16px/1.2 var(--body);cursor:pointer}.plus span{color:var(--muted);font-weight:400}\n#e-carte .sources{margin-top:10px}\n/* Page d'une course, faite comme celle d'une station de Godille (remise au propre, 19.12.2026) : la neige fraîche en\n   grand, l'avalanche, les chiffres clés, trois liens, puis repliés le Score expliqué, la pente et le bulletin. */\n.neige-gros{margin:0;display:flex;align-items:center;gap:12px}\n.neige-gros>.ico{width:34px;height:34px}\n.neige-gros b{font:700 44px/1 var(--display);white-space:nowrap}\n.neige-gros span{font-size:16px;line-height:1.3}\n.neige-gros small{display:block;font-size:15px;color:var(--muted)}\n.cles{margin:0;display:flex;flex-wrap:wrap;gap:2px 16px;font-size:16px}\n.cles b{font-weight:600}\n.liens{display:flex;gap:8px}\n.liens a{flex:1 1 0;min-width:0;display:grid;justify-items:center;align-content:start;gap:4px;padding:10px 4px;border:1.5px solid var(--line);border-radius:10px;color:var(--ink);text-decoration:none;font:600 13px/1.25 var(--body);text-align:center}\n.liens .ico{width:24px;height:24px}\n.pli{border-top:1px solid var(--line)}\n.pli>summary{display:flex;justify-content:space-between;align-items:center;padding:12px 0 0;cursor:pointer;list-style:none;font:700 18px/1.2 var(--display);text-transform:uppercase;letter-spacing:.03em}\n.pli>summary::-webkit-details-marker{display:none}\n.pli>summary::after{content:\"›\";font-size:24px;line-height:1;transition:transform .15s}\n.pli[open]>summary::after{transform:rotate(90deg)}\n.pli>div{display:flex;flex-direction:column;gap:16px;padding-top:12px}\n.pq ol{display:grid;gap:9px;margin:0;padding:0;list-style:none}\n.pq li{display:grid;grid-template-columns:20px minmax(0,1fr) minmax(0,88px) 46px;gap:8px;align-items:center}\n.pq li>.ico{color:var(--muted)}\n.pq .lb{font-size:14px;line-height:1.2}\n.pq .lb small{display:block;font-size:12px;color:var(--muted)}\n.pq .jauge{display:block;height:10px;border-radius:3px;background:var(--line)}\n.pq .jauge i{display:block;height:100%;border-radius:3px;background:var(--rouge)}\n.pq .p{text-align:right;font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap}\n.pq .p b{font-size:16px;color:var(--ink)}\n.pq .tot{margin:0;display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--line);padding-top:8px;font-weight:600}\n.pq .tot b{font:700 22px/1 var(--display);color:var(--rouge)}\n.carte-reg{border:1px solid var(--line);border-radius:12px;background:var(--surface);overflow:hidden}\n.carte-reg .ligne-reg+.ligne-reg{border-top:1px solid var(--line)}\n.carte-reg .note{margin:0;padding:0 14px 12px 48px;color:var(--muted);font-size:14px;line-height:1.4}\n#conseil .carte{margin-top:16px}\n.fiche>.carte{margin-top:6px}\n/* Le profil et la rose sont dessinés pour un fond clair : ils le gardent en mode sombre. */\n.section svg{background:#fffdf8;border-radius:8px}\n/* Sur ordinateur, comme les stations : le conseil à gauche, les autres courses à droite. */\n@media (min-width:1000px){\n  .res{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:0 40px;align-items:start}\n  .res>#conseil{position:sticky;top:84px}\n  .res>#courses>h2.titre:first-child{margin-top:16px}\n  .res>.bas{grid-column:2}\n  .fiche{max-width:640px}\n}\n",SOURCES="<p class=\"sources\">Itinéraires : swisstopo et CAS ; <a href=\"https://www.camptocamp.org\">camptocamp.org</a> et ses contributeurs (CC BY-SA) pour ceux qui ne sont pas chez swisstopo, sans tracé pour la plupart. Pente, orientation et couloirs : calculés par Godille avec le relief swissALTI3D de swisstopo, tenue sur 100 m le long du tracé (les rochers et murs de plus de 50° ne comptent pas). Glaciers : inventaire des glaciers suisses (swisstopo). Cotation S : <a href=\"https://www.camptocamp.org\">camptocamp.org</a> et ses contributeurs (CC BY-SA), quand la course y est ; sinon (≈) estimée par Godille d'après la pente. Zones de tranquillité : OFEV. Avalanches : <a href=\"https://www.slf.ch\">SLF</a> (CC BY 4.0), il ne remplace ni slf.ch ni l'évaluation sur le terrain. Neige et ciel au sommet : MétéoSuisse, puis au-delà de 5 jours environ le Centre européen (ECMWF), par Open-Meteo. Neige au départ : estimée par Godille d'après la hauteur de neige mesurée par le <a href=\"https://www.slf.ch\">SLF</a> (CC BY 4.0) et <a href=\"https://www.meteosuisse.admin.ch\">MétéoSuisse</a> (CC BY) aux stations voisines, sans la fonte. Temps de route : calcul de Godille, routes d'hiver, sans bouchons (© contributeurs OpenStreetMap, ODbL ; calcul OSRM) ; localités et recherche de lieux : swisstopo.</p>",MET={"qualites": [null, "Poudreuse légère", "Poudreuse", "Neige lourde", "Neige mouillée"], "ciels": [null, "soleil", "variable", "couvert", "neige", "pluie"], "pq": {"Poudreuse légère": 100, "Poudreuse": 60, "Neige lourde": 25, "Neige mouillée": 5}, "pc": {"soleil": 100, "variable": 60, "couvert": 25, "neige": 30, "pluie": 0}, "neige": "<svg class=\"ico\" viewBox=\"0 0 24 24\" style=\"color:#2a63a6\"><path d=\"M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5\"/></svg>", "ico": {"soleil": "<svg class=\"ico\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></svg>", "variable": "<svg class=\"ico\" viewBox=\"0 0 24 24\"><path d=\"M8 4v1.5M3.5 9H5M4.8 5.8l1 1M12 6.5A4 4 0 0 0 5 9.5\"/><path d=\"M8 19h9a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.5A3 3 0 0 0 8 19z\"/></svg>", "couvert": "<svg class=\"ico\" viewBox=\"0 0 24 24\"><path d=\"M7 18h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.6 1.8A3.2 3.2 0 0 0 7 18z\"/></svg>", "neige": "<svg class=\"ico\" viewBox=\"0 0 24 24\"><path d=\"M7 14h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.6 1.8A3.2 3.2 0 0 0 7 14zM8 18v.5M12 17v.5M16 18v.5M10 21v.5M14 21v.5\"/></svg>", "pluie": "<svg class=\"ico\" viewBox=\"0 0 24 24\"><path d=\"M7 14h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.6 1.8A3.2 3.2 0 0 0 7 14zM8 17l-1 3M12 17l-1 3M16 17l-1 3\"/></svg>"}, "nom": {"soleil": "Ensoleillé", "variable": "Variable", "couvert": "Couvert", "neige": "Il neige", "pluie": "Pluie"}};
function lireR(){try{return JSON.parse(localStorage.getItem(CLE_R))||{};}catch(e){return {};}}
// « Ce qui compte pour moi » : Non 0, Un peu 2, Assez 3, Beaucoup 5 ; par défaut beaucoup la neige fraîche, assez le
// soleil. La qualité de la neige compte toujours un peu, sans réglage (retiré le 18.12.2026, comme dans Godille).
// Le Score : la moyenne des points de chaque critère, pesée ainsi.
var CRITS=["neige","qualite","soleil"],POIDS_DEF={neige:5,qualite:2,soleil:3};
function poids(r){var p=r&&r.poids||{};return CRITS.map(function(k){return k!=="qualite"&&[0,2,3,5].indexOf(p[k])>=0?p[k]:POIDS_DEF[k];});}
// ----- La météo du jour choisi (demandé le 19.12.2026 : sept jours, comme les stations). liste.json donne, pour chaque
// point météo, trois nombres par jour : la neige fraîche, le numéro de sa qualité et celui du ciel. -----
var MP=[],DATES=[],JC=-1;
// Le jour choisi dans Godille, retrouvé par sa date dans les prévisions de la randonnée (0 : aujourd'hui).
function jourIdx(){var i=DATES.indexOf(H.date());return i>=0?i:Math.max(0,Math.min(DATES.length-1,H.jour()-1));}
function meteoDe(c,j){var w=MP[c.w]||[],b=3*j;return {f:w[b]||0,q:MET.qualites[w[b+1]]||null,ciel:MET.ciels[w[b+2]]||null};}
// Les points de chaque critère sur 100, comme points() côté serveur : neige fraîche (30 cm et plus : tout), sa qualité, le ciel.
function pointsDe(m){return [Math.round(Math.min(m.f,30)/30*100),m.f>=1&&m.q?MET.pq[m.q]||0:0,m.ciel in MET.pc?MET.pc[m.ciel]:50];}
function majJour(){var j=jourIdx();if(j===JC)return;JC=j;CL=null;
  C.forEach(function(c){var m=meteoDe(c,j);c.f=m.f;c.pt=pointsDe(m);c.nj=duJour(c.nd,j);c.pj=duJour(c.pg,j);});majScores();}
// La neige au départ (cm) et la montée à pied (m ; -1 : pas assez de neige jusqu'au sommet) du jour choisi : un nombre
// s'il ne change pas de la semaine, sinon un par jour ; inconnues sans station de mesure assez proche.
function duJour(x,j){var v=Array.isArray(x)?x[j]:x;return v==null?null:v;}
// Le bulletin d'avalanches vaut pour aujourd'hui et demain, comme pour les stations ; au-delà, il n'est pas encore publié.
function bulOk(){return JC<=1;}
function al(c){return !!c.al&&bulOk();}
// La neige, le ciel, le dessin et le Score du jour choisi, posés sur le conseil et la page d'une course (écrits d'avance
// sans météo) ; au-delà de demain, l'avalanche dit que le bulletin n'est pas encore publié.
function meteoJour(b,c){var m=meteoDe(c,JC),q=m.f>=1&&m.q?m.q.toLowerCase():"",ciel=m.ciel,x;
  x=b.querySelector("img.fond");if(x&&x.dataset.ter)x.src=BASE+"d/"+(ciel||"aucun")+"-"+x.dataset.ter+".svg";
  x=b.querySelector(".score[data-pt]");if(x)x.dataset.pt=c.pt.join(",");
  x=b.querySelector('[data-m="neige"]');if(x)x.innerHTML='<span>'+MET.neige+m.f+' cm fraîche'+(q?' · '+esc(q):'')+'</span>'+(ciel?'<span>'+MET.ico[ciel]+MET.nom[ciel]+'</span>':'');
  x=b.querySelector('[data-m="gros"]');if(x){var dit=(q?[q]:[]).concat(ciel?[MET.nom[ciel].toLowerCase()]:[]);
    x.innerHTML=MET.neige+'<b>'+m.f+'\u00a0cm</b><span>de neige fraîche'+(dit.length?'<small>'+esc(dit.join(" · "))+'</small>':'')+'</span>';}
  x=b.querySelector('[data-m="depart"]');if(x){var z=+x.dataset.z,lg=x.classList.contains("leger"),t="";
    if(c.pj>0)t=ICO_PIED+"À pied jusqu'à ≈\u00a0"+Math.round((z+c.pj)/50)*50+"\u00a0m, skis sur le sac ("+c.pj+"\u00a0m de montée)";
    else if(c.pj===-1)t=ICO_PIED+"Pas assez de neige pour skier, même en haut";
    else if(lg)t="";
    else if(c.pj===0)t="✓ Skis aux pieds dès le départ"+(c.nj!=null?" · ≈\u00a0"+c.nj+"\u00a0cm à "+z+"\u00a0m":"");
    else if(c.nj!=null)t="≈\u00a0"+c.nj+"\u00a0cm de neige au départ ("+z+"\u00a0m)";
    else t="Neige au départ\u00a0: inconnue, pas de mesure assez proche";
    x.innerHTML=t?"<span>"+t+"</span>":"";x.hidden=!t;}
  x=b.querySelector(".pq");if(x){x.dataset.pt=c.pt.join(",");
    x.dataset.f=[m.f?m.f+" cm":"pas de neige fraîche",q||"pas de neige fraîche",ciel?MET.nom[ciel].toLowerCase():"ciel inconnu"].join("|");}
  if(bulOk())return;
  var slf='<a href="https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/">slf.ch ↗</a>';
  b.querySelectorAll(".danger").forEach(function(p){p.innerHTML='<b>Pas encore de bulletin d\'avalanches pour '+esc(H.nomJour())+'.</b> Le SLF le publie la veille vers 17\u00a0h\u00a0: lisez-le sur '+slf+' avant de partir.';});
  x=b.querySelector("#pb");if(x)x.insertAdjacentHTML("afterbegin",'<p class="petit">'+esc(api.maj||"Bulletin de ce matin")+'\u00a0: celui de '+esc(H.nomJour())+' n\'est pas encore publié.</p>');}
function scoreDe(pt,r){var w=poids(r),s=w[0]+w[1]+w[2];return s?Math.round((w[0]*pt[0]+w[1]*pt[1]+w[2]*pt[2])/s):0;}
function poserScore(a,r){if(!a||!a.dataset.pt)return;var v=scoreDe(a.dataset.pt.split(",").map(Number),r);
  a.querySelector("b").textContent=v;a.setAttribute("aria-label","Score "+v+" sur 100");}
function esc(s){return String(s).replace(/[&<>"]/g,function(x){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[x];});}
function dist(a,b,c,d){var r=Math.PI/180,x=Math.sin((c-a)*r/2),y=Math.sin((d-b)*r/2);return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a*r)*Math.cos(c*r)*y*y));}
function duree(m){m=Math.round(m);return m<60?m+"\u00a0min":Math.floor(m/60)+"\u00a0h\u00a0"+(m%60<10?"0":"")+m%60;}
var ICO_PIED='<svg class="ico" viewBox="0 0 24 24"><path d="M8 3h5v8l5 2.2a3 3 0 0 1 2 2.8V19H5V5a2 2 0 0 1 2-2zM5 15h15"/></svg>';
var ICO_AUTO='<svg class="ico" viewBox="0 0 24 24"><path d="m5 11 1.6-4.2a2 2 0 0 1 1.9-1.3h7a2 2 0 0 1 1.9 1.3L19 11M4 11h16v5H4zM6 16v2M18 16v2M7.5 13.5h.01M16.5 13.5h.01"/></svg>';
// Les temps de route, lus une fois (environ 1,5 Mo) ; plusieurs demandes pendant la lecture attendent la même.
var TR_CB=null,TR_KO=false;
function chargerTrajets(cb){if(TR){cb();return;}
  if(TR_CB){TR_CB.push(cb);return;}TR_CB=[cb];TR_KO=false;
  fetch(BASE+"trajets.json"+V).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(t){
    TR=t;var l=TR_CB;TR_CB=null;l.forEach(function(f){f();});},function(){TR_CB=null;TR_KO=true;CL=null;H.change();});}
// Avec un lieu de départ et un trajet maximum, rien n'est proposé avant les temps de route (demandé le 19.12.2026 :
// des courses bien trop loin s'affichaient pendant leur lecture).
function attenteTemps(){return api.pret&&!!H.lieu()&&maxR()!=="tout"&&!TEMPS&&!TR_KO;}
// Minutes jusqu'à chaque accès, comme Godille : par la meilleure des trois localités les plus proches du lieu de
// départ, en comptant jusqu'à elle 1,3 fois la distance à vol d'oiseau, à 45 km/h.
function tempsAcces(lieu){
  var p=TR.localites.map(function(l){return [dist(lieu.lat,lieu.lon,l[0],l[1]),l];}).sort(function(a,b){return a[0]-b[0];}).slice(0,3);
  return TR.acces.map(function(_,k){var o=null;
    p.forEach(function(x){var t=x[1][2+k];if(t!=null){var v=x[0]*1.3/45*60+t;if(o==null||v<o)o=v;}});return o;});
}
function depuis(lieu){return lieu.ici?"depuis votre position":"depuis "+lieu.nom;}
// Avec l'échelle S choisie dans « Mes réglages », la difficulté montre la cotation S (de camptocamp, ou estimée).
function echelle(racine,R){if(R.echelle!=="s")return;
  racine.querySelectorAll(".diff[data-s]").forEach(function(p){var v=p.dataset.sc,t=p.querySelector("span");
    p.querySelector("b").textContent=(v?"S":"≈S")+p.dataset.s;if(t)t.textContent=v?"camptocamp":"estimée";});}
// « Pourquoi ce Score ? », comme dans Godille : ce que chaque critère apporte, en points gagnés sur points possibles
// (100 en tout), selon « Ce qui compte pour moi ». Arrondis « au plus fort reste » : la somme tombe juste.
function arrondir(v,total){var r=v.map(Math.floor),reste=Math.round(total-r.reduce(function(a,b){return a+b;},0));
  v.map(function(x,i){return i;}).sort(function(a,b){return (v[b]-r[b])-(v[a]-r[a]);}).forEach(function(i){if(reste>0){r[i]++;reste--;}});return r;}
var NOMS_PQ=[["Neige fraîche",'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>'],["Qualité de la neige",'<path d="M12 3l1.8 7.2L21 12l-7.2 1.8L12 21l-1.8-7.2L3 12l7.2-1.8z"/>'],
  ["Soleil",'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>']];
function pourquoi(box,R){if(!box)return;
  var pt=box.dataset.pt.split(",").map(Number),f=box.dataset.f.split("|"),w=poids(R),s=w[0]+w[1]+w[2];
  if(!s){box.innerHTML='<p class="petit">Rien ne compte dans « Ce qui compte pour moi » : Score 0.</p>';return;}
  var sc=scoreDe(pt,R),mx=arrondir(w.map(function(x){return x*100/s;}),100),g=arrondir(w.map(function(x,i){return x*pt[i]/s;}),sc),grand=Math.max.apply(null,mx),h="<ol>";
  [0,1,2].filter(function(i){return mx[i]>0;}).sort(function(a,b){return mx[b]-mx[a]||g[b]-g[a];}).forEach(function(i){
    var n=Math.min(g[i],mx[i]);
    h+='<li aria-label="'+esc(NOMS_PQ[i][0]+", "+f[i]+" : "+n+" points sur "+mx[i])+'"><svg class="ico" viewBox="0 0 24 24" style="width:18px;height:18px">'+NOMS_PQ[i][1]+'</svg>'+
      '<span class="lb">'+NOMS_PQ[i][0]+'<small>'+esc(f[i])+'</small></span><span><span class="jauge" style="width:'+(100*mx[i]/grand)+'%"><i style="width:'+Math.max(0,Math.min(100,pt[i]))+'%"></i></span></span>'+
      '<span class="p"><b>'+n+'</b>/'+mx[i]+'</span></li>';});
  box.innerHTML=h+'</ol><p class="tot"><span>Score</span><span><b>'+sc+'</b> / 100</span></p>';}

// ----- Les réglages de la randonnée -----
var DEF={depart:"vallee",glacier:"eviter",couloir:"eviter",portage:"peu"};
function ico(d){return '<svg class="ico" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';}
// [valeur, texte du choix, texte court à droite de la ligne]
// « Pentes du bulletin » n'est plus réglable (18.12.2026) : ces courses restent à la fin de la liste, sous leur titre.
var CABANE={k:"depart",nom:"Nuit en cabane",ico:"m4 11 8-6 8 6v8H4zM10 19v-5h4v5",o:[["vallee","Non, à la journée","Non"],["tout","Ça me va"]]};
var LIGNES=[
 {k:"portage",nom:"Neige au départ",ico:"M8 3h5v8l5 2.2a3 3 0 0 1 2 2.8V19H5V5a2 2 0 0 1 2-2zM5 15h15",o:[["ski","Skis aux pieds dès le départ","Dès le départ"],["peu","Un peu à pied : 300 m de montée au plus","300 m à pied"],["tout","Peu importe"]],
  note:"Estimée d'après la hauteur de neige mesurée par le SLF et MétéoSuisse aux stations les plus proches, puis la neige prévue ; il faut environ 20 cm pour skier. La fonte n'est pas comptée. Une course sans mesure assez proche reste proposée."},
 {k:"glacier",nom:"Glacier",ico:"M3 19h18M4 19 9 8l3 4 3-5 5 12M9.5 12l1 3M15 10l-1 4",o:[["eviter","À éviter"],["tout","Ça me va"],["seul","Seulement sur glacier","Seulement"]],
  note:"D'après l'inventaire des glaciers de swisstopo."},
 {k:"couloir",nom:"Couloirs",ico:"M3 20 8 4M21 20 16 4M8 4l3 8-1 8M16 4l-3 8 1 8",o:[["eviter","À éviter"],["tout","Ça me va"],["seul","Seulement des couloirs","Seulement"]],
  note:"Repérés sur le relief, pas d'après le nom : un passage raide (30° ou plus) d'au moins 80 m, encaissé entre deux versants. Les couloirs très larges n'y sont pas toujours."}];
// Les plages (demandées le 18.12.2026, comme sur camptocamp) : « de … à … », deux poignées sur une échelle. La valeur
// gardée est le numéro du pas de chaque poignée ; aux deux bouts, pas de limite.
function suite(a,b,p){var x=[];for(var v=a;v<=b;v+=p)x.push(v);return x;}
var PLAGES=[
 {k:"diff",nom:"Difficulté",ico:"M5 19v-3M10 19v-7M15 19V9M20 19V5",pas:["F","F+","PD-","PD","PD+","AD-","AD","AD+","D-","D","D+","TD-","TD","TD+"],marques:[0,3,6,9,12],def:[0,4],
  val:function(c){var i=this.pas.indexOf(c.df==="F-"?"F":c.df);return i<0?null:i;},note:"Échelle du CAS : facile (F), peu difficile (PD), assez difficile (AD), difficile (D), très difficile (TD)."},
 {k:"diffS",nom:"Difficulté",ico:"M5 19v-3M10 19v-7M15 19V9M20 19V5",pas:["S1","S2","S3","S4","S5"],marques:[0,1,2,3,4],def:[0,2],
  val:function(c){return c.s?Math.min(c.s,5)-1:null;},note:"Cotation de descente S (Labande), celle de camptocamp quand la course y est. Sinon (≈), estimée par Godille d'après la pente max : S2 jusqu'à 27°, S3 jusqu'à 35°, S4 jusqu'à 45°, et au moins S4 dans un couloir."},
 {k:"den",nom:"Dénivelé",ico:"m3 19 6-9 4 5 3-3 5 7zM16 3v6M13.5 5.5 16 3l2.5 2.5",pas:suite(0,2500,100),u:"m",marques:[0,5,10,15,20,25],def:[0,12],val:function(c){return c.dn;}},
 {k:"alt",nom:"Altitude max",ico:"m3 19 7-12 4 6 2-3 5 9zM10 7V3l3 1.5-3 1.5",pas:suite(1000,4000,100),u:"m",marques:[0,10,20,30],def:[0,30],val:function(c){return c.z;}}];
function lab(l,i){return l.u?l.pas[i]+(l.u==="m"?"\u00a0m":"°"):l.pas[i].replace("-","−");}
function texte(l,p){var n=l.pas.length-1;
  if(p[0]===0&&p[1]===n)return "Peu importe";
  if(p[0]===p[1])return lab(l,p[0]);
  if(!l.u)return lab(l,p[0])+" à "+lab(l,p[1]);
  if(p[0]===0)return "Jusqu'à "+lab(l,p[1]);
  if(p[1]===n)return "Dès "+lab(l,p[0]);
  return l.pas[p[0]]+" à "+lab(l,p[1]);}
function dansPlage(l,c,r){var p=r[l.k],n=l.pas.length-1,v;
  if(p[0]===0&&p[1]===n)return true;
  v=l.val(c);if(v==null)return !!l.u;
  if(!l.u)return v>=p[0]&&v<=p[1];
  return (p[0]===0||v>=l.pas[p[0]])&&(p[1]===n||v<=l.pas[p[1]]);}
function horsPlage(l,c){return l.k==="diffS"?(c.cc?"S":"≈S")+c.s:l.k==="diff"?(c.df?c.df.replace("-","−"):"difficulté inconnue"):l.k==="den"?c.dn+" m":"sommet à "+c.z+" m";}
// Deux échelles de difficulté au choix : celle du CAS (F à TD) ou la cotation S (S1 à S5, de camptocamp ou estimée) ; seule la
// plage de l'échelle choisie compte.
function actives(r){return PLAGES.filter(function(l){return l.k==="diff"?r.echelle!=="s":l.k==="diffS"?r.echelle==="s":true;});}
// La sous-ligne d'une course (écrite d'avance avec la difficulté du CAS) avec la cotation S quand c'est l'échelle choisie.
function sousC(c){if(R.echelle!=="s"||!c.df||!c.s)return c.so;
  var df=c.df.replace("-","−").replace(/[+]/g,"\\+");
  return c.so.replace(new RegExp("(^| · )"+df+"( · |$)"),"$1"+(c.cc?"S":"≈S")+c.s+"$2");}
// L'orientation : les versants des pentes raides de chaque course (c.or, un bit par direction, de N à NO).
var SECT=["N","NE","E","SE","S","SO","O","NO"];
function versants(m){return SECT.filter(function(s,i){return m&1<<i;}).join(", ");}
var NIV=[[0,"Non"],[2,"Un peu"],[3,"Assez"],[5,"Beaucoup"]];
var COMPTE=[
 {k:"neige",nom:"Neige fraîche",ico:"M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5",note:"Tombée en 24 heures jusqu'à 8\u00a0h ; dès 30\u00a0cm, tous les points."},
 {k:"soleil",nom:"Soleil",ico:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",note:"Le ciel prévu de 9\u00a0h à 16\u00a0h."}];
var TOUTES=[CABANE].concat(LIGNES),R=lireR(),TEMPS=false;
for(var k in DEF)if(!TOUTES.some(function(l){return l.k===k&&l.o.some(function(o){return o[0]===R[k];});}))R[k]=DEF[k];
// Les anciens réglages « jusqu'à » (diff "PD+", den "1200", pente "35", "tout") deviennent des plages depuis le bas de l'échelle.
PLAGES.forEach(function(l){var p=R[l.k],n=l.pas.length-1;
  if(typeof p==="string"){var i=p==="tout"?n:l.pas.indexOf(l.u?+p:p);p=i<0?null:[0,i];}
  if(!(p&&p.length===2&&p[0]>=0&&p[1]<=n&&p[0]<=p[1]))p=l.def.slice();
  R[l.k]=p;});
if(!(R.ori>=0&&R.ori<=255))R.ori=255;
if(R.echelle!=="s")R.echelle="cas";
function sauver(){CL=null;try{localStorage.setItem(CLE_R,JSON.stringify(R));}catch(e){}}
function majScores(){C.forEach(function(c){c.sc=scoreDe(c.pt,R);});}
// Le trajet maximum de Godille : '' veut dire « peu importe ».
function maxR(m){m=m===undefined?H.max():m;return m||"tout";}
// Temps de route de chaque course depuis le lieu de départ (navette des stations sans voitures comprise).
function majTemps(){
  var l=H.lieu(),M=l&&TR?tempsAcces(l):null;TEMPS=!!M;CL=null;
  C.forEach(function(c){c.m=M&&c.a!=null&&M[c.a]!=null?M[c.a]+c.nv:null;});
}
function raisons(c,r,mx){
  var x=[],m=maxR(mx);
  if(TEMPS&&m!=="tout"){if(c.m==null)x.push("trajet inconnu");else if(c.m>+m)x.push(duree(c.m)+" de route");}
  actives(r).forEach(function(l){if(!dansPlage(l,c,r))x.push(horsPlage(l,c));});
  if(r.ori!==255&&c.or&&!(c.or&r.ori))x.push("versant "+versants(c.or));
  if(r.portage!=="tout"&&c.pj!=null){if(c.pj<0)x.push("pas assez de neige");else if(c.pj>(r.portage==="ski"?0:300))x.push(c.pj+" m à pied");}
  if(r.depart==="vallee"&&c.ca)x.push("depuis une cabane");
  if(r.glacier==="eviter"&&c.gl)x.push("glacier");
  if(r.glacier==="seul"&&!c.gl)x.push("sans glacier");
  if(r.couloir==="eviter"&&c.co)x.push("couloir");
  if(r.couloir==="seul"&&!c.co)x.push("sans couloir");
  return x;
}
function nombre(r,mx){return C.filter(function(c){return !raisons(c,r,mx).length;}).length;}
function courses(n){return n+" course"+(n>1?"s":"");}
function auto(c){return c.m!=null?'<span class="auto">'+ICO_AUTO+duree(c.m)+'</span> · ':'';}
// La neige fraîche du jour choisi en tête de ligne, comme pour les stations (demandé le 19.12.2026 : « c'est important »).
function fraiche(c,hors){return '<span class="auto">'+MET.neige+c.f+'\u00a0cm</span> · '+(c.pj>0&&!hors?'<span class="auto">'+ICO_PIED+c.pj+'\u00a0m à pied</span> · ':'');}
function lignes(cs,debut){return cs.map(function(c,i){
  return '<a class="ligne" href="'+c.p+'"><span class="n">'+(debut+i)+'</span><span style="flex:1"><span class="nom">'+esc(c.n)+'</span><span class="sous">'+fraiche(c)+auto(c)+esc(sousC(c))+
    '</span></span><span class="sc">'+c.sc+'</span><span>›</span></a>';}).join("");}
// Les courses dans les réglages (sans, puis avec des pentes du bulletin) et les autres avec leurs raisons ; « rang » :
// numéro dans la liste. Gardé jusqu'au prochain changement (la carte le redemande à chaque mouvement).
var CL=null;
function classer(){
  majJour();if(CL)return CL;
  var dans=[],hors=[];
  C.forEach(function(c){var x=raisons(c,R);c.hors=x;c.rang=0;if(x.length)hors.push([c,x]);else dans.push(c);});
  dans.sort(function(a,b){return b.sc-a.sc||b.f-a.f||a.i0-b.i0;});
  var ok=dans.filter(function(c){return !al(c);}),bul=dans.filter(function(c){return al(c);});
  // « Notre conseil » : seulement une course dont les pentes sont mesurées sur son tracé (demandé le 19.12.2026) ;
  // la meilleure de celles-là passe en tête, les courses sans tracé restent dans la liste.
  var j=ok.findIndex(function(c){return !c.nt;});
  if(j>0)ok.unshift(ok.splice(j,1)[0]);
  ok.concat(bul).forEach(function(c,i){c.rang=i+1;});
  CL={ok:ok,bul:bul,hors:hors,rang:ok.concat(bul)};
  return CL;
}

// ----- Dans la page de Godille : un « shadow root » par place prêtée, avec le style de la randonnée -----
function ombre(hote,cls){var r=hote.shadowRoot;
  if(!r){r=hote.attachShadow({mode:"open"});r.innerHTML='<style>'+CSS+'</style><div class="r"></div>';r.addEventListener("click",clic);}
  if(cls)r.lastChild.className="r "+cls;
  return r.lastChild;}
// Les liens des pages lues à part : une course (et son Score expliqué), « Mes réglages », le Score de la page.
function clic(ev){var a=ev.target.closest&&ev.target.closest("a[href]");if(!a)return;
  var h=a.getAttribute("href"),m=/^course-(\d+)\.html(#pq)?$/.exec(h);
  if(m){ev.preventDefault();H.ouvrir(+m[1]-1,!!m[2]);}
  else if(h==="#reglages"){ev.preventDefault();H.reglages();}
  else if(h==="#pq"){ev.preventDefault();var p=a.getRootNode().getElementById("pq");if(p){p.open=true;p.scrollIntoView({behavior:"smooth",block:"start"});}}}

// ----- Le conseil et la liste -----
// Les longues listes montrent 30 courses, puis 30 de plus à chaque toucher.
var PAR=30,VUS={autres:PAR,bul:PAR,hors:PAR},CONS={};
function plus(k,n){return n>VUS[k]?'<button type="button" class="plus" data-k="'+k+'">Voir plus de courses <span>(encore '+(n-VUS[k])+')</span></button>':'';}
function ligneHors(c){return '<a class="ligne hors" href="'+c.p+'"><span style="flex:1"><span class="nom">'+esc(c.n)+'</span><span class="sous">'+fraiche(c,1)+auto(c)+esc((c.de?c.de+" · ":"")+"hors réglages\u00a0: "+c.hors.join(", "))+
  '</span></span><span>›</span></a>';}
// Le conseil : la grande carte de la première course, lue à part (conseil/N.html, une par course) ; le Score et le
// trajet suivent les réglages. L'ancienne carte reste à l'écran jusqu'à l'arrivée de la nouvelle.
function conseil(b,c0,bul,sansTrace){
  b.dataset.i=c0?c0.i:"";
  if(!c0){b.dataset.v="";b.innerHTML='<article class="carte"><div class="corps"><p style="margin:0;font-weight:600">'+(sansTrace?"Pas de conseil : les courses de vos réglages n'ont pas de tracé, leurs pentes ne sont pas mesurées.":bul?"Aucune course de vos réglages n'évite les pentes du bulletin.":"Aucune course dans vos réglages.")+
    '</p><a class="voir" href="#reglages">Mes réglages<span style="font-size:24px;line-height:1">›</span></a></div></article>';return;}
  if(CONS[c0.i]===undefined){CONS[c0.i]=null;
    fetch(BASE+"conseil/"+(c0.i+1)+".html"+V).then(function(r){if(!r.ok)throw new Error(r.status);return r.text();}).then(function(t){
      CONS[c0.i]=t;if(b.dataset.i===String(c0.i))conseil(b,c0,bul);},function(){delete CONS[c0.i];});}
  if(!CONS[c0.i])return;
  if(b.dataset.v!==c0.i+"|"+JC){b.innerHTML=CONS[c0.i];b.dataset.v=c0.i+"|"+JC;meteoJour(b,c0);}
  poserScore(b.querySelector(".score[data-pt]"),R);
  echelle(b,R);
  panneau(b,c0);
}
// Le temps de route sur le panneau jaune, comme sur les pistes : rien tant que le lieu de départ n'est pas connu.
// Un nom long et le temps ne tiennent pas toujours : la taille baisse jusqu'à ce que tout se lise, comme sur les pistes.
function panneau(b,c){var f=b.querySelector(".fleche"),t=f&&f.querySelector(".t");if(!t)return;
  t.textContent=c&&c.m!=null?duree(c.m):"";
  if(!f.dataset.fs)f.dataset.fs=parseFloat(f.style.fontSize)||32;
  for(var n=+f.dataset.fs;n>=15;n--){f.style.fontSize=n+"px";if(f.scrollWidth<=f.clientWidth+1)break;}}
// La liste : le conseil, les autres courses, celles qui passent par des pentes du bulletin, puis repliées celles hors réglages.
function liste(hote){
  var r=ombre(hote,"res");
  if(!r.firstChild)r.innerHTML='<div id="conseil"></div><div id="courses"></div><div class="bas"><p class="essai">Randonnée à l\'essai : les courses de swisstopo, du CAS et de camptocamp dans toute la Suisse.</p>'+SOURCES+'</div>';
  if(!api.pret){r.querySelector("#conseil").innerHTML='<article class="carte"><div class="corps"><p style="margin:0;font-weight:600">'+
    (api.erreur?"La randonnée n'a pas pu être préparée ce matin. Le bulletin d'avalanches reste sur <a href=\"https://www.slf.ch\">slf.ch</a>.":"Chargement des courses…")+'</p></div></article>';
    r.querySelector("#courses").textContent="";r.querySelector("#conseil").dataset.v="";return;}
  if(attenteTemps()){r.querySelector("#conseil").innerHTML='<article class="carte"><div class="corps"><p style="margin:0;font-weight:600">Calcul des temps de route…</p></div></article>';
    r.querySelector("#courses").textContent="";r.querySelector("#conseil").dataset.v="";return;}
  var k=classer(),ok=k.ok,bul=k.bul,hors=k.hors,h="",box=r.querySelector("#courses"),d=box.querySelector("details.repli"),ouvert=d&&d.open;
  if(TR_KO&&H.lieu()&&maxR()!=="tout")h+='<p class="petit">Temps de route indisponibles pour le moment\u00a0: le trajet maximum n\'est pas appliqué.</p>';
  var c0=ok.length&&!ok[0].nt?ok[0]:null;
  conseil(r.querySelector("#conseil"),c0,bul.length,ok.length&&!c0);
  var reste=c0?ok.slice(1):ok;
  if(reste.length)h+='<h2 class="titre"><i></i>'+(c0?"Les autres courses":"Les courses")+'</h2><div class="liste">'+lignes(reste.slice(0,VUS.autres),c0?2:1)+'</div>'+plus("autres",reste.length);
  if(bul.length)h+='<p class="groupe"><span class="raye"></span>Passent par des pentes du bulletin</p><div class="liste">'+lignes(bul.slice(0,VUS.bul),ok.length+1)+'</div>'+plus("bul",bul.length);
  if(hors.length)h+='<details class="repli"'+(ouvert?" open":"")+'><summary>Hors de vos réglages ('+hors.length+') ›</summary><div class="liste">'+
    hors.slice(0,VUS.hors).map(function(a){return ligneHors(a[0]);}).join("")+'</div>'+plus("hors",hors.length)+'<a class="retour" href="#reglages">Changer mes réglages ›</a></details>';
  box.innerHTML=h;
  box.querySelectorAll(".plus").forEach(function(x){x.addEventListener("click",function(){VUS[x.dataset.k]+=PAR;liste(hote);});});
}

// ----- La page d'une course, lue à part (fiche/N.html) ; le Score, la difficulté et le trajet suivent les réglages -----
var FICHES={};
function fiche(i,hote,pq){
  var b=ombre(hote,"fiche"),c=C[i];b.dataset.i=i;
  function poser(t){if(b.dataset.i!==String(i))return;b.innerHTML=t;majJour();meteoJour(b,c);
    poserScore(b.querySelector(".score[data-pt]"),R);echelle(b,R);panneau(b,c);
    var p=b.querySelector("#pq");if(p){pourquoi(p.querySelector(".pq"),R);if(pq){p.open=true;setTimeout(function(){p.scrollIntoView({block:"start"});},0);}}
    var tr=b.querySelector("#trajet"),l=H.lieu();
    if(tr&&l&&c&&c.m!=null){tr.innerHTML='<span>'+ICO_AUTO+duree(c.m)+' de route '+esc(depuis(l))+'</span>';tr.hidden=false;
      var v=b.querySelector("#trajet-via");if(v)v.hidden=false;}}
  if(FICHES[i]){poser(FICHES[i]);return;}
  b.innerHTML='<p class="petit">Chargement…</p>';
  fetch(BASE+"fiche/"+(i+1)+".html"+V).then(function(r){if(!r.ok)throw new Error(r.status);return r.text();})
    .then(function(t){FICHES[i]=t;poser(t);},function(){if(b.dataset.i===String(i))b.innerHTML='<p class="petit">Page indisponible pour le moment.</p>';});
}
function nomCourse(i){return C[i]?C[i].n:"";}

// ----- « Mes réglages » : une ligne par réglage ; un toucher ouvre les choix, avec le nombre de courses qui restent
// pour chacun. Dans « Mon ski » la difficulté, le dénivelé, le glacier et les couloirs, puis repliés sous « Plus de
// critères » l'altitude max, l'orientation et la nuit en cabane ; dans « Ce qui compte pour moi », la neige et le soleil. -----
var HOTES=null;
function ligneChoix(l){
  var d=document.createElement("details"),choisi=l.o.filter(function(o){return o[0]===R[l.k];})[0];
  d.className="ligne-reg";d.dataset.k=l.k;
  d.innerHTML='<summary>'+ico(l.ico)+'<span class="nom">'+esc(l.nom)+'</span><span class="val">'+esc(choisi[2]||choisi[1])+'</span></summary><div class="options">'+
    l.o.map(function(o){var r=JSON.parse(JSON.stringify(R));r[l.k]=o[0];
      return '<button type="button" data-v="'+o[0]+'" aria-pressed="'+(o[0]===R[l.k])+'">'+esc(o[1])+'<span class="nb">'+courses(nombre(r))+'</span></button>';}).join("")+
    '</div>'+(l.note?'<p class="note">'+esc(l.note)+'</p>':'');
  d.querySelectorAll("button").forEach(function(b){b.addEventListener("click",function(){R[l.k]=b.dataset.v;sauver();reglages();});});
  return d;
}
// Une plage : deux curseurs l'un sur l'autre (seules les poignées répondent au doigt), le nombre de courses
// qui restent suit les poignées ; les réglages sont gardés quand on lâche.
function lignePlage(l){
  var d=document.createElement("details"),n=l.pas.length-1;
  d.className="ligne-reg";d.dataset.k=l.k;
  d.innerHTML='<summary>'+ico(l.ico)+'<span class="nom">'+esc(l.nom)+'</span><span class="val"></span></summary>'+
    (l.k==="diff"||l.k==="diffS"?'<div class="echelle" role="group" aria-label="Échelle"><button type="button" data-e="cas" aria-pressed="'+(R.echelle!=="s")+'">CAS (F à TD)</button><button type="button" data-e="s" aria-pressed="'+(R.echelle==="s")+'">S1 à S5</button></div>':'')+
    '<div class="plage-bloc"><div class="plage"><div class="rail"><i></i></div>'+
    '<input type="range" min="0" max="'+n+'" step="1" aria-label="'+esc(l.nom)+', de"><input type="range" min="0" max="'+n+'" step="1" aria-label="'+esc(l.nom)+', à"></div>'+
    '<div class="marques">'+l.marques.map(function(i){return '<span style="left:'+(100*i/n)+'%">'+esc(l.u?l.pas[i]+(i===n?"+":""):l.pas[i])+'</span>';}).join("")+'</div></div>'+
    '<p class="compte"></p>'+(l.note?'<p class="note">'+esc(l.note)+'</p>':'');
  var e2=d.querySelectorAll("input"),a=e2[0],b=e2[1],pl=d.querySelector(".plage");
  a.value=R[l.k][0];b.value=R[l.k][1];
  function maj(){var x=+a.value,y=+b.value;R[l.k]=[x,y];CL=null;
    pl.style.setProperty("--a",x/n);pl.style.setProperty("--b",y/n);
    a.style.zIndex=x===y&&x>n/2?2:"";  // poignées l'une sur l'autre : celle qui peut encore bouger passe devant
    d.querySelector(".val").textContent=texte(l,R[l.k]);
    d.querySelector(".compte").textContent=courses(nombre(R))+" dans vos réglages";}
  a.addEventListener("input",function(){if(+a.value>+b.value)a.value=b.value;maj();});
  b.addEventListener("input",function(){if(+b.value<+a.value)b.value=a.value;maj();});
  [a,b].forEach(function(x){x.addEventListener("change",function(){sauver();reglages(l.k);});});
  d.querySelectorAll(".echelle button").forEach(function(x){x.addEventListener("click",function(){
    R.echelle=x.dataset.e;sauver();reglages(R.echelle==="s"?"diffS":"diff");});});
  maj();return d;
}
function ligneOri(){
  var d=document.createElement("details"),grille=[7,0,1,6,-1,2,5,4,3];  // NO N NE / O (toutes) E / SO S SE
  d.className="ligne-reg";d.dataset.k="ori";
  d.innerHTML='<summary>'+ico("M12 2l3 7-3 13-3-13zM12 9v13")+'<span class="nom">Orientation</span><span class="val"></span></summary><div class="rose-choix">'+
    grille.map(function(i){return i<0?'<button type="button" class="toutes" data-i="-1">Toutes</button>':'<button type="button" data-i="'+i+'">'+SECT[i]+'</button>';}).join("")+'</div>'+
    '<p class="compte"></p><p class="note">Le versant des pentes les plus raides de la course (plus de 25°). Touchez une direction pour l\'ajouter ou l\'enlever.</p>';
  function maj(){d.querySelectorAll("button").forEach(function(b){var i=+b.dataset.i;b.setAttribute("aria-pressed",i<0?R.ori===255:!!(R.ori&1<<i));});
    d.querySelector(".val").textContent=R.ori===255?"Toutes":versants(R.ori)||"Aucune";
    d.querySelector(".compte").textContent=courses(nombre(R))+" dans vos réglages";}
  d.querySelectorAll("button").forEach(function(b){b.addEventListener("click",function(){var i=+b.dataset.i;
    R.ori=i<0?(R.ori===255?0:255):R.ori^1<<i;sauver();maj();});});
  maj();return d;
}
// « Ce qui compte pour moi » : combien chaque critère pèse dans le Score.
function lignePoids(l){
  var d=document.createElement("details"),w=poids(R)[CRITS.indexOf(l.k)];
  d.className="ligne-reg";
  d.innerHTML='<summary>'+ico(l.ico)+'<span class="nom">'+esc(l.nom)+'</span><span class="val">'+NIV.filter(function(n){return n[0]===w;})[0][1]+'</span></summary><div class="options">'+
    NIV.map(function(n){return '<button type="button" data-v="'+n[0]+'" aria-pressed="'+(n[0]===w)+'">'+n[1]+'</button>';}).join("")+'</div>'+(l.note?'<p class="note">'+esc(l.note)+'</p>':'');
  d.querySelectorAll("button").forEach(function(b){b.addEventListener("click",function(){
    R.poids=R.poids||{};CRITS.forEach(function(k,i){if(!(k in R.poids))R.poids[k]=poids(R)[i];});
    R.poids[l.k]=+b.dataset.v;sauver();majScores();reglages();});});
  return d;
}
// Replié, « Plus de critères » nomme ceux qui ne sont plus tels qu'au départ ; il reste ouvert tant qu'on ne le ferme pas.
var PLUS_OUVERT=false,ALT=PLAGES.filter(function(l){return l.k==="alt";})[0];
function plusRegles(){var x=[];
  if(R.alt[0]>0||R.alt[1]<ALT.pas.length-1)x.push("altitude");
  if(R.ori!==255)x.push("orientation");
  if(R.depart!==DEF.depart)x.push("cabane");
  x=x.join(", ");return x.charAt(0).toUpperCase()+x.slice(1);}
function lignePlus(ouvert){
  var d=document.createElement("details"),sous=document.createElement("div");
  d.className="ligne-reg plus-crit";sous.className="sous";
  d.innerHTML='<summary>'+ico("M4 7h9M19 7h1M4 17h3M13 17h7M18.5 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM12.5 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z")+
    '<span class="nom">Plus de critères</span><span class="val"></span></summary>';
  sous.appendChild(lignePlage(ALT));sous.appendChild(ligneOri());sous.appendChild(ligneChoix(CABANE));d.appendChild(sous);
  function val(){d.querySelector("summary .val").textContent=plusRegles();}
  d.open=PLUS_OUVERT||["alt","ori","depart"].indexOf(ouvert)>=0;
  d.addEventListener("toggle",function(){PLUS_OUVERT=d.open;val();});
  val();return d;
}
// Une seule ligne ouverte à la fois (« Plus de critères » reste ouvert autour de la sienne).
function uneSeule(r){r.addEventListener("toggle",function(ev){var d=ev.target;if(d.open&&d.classList.contains("ligne-reg"))
  r.querySelectorAll(".ligne-reg[open]").forEach(function(x){if(x!==d&&!x.contains(d)&&!d.contains(x))x.open=false;});},true);}
function reglages(ouvert,ski,cp){
  if(ski)HOTES=[ski,cp];if(!HOTES)return;
  var neuf=!HOTES[0].shadowRoot,a=ombre(HOTES[0]),b=ombre(HOTES[1]);
  if(neuf){uneSeule(a.getRootNode());uneSeule(b.getRootNode());}
  // Les lignes refaites après chaque choix (le nombre de courses de chaque choix change) ; une plage qu'on vient de
  // régler reste ouverte.
  a.innerHTML='<div class="carte-reg"></div>';b.innerHTML='<div class="carte-reg"></div><p class="sources">Avalanches : bulletin du matin, il ne remplace ni <a href="https://www.slf.ch">slf.ch</a> ni l\'évaluation sur le terrain. Vos réglages restent dans votre navigateur.</p>';
  var box=a.firstChild,pb=b.firstChild;
  if(!api.pret){box.innerHTML='<p class="note" style="padding:14px">'+(api.erreur?"La randonnée n'a pas pu être préparée ce matin.":"Chargement des courses…")+'</p>';}
  else{
    actives(R).forEach(function(l){if(l!==ALT)box.appendChild(lignePlage(l));});
    LIGNES.forEach(function(l){box.appendChild(ligneChoix(l));});
    box.appendChild(lignePlus(ouvert));
    if(ouvert){var o=box.querySelector('[data-k="'+ouvert+'"]');if(o)o.open=true;}
  }
  COMPTE.forEach(function(l){pb.appendChild(lignePoids(l));});
}

// ----- La carte : celle de Godille (carte.js). Les courses de vos réglages à leur sommet, les dix premières numérotées
// (en jaune si elles passent par des pentes du bulletin) ; agrandie, la carte montre leurs tracés : rouges dans vos
// réglages, jaunes s'ils passent par des pentes du bulletin, en pointillés hors de vos réglages, sur la carte de
// swisstopo. Les tracés sont lus par morceaux de carte (traces/), seulement ceux qu'on regarde. -----
var SELC=null,TRC={},TRL={},ZT=5,attenteT=0;
function lireTuiles(v,ll){
  var a=ll(v.x,v.y+v.h),b=ll(v.x+v.w,v.y);  // [lat, lon] en bas à gauche et en haut à droite
  for(var x=Math.floor((a[1]-.1)/.25);x<=Math.floor((b[1]+.1)/.25);x++)for(var y=Math.floor((a[0]-.1)/.2);y<=Math.floor((b[0]+.1)/.2);y++){
    var k=x+"_"+y;if(TUILES.indexOf(k)<0||TRL[k]!==undefined)continue;TRL[k]=null;
    (function(k){fetch(BASE+"traces/"+k+".json"+V).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(t){
      TRL[k]=true;for(var i in t)TRC[i]=t[i];
      clearTimeout(attenteT);attenteT=setTimeout(H.carte,120);
    },function(){delete TRL[k];});})(k);}
}
function tracer(ctx){
  var loin=ctx.Z<ZT,n=document.getElementById("trace-note");
  if(n)n.hidden=!loin;document.querySelectorAll("#leg-reperes .leg-t").forEach(function(x){x.hidden=loin;});
  if(loin)return;
  lireTuiles(ctx.vue,ctx.ll);
  var v=ctx.vue,m=v.w*.3;classer();
  C.filter(function(c){return TRC[c.i];}).sort(function(a,b){return (a.rang?1e4-a.rang:0)-(b.rang?1e4-b.rang:0);}).forEach(function(c){
    var d="",vu=false;
    TRC[c.i].forEach(function(l){var q=[];for(var j=0;j<l.length;j+=2){var p=ctx.xy(l[j],l[j+1]);
      if(!vu&&p[0]>v.x-m&&p[0]<v.x+v.w+m&&p[1]>v.y-m&&p[1]<v.y+v.h+m)vu=true;q.push(p[0].toFixed(2)+" "+p[1].toFixed(2));}d+="M"+q.join("L");});
    if(!vu)return;
    ctx.g.appendChild(ctx.svgEl("path",{d:d,"class":"trace "+(c.rang?al(c)?"bul":"dans":"hors")+(c.i===SELC?" sel":""),"data-i":c.i}));
    var h=ctx.svgEl("path",{d:d,"class":"trace-hit"});h.addEventListener("click",function(){choisirC(c);});ctx.g.appendChild(h);
  });
}
// La course touchée : sa ligne par-dessus la carte (faite comme celle d'une station), sa page d'un toucher.
function ficheC(c){var f=document.getElementById("ch-fiche");if(!f)return;
  f.innerHTML='<ol class="rows"><li><button type="button" class="row"><span class="rk">'+(c.rang||"")+'</span><h3><span>'+esc(c.n)+'</span></h3><span class="pts">'+(c.rang?c.sc:"")+'</span>'+
    '<span class="bref">'+c.f+"\u00a0cm · "+(c.m!=null?duree(c.m)+" · ":"")+esc(c.rang?sousC(c):(c.de?c.de+" · ":"")+"hors réglages\u00a0: "+c.hors.join(", "))+'</span></button></li></ol>';
  f.querySelector("button").addEventListener("click",function(){H.ouvrir(c.i,false);});}
function choisirC(c){SELC=c.i;ficheC(c);var fi=document.getElementById("c-fiche");if(fi)fi.hidden=false;
  document.querySelectorAll("#ch-traces .trace").forEach(function(x){x.classList.toggle("sel",+x.getAttribute("data-i")===c.i);});
  document.querySelectorAll("#ch-points .pin").forEach(function(x){x.classList.remove("sel");});}

var api={pret:false,erreur:false,maj:"",ZT:ZT,
  liste:liste,fiche:fiche,nomCourse:nomCourse,
  reglages:function(ski,cp){reglages(undefined,ski,cp);},
  // Le lieu de départ ou le trajet maximum a changé dans Godille.
  lieu:function(){CL=null;if(!api.pret)return;if(H.lieu())chargerTrajets(function(){majTemps();H.change();});else{majTemps();H.change();}},
  max:function(){CL=null;},
  // Pour « Trajet maximum » de Godille : le nombre de courses à portée (null tant que les temps de route manquent).
  nombreMax:function(m){return api.pret&&TEMPS?nombre(R,m):null;},
  points:function(){if(attenteTemps())return [];return classer().rang.map(function(c){return {cle:"r"+c.i,lat:c.la,lon:c.lo,nom:c.n,aria:c.n+", Score "+c.sc,cls:al(c)?"bul":"",c:c};});},
  choisir:function(p,n,doux){if(doux&&SELC!=null&&C[SELC]){ficheC(C[SELC]);return;}SELC=p.c.i;ficheC(p.c);},
  legende:'<span><i></i>les 10 premières</span><span><i class="p"></i>les autres de vos réglages</span><span><i class="j"></i>par des pentes du bulletin</span>'+
    '<span class="leg-t" hidden><i class="t" style="background:#da291c"></i>tracé</span><span class="leg-t" hidden><i class="t bul"></i>tracé par des pentes du bulletin</span>'+
    '<span class="leg-t" hidden><i class="t hors"></i>hors réglages</span><span id="trace-note">Agrandissez la carte pour voir les tracés.</span>',
  traces:tracer};
fetch(BASE+"liste.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(d){
  C=d.courses;TUILES=d.tuiles||[];api.maj=d.maj||"";V=d.v?"?v="+d.v:"";MP=d.meteo||[];DATES=d.dates||[];
  C.forEach(function(c,i){c.i0=c.i=i;c.p="course-"+(i+1)+".html";c.nv=c.nv||0;});
  majJour();api.pret=true;H.change();
  if(H.lieu())chargerTrajets(function(){majTemps();H.change();});
},function(){api.erreur=true;H.change();});
return api;
};
