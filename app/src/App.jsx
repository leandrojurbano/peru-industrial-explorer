import { useState, useRef, useEffect, createContext, useContext } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { NEWS, ACADEMIC } from "./newsData.js";
import PROMPERU from "./promperu_data.json";
import { useNews } from "./hooks/useNews.js";

const LangCtx = createContext("en");
const useLang = () => useContext(LangCtx);
const t = (en, es, lang) => lang === "es" ? es : en;

// --- FRONTERA LOGO (inline SVG) ---
function FronteraLogo({height = 40, color = "#1a3a2a"}) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 128.37" height={height} style={{display:"block"}}>
      <g fill={color}>
        <path d="M66.45,28.23c-4.13-2.61-9.46-2.61-13.59,0l-29.05,18.37v8.98l33.1-20.93c1.66-1.05,3.82-1.05,5.48,0l32.73,20.69v-8.98l-28.68-18.13Z"/>
        <path d="M92.93,58c-9.97-6.31-21.48-9.64-33.28-9.64s-23.31,3.33-33.28,9.64l-2.56,1.62v8.98l6.62-4.18c8.76-5.54,18.86-8.46,29.23-8.46s20.47,2.93,29.23,8.46l6.25,3.95v-8.98l-2.19-1.38Z"/>
        <polygon points="85.04 65.53 72.35 74.64 59.65 65.53 46.95 74.64 34.25 65.53 23.8 73.03 23.8 82.37 34.25 74.87 46.95 83.98 59.65 74.87 72.35 83.98 85.04 74.87 95.12 82.1 95.12 72.76 85.04 65.53"/>
        <path d="M90.89,90.9c-2.62-2.59-5.87-5.8-12.19-5.8s-9.58,3.22-12.19,5.8c-2.2,2.17-3.65,3.61-6.85,3.61s-4.66-1.44-6.86-3.61c-2.62-2.59-5.87-5.8-12.19-5.8s-9.58,3.22-12.19,5.8c-1.61,1.59-2.82,2.79-4.61,3.31v7.74c4.88-.66,7.66-3.4,9.94-5.66,2.2-2.17,3.65-3.61,6.86-3.61s4.66,1.44,6.86,3.61c2.62,2.59,5.87,5.8,12.19,5.8s9.58-3.22,12.19-5.8c2.2-2.17,3.65-3.61,6.85-3.61s4.66,1.44,6.85,3.61c2.23,2.2,4.92,4.86,9.57,5.6v-7.81c-1.59-.58-2.74-1.71-4.23-3.19Z"/>
      </g>
      <g fill={color}>
        <path d="M117.17,31.2h44.2v6.67h-36.07v22.62h33.78v6.67h-33.78v30.75h-8.13V31.2Z"/>
        <path d="M168.67,44.54h3.54l2.4,9.17c2.08-5.42,7.92-11.05,20.33-9.8v7.09c-15.22-1.77-18.45,6.05-18.45,17.62v29.29h-7.82v-53.37Z"/>
        <path d="M195.77,71.23c0-13.97,5.32-27.31,25.54-27.31s25.54,13.34,25.54,27.31-5.32,27.31-25.64,27.31-25.44-13.24-25.44-27.31ZM221.21,92.08c14.18,0,17.72-9.38,17.72-20.85s-3.44-20.64-17.62-20.64-17.62,9.38-17.62,20.64,3.44,20.85,17.51,20.85Z"/>
        <path d="M254.67,44.54h3.65l2.29,9.69c2.08-5.52,7.82-10.32,20.64-10.32,18.14,0,21.58,10.11,21.58,25.54v28.46h-7.82v-29.08c0-11.47-2.19-18.24-15.85-18.24s-16.68,6.57-16.68,18.24v29.08h-7.82v-53.37Z"/>
        <path d="M314.2,82.28v-31.27h-7.3v-4.9l7.3-1.77v-13.13h7.4v13.34h17.1v6.46h-16.78v31.27c0,6.57,2.92,9.59,13.13,9.59,1.15,0,2.29,0,3.65-.1v6.46c-1.67.1-3.23.21-4.69.21-13.86,0-19.81-4.59-19.81-16.16Z"/>
        <path d="M341.82,70.92c0-13.76,5.42-27,26.58-27,18.66,0,24.18,11.78,24.18,26.58,0,1.46,0,2.5-.1,3.96h-42.43c.52,10.53,5.32,17.93,18.24,17.93,11.15,0,15.22-5.53,16.16-11.15h8.13c-.83,9.17-6.98,17.3-24.08,17.3-21.79,0-26.69-13.24-26.69-27.63ZM384.46,68.21c0-10.22-4.59-18.03-16.68-18.03-13.55,0-17.41,8.44-17.72,18.03h34.4Z"/>
        <path d="M400.41,44.54h3.54l2.4,9.17c2.08-5.42,7.92-11.05,20.33-9.8v7.09c-15.22-1.77-18.45,6.05-18.45,17.62v29.29h-7.82v-53.37Z"/>
        <path d="M427.1,82.7c0-9.7,6.78-13.76,21.89-15.53l19.39-2.29c-.1-10.53-3.23-14.7-16.68-14.7-12.2,0-15.43,5-15.43,12.93h-7.71c0-11.05,4.69-19.18,23.04-19.18,21.47,0,24.6,9.17,24.6,23.35v30.65h-4.38l-1.67-10.84c-2.92,6.57-11.36,11.47-22.52,11.47s-20.54-4.9-20.54-15.85ZM449.3,92.29c10.63,0,19.08-6.05,19.08-17.83v-3.65l-18.24,2.5c-10.95,1.46-14.91,3.86-14.91,9.28,0,6.36,5.32,9.69,14.07,9.69Z"/>
      </g>
    </svg>
  );
}

const C = {
  pri: "#1a3a2a", acc: "#c45d3e", accLt: "#e8a07a", sage: "#7a9e87", sageLt: "#b5d0bc",
  cream: "#faf8f5", sand: "#f0ebe4", stone: "#e2ddd6", text: "#2c2c2c", textMd: "#555",
  textLt: "#888", white: "#fff", border: "#e0dcd5",
};

const SS = {
  agroindustry: {bg:"linear-gradient(135deg, #2d5a27 0%, #4a7c59 40%, #6b9e3a 100%)"},
  mining: {bg:"linear-gradient(135deg, #5a3e1e 0%, #8b6f4e 40%, #c49a3a 100%)"},
  fisheries: {bg:"linear-gradient(135deg, #1a3d5c 0%, #3a6b8c 40%, #5a9ab5 100%)"},
  textiles: {bg:"linear-gradient(135deg, #5a2d4a 0%, #9b6b8a 40%, #c49ab0 100%)"},
  chemicals: {bg:"linear-gradient(135deg, #2a3d5a 0%, #5a7a9a 40%, #7a9ab5 100%)"},
  metalmech: {bg:"linear-gradient(135deg, #3a3a3a 0%, #6a6a6a 40%, #9a9a9a 100%)"},
  construction: {bg:"linear-gradient(135deg, #5a3a20 0%, #a08060 40%, #c4a880 100%)"},
  forestry: {bg:"linear-gradient(135deg, #1a3a1a 0%, #3a6a2a 40%, #5a8a3a 100%)"},
  energy: {bg:"linear-gradient(135deg, #6a4a0a 0%, #c49a3a 40%, #e8c45a 100%)"},
};

const DATA = [
  {
    id:"agroindustry", symbol:"AG", color:"#4a7c59", style:SS.agroindustry,
    name:["Agroindustry &\nSuperfoods","Agroindustria &\nSuperalimentos"],
    headline:["From $748M to $15B in a single generation","De $748M a $15B en una sola generaci\u00f3n"],
    intro:[
      ["Peru's agricultural export revolution is one of the most remarkable growth stories in global agriculture. From $748 million in 2000, agro-exports surged to $12.5 billion in 2024 \u2014 then broke that record again with $15 billion in 2025. The country is now the world's #1 exporter of blueberries, table grapes, asparagus, and quinoa, and the #2 exporter of avocados. Peru's agriculture minister has set a target of $40 billion in agro-exports by 2040.",
       "La revoluci\u00f3n agroexportadora del Per\u00fa es una de las historias de crecimiento m\u00e1s notables de la agricultura global. De $748 millones en 2000, las agroexportaciones se dispararon a $12,500 millones en 2024, y rompieron ese r\u00e9cord con $15,000 millones en 2025. El pa\u00eds es el exportador #1 mundial de ar\u00e1ndanos, uvas de mesa, esp\u00e1rragos y quinua, y el #2 de paltas. El ministro de agricultura ha fijado una meta de $40,000 millones en agroexportaciones para 2040."],
      ["This transformation was built on three structural pillars: Peru's counter-seasonal positioning, which allows it to harvest premium produce when Northern Hemisphere markets face supply gaps; extraordinary geographic diversity spanning 28 of the world's 32 climate zones; and massive irrigation megaprojects like Chavimochic III ($750M, adding 111,000 hectares) and Majes-Siguas II ($2B, adding 38,500 hectares).",
       "Esta transformaci\u00f3n se construy\u00f3 sobre tres pilares estructurales: el posicionamiento contra-estacional del Per\u00fa, que permite cosechar productos premium cuando los mercados del hemisferio norte enfrentan escasez; una diversidad geogr\u00e1fica extraordinaria con 28 de las 32 zonas clim\u00e1ticas del mundo; y megaproyectos de irrigaci\u00f3n como Chavimochic III ($750M, 111,000 hect\u00e1reas) y Majes-Siguas II ($2,000M, 38,500 hect\u00e1reas)."],
    ],
    advantages:[
      {t:["Counter-Seasonal Window","Ventana Contra-Estacional"], d:["Blueberries peak Aug\u2013Dec, avocados Mar\u2013Sep, grapes Sep\u2013Apr \u2014 precisely when Northern Hemisphere competitors are offline.","Ar\u00e1ndanos pico ago\u2013dic, paltas mar\u2013sep, uvas sep\u2013abr \u2014 precisamente cuando los competidores del hemisferio norte est\u00e1n fuera de temporada."]},
      {t:["28 of 32 Climate Zones","28 de 32 Zonas Clim\u00e1ticas"], d:["From coastal desert to Andean highlands to Amazonian lowlands, Peru can grow virtually anything, year-round.","Desde el desierto costero hasta los Andes y la Amazon\u00eda, Per\u00fa puede cultivar virtualmente cualquier cosa, todo el a\u00f1o."]},
      {t:["95% FTA Coverage","95% Cobertura TLC"], d:["Duty-free access to US, EU, China, Japan, South Korea and more via 22+ trade agreements including CPTPP.","Acceso libre de aranceles a EE.UU., UE, China, Jap\u00f3n, Corea del Sur y m\u00e1s mediante 22+ acuerdos comerciales incluido el CPTPP."]},
      {t:["Irrigation Megaprojects","Megaproyectos de Irrigaci\u00f3n"], d:["Chavimochic III, Olmos, and Majes-Siguas II could double export cropland by 250,000 hectares.","Chavimochic III, Olmos y Majes-Siguas II podr\u00edan duplicar la tierra agr\u00edcola de exportaci\u00f3n en 250,000 hect\u00e1reas."]},
    ],
    stats:[{l:["Agro Exports 2025","Agroexport. 2025"],v:"$15B"},{l:["Blueberry Rank","Ranking Ar\u00e1ndanos"],v:"#1"},{l:["Growth 2025","Crecimiento 2025"],v:"+26.2%"},{l:["FTA Coverage","Cobertura TLC"],v:"95%"}],
    segments:[
      {n:["Blueberries","Ar\u00e1ndanos"],d:["World's #1 exporter \u2014 31% of global trade. From 30K tons (2016) to 326K tons (2024) at $2.27B. Average prices $8.50/kg. Organic blueberries (11%+) and frozen/functional products offer value-added processing opportunities.","Exportador #1 mundial \u2014 31% del comercio global. De 30K ton (2016) a 326K ton (2024) por $2,270M. Precios promedio $8.50/kg. Ar\u00e1ndanos org\u00e1nicos (11%+) y productos congelados/funcionales ofrecen oportunidades de valor agregado."]},
      {n:["Avocados","Paltas"],d:["#2 global exporter. Sustained growth in Ica (+121%) and La Libertad (+42%). Rising demand in Europe and Asia for fresh and processed products.","#2 exportador global. Crecimiento sostenido en Ica (+121%) y La Libertad (+42%). Demanda creciente en Europa y Asia para productos frescos y procesados."]},
      {n:["Table Grapes","Uvas de Mesa"],d:["$1.96B in exports (2025). World's 2nd largest exporter, surpassing Chile in US market share (24% vs Chile's 42%).","$1,960M en exportaciones (2025). 2do mayor exportador mundial, superando a Chile en cuota de mercado en EE.UU. (24% vs 42% de Chile)."]},
      {n:["Coffee & Cacao","Caf\u00e9 y Cacao"],d:["World's largest organic coffee producer ($1.1B+). Cacao surged 237% to $913M \u2014 60% of world's genetic varieties are Peruvian. Chocolate exports just $70M vs $1B in raw beans.","Mayor productor de caf\u00e9 org\u00e1nico del mundo ($1,100M+). Cacao creci\u00f3 237% a $913M \u2014 60% de las variedades gen\u00e9ticas mundiales son peruanas. Exportaciones de chocolate solo $70M vs $1,000M en grano crudo."]},
      {n:["Superfoods (Quinoa, Maca, Camu Camu)","Superalimentos (Quinua, Maca, Camu Camu)"],d:["Camu camu has 30\u201360x more vitamin C than oranges. Quinoa exports $133M but shipped mostly raw. Most leave as commodities \u2014 enormous processing opportunity.","El camu camu tiene 30\u201360x m\u00e1s vitamina C que las naranjas. Exportaciones de quinua $133M pero enviadas mayormente crudas. La mayor\u00eda sale como commodity \u2014 enorme oportunidad de procesamiento."]},
      {n:["Asparagus","Esp\u00e1rragos"],d:["World's largest exporter to 80+ countries. $391M in 2023. Both green and premium white varieties.","Mayor exportador mundial a 80+ pa\u00edses. $391M en 2023. Variedades verdes y blancas premium."]},
      {n:["Mangoes & Citrus","Mangos y C\u00edtricos"],d:["Counter-seasonal exports to Northern Hemisphere. Expanding mandarin production with varietal innovation.","Exportaciones contra-estacionales al hemisferio norte. Producci\u00f3n de mandarinas en expansi\u00f3n con innovaci\u00f3n varietal."]},
    ],
    champions:[
      {n:"Camposol",d:["$497M revenue (2023), 21,500 employees, world's largest independent blueberry producer. Sells to Costco, Walmart, Aldi, Tesco across 40+ countries.","$497M en ingresos (2023), 21,500 empleados, mayor productor independiente de ar\u00e1ndanos del mundo. Vende a Costco, Walmart, Aldi, Tesco en 40+ pa\u00edses."]},
      {n:"Vir\u00fa Group",d:["Founded 1994. Peru's largest canned/frozen food producer with 17,000 workers, 12,000 hectares, 10 processing plants. Exports to 50+ countries.","Fundado en 1994. Mayor productor de alimentos enlatados/congelados del Per\u00fa con 17,000 trabajadores, 12,000 hect\u00e1reas, 10 plantas. Exporta a 50+ pa\u00edses."]},
      {n:"Danper",d:["1993 Danish-Peruvian JV led by Rosario Baz\u00e1n. Pioneered Peru's first HACCP, first asparagus to China. Backed by IDB Invest, FMO, FinDev Canada.","JV danesa-peruana de 1993 liderada por Rosario Baz\u00e1n. Pionera en primera certificaci\u00f3n HACCP, primeros esp\u00e1rragos a China. Respaldada por BID Invest, FMO, FinDev Canada."]},
      {n:"Gandules Inc",d:["Latin America's leading capsicum exporter. 15+ varieties to 45+ countries. 2023 integration with Chile's Agr\u00edcola San Clemente backed by $30M Rabobank facility.","L\u00edder exportador de capsicum en Latinoam\u00e9rica. 15+ variedades a 45+ pa\u00edses. Integraci\u00f3n 2023 con Agr\u00edcola San Clemente de Chile respaldada por facilidad de $30M de Rabobank."]},
    ],
    investable:[
      {t:["Value-Added Superfood Processing","Procesamiento de Superalimentos con Valor Agregado"], d:["Build processing facilities to convert raw commodity exports (quinoa, maca, camu camu, sacha inchi) into branded consumer products. Entry investment: $5\u201315M for a mid-scale processing plant.","Construir plantas de procesamiento para convertir exportaciones de commodities en productos de consumo con marca. Inversi\u00f3n de entrada: $5\u201315M."]},
      {t:["Cacao-to-Chocolate Vertical Integration","Integraci\u00f3n Vertical Cacao-a-Chocolate"], d:["Peru exports $913M in raw cacao but only $70M in chocolate \u2014 a 13:1 ratio revealing massive untapped margin. With 60% of world cacao genetic diversity and 75% classified as fine/flavor, Peru can command premium origin branding.","Per\u00fa exporta $913M en cacao crudo pero solo $70M en chocolate \u2014 una relaci\u00f3n 13:1 que revela un margen masivo sin explotar."]},
      {t:["Cold Chain & Post-Harvest Infrastructure","Cadena de Fr\u00edo e Infraestructura Post-Cosecha"], d:["Estimated $200\u2013500M opportunity in post-harvest infrastructure across Ica, La Libertad, and Piura to support the doubling of export cropland from irrigation megaprojects.","Oportunidad estimada de $200\u2013500M en infraestructura post-cosecha en Ica, La Libertad y Piura."]},
      {t:["Organic & Specialty Certifications Platform","Plataforma de Certificaciones Org\u00e1nicas y Especiales"], d:["Only 11% of blueberries are organic despite 20\u201330% price premiums. A certification services platform helping 500,000+ smallholder farmers.","Solo 11% de ar\u00e1ndanos son org\u00e1nicos pese a primas de 20\u201330%. Una plataforma de servicios de certificaci\u00f3n para 500,000+ peque\u00f1os agricultores."]},
    ],
  },
  {
    id:"mining", symbol:"MN", color:"#8b6f4e", style:SS.mining,
    name:["Mining &\nMinerals Processing","Miner\u00eda y\nProcesamiento de Minerales"],
    headline:["A $48B export engine with a $55B expansion pipeline","Un motor de exportaciones de $48B con una cartera de $55B en expansi\u00f3n"],
    intro:[
      ["Peru's mining sector generated a record $47.7 billion in exports in 2024 \u2014 63% of total national exports. Peru ranks #2 globally in copper and zinc, #3 in silver and molybdenum, #4 in tin, #5 in lead. Less than 1% of territory has been explored.",
       "El sector minero del Per\u00fa gener\u00f3 un r\u00e9cord de $47,700 millones en exportaciones en 2024 \u2014 63% del total nacional. Per\u00fa es #2 mundial en cobre y zinc, #3 en plata y molibdeno, #4 en esta\u00f1o, #5 en plomo. Menos del 1% del territorio ha sido explorado."],
      ["A pipeline of 51 projects worth $54.6 billion could double copper production from 2.74 to 5.9 million tonnes. Two US-Peru MOUs on critical minerals position Peru as a strategic partner. The single largest opportunity: approximately 85% of mining exports leave as raw concentrates.",
       "Una cartera de 51 proyectos por $54,600 millones podr\u00eda duplicar la producci\u00f3n de cobre de 2.74 a 5.9 millones de toneladas. Dos MOUs Per\u00fa-EE.UU. en minerales cr\u00edticos posicionan al Per\u00fa como socio estrat\u00e9gico."],
    ],
    advantages:[
      {t:["World-Class Geology","Geolog\u00eda de Clase Mundial"], d:["Less than 1% explored. Peru holds 10 of 60 US-designated critical minerals. Massive polymetallic deposits across the Andes.","Menos del 1% explorado. Per\u00fa posee 10 de 60 minerales cr\u00edticos designados por EE.UU."]},
      {t:["Energy Transition Demand","Demanda de Transici\u00f3n Energ\u00e9tica"], d:["Copper essential for EVs, renewables, grids. Demand projected to increase 4x+. Silver critical for solar panels.","Cobre esencial para veh\u00edculos el\u00e9ctricos, renovables, redes. Demanda proyectada a crecer 4x+."]},
      {t:["Downstream Gap = Opportunity","Brecha Downstream = Oportunidad"], d:["85% of exports leave as concentrates. Only one major copper smelter. 25% value uplift from domestic refining.","85% de exportaciones salen como concentrados. Solo una fundici\u00f3n de cobre importante."]},
      {t:["US Strategic Partnership","Alianza Estrat\u00e9gica con EE.UU."], d:["Two MOUs on critical minerals (2024, 2026). Peru positioned as key supplier for US supply chain diversification.","Dos MOUs en minerales cr\u00edticos (2024, 2026)."]},
    ],
    stats:[{l:["Mining Exports 2024","Export. Mineras 2024"],v:"$47.7B"},{l:["Copper Rank","Ranking Cobre"],v:"#2"},{l:["Project Pipeline","Cartera Proyectos"],v:"$54.6B"},{l:["Silver Rank","Ranking Plata"],v:"#3"}],
    segments:[
      {n:["Copper","Cobre"],d:["2.74M tonnes (2024), ~$23.4B exports. 31 active projects. Near-term: T\u00eda Mar\u00eda ($1.8B), Zafranal ($1.2B), Los Chancas ($2.6B), Michiquillay ($2.5B).","2.74M toneladas (2024), ~$23,400M en exportaciones. 31 proyectos activos."]},
      {n:["Gold","Oro"],d:["3.47M ounces (2024, +6.9%). Buenaventura's $750M San Gabriel mine targeting 100-120K oz/y.","3.47M onzas (2024, +6.9%). Mina San Gabriel de Buenaventura ($750M)."]},
      {n:["Silver","Plata"],d:["Peru holds 15\u201318% of global reserves. Buenaventura surged to #1 domestic producer at 13.7M oz (+265% YoY).","Per\u00fa posee 15\u201318% de reservas mundiales."]},
      {n:["Zinc & Lead","Zinc y Plomo"],d:["#2 in zinc, #3 in lead globally. Stable industrial demand. Key smelting at Cajamarquilla and La Oroya.","#2 en zinc, #3 en plomo globalmente. Demanda industrial estable."]},
      {n:["Lithium","Litio"],d:["Falchani: world's 6th-largest at 5.53M tonnes LCE. Could produce 63K t/y battery-grade lithium carbonate over 33 years. NPV $5.58B.","Falchani: 6to m\u00e1s grande del mundo con 5.53M ton LCE. Podr\u00eda producir 63K t/a\u00f1o por 33 a\u00f1os. VPN $5,580M."]},
      {n:["Minerals Processing & Smelting","Procesamiento y Fundici\u00f3n"],d:["Southern Copper's $1.3B Ilo smelter expansion. Massive opportunity for copper cathodes, zinc ingots, gold refining.","Expansi\u00f3n de fundici\u00f3n Ilo de Southern Copper por $1,300M."]},
    ],
    champions:[
      {n:"Southern Copper (SCCO)",d:["World's largest copper reserves. Q3 2024 sales $2.9B, net income up 45% to $897M. Peru pipeline exceeds $10.3B targeting 935K t/y.","Mayores reservas de cobre del mundo. Ventas Q3 2024 $2,900M, utilidad neta +45% a $897M. Cartera Per\u00fa supera $10,300M."]},
      {n:"Antamina",d:["JV of Glencore, BHP, Teck, Mitsubishi. World's 3rd-4th largest copper mine. 302km slurry pipeline. $2B life extension (2028\u21922036).","JV de Glencore, BHP, Teck, Mitsubishi. 3ra-4ta mina de cobre m\u00e1s grande del mundo."]},
      {n:"Buenaventura (BVN)",d:["Peru's largest public precious metals company. $1.2B revenue 2024 (+40.1%), EBITDA +116% to $431M. $750M San Gabriel mine transformational.","Mayor empresa p\u00fablica de metales preciosos del Per\u00fa. $1,200M ingresos 2024 (+40.1%)."]},
      {n:"Cerro Verde",d:["Freeport-McMoRan subsidiary. Led Peru copper production at 449K tonnes (2024). World-class concentrator at 360K tonnes/day.","Subsidiaria de Freeport-McMoRan. Lider\u00f3 producci\u00f3n de cobre en Per\u00fa con 449K toneladas (2024)."]},
    ],
    investable:[
      {t:["Downstream Copper Processing","Procesamiento Downstream de Cobre"], d:["Peru exports ~$23B in copper, mostly as concentrates. Domestic smelting to cathode could add $6\u20138B in value annually.","Per\u00fa exporta ~$23,000M en cobre, mayormente como concentrados. Fundici\u00f3n dom\u00e9stica podr\u00eda agregar $6,000\u20138,000M en valor anual."]},
      {t:["Lithium Development at Falchani","Desarrollo de Litio en Falchani"], d:["6th-largest hard-rock lithium resource globally. NPV $5.58B. 63K t/y battery-grade lithium carbonate over 33 years.","6to mayor recurso de litio de roca dura del mundo. VPN $5,580M."]},
      {t:["Mining Services & Technology","Servicios Mineros y Tecnolog\u00eda"], d:["$55B pipeline creates sustained demand for drilling, environmental consulting, community relations, and autonomous mining tech.","Cartera de $55,000M crea demanda sostenida de perforaci\u00f3n, consultor\u00eda ambiental, relaciones comunitarias y tecnolog\u00eda minera aut\u00f3noma."]},
      {t:["Critical Minerals for US Supply Chains","Minerales Cr\u00edticos para Cadenas de EE.UU."], d:["US-Peru MOUs create a framework for preferential investment in Peru's 10 critical minerals.","Los MOUs Per\u00fa-EE.UU. crean un marco para inversi\u00f3n preferencial en los 10 minerales cr\u00edticos del Per\u00fa."]},
    ],
  },
  {
    id:"fisheries", symbol:"FQ", color:"#3a6b8c", style:SS.fisheries,
    name:["Fisheries &\nAquaculture","Pesca y\nAcuicultura"],
    headline:["The Humboldt Current: nature's most productive marine factory","La Corriente de Humboldt: la f\u00e1brica marina m\u00e1s productiva de la naturaleza"],
    intro:[
      ["The Humboldt Current ecosystem covers just 0.1% of the ocean's surface but provides 15\u201320% of the world's total fish catch. Peru is the #1 global producer of fishmeal (~30% of world production) and the #3 country in marine catch.",
       "El ecosistema de la Corriente de Humboldt cubre solo 0.1% de la superficie oce\u00e1nica pero provee 15\u201320% de la captura pesquera mundial. Per\u00fa es el productor #1 global de harina de pescado (~30% de la producci\u00f3n mundial)."],
      ["Fisheries exports reached $3.6 billion in 2024 (+23.6%), with January\u2013May 2025 hitting $2.05 billion (+54.1%). Peru's Individual Fishing Quota system transformed the sector into a science-based, sustainable management model.",
       "Las exportaciones pesqueras alcanzaron $3,600 millones en 2024 (+23.6%), con enero\u2013mayo 2025 llegando a $2,050 millones (+54.1%)."],
    ],
    advantages:[
      {t:["Humboldt Current","Corriente de Humboldt"], d:["0.1% of ocean surface, 15-20% of global catch. The world's most productive marine ecosystem.","0.1% de la superficie oce\u00e1nica, 15-20% de la captura global."]},
      {t:["Sustainable Quota System","Sistema de Cuotas Sostenible"], d:["Individual fishing quotas since 2008-09 ended the 'race to fish.' Science-based management preserves the resource.","Cuotas individuales desde 2008-09 terminaron la 'carrera por pescar.'"]},
      {t:["Omega-3 Dominance","Dominio en Omega-3"], d:["Peruvian anchovy supplies over 70% of global EPA/DHA for dietary supplements.","La anchoveta peruana provee m\u00e1s del 70% del EPA/DHA global para suplementos diet\u00e9ticos."]},
      {t:["Underutilized Capacity","Capacidad Subutilizada"], d:["Processing plants run at ~50% capacity. Value-added expansion without major new capex.","Las plantas operan al ~50% de capacidad."]},
    ],
    stats:[{l:["Exports 2024","Exportaciones 2024"],v:"$3.6B"},{l:["Fishmeal Rank","Ranking H. Pescado"],v:"#1"},{l:["Growth Jan-May 25","Crec. Ene-May 25"],v:"+54.1%"},{l:["Marine Species","Especies Marinas"],v:"1,000+"}],
    segments:[
      {n:["Fishmeal & Fish Oil","Harina y Aceite de Pescado"],d:["World's #1 at ~30% of global supply. 2024 anchovy catch ~4.97M tonnes. Essential for aquaculture feed ($250B+ industry).","#1 mundial con ~30% del suministro global. Captura de anchoveta 2024 ~4.97M ton."]},
      {n:["Omega-3 & Nutraceuticals","Omega-3 y Nutrac\u00e9uticos"],d:["Crude oil ($1,600/t) to refined concentrates ($4,500-11,000+/kg) = 3-10x multiplier. Global market $7.68B \u2192 $12.89B by 2030.","Aceite crudo ($1,600/t) a concentrados refinados ($4,500-11,000+/kg) = multiplicador 3-10x."]},
      {n:["Frozen & Canned Seafood","Congelados y Conservas"],d:["Giant squid (pota) exports surged 233% in early 2025 to $831M. Peru catches ~45% of world's jumbo flying squid.","Exportaciones de pota crecieron 233% en inicios de 2025 a $831M."]},
      {n:["Aquaculture","Acuicultura"],d:["Underdeveloped at 105K tonnes. Trout in Lake Titicaca, shrimp in Tumbes. Significant scaling potential.","Subdesarrollada con 105K ton. Trucha en Lago Titicaca, langostino en Tumbes."]},
    ],
    champions:[
      {n:"TASA",d:["Peru's largest fishing company, world's #1 fishmeal/fish oil producer. 82 vessels, 16 plants, ~25% of anchovy quota. TASA Omega: first integrated omega-3 refinery.","Mayor empresa pesquera del Per\u00fa, productor #1 mundial de harina/aceite de pescado. 82 embarcaciones, 16 plantas, ~25% de cuota."]},
      {n:"Austral Group",d:["Norway's Austevoll subsidiary. 19 vessels, 4 plants, ~$200M revenue. First ISO 14001 across all operations.","Subsidiaria de Austevoll de Noruega. 19 embarcaciones, 4 plantas, ~$200M ingresos."]},
      {n:"Pesquera Hayduk",d:["46 vessels (9 with onboard processing), 3 plants, ~11% of national anchovy receptions.","46 embarcaciones (9 con procesamiento a bordo), 3 plantas, ~11% de recepciones nacionales."]},
      {n:"Pesquera Diamante",d:["10 processing plants from Bay\u00f3var to Ilo, including own shipyard.","10 plantas de procesamiento de Bay\u00f3var a Ilo, incluyendo astillero propio."]},
    ],
    investable:[
      {t:["Omega-3 Refining & Concentration","Refinaci\u00f3n y Concentraci\u00f3n de Omega-3"], d:["Crude fish oil ($1,600/t) to pharmaceutical-grade EPA/DHA ($4,500\u201311,000+/kg) = 3\u201310x value. A $20\u201350M facility as JV with a fishing company could capture $100M+ revenue.","Aceite crudo ($1,600/t) a EPA/DHA grado farmac\u00e9utico = 3\u201310x valor. Una planta de $20\u201350M como JV podr\u00eda capturar $100M+ en ingresos."]},
      {t:["Sustainable Aquaculture at Scale","Acuicultura Sostenible a Escala"], d:["Peru's aquaculture (105K t) is a fraction of Chile's (1.6M t). $10\u201330M in modern recirculating systems could achieve rapid payback.","La acuicultura peruana (105K t) es una fracci\u00f3n de la chilena (1.6M t). $10\u201330M en sistemas recirculantes."]},
      {t:["Giant Squid (Pota) Processing","Procesamiento de Pota"], d:["$831M in frozen exports growing 233%. Value-added processing into ready-to-eat products, surimi, and protein isolates could double margins.","$831M en exportaciones congeladas creciendo 233%. Procesamiento a productos listos para consumir podr\u00eda duplicar m\u00e1rgenes."]},
    ],
  },
  {
    id:"textiles", symbol:"TX", color:"#9b6b8a", style:SS.textiles,
    name:["Textiles &\nApparel","Textiles y\nConfecciones"],
    headline:["Thousand-year heritage meets modern luxury manufacturing","Herencia milenaria encuentra manufactura de lujo moderna"],
    intro:[
      ["Peru's textile tradition stretches back thousands of years to the Paracas and Nazca civilizations. Today, it's a $1.64 billion export industry anchored by Pima cotton \u2014 top 1% globally \u2014 and alpaca, of which Peru produces 80\u201385% of world supply.",
       "La tradici\u00f3n textil del Per\u00fa se remonta miles de a\u00f1os a las civilizaciones Paracas y Nazca. Hoy es una industria de $1,640 millones anclada en algod\u00f3n Pima \u2014 top 1% global \u2014 y alpaca, del cual Per\u00fa produce 80\u201385% de la oferta mundial."],
      ["The sector employs ~400,000 workers. The US absorbs 54% of exports with duty-free access. Peru's nearshoring advantage: 13-day shipping to the US versus 35 from Asia, same-timezone, and 70% of US fashion companies diversifying away from China.",
       "El sector emplea ~400,000 trabajadores. EE.UU. absorbe 54% de exportaciones con acceso libre de aranceles. Ventaja de nearshoring: 13 d\u00edas de env\u00edo a EE.UU. vs 35 desde Asia."],
    ],
    advantages:[
      {t:["Pima Cotton & Alpaca","Algod\u00f3n Pima y Alpaca"], d:["Top 1% cotton. 80-85% of world alpaca. Baby alpaca rivals cashmere. Vicu\u00f1a is the finest fiber on Earth.","Top 1% algod\u00f3n. 80-85% de alpaca mundial. Baby alpaca rivaliza con cashmere. Vicu\u00f1a es la fibra m\u00e1s fina del mundo."]},
      {t:["Nearshoring to US","Nearshoring a EE.UU."], d:["13-day shipping vs 35 from Asia. Same timezone. 70% of US brands diversifying from China.","13 d\u00edas de env\u00edo vs 35 desde Asia. Misma zona horaria."]},
      {t:["Vertical Integration","Integraci\u00f3n Vertical"], d:["Full chain from fiber through spinning, knitting, dyeing, cutting, sewing. Traceability luxury brands require.","Cadena completa desde fibra hasta hilado, tejido, te\u00f1ido, corte, costura."]},
      {t:["Heritage & Craft","Herencia y Artesan\u00eda"], d:["Thousands of years of tradition. Artisanal knowledge in the workforce. Cultural cachet for premium positioning.","Miles de a\u00f1os de tradici\u00f3n. Conocimiento artesanal en la fuerza laboral."]},
    ],
    stats:[{l:["Exports 2024","Exportaciones 2024"],v:"$1.64B"},{l:["Alpaca Supply","Oferta Alpaca"],v:"80-85%"},{l:["Growth 2024","Crecimiento 2024"],v:"+15%"},{l:["Workers","Trabajadores"],v:"~400K"}],
    segments:[
      {n:["Pima Cotton Textiles","Textiles de Algod\u00f3n Pima"],d:["Ultra-long staple, top 1%. High-end shirts, linens, fashion fabrics. Creditex pioneering DNA traceability.","Fibra extra-larga, top 1%. Camisas de alta gama, ropa de cama. Creditex pionera en trazabilidad por ADN."]},
      {n:["Alpaca & Fine Fibers","Alpaca y Fibras Finas"],d:["~$200M exports, 80% as yarn. Baby alpaca and vicu\u00f1a at luxury prices. Opportunity in DTC brands and finished products.","~$200M en exportaciones, 80% como hilado."]},
      {n:["Full-Package Manufacturing","Manufactura Full-Package"],d:["CMT and full-package for Ralph Lauren, Lacoste, Lululemon, Patagonia, Burberry. Competitive costs.","CMT y full-package para Ralph Lauren, Lacoste, Lululemon, Patagonia, Burberry."]},
      {n:["Technical & Industrial Textiles","Textiles T\u00e9cnicos e Industriales"],d:["Emerging: geotextiles, protective clothing, industrial fabrics. Import substitution for mining equipment.","Emergente: geotextiles, ropa de protecci\u00f3n, telas industriales."]},
    ],
    champions:[
      {n:"Textil del Valle",d:["Founded 1987 in Chincha. From 135 workers to 100,000 m\u00b2 and $80M revenue (2024). Clients: Ralph Lauren, Lacoste, Lululemon, Patagonia, Burberry. Latin America's best B Corp (113.1). Carbon neutral.","Fundada en 1987 en Chincha. De 135 trabajadores a 100,000 m\u00b2 y $80M en ingresos (2024). Mejor B Corp de Latinoam\u00e9rica."]},
      {n:"Michell & C\u00eda",d:["World's largest alpaca processor. Founded 1931. Third generation. $100M+ revenue. First GOTS-certified organic alpaca. 4,000+ alpacas, 3,000+ hectares.","Mayor procesador de alpaca del mundo. Fundado en 1931. Tercera generaci\u00f3n. $100M+ ingresos."]},
      {n:"Incalpaca TPX",d:["World's most specialized alpaca/vicu\u00f1a factory. 20+ years with vicu\u00f1a \u2014 each product traceable. Retail brands KUNA and Alpaca 111.","F\u00e1brica m\u00e1s especializada del mundo en alpaca/vicu\u00f1a. 20+ a\u00f1os con vicu\u00f1a."]},
      {n:"Creditex",d:["Pima cotton specialist. Vertically integrated from gin in Piura to garments. DNA traceability with UNECE/Haelixa.","Especialista en algod\u00f3n Pima. Integrado verticalmente. Trazabilidad ADN con UNECE/Haelixa."]},
    ],
    investable:[
      {t:["Alpaca Brand Ownership","Desarrollo de Marca Propia de Alpaca"], d:["80% of Peru's $200M alpaca exports leave as yarn. Building DTC alpaca brands at premium tier could capture offshore margins. $5\u201315M brand investment targeting $50M+ DTC revenue.","80% de los $200M en exportaciones de alpaca salen como hilado. Construir marcas DTC premium podr\u00eda capturar m\u00e1rgenes offshore."]},
      {t:["Nearshoring Full-Package Manufacturing","Manufactura Full-Package para Nearshoring"], d:["70% of US brands diversifying from China. Peru's quality + speed (13 days) + vertical integration is compelling.","70% de marcas de EE.UU. diversificando desde China. La calidad + velocidad + integraci\u00f3n vertical del Per\u00fa es atractiva."]},
      {t:["Technical Textiles for Mining","Textiles T\u00e9cnicos para Miner\u00eda"], d:["Peru's mining sector imports virtually all protective equipment and industrial textiles. $50\u2013100M import substitution opportunity.","El sector minero importa virtualmente todo el equipamiento de protecci\u00f3n. $50\u2013100M en sustituci\u00f3n de importaciones."]},
      {t:["Vicu\u00f1a Luxury Products","Productos de Lujo de Vicu\u00f1a"], d:["The finest fiber on Earth (12\u201313 microns), only 250g per animal every 2 years. $537\u20135,000+ per garment. Herm\u00e8s-tier positioning.","La fibra m\u00e1s fina del mundo (12\u201313 micras). $537\u20135,000+ por prenda. Posicionamiento tier Herm\u00e8s."]},
    ],
  },
  {
    id:"chemicals", symbol:"CH", color:"#5a7a9a", style:SS.chemicals,
    name:["Chemicals &\nPetrochemicals","Qu\u00edmicos y\nPetroqu\u00edmicos"],
    headline:["The invisible enabler with massive import substitution potential","El habilitador invisible con masivo potencial de sustituci\u00f3n de importaciones"],
    intro:[
      ["Peru's chemical sector is the critical enabler of the country's dominant industries. Mining, agriculture, and construction depend on imported chemicals. Peru imports ~85% of fertilizers, over $1 billion in pharmaceuticals, and growing volumes of mining reagents.",
       "El sector qu\u00edmico del Per\u00fa es el habilitador cr\u00edtico de las industrias dominantes del pa\u00eds. Miner\u00eda, agricultura y construcci\u00f3n dependen de qu\u00edmicos importados. Per\u00fa importa ~85% de fertilizantes, m\u00e1s de $1,000M en f\u00e1rmacos."],
      ["The Camisea gas fields (13.4\u201314.6 TCF) could underpin an entire petrochemical value chain. A planned ammonia/urea plant ($1.2\u20131.3B) would convert Peru from importing 300K tonnes of urea into a net exporter.",
       "Los campos de gas de Camisea (13.4\u201314.6 TCF) podr\u00edan sostener toda una cadena petroqu\u00edmica. Una planta de amon\u00edaco/urea planeada ($1,200\u20131,300M) convertir\u00eda al Per\u00fa en exportador neto."],
    ],
    advantages:[
      {t:["Captive Mining Demand","Demanda Cautiva Minera"], d:["Mining purchases $10B+/year locally. Growing demand as $55B pipeline expands.","Miner\u00eda compra $10,000M+/a\u00f1o localmente."]},
      {t:["Camisea Gas Feedstock","Materia Prima Gas Camisea"], d:["13.4-14.6 TCF. Cheap gas enables ammonia, methanol, polyolefins at globally competitive costs.","13.4-14.6 TCF. Gas barato habilita amon\u00edaco, metanol, poliolefinas a costos competitivos."]},
      {t:["Sechura Phosphates & Potash","Fosfatos y Potasio de Sechura"], d:["World-class deposits. Government working group approved for fertilizer processing.","Dep\u00f3sitos de clase mundial."]},
      {t:["Pharma Gap","Brecha Farmac\u00e9utica"], d:["Lowest biosimilars in LatAm ($0.89/capita). No domestic bio manufacturers. $4.1B market by 2030.","Menor consumo de biosimilares en LatAm ($0.89/c\u00e1pita). Mercado de $4,100M para 2030."]},
    ],
    stats:[{l:["Pharma Market","Mercado Farma"],v:"$1.27B"},{l:["Fertilizer Imports","Import. Fertiliz."],v:"85%"},{l:["Gas Reserves","Reservas Gas"],v:"13.4 TCF"},{l:["Pharma 2030","Farma 2030"],v:"$4.1B"}],
    segments:[
      {n:["Industrial Chemicals for Mining","Qu\u00edmicos Industriales para Miner\u00eda"],d:["Sulfuric acid, cyanide, lime, explosives, flotation reagents. Direct import substitution as mining expands.","Acido sulf\u00farico, cianuro, cal, explosivos, reactivos de flotaci\u00f3n."]},
      {n:["Fertilizers & Agrochemicals","Fertilizantes y Agroqu\u00edmicos"],d:["85% imported. Ammonia/urea plant could flip Peru to net exporter. Sechura phosphate processing.","85% importados. Planta de amon\u00edaco/urea podr\u00eda convertir a Per\u00fa en exportador neto."]},
      {n:["Plastics & Packaging","Pl\u00e1sticos y Empaques"],d:["Serving food processing, consumer goods, export packaging. Biodegradable alternatives growing. $500M+ import substitution.","Sirviendo procesamiento de alimentos, bienes de consumo, empaques de exportaci\u00f3n."]},
      {n:["Pharmaceuticals","Farmac\u00e9uticos"],d:["$1.27B market, 5.5% CAGR. Only 27 biosimilar molecules. Generic manufacturing opportunity.","Mercado de $1,270M, CAGR 5.5%. Solo 27 mol\u00e9culas biosimilares."]},
    ],
    champions:[
      {n:"Alicorp",d:["Peru's largest consumer goods company (Grupo Romero). $2.8B revenue, EBITDA $425M (+31.7%). 6 countries.","Mayor empresa de consumo masivo del Per\u00fa (Grupo Romero). $2,800M ingresos, EBITDA $425M (+31.7%). 6 pa\u00edses."]},
      {n:"Quimpac",d:["Peru's sole integrated chlor-alkali producer. Top 5 in South America. Essential supplier to mining, food, water treatment.","Unico productor integrado de cloro-\u00e1lcali del Per\u00fa. Top 5 en Sudam\u00e9rica."]},
      {n:"Yura (Grupo Gloria)",d:["Major quicklime producer (1M t/y) \u2014 critical mining input. New 350K t/y plant planned.","Principal productor de cal viva (1M t/a\u00f1o) \u2014 insumo minero cr\u00edtico."]},
    ],
    investable:[
      {t:["Camisea-Based Fertilizer Production","Producci\u00f3n de Fertilizantes con Gas de Camisea"], d:["Peru imports ~300K tonnes urea while sitting on 13.4 TCF of gas. A $1.2\u20131.3B ammonia/urea plant flips Peru to exporter.","Per\u00fa importa ~300K ton de urea sentado sobre 13.4 TCF de gas. Una planta de $1,200\u20131,300M convertir\u00eda al Per\u00fa en exportador."]},
      {t:["Mining Chemical Manufacturing","Manufactura de Qu\u00edmicos Mineros"], d:["Every dollar of Peru's $55B pipeline generates chemical demand. A $50\u2013150M plant near major mining clusters.","Cada d\u00f3lar de la cartera de $55,000M genera demanda de qu\u00edmicos. Una planta de $50\u2013150M cerca de clusters mineros."]},
      {t:["Pharmaceutical Manufacturing","Manufactura Farmac\u00e9utica"], d:["Only 27 biosimilars available. No domestic bio manufacturers. A generic/biosimilar facility targeting Peru's $1.27B market (\u2192$4.1B by 2030).","Solo 27 biosimilares disponibles. Sin fabricantes biol\u00f3gicos dom\u00e9sticos."]},
      {t:["Amazon-Derived Nutraceuticals","Nutrac\u00e9uticos de la Amazon\u00eda"], d:["Peru's Amazon holds thousands of species with documented medicinal properties. Global supplements market ($177B by 2030).","La Amazon\u00eda peruana alberga miles de especies con propiedades medicinales documentadas."]},
    ],
  },
  {
    id:"metalmech", symbol:"MM", color:"#6a6a6a", style:SS.metalmech,
    name:["Metal-Mechanics &\nManufacturing","Metalmec\u00e1nica y\nManufactura"],
    headline:["Where Peru's mining might meets manufacturing ambition","Donde la potencia minera del Per\u00fa encuentra la ambici\u00f3n manufacturera"],
    intro:[
      ["Peru's mining sector purchases over $10 billion annually from local suppliers, yet the country imports 66.3% of its merchandise as manufactured products \u2014 the clearest signal of import substitution opportunity.",
       "El sector minero del Per\u00fa compra m\u00e1s de $10,000 millones anuales a proveedores locales, pero el pa\u00eds importa 66.3% de su mercader\u00eda como productos manufacturados."],
      ["The star story is Resemin \u2014 from a small Lima workshop to the world's 3rd-largest manufacturer of underground mining drilling equipment, competing with Sandvik and Epiroc.",
       "La historia estrella es Resemin \u2014 de un peque\u00f1o taller en Lima al 3er mayor fabricante mundial de equipos de perforaci\u00f3n minera subterr\u00e1nea."],
    ],
    advantages:[
      {t:["$10B+ Mining Procurement","$10,000M+ Compras Mineras"], d:["Captive domestic demand. Miners prefer local, responsive suppliers.","Demanda dom\u00e9stica cautiva. Las mineras prefieren proveedores locales y responsivos."]},
      {t:["Import Substitution Gap","Brecha de Sustituci\u00f3n"], d:["66.3% of merchandise imports are manufactured goods.","66.3% de importaciones de mercader\u00eda son productos manufacturados."]},
      {t:["Resemin Proof of Concept","Resemin: Prueba de Concepto"], d:["A Peruvian company competing globally with Swedish giants. If one can, more can.","Una empresa peruana compitiendo globalmente con gigantes suecos. Si una puede, m\u00e1s pueden."]},
      {t:["Competitive Steel Base","Base Sider\u00fargica Competitiva"], d:["Aceros Arequipa 2M+ tonnes and Ferreycorp's $2B ecosystem provide foundation.","Aceros Arequipa 2M+ ton y el ecosistema de $2,000M de Ferreycorp proveen la base."]},
    ],
    stats:[{l:["Mining Procurement","Compras Mineras"],v:"$10B+"},{l:["Mfg Import Share","Imp. Manufact."],v:"66.3%"},{l:["Growth 2024","Crecimiento 2024"],v:"+3.9%"},{l:["Ferreycorp Rev.","Ferreycorp Ing."],v:"$2.01B"}],
    segments:[
      {n:["Mining Equipment & Parts","Equipos y Repuestos Mineros"],d:["Resemin at global #3. Opportunity in conveyors, crushers, grinding mills, flotation cells \u2014 mostly imported.","Resemin en el #3 global. Oportunidad en fajas transportadoras, chancadoras, molinos."]},
      {n:["Structural Steel & Fabrication","Acero Estructural y Fabricaci\u00f3n"],d:["Aceros Arequipa (2M+ t/y, $1.3B). Demand from $55B mining pipeline. FIMA exports to 34 countries.","Aceros Arequipa (2M+ t/a\u00f1o, $1,300M). Demanda de cartera minera. FIMA exporta a 34 pa\u00edses."]},
      {n:["Automotive & Electric Vehicles","Automotriz y Veh\u00edculos El\u00e9ctricos"],d:["MODASA built Peru's first electric bus (E-Titan: 200km range, 85 passengers). Nascent but strategic.","MODASA construy\u00f3 el primer bus el\u00e9ctrico del Per\u00fa (E-Titan: 200km autonom\u00eda, 85 pasajeros)."]},
      {n:["Electrical Equipment","Equipamiento El\u00e9ctrico"],d:["Transformers, switchgear, cables for mining and energy. Import substitution as grid expands.","Transformadores, tableros, cables para miner\u00eda y energ\u00eda."]},
    ],
    champions:[
      {n:"Resemin",d:["Founded 1989 by James Valenzuela. World's #3 underground drilling, #1 narrow-vein. ~$91M exports to 24+ countries.","Fundada en 1989 por James Valenzuela. #3 mundial en perforaci\u00f3n subterr\u00e1nea, #1 en veta angosta."]},
      {n:"Aceros Arequipa",d:["Peru's largest steelmaker. 2M+ tonnes, $1.26-1.38B revenue. $180M EAF at Pisco. 2024 profit surged 197.6%.","Mayor sider\u00fargica del Per\u00fa. 2M+ ton. Utilidad 2024 creci\u00f3 197.6%."]},
      {n:"Ferreycorp",d:["Caterpillar dealer since 1942. Record $2.014B revenue. 36,000+ machines, 60+ locations.","Dealer de Caterpillar desde 1942. R\u00e9cord $2,014M ingresos. 36,000+ m\u00e1quinas."]},
      {n:"FIMA",d:["Founded 1969. Peru's largest heavy equipment manufacturer. ASME stamps. 34+ countries. Clients: Fluor, Bechtel, Jacobs.","Fundada en 1969. Mayor fabricante de equipos pesados del Per\u00fa. Sellos ASME. 34+ pa\u00edses."]},
    ],
    investable:[
      {t:["Mining Equipment Platform","Plataforma de Equipos Mineros"], d:["$55B pipeline needs equipment. Resemin proved it's possible. A platform acquiring capabilities could capture major share of $10B+ procurement.","Cartera de $55,000M necesita equipos. Resemin demostr\u00f3 que es posible."]},
      {t:["Electric Vehicle Assembly","Ensamblaje de Veh\u00edculos El\u00e9ctricos"], d:["MODASA's E-Titan demonstrates feasibility. Mining is a natural early adopter. $30\u201350M for EV mining vehicle assembly.","El E-Titan de MODASA demuestra viabilidad. La miner\u00eda es adoptante natural temprano."]},
      {t:["ASME-Certified Fabrication","Fabricaci\u00f3n Certificada ASME"], d:["FIMA's 34-country export success shows Peru meets global standards. High-barrier, high-margin.","El \u00e9xito exportador de FIMA a 34 pa\u00edses muestra que Per\u00fa cumple est\u00e1ndares globales."]},
    ],
  },
  {
    id:"construction", symbol:"CM", color:"#a08060", style:SS.construction,
    name:["Construction\nMaterials","Materiales de\nConstrucci\u00f3n"],
    headline:["A $110B infrastructure gap meets unprecedented investment","Una brecha de infraestructura de $110B encuentra inversi\u00f3n sin precedentes"],
    intro:[
      ["Peru's construction materials sector sits at the convergence of four powerful demand drivers: a $110 billion infrastructure gap, a housing deficit of 1.8\u20132 million formal units, a $54\u201364 billion mining project pipeline, and growing port infrastructure including the new Chancay port.",
       "El sector de materiales de construcci\u00f3n se encuentra en la convergencia de cuatro poderosos impulsores de demanda: una brecha de infraestructura de $110,000 millones, un d\u00e9ficit habitacional de 1.8\u20132 millones de viviendas, una cartera minera de $54,000\u201364,000 millones, e infraestructura portuaria en crecimiento."],
      ["Holcim announced a $1.5 billion acquisition of Cementos Pacasmayo in December 2025 \u2014 its largest Latin American deal ever. Cement dispatches: ~12M tonnes vs 18.5M capacity.",
       "Holcim anunci\u00f3 la adquisici\u00f3n de Cementos Pacasmayo por $1,500 millones en diciembre 2025 \u2014 su mayor operaci\u00f3n en Latinoam\u00e9rica."],
    ],
    advantages:[
      {t:["$110B Infrastructure Gap","Brecha de $110,000M"], d:["Roads, ports, water, sanitation, energy. Multi-decade demand. 80+ PPP projects totaling $17B+.","Carreteras, puertos, agua, saneamiento, energ\u00eda. Demanda multi-d\u00e9cadas. 80+ proyectos APP por $17,000M+."]},
      {t:["Housing Deficit","D\u00e9ficit Habitacional"], d:["1.8-2 million units needed. Urbanization and middle class growth.","1.8-2 millones de viviendas necesarias."]},
      {t:["Chancay & Callao Ports","Puertos Chancay y Callao"], d:["$3.5B Chancay investment complements established Callao hub.","Inversi\u00f3n de $3,500M en Chancay complementa el hub establecido del Callao."]},
      {t:["Holcim Validation","Validaci\u00f3n de Holcim"], d:["World's #1 paid $1.5B for Pacasmayo at 8.8x EBITDA. Strong sector signal.","El #1 mundial pag\u00f3 $1,500M por Pacasmayo a 8.8x EBITDA."]},
    ],
    stats:[{l:["Infrastructure Gap","Brecha Infraestr."],v:"$110B"},{l:["Cement Capacity","Capac. Cemento"],v:"18.5M t"},{l:["Growth 2024","Crecimiento 2024"],v:"+4.6%"},{l:["Holcim Deal","Operaci\u00f3n Holcim"],v:"$1.5B"}],
    segments:[
      {n:["Cement & Concrete","Cemento y Concreto"],d:["12M tonnes vs 18.5M capacity = 35% headroom. UNACEM 44.4%, Pacasmayo 23%, Yura 21.3%.","12M ton vs capacidad 18.5M = 35% de margen."]},
      {n:["Steel & Rebar","Acero y Barras"],d:["Aceros Arequipa dominates at 2M+ tonnes. Rising demand from mining and Lima Metro ($5.6B+).","Aceros Arequipa domina con 2M+ ton. Demanda creciente de miner\u00eda y Metro de Lima ($5,600M+)."]},
      {n:["Glass, Ceramics & Finishing","Vidrio, Cer\u00e1micos y Acabados"],d:["Tiles, sanitary ware, glass. Growth tied to housing and real estate.","Cer\u00e1micos, sanitarios, vidrio."]},
      {n:["Prefabricated & Modular","Prefabricado y Modular"],d:["Emerging: mining camps, affordable housing, faster construction, lower costs.","Emergente: campamentos mineros, vivienda asequible, construcci\u00f3n m\u00e1s r\u00e1pida."]},
    ],
    champions:[
      {n:"UNACEM",d:["44.4% market share. EBITDA PEN 907M ($245M). Expanded to US, Ecuador, Chile.","44.4% de participaci\u00f3n. EBITDA PEN 907M ($245M). Expandido a EE.UU., Ecuador, Chile."]},
      {n:"Cementos Pacasmayo",d:["23% share. Holcim acquiring for $1.5B at 8.8x EBITDA. 300+ DINO retail stores.","23% de participaci\u00f3n. Holcim adquiriendo por $1,500M a 8.8x EBITDA. 300+ tiendas DINO."]},
      {n:"Cemento Yura",d:["21.3% share, southern Peru. $500M capacity doubling. First solar-powered cement facility (28 MW).","21.3% de participaci\u00f3n, sur del Per\u00fa. $500M para duplicar capacidad."]},
    ],
    investable:[
      {t:["Modular & Prefabricated Construction","Construcci\u00f3n Modular y Prefabricada"], d:["1.8-2M housing deficit can't be solved by traditional methods alone. 30-40% faster, 15-25% cheaper.","D\u00e9ficit de 1.8-2M viviendas no se resuelve solo con m\u00e9todos tradicionales."]},
      {t:["Ready-Mix & Precast Network","Red de Concreto Premezclado y Prefabricado"], d:["Infrastructure buildout demands high-quality concrete. A network targeting $17B+ PPP pipeline.","Construcci\u00f3n de infraestructura demanda concreto de alta calidad."]},
      {t:["Sustainable Building Materials","Materiales de Construcci\u00f3n Sostenibles"], d:["Holcim's entry signals global interest in green construction. Low-carbon cement, recycled steel.","La entrada de Holcim se\u00f1ala inter\u00e9s global en construcci\u00f3n verde."]},
    ],
  },
  {
    id:"forestry", symbol:"FW", color:"#5a7a4a", style:SS.forestry,
    name:["Forestry &\nWood Products","Forestal y\nProductos de Madera"],
    headline:["The world's 4th-largest tropical forest generating less than 1% of GDP","El 4to bosque tropical m\u00e1s grande del mundo generando menos de 1% del PBI"],
    intro:[
      ["Peru holds the 4th-largest tropical forest with 70.7\u201382.5 million hectares \u2014 60% of territory \u2014 yet timber contributes less than 1% to GDP. Peru imports over $800M in paper and wood products. The World Bank projects 2.4 million jobs by 2050.",
       "Per\u00fa posee el 4to bosque tropical m\u00e1s grande con 70.7\u201382.5 millones de hect\u00e1reas \u2014 60% del territorio \u2014 pero la madera contribuye menos de 1% al PBI."],
      ["1 million+ FSC-certified hectares. Multiple REDD+ carbon projects. SERFOR as technical authority. Port infrastructure opens Asian market access.",
       "1 mill\u00f3n+ de hect\u00e1reas certificadas FSC. M\u00faltiples proyectos de carbono REDD+. SERFOR como autoridad t\u00e9cnica."],
    ],
    advantages:[
      {t:["60% Forest Coverage","60% Cobertura Forestal"], d:["4th-largest tropical forest. 70.7-82.5 million hectares of potential.","4to bosque tropical m\u00e1s grande. 70.7-82.5 millones de hect\u00e1reas."]},
      {t:["Biodiversity Premium","Prima de Biodiversidad"], d:["Brazil nuts, essential oils, medicinal plants command premium prices.","Casta\u00f1as, aceites esenciales, plantas medicinales alcanzan precios premium."]},
      {t:["Carbon Markets","Mercados de Carbono"], d:["REDD+ projects across millions of hectares. Standing forest as financial asset.","Proyectos REDD+ en millones de hect\u00e1reas. Bosque en pie como activo financiero."]},
      {t:["Conservation-Linked Growth","Crecimiento Vinculado a Conservaci\u00f3n"], d:["Brazil nuts require intact rainforest. Profit and preservation aligned.","Las casta\u00f1as requieren bosque intacto. Beneficio y preservaci\u00f3n alineados."]},
    ],
    stats:[{l:["Forest Area","\u00c1rea Forestal"],v:"#4"},{l:["Coverage","Cobertura"],v:"60%"},{l:["Jobs 2050","Empleos 2050"],v:"2.4M"},{l:["FSC Certified","FSC Certificado"],v:"1M+ ha"}],
    segments:[
      {n:["Certified Timber","Madera Certificada"],d:["1M+ FSC hectares. Bozovich: 183K certified. Growing global demand for traceable wood.","1M+ hect\u00e1reas FSC. Bozovich: 183K certificadas."]},
      {n:["Non-Timber Forest Products","Productos Forestales No Maderables"],d:["Brazil nuts: #3 exporter, $34.6M (+29%). Aguaje market $1.34B \u2192 $2.49B by 2033.","Casta\u00f1as: #3 exportador, $34.6M (+29%). Mercado de aguaje $1,340M \u2192 $2,490M para 2033."]},
      {n:["Pulp, Paper & Biomaterials","Pulpa, Papel y Biomateriales"],d:["$800M+ in paper imports. Domestic production and biomaterials from forestry waste.","$800M+ en importaciones de papel. Producci\u00f3n dom\u00e9stica y biomateriales."]},
      {n:["Furniture & Millwork","Muebles y Carpinter\u00eda"],d:["Artisanal and industrial manufacturing. Growing middle class. Tropical hardwood premiums.","Manufactura artesanal e industrial. Clase media en crecimiento."]},
    ],
    champions:[
      {n:"Maderera Bozovich",d:["Founded 1948. Peru's top timber exporter, 3rd generation. 183,015 FSC hectares. Subsidiaries in Mexico and US.","Fundada en 1948. Principal exportador maderero, 3ra generaci\u00f3n. 183,015 hect\u00e1reas FSC."]},
      {n:"Maderacre",d:["Oldest FSC holder in Peru (2007). 300,000+ hectares. REDD+ with San Diego Zoo.","Certificado FSC m\u00e1s antiguo del Per\u00fa (2007). 300,000+ hect\u00e1reas."]},
      {n:"Candela Peru",d:["Founded 1989. Fair-trade Brazil nut pioneer. 266+ farmers. Muccha chocolate brand.","Fundada en 1989. Pionera en casta\u00f1as fair-trade. 266+ agricultores."]},
    ],
    investable:[
      {t:["Non-Timber Forest Products Platform","Plataforma de Productos Forestales No Maderables"], d:["Brazil nuts ($34.6M, +29%), aguaje ($1.34B global \u2192 $2.49B by 2033), essential oils. A platform from Madre de Dios/Ucayali could reach $20\u201350M revenue at 30%+ margins.","Casta\u00f1as ($34.6M, +29%), aguaje, aceites esenciales. Una plataforma desde Madre de Dios/Ucayali podr\u00eda alcanzar $20\u201350M en ingresos."]},
      {t:["Certified Timber & Processing","Madera Certificada y Procesamiento"], d:["Global demand for FSC tropical timber exceeds supply. Investment in processing near Pucallpa or Puerto Maldonado.","La demanda global de madera tropical FSC supera la oferta. Inversi\u00f3n en procesamiento."]},
      {t:["Carbon Credits & REDD+","Cr\u00e9ditos de Carbono y REDD+"], d:["Standing forest generates REDD+ credits at $5\u201315/tonne. With 70M+ hectares, even modest participation is significant.","Bosque en pie genera cr\u00e9ditos REDD+ a $5\u201315/ton. Con 70M+ hect\u00e1reas, participaci\u00f3n modesta ya es significativa."]},
    ],
  },
  {
    id:"energy", symbol:"EN", color:"#c49a3a", style:SS.energy,
    name:["Energy &\nRenewables","Energ\u00eda y\nRenovables"],
    headline:["A clean grid powering industrial ambition, with solar just getting started","Una red limpia impulsando la ambici\u00f3n industrial, con la solar apenas comenzando"],
    intro:[
      ["Peru's energy sector provides a foundational competitive advantage: ~59% low-carbon grid (50% hydro, ~6% wind, ~2% solar) plus Camisea gas. Total ~16 GW. 2024 solar auction at $27.36/MWh \u2014 globally competitive.",
       "El sector energ\u00e9tico del Per\u00fa provee una ventaja competitiva fundamental: ~59% de red baja en carbono (50% hidro, ~6% e\u00f3lica, ~2% solar) m\u00e1s gas de Camisea. ~16 GW total."],
      ["Solar doubled in H1 2025 (476\u2192952 MW) against 25 GW potential (4% utilized). Southern Peru's 6.0-6.4 kWh/m\u00b2/day rivals Atacama. Green hydrogen projects $12.5B+ announced.",
       "Solar se duplic\u00f3 en S1 2025 (476\u2192952 MW) contra potencial de 25 GW (4% utilizado). Proyectos de hidr\u00f3geno verde por $12,500M+ anunciados."],
    ],
    advantages:[
      {t:["59% Clean Grid","59% Red Limpia"], d:["50% hydro, growing wind/solar. One of the cleanest grids in the Americas.","50% hidro, e\u00f3lica/solar crecientes. Una de las redes m\u00e1s limpias de las Am\u00e9ricas."]},
      {t:["World-Class Solar","Solar de Clase Mundial"], d:["Southern Peru 6.0-6.4 kWh/m\u00b2/day. 25 GW potential, 4% utilized. $27.36/MWh auction price.","Sur del Per\u00fa 6.0-6.4 kWh/m\u00b2/d\u00eda. 25 GW potencial, 4% utilizado."]},
      {t:["Camisea Gas","Gas de Camisea"], d:["13.4-14.6 TCF. 95% of domestic gas. Competitive industrial power and petrochemical feedstock.","13.4-14.6 TCF. 95% del gas dom\u00e9stico."]},
      {t:["Green Hydrogen Frontier","Frontera del Hidr\u00f3geno Verde"], d:["$12.5B+ announced. Law 31992 declared national interest. Solar + Pacific ports ideal for ammonia exports.","$12,500M+ anunciados. Ley 31992 declar\u00f3 inter\u00e9s nacional."]},
    ],
    stats:[{l:["Clean Grid","Red Limpia"],v:"~59%"},{l:["Solar Potential","Potencial Solar"],v:"25 GW"},{l:["Gas Reserves","Reservas Gas"],v:"13.4 TCF"},{l:["H\u2082 Pipeline","Cartera H\u2082"],v:"$12.5B+"}],
    segments:[
      {n:["Hydropower","Hidroel\u00e9ctrica"],d:["~50% of generation. Massive untapped Andean potential. Statkraft: 9 plants, 6 regions.","~50% de generaci\u00f3n. Masivo potencial andino sin explotar."]},
      {n:["Solar Energy","Energ\u00eda Solar"],d:["Doubled H1 2025. Kallpa building ~1 GWp hub in Arequipa. 49 projects, 10,754 MW pipeline.","Duplicada en S1 2025. Kallpa construyendo hub ~1 GWp en Arequipa."]},
      {n:["Natural Gas & LNG","Gas Natural y GNL"],d:["Camisea: 95% of gas, 40%+ electricity. LNG terminal: 57 cargoes, 3.98M tonnes (2024).","Camisea: 95% del gas, 40%+ electricidad. Terminal GNL: 57 cargamentos (2024)."]},
      {n:["Wind Energy","Energ\u00eda E\u00f3lica"],d:["~1,021 MW. ENGIE Punta Lomitas (296.4 MW) powers Quellaveco on 100% renewables.","~1,021 MW. ENGIE Punta Lomitas (296.4 MW) alimenta Quellaveco con 100% renovables."]},
      {n:["Green Hydrogen","Hidr\u00f3geno Verde"],d:["Phelan $2.3-2.5B (1.8 GW solar, 80K t H\u2082/yr). Horizonte de Verano $11.2B.","Phelan $2,300-2,500M (1.8 GW solar, 80K t H\u2082/a\u00f1o). Horizonte de Verano $11,200M."]},
    ],
    champions:[
      {n:"Kallpa Generaci\u00f3n",d:["Peru's largest: 2,237-2,446 MW, 23% of demand. Building ~1 GWp solar + 1,111 MW wind. Owned by Inkia/I Squared Capital.","La mayor del Per\u00fa: 2,237-2,446 MW, 23% de demanda."]},
      {n:"ENGIE Energ\u00eda Per\u00fa",d:["Largest wind farm \u2014 Punta Lomitas (296.4 MW, $300M). First mine on 100% renewables.","Mayor parque e\u00f3lico \u2014 Punta Lomitas (296.4 MW, $300M)."]},
      {n:"Statkraft",d:["Norway's state company. 9 hydro plants, 450 MW. Won 336 MW Illpa solar.","Empresa estatal noruega. 9 centrales hidro, 450 MW."]},
      {n:"Peru LNG",d:["South America's only LNG terminal. $3.8B invested. 57 cargoes (2024). MidOcean Energy (EIG + Saudi Aramco 49%).","Unica terminal GNL de Sudam\u00e9rica. $3,800M invertidos."]},
    ],
    investable:[
      {t:["Utility-Scale Solar","Solar a Gran Escala"], d:["Southern Peru: world-class irradiance, only 4% of 25 GW developed. $27.36/MWh auction. Solar PPAs with miners provide bankable offtake.","Sur del Per\u00fa: irradiancia de clase mundial, solo 4% de 25 GW desarrollado."]},
      {t:["Green Hydrogen for Export","Hidr\u00f3geno Verde para Exportaci\u00f3n"], d:["Solar + Pacific coast = ideal for green H\u2082/ammonia for Japan, Korea, Germany.","Solar + costa del Pac\u00edfico = ideal para H\u2082/amon\u00edaco verde para Jap\u00f3n, Corea, Alemania."]},
      {t:["Renewable PPAs for Mining","PPAs Renovables para Miner\u00eda"], d:["Mining faces ESG pressure to decarbonize. ENGIE's model (Punta Lomitas \u2192 Quellaveco) is replicable. A platform of captive solar/wind for mines.","La miner\u00eda enfrenta presi\u00f3n ESG para descarbonizar. El modelo de ENGIE es replicable."]},
      {t:["Distributed Energy for Agroindustry","Energ\u00eda Distribuida para Agroindustria"], d:["Agro-exports need reliable, cost-competitive energy for cold chain and processing. Solar + battery for pack houses across Ica, La Libertad, Piura.","Agroexportaciones necesitan energ\u00eda confiable para cadena de fr\u00edo y procesamiento."]},
    ],
  },
];

const macros = [
  {v:"$75.9B",l:["Total Exports 2024","Exportaciones Totales 2024"]},
  {v:"#2",l:["Global Copper Producer","Productor de Cobre Global"]},
  {v:"#1",l:["Blueberry Exporter","Exportador de Ar\u00e1ndanos"]},
  {v:"22+",l:["Trade Agreements","Acuerdos Comerciales"]},
  {v:"3.3%",l:["GDP Growth 2024","Crecimiento PBI 2024"]},
  {v:"+22%",l:["Export Surge 2025","Auge Exportador 2025"]},
];

const whyPeru = [
  {t:["Pacific Trade Hub","Hub Comercial del Pac\u00edfico"],d:["Strategic positioning at the center of expanding Pacific trade. Callao and Chancay ports connect Peru directly to Asia, North America, and Europe.","Posici\u00f3n estrat\u00e9gica en el centro del comercio del Pac\u00edfico en expansi\u00f3n."]},
  {t:["Resource Endowments","Dotaci\u00f3n de Recursos"],d:["Megadiversity across 3 geographic zones. Critical minerals, energy abundance, Amazon biodiversity, and 28 of 32 climate zones.","Megadiversidad en 3 zonas geogr\u00e1ficas. Minerales cr\u00edticos, abundancia energ\u00e9tica."]},
  {t:["22+ Trade Agreements","22+ Acuerdos Comerciales"],d:["Duty-free access to US, EU, China, Japan via CPTPP, Pacific Alliance, and bilateral treaties. 95% of exports covered.","Acceso libre de aranceles a EE.UU., UE, China, Jap\u00f3n. 95% de exportaciones cubiertas."]},
  {t:["Macro Stability","Estabilidad Macroecon\u00f3mica"],d:["Stable currency, 1.9% inflation, investment-grade rating, conservative fiscal management. Public debt at 34.2% of GDP.","Moneda estable, 1.9% inflaci\u00f3n, grado de inversi\u00f3n, manejo fiscal conservador."]},
  {t:["Competitive Workforce","Fuerza Laboral Competitiva"],d:["Growing skilled labor in Lima, Arequipa, Trujillo. Competitive costs with rising technical capabilities.","Mano de obra calificada creciente en Lima, Arequipa, Trujillo."]},
  {t:["Energy Abundance","Abundancia Energ\u00e9tica"],d:["59% clean grid, massive gas reserves, world-class solar. Cheap, abundant, and increasingly clean energy for industrial operations.","59% red limpia, masivas reservas de gas, solar de clase mundial."]},
];

// --- UTILITY COMPONENTS ---

function Seg({s, color, lang}) {
  const [o, setO] = useState(false);
  const li = lang==="es"?1:0;
  return (
    <div style={{background:C.cream,border:`1px solid ${C.border}`,transition:"all 0.2s"}}>
      <div onClick={()=>setO(!o)} style={{padding:"14px 18px",display:"flex",alignItems:"center",justifyContent:"space-between",cursor:"pointer",gap:10}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:8,height:8,borderRadius:"50%",background:color,flexShrink:0}}/>
          <span style={{fontSize:14,fontWeight:600,color:C.pri}}>{s.n[li]}</span>
        </div>
        <span style={{fontSize:11,color:C.textLt,transition:"transform 0.2s",transform:o?"rotate(90deg)":"rotate(0)",flexShrink:0}}>&#9654;</span>
      </div>
      {o&&<div style={{padding:"0 18px 14px 38px"}}><p style={{fontSize:13,color:C.textMd,lineHeight:1.65,margin:0}}>{s.d[li]}</p></div>}
    </div>
  );
}

function SL({color,children}) {
  return <p style={{fontSize:11,letterSpacing:2.5,textTransform:"uppercase",color,fontWeight:700,marginBottom:16}}>{children}</p>;
}

// --- PROMPERU EXPORT CHART ---
function ExportChart({sectorId, color, lang}) {
  const pd = PROMPERU[sectorId];
  if (!pd) return null;
  const li = lang==="es"?1:0;
  const top = pd.topCompanies.slice(0, 7);
  const othersLabel = t("Others (remaining exporters)","Otros (restantes exportadores)",lang);
  // Calculate "Others" = sector total minus top 7
  const top7fob2023 = top.reduce((s,c) => s + c.fob2023, 0);
  const top7fob2024 = top.reduce((s,c) => s + c.fob2024, 0);
  const top7fob2025 = top.reduce((s,c) => s + c.fob2025, 0);
  const chartData = [
    {year: "2023"}, {year: "2024"}, {year: "2025"}
  ];
  top.forEach(co => {
    const short = co.name.length > 20 ? co.name.substring(0,18) + "\u2026" : co.name;
    chartData[0][short] = Math.round(co.fob2023 / 1e6);
    chartData[1][short] = Math.round(co.fob2024 / 1e6);
    chartData[2][short] = Math.round(co.fob2025 / 1e6);
  });
  // Add "Others" bar
  chartData[0][othersLabel] = Math.max(0, Math.round((pd.sectorTotals.fob2023 - top7fob2023) / 1e6));
  chartData[1][othersLabel] = Math.max(0, Math.round((pd.sectorTotals.fob2024 - top7fob2024) / 1e6));
  chartData[2][othersLabel] = Math.max(0, Math.round((pd.sectorTotals.fob2025 - top7fob2025) / 1e6));

  const names = top.map(co => co.name.length > 20 ? co.name.substring(0,18) + "\u2026" : co.name);
  const palette = generatePalette(color, names.length);

  return (
    <div>
      <div style={{fontSize:13,fontWeight:600,color:C.textMd,marginBottom:4}}>
        {t("Top Exporters \u2014 FOB Values (USD Millions)","Principales Exportadores \u2014 Valores FOB (USD Millones)",lang)}
      </div>
      <div style={{fontSize:11,color:C.textLt,marginBottom:16,fontStyle:"italic"}}>
        {t("Source: PROMPERU / SUNAT export records 2023\u20132025","Fuente: PROMPERU / SUNAT registros de exportaci\u00f3n 2023\u20132025",lang)}
      </div>
      <ResponsiveContainer width="100%" height={340}>
        <BarChart data={chartData} margin={{top:4,right:16,left:0,bottom:4}}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.stone}/>
          <XAxis dataKey="year" tick={{fontSize:12}}/>
          <YAxis tick={{fontSize:11}} tickFormatter={v => v >= 1000 ? `$${(v/1000).toFixed(1)}B` : `$${v}M`}/>
          <Tooltip formatter={(v,n) => [`$${v}M`, n]} contentStyle={{fontSize:12,borderRadius:8}}/>
          <Legend
            wrapperStyle={{fontSize:10,lineHeight:"20px",paddingTop:14}}
            iconType="square" iconSize={8}
            layout="horizontal" verticalAlign="bottom" align="center"
            formatter={v => v.length > 25 ? v.substring(0, 23) + "\u2026" : v}
          />
          {names.map((n, i) => (
            <Bar key={n} dataKey={n} stackId="a" fill={palette[i]}/>
          ))}
          <Bar key={othersLabel} dataKey={othersLabel} stackId="a" fill={OTHERS_COLOR} radius={[3,3,0,0]}/>
        </BarChart>
      </ResponsiveContainer>
      <div style={{marginTop:20}}>
        <div style={{fontSize:12,fontWeight:600,color:C.textMd,marginBottom:10}}>
          {t("Sector Totals","Totales del Sector",lang)}
        </div>
        <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
          {[{y:"2023",v:pd.sectorTotals.fob2023},{y:"2024",v:pd.sectorTotals.fob2024},{y:"2025",v:pd.sectorTotals.fob2025}].map(s=>(
            <div key={s.y} style={{background:C.cream,padding:"10px 16px",borderLeft:`3px solid ${color}`}}>
              <div style={{fontSize:18,fontWeight:700,color}}>${(s.v/1e9).toFixed(2)}B</div>
              <div style={{fontSize:10,color:C.textLt}}>{s.y}</div>
            </div>
          ))}
          <div style={{background:C.cream,padding:"10px 16px",borderLeft:`3px solid ${C.acc}`}}>
            <div style={{fontSize:18,fontWeight:700,color:C.acc}}>{pd.companyCount.toLocaleString()}</div>
            <div style={{fontSize:10,color:C.textLt}}>{t("Total Exporters","Total Exportadores",lang)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Professional muted palette for charts — distinct but not strident
const CHART_PALETTES = [
  "#3b82a0", // teal blue
  "#6b8e6b", // sage green
  "#b07c4f", // warm bronze
  "#8b7cb0", // dusty purple
  "#c4856a", // terracotta
  "#5a8f9a", // muted cyan
  "#a08860", // sandstone
  "#7a6b8a", // muted violet
  "#6a9a7a", // faded green
  "#b09070", // warm tan
];
const OTHERS_COLOR = "#d4d0ca"; // warm light gray for "Others"

function generatePalette(_base, n) {
  // n includes "Others" bucket at position n-1
  // Use distinct colors for named companies, gray for "Others"
  const result = [];
  for (let i = 0; i < n; i++) {
    result.push(CHART_PALETTES[i % CHART_PALETTES.length]);
  }
  return result;
}

// --- NEWS PANEL (live API + static fallback) ---
function NewsPanel({sectorId, color, lang}) {
  const { articles, loading, isLive } = useNews(sectorId);
  return (
    <div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
        <div style={{fontSize:13,fontWeight:600,color:C.textMd}}>
          {t("Latest News & Company Updates","Noticias y Actualizaciones de Empresas",lang)}
        </div>
        {isLive && (
          <span style={{fontSize:9,background:"#16a34a",color:"#fff",padding:"2px 7px",borderRadius:3,fontWeight:700,letterSpacing:0.5}}>LIVE</span>
        )}
      </div>
      <div style={{fontSize:11,color:C.textLt,marginBottom:16,fontStyle:"italic"}}>
        {isLive
          ? t("Live news from Peruvian media","Noticias en vivo de medios peruanos",lang)
          : t("Sourced from company IR pages, sector media, and institutional reports","Fuentes: p\u00e1ginas de RI de empresas, medios sectoriales y reportes institucionales",lang)}
      </div>
      {loading && <div style={{padding:20,textAlign:"center",color:C.textLt,fontSize:13}}>
        {t("Fetching live news...","Buscando noticias en vivo...",lang)}
      </div>}
      {articles.map((n, i) => (
        <div key={i} style={{display:"flex",gap:12,alignItems:"flex-start",marginBottom:14,paddingBottom:14,borderBottom:i<articles.length-1?`1px solid ${C.border}`:"none"}}>
          <div style={{minWidth:70,textAlign:"right"}}>
            <span style={{fontSize:10,color:C.white,background:color,padding:"2px 8px",display:"inline-block",fontWeight:600}}>{n.date}</span>
          </div>
          <div style={{flex:1}}>
            <a href={n.url} target="_blank" rel="noopener noreferrer" style={{fontSize:13,fontWeight:500,color:C.pri,textDecoration:"none",lineHeight:1.45,display:"block"}}>{n.title}</a>
            <div style={{fontSize:11,color:C.textLt,marginTop:3}}>{n.source}</div>
          </div>
        </div>
      ))}
      {!loading && articles.length === 0 && (
        <div style={{padding:20,textAlign:"center",color:C.textLt,fontSize:13}}>
          {t("No news available for this sector.","No hay noticias disponibles para este sector.",lang)}
        </div>
      )}
    </div>
  );
}

// --- ACADEMIC PANEL ---
function AcademicPanel({sectorId, color, lang}) {
  const refs = ACADEMIC[sectorId] || [];
  return (
    <div>
      <div style={{fontSize:13,fontWeight:600,color:C.textMd,marginBottom:16}}>
        {t("Key Academic & Institutional References","Referencias Acad\u00e9micas e Institucionales Clave",lang)}
      </div>
      {refs.map((r, i) => (
        <div key={i} style={{borderLeft:`3px solid ${color}`,paddingLeft:14,marginBottom:16}}>
          <div style={{fontSize:13,fontWeight:600,color:C.text,lineHeight:1.4}}>
            {r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer" style={{color:C.pri,textDecoration:"none"}}>{r.title}</a> : r.title}
          </div>
          <div style={{fontSize:12,color:C.textMd,marginTop:3}}>{r.authors} \u00b7 {r.year}</div>
          <div style={{fontSize:11,color:C.textLt,marginTop:2,fontStyle:"italic"}}>{r.journal}</div>
        </div>
      ))}
    </div>
  );
}

// --- MODAL TABS ---
function ModalTab({label, active, onClick, color}) {
  return (
    <button onClick={onClick} style={{
      padding:"10px 20px",border:"none",cursor:"pointer",fontWeight:600,fontSize:12,letterSpacing:0.5,
      background:active?C.white:"transparent",color:active?color:C.textLt,
      borderBottom:active?`3px solid ${color}`:"3px solid transparent",
      transition:"all 0.2s",textTransform:"uppercase",
    }}>{label}</button>
  );
}

// --- SECTOR MODAL (YOUR ORIGINAL FORMAT + NEW TABS) ---
function SectorModal({sector:s, onClose, lang}) {
  const li = lang==="es"?1:0;
  const [tab, setTab] = useState("overview");

  useEffect(()=>{document.body.style.overflow="hidden";return()=>{document.body.style.overflow="auto";};},[]);

  const labels = {
    dive:["Sector Deep Dive","Sector en Profundidad"],
    back:["Back to All Sectors","Volver a Todos los Sectores"],
  };

  const tabs = [
    {key:"overview", l:t("Overview","Visi\u00f3n General",lang)},
    {key:"exportData", l:t("Export Data","Datos Export.",lang)},
    {key:"news", l:t("News & Analysis","Noticias",lang)},
    {key:"academic", l:t("References","Referencias",lang)},
  ];

  return (
    <div style={{position:"fixed",inset:0,zIndex:1000,background:C.white,overflowY:"auto"}}>
      {/* HEADER */}
      <div style={{position:"relative",minHeight:280,background:s.style.bg}}>
        <div style={{position:"absolute",inset:0,background:"linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.35) 100%)"}}/>
        <div style={{position:"absolute",top:20,right:20,fontSize:120,fontWeight:800,color:"rgba(255,255,255,0.07)",lineHeight:1,pointerEvents:"none"}}>{s.symbol}</div>
        <button onClick={onClose} style={{position:"absolute",top:20,left:24,width:44,height:44,background:"rgba(255,255,255,0.15)",backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.3)",color:C.white,fontSize:22,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",zIndex:10,lineHeight:1}} aria-label="Close">&times;</button>
        <div style={{position:"absolute",bottom:0,left:0,right:0,padding:"0 clamp(24px,5vw,80px) 36px"}}>
          <p style={{fontSize:11,letterSpacing:3,textTransform:"uppercase",color:"rgba(255,255,255,0.7)",fontWeight:600,marginBottom:8}}>{labels.dive[li]}</p>
          <h1 style={{fontSize:"clamp(28px,5vw,42px)",fontWeight:700,color:C.white,margin:"0 0 8px",lineHeight:1.15}}>{s.name[li].replace(/\n/g," ")}</h1>
          <p style={{fontSize:"clamp(14px,2vw,17px)",color:"rgba(255,255,255,0.8)",margin:0,fontStyle:"italic",maxWidth:600}}>{s.headline[li]}</p>
        </div>
      </div>

      {/* STATS BAR */}
      <div style={{maxWidth:860,margin:"0 auto",padding:"0 clamp(24px,5vw,80px)"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(140px, 1fr))",gap:12,marginTop:-20,position:"relative",zIndex:2}}>
          {s.stats.map((st,i)=>(
            <div key={i} style={{background:C.white,padding:"16px 14px",textAlign:"center",borderLeft:`3px solid ${s.color}`,boxShadow:"0 2px 8px rgba(0,0,0,0.08)"}}>
              <div style={{fontSize:22,fontWeight:700,color:s.color}}>{st.v}</div>
              <div style={{fontSize:10,color:C.textLt,marginTop:3}}>{Array.isArray(st.l)?st.l[li]:st.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* TAB BAR */}
      <div style={{maxWidth:860,margin:"0 auto",padding:"24px clamp(24px,5vw,80px) 0"}}>
        <div style={{display:"flex",gap:4,borderBottom:`1px solid ${C.border}`,flexWrap:"wrap"}}>
          {tabs.map(tb => <ModalTab key={tb.key} label={tb.l} active={tab===tb.key} onClick={()=>setTab(tb.key)} color={s.color}/>)}
        </div>
      </div>

      {/* TAB CONTENT */}
      <div style={{maxWidth:860,margin:"0 auto",padding:"32px clamp(24px,5vw,80px) 80px"}}>
        {tab === "overview" && <OverviewTab s={s} li={li} lang={lang}/>}
        {tab === "exportData" && <ExportChart sectorId={s.id} color={s.color} lang={lang}/>}
        {tab === "news" && <NewsPanel sectorId={s.id} color={s.color} lang={lang}/>}
        {tab === "academic" && <AcademicPanel sectorId={s.id} color={s.color} lang={lang}/>}
      </div>

      {/* BACK BUTTON */}
      <div style={{textAlign:"center",paddingBottom:60}}>
        <button onClick={onClose} style={{background:C.pri,color:C.white,border:"none",padding:"14px 40px",fontSize:13,fontWeight:600,letterSpacing:1.5,cursor:"pointer",textTransform:"uppercase",transition:"background 0.3s"}}
          onMouseEnter={e=>e.target.style.background=C.acc} onMouseLeave={e=>e.target.style.background=C.pri}>
          {labels.back[li]}
        </button>
      </div>
    </div>
  );
}

// --- OVERVIEW TAB (ALL YOUR ORIGINAL CONTENT) ---
function OverviewTab({s, li, lang}) {
  const lblIntro = t("Introduction","Introducci\u00f3n",lang);
  const lblAdv = t("Drivers of Competitive Advantage","Ventajas Competitivas",lang);
  const lblSeg = t("Sub-Segments","Sub-Segmentos",lang);
  const lblChamp = t("Champion Companies","Empresas Campeonas",lang);
  const lblInv = t("Investable Opportunities","Oportunidades de Inversi\u00f3n",lang);

  return (
    <>
      {/* INTRO */}
      <div style={{marginBottom:44}}>
        <SL color={s.color}>{lblIntro}</SL>
        {s.intro.map((p,i)=><p key={i} style={{fontSize:15,color:C.textMd,lineHeight:1.75,margin:"0 0 14px"}}>{p[li]}</p>)}
      </div>

      {/* ADVANTAGES */}
      <div style={{marginBottom:44}}>
        <SL color={s.color}>{lblAdv}</SL>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(240px, 1fr))",gap:14}}>
          {s.advantages.map((a,i)=>(
            <div key={i} style={{padding:"18px",background:C.cream,borderTop:`3px solid ${s.color}`}}>
              <h4 style={{fontSize:14,fontWeight:700,color:C.pri,margin:"0 0 6px"}}>{a.t[li]}</h4>
              <p style={{fontSize:13,color:C.textMd,lineHeight:1.6,margin:0}}>{a.d[li]}</p>
            </div>
          ))}
        </div>
      </div>

      {/* SUB-SEGMENTS */}
      <div style={{marginBottom:44}}>
        <SL color={s.color}>{lblSeg}</SL>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {s.segments.map((seg,i)=><Seg key={i} s={seg} color={s.color} lang={lang}/>)}
        </div>
      </div>

      {/* CHAMPIONS */}
      <div style={{marginBottom:44}}>
        <SL color={s.color}>{lblChamp}</SL>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {s.champions.map((ch,i)=>(
            <div key={i} style={{padding:"18px 22px",background:C.cream,borderLeft:`4px solid ${s.color}`}}>
              <h4 style={{fontSize:15,fontWeight:700,color:C.pri,margin:"0 0 6px"}}>{ch.n}</h4>
              <p style={{fontSize:13,color:C.textMd,lineHeight:1.65,margin:0}}>{ch.d[li]}</p>
            </div>
          ))}
        </div>
      </div>

      {/* INVESTABLE — condensed CTA box */}
      <div style={{marginBottom:44}}>
        <SL color={s.color}>{lblInv}</SL>
        <div style={{background:`linear-gradient(135deg, ${s.color}12, ${s.color}06)`,border:`1px solid ${s.color}30`,padding:"28px 28px 0"}}>
          <p style={{fontSize:14,color:C.textMd,lineHeight:1.75,margin:"0 0 20px"}}>
            {s.investable.map((inv,i)=>(
              <span key={i}>
                <strong style={{color:s.color}}>{inv.t[li]}</strong>
                {" \u2014 "}{inv.d[li].split(".")[0]}.
                {i < s.investable.length - 1 ? " " : ""}
              </span>
            ))}
            <span style={{color:C.textLt}}> ...</span>
          </p>
          <div style={{background:s.color,margin:"0 -28px",padding:"18px 28px",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
            <span style={{color:C.white,fontSize:14,fontWeight:600}}>{t("Connect with Frontera to learn more","Conéctese con Frontera para saber más",lang)}</span>
            <a href="https://www.frontera-vp.com" target="_blank" rel="noopener noreferrer"
              style={{display:"inline-block",padding:"10px 28px",border:"2px solid rgba(255,255,255,0.7)",color:C.white,textDecoration:"none",fontSize:12,fontWeight:600,letterSpacing:1,textTransform:"uppercase",transition:"all 0.3s"}}
              onMouseEnter={e=>{e.target.style.background="rgba(255,255,255,0.2)";}}
              onMouseLeave={e=>{e.target.style.background="transparent";}}>
              {t("Get in Touch","Contáctenos",lang)}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

// --- SECTOR TILE ---
function SectorTile({s, onClick, lang}) {
  const [h, setH] = useState(false);
  const li = lang==="es"?1:0;
  return (
    <div onClick={onClick} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{position:"relative",aspectRatio:"1/1",cursor:"pointer",overflow:"hidden",background:s.style.bg,transition:"transform 0.4s, box-shadow 0.4s",transform:h?"scale(1.03)":"scale(1)",boxShadow:h?"0 12px 40px rgba(0,0,0,0.15)":"0 2px 8px rgba(0,0,0,0.06)"}}>
      <div style={{position:"absolute",inset:0,background:h?"rgba(0,0,0,0.15)":"rgba(0,0,0,0.05)",transition:"background 0.3s"}}/>
      <div style={{position:"absolute",top:16,right:18,fontSize:72,fontWeight:800,color:"rgba(255,255,255,0.08)",lineHeight:1,pointerEvents:"none"}}>{s.symbol}</div>
      <div style={{position:"absolute",bottom:0,left:0,right:0,padding:"20px",zIndex:1}}>
        <h3 style={{fontSize:"clamp(15px,1.8vw,18px)",fontWeight:700,color:C.white,margin:"0 0 6px",lineHeight:1.3,whiteSpace:"pre-line"}}>{s.name[li]}</h3>
        <p style={{fontSize:11,color:"rgba(255,255,255,0.7)",margin:"0 0 10px",lineHeight:1.4,opacity:h?1:0.7,transition:"opacity 0.3s"}}>{s.headline[li]}</p>
        <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
          {s.stats.slice(0,2).map((st,i)=>(
            <div key={i} style={{background:"rgba(255,255,255,0.12)",backdropFilter:"blur(4px)",padding:"3px 8px",border:"1px solid rgba(255,255,255,0.15)"}}>
              <span style={{fontSize:12,fontWeight:700,color:C.white}}>{st.v}</span>
              <span style={{fontSize:8,color:"rgba(255,255,255,0.7)",marginLeft:4}}>{Array.isArray(st.l)?st.l[li]:st.l}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- LANGUAGE TOGGLE ---
function LangToggle({lang, setLang}) {
  return (
    <div style={{position:"fixed",top:16,right:16,zIndex:2000,display:"flex",background:"rgba(255,255,255,0.9)",backdropFilter:"blur(8px)",border:`1px solid ${C.border}`,overflow:"hidden"}}>
      {["EN","ES"].map(l=>(
        <button key={l} onClick={()=>setLang(l.toLowerCase())}
          style={{padding:"8px 16px",fontSize:12,fontWeight:700,letterSpacing:1,border:"none",cursor:"pointer",transition:"all 0.2s",
            background:lang===l.toLowerCase()?C.pri:"transparent",
            color:lang===l.toLowerCase()?C.white:C.textMd}}>
          {l}
        </button>
      ))}
    </div>
  );
}

// --- MAIN APP ---
export default function App() {
  const [lang, setLang] = useState("en");
  const [active, setActive] = useState(null);
  const gridRef = useRef(null);
  const li = lang==="es"?1:0;
  const scrollTo = () => gridRef.current?.scrollIntoView({behavior:"smooth"});

  return (
    <LangCtx.Provider value={lang}>
    <div style={{fontFamily:"'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",color:C.text}}>
      <LangToggle lang={lang} setLang={setLang}/>
      {active !== null && <SectorModal sector={DATA[active]} onClose={()=>setActive(null)} lang={lang}/>}

      {/* HERO */}
      <div style={{position:"relative",minHeight:"100vh",display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",padding:"60px 24px",background:`linear-gradient(135deg, ${C.cream} 0%, ${C.sand} 50%, ${C.stone} 100%)`}}>
        <div style={{position:"absolute",inset:0,opacity:0.025,backgroundImage:"repeating-linear-gradient(45deg, transparent, transparent 40px, #1a3a2a 40px, #1a3a2a 41px)",pointerEvents:"none"}}/>
        <div style={{position:"relative",maxWidth:800,textAlign:"center",zIndex:1}}>
          <div style={{marginBottom:32,display:"flex",justifyContent:"center"}}>
            <FronteraLogo height={60} color={C.pri}/>
          </div>
          <h1 style={{fontSize:"clamp(36px,6vw,64px)",fontWeight:300,color:C.pri,lineHeight:1.15,margin:"0 0 24px",letterSpacing:-1}}>
            {t(<>Peru's <strong style={{fontWeight:700}}>Industrial Opportunities</strong> Explorer</>,
               <>Explorador de <strong style={{fontWeight:700}}>Oportunidades Industriales</strong> del Per{"\u00fa"}</>,lang)}
          </h1>
          <p style={{fontSize:"clamp(16px,2.2vw,21px)",color:C.textMd,lineHeight:1.7,maxWidth:640,margin:"0 auto 16px",fontWeight:300}}>
            {t("Real, productive businesses \u2014 rooted in physical endowments, adding value to local resources \u2014 are essential to prosperity.",
               "Negocios reales y productivos \u2014 enraizados en dotaciones f\u00edsicas, agregando valor a recursos locales \u2014 son esenciales para la prosperidad.",lang)}
          </p>
          <p style={{fontSize:"clamp(14px,1.8vw,17px)",color:C.textLt,lineHeight:1.7,maxWidth:600,margin:"0 auto 48px",fontStyle:"italic"}}>
            {t("Explore the insights, stories of champions, and generational opportunity in Peru\u2019s real economy.",
               "Explore los insights, historias de campeones, y la oportunidad generacional en la econom\u00eda real del Per\u00fa.",lang)}
          </p>
          <button onClick={scrollTo} style={{background:C.pri,color:C.white,border:"none",padding:"16px 48px",fontSize:14,fontWeight:600,letterSpacing:1.5,cursor:"pointer",textTransform:"uppercase",transition:"background 0.3s"}}
            onMouseEnter={e=>e.target.style.background=C.acc} onMouseLeave={e=>e.target.style.background=C.pri}>
            {t("Explore the Sectors","Explorar los Sectores",lang)}
          </button>
        </div>
      </div>

      {/* MACRO BAR */}
      <div style={{background:C.pri,padding:"36px 24px"}}>
        <div style={{maxWidth:1100,margin:"0 auto"}}>
          <p style={{textAlign:"center",color:C.sageLt,fontSize:11,letterSpacing:3,textTransform:"uppercase",marginBottom:24,fontWeight:600}}>{t("Peru at a Glance","Per\u00fa de un Vistazo",lang)}</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(130px, 1fr))",gap:12}}>
            {macros.map((m,i)=>(
              <div key={i} style={{textAlign:"center",padding:"10px 6px"}}>
                <div style={{fontSize:"clamp(22px,3vw,30px)",fontWeight:700,color:C.white}}>{m.v}</div>
                <div style={{fontSize:10,color:C.sageLt,marginTop:2}}>{m.l[li]}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* WHY PERU */}
      <div style={{background:C.white,padding:"72px 24px"}}>
        <div style={{maxWidth:1000,margin:"0 auto"}}>
          <div style={{textAlign:"center",marginBottom:48}}>
            <p style={{fontSize:11,letterSpacing:3,textTransform:"uppercase",color:C.acc,fontWeight:600,marginBottom:10}}>{t("Structural Advantages","Ventajas Estructurales",lang)}</p>
            <h2 style={{fontSize:"clamp(26px,4vw,40px)",fontWeight:300,color:C.pri,margin:0}}>{t("Why","Por Qu\u00e9",lang)} <span style={{fontWeight:700}}>{t("Peru","Per\u00fa",lang)}</span></h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(260px, 1fr))",gap:20}}>
            {whyPeru.map((r,i)=>(
              <div key={i} style={{padding:"24px 22px",background:C.cream,borderTop:`3px solid ${C.sage}`}}>
                <h4 style={{fontSize:14,fontWeight:700,color:C.pri,margin:"0 0 8px"}}>{r.t[li]}</h4>
                <p style={{fontSize:13,color:C.textMd,lineHeight:1.6,margin:0}}>{r.d[li]}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FRONTERA BANNER */}
      <div style={{background:C.sand,padding:"56px 24px",borderTop:`1px solid ${C.border}`,borderBottom:`1px solid ${C.border}`}}>
        <div style={{maxWidth:780,margin:"0 auto",textAlign:"center"}}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:24}}>
            <FronteraLogo height={72} color={C.pri}/>
          </div>
          <p style={{fontSize:"clamp(17px,2.5vw,22px)",color:C.pri,lineHeight:1.7,fontWeight:400,margin:"0 0 20px"}}>
            {t(<>Opportunities must make <strong>business sense</strong>. Industrial investment should be driven by business case logic and market discipline.</>,
               <><strong>Las oportunidades deben tener sentido de negocio.</strong> La inversi\u00f3n industrial debe ser impulsada por l\u00f3gica de caso de negocio y disciplina de mercado.</>,lang)}
          </p>
          <p style={{fontSize:"clamp(14px,1.8vw,16px)",color:C.textMd,lineHeight:1.7,margin:"0 0 24px",maxWidth:680,marginLeft:"auto",marginRight:"auto"}}>
            {t("Frontera Venture Partners applies the discipline of invested capital and years of strategy advisory experience across industrial sectors to identify, structure, and advance opportunities that deliver returns.",
               "Frontera Venture Partners aplica la disciplina del capital invertido y a\u00f1os de experiencia en asesor\u00eda estrat\u00e9gica en sectores industriales para identificar, estructurar y avanzar oportunidades que generen retornos.",lang)}
          </p>
          <a href="https://www.frontera-vp.com" target="_blank" rel="noopener noreferrer"
            style={{display:"inline-block",padding:"12px 32px",background:C.pri,color:C.white,textDecoration:"none",fontSize:12,fontWeight:600,letterSpacing:1.5,textTransform:"uppercase",transition:"background 0.3s"}}
            onMouseEnter={e=>e.target.style.background=C.acc} onMouseLeave={e=>e.target.style.background=C.pri}>
            {t("Connect with Frontera","Conéctese con Frontera",lang)}
          </a>
        </div>
      </div>

      {/* SECTOR GRID */}
      <div ref={gridRef} style={{background:C.cream,padding:"72px 24px"}}>
        <div style={{maxWidth:1100,margin:"0 auto"}}>
          <div style={{textAlign:"center",marginBottom:48}}>
            <p style={{fontSize:11,letterSpacing:3,textTransform:"uppercase",color:C.acc,fontWeight:600,marginBottom:10}}>{t("Industrial Navigator","Navegador Industrial",lang)}</p>
            <h2 style={{fontSize:"clamp(26px,4vw,40px)",fontWeight:300,color:C.pri,margin:"0 0 12px"}}>
              {t(<>Explore Peru's <span style={{fontWeight:700}}>Productive Sector Opportunities</span></>,
                 <><span style={{fontWeight:700}}>Oportunidades en los Sectores Productivos</span> del Per\u00fa</>,lang)}
            </h2>
            <p style={{fontSize:15,color:C.textLt,maxWidth:560,margin:"0 auto",lineHeight:1.6}}>
              {t("Click any sector to discover its story, competitive advantages, champion companies, and investable opportunities.",
                 "Haga clic en cualquier sector para descubrir su historia, ventajas competitivas, empresas campeonas y oportunidades de inversi\u00f3n.",lang)}
            </p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill, minmax(280px, 1fr))",gap:12}}>
            {DATA.map((s,i)=><SectorTile key={s.id} s={s} onClick={()=>setActive(i)} lang={lang}/>)}
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div style={{background:C.pri,padding:"60px 24px",textAlign:"center"}}>
        <div style={{maxWidth:600,margin:"0 auto"}}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:14}}>
            <FronteraLogo height={56} color="#fcf7ec"/>
          </div>
          <h2 style={{fontSize:"clamp(24px,4vw,36px)",fontWeight:300,color:C.white,margin:"0 0 14px",lineHeight:1.3}}>
            {t(<>Will you <span style={{fontWeight:700,color:C.accLt}}>build</span> with us?</>,
               <>\u00bf<span style={{fontWeight:700,color:C.accLt}}>Construimos</span> juntos?</>,lang)}
          </h2>
          <p style={{fontSize:15,color:C.sageLt,lineHeight:1.7,marginBottom:28}}>
            {t("We partner to build, invest in, and support the growth of ventures that make a difference for productive transformation \u2014 with skin in the game.",
               "Nos asociamos para construir, invertir y apoyar el crecimiento de empresas que hacen la diferencia en la transformaci\u00f3n productiva \u2014 con piel en el juego.",lang)}
          </p>
          <a href="https://www.frontera-vp.com" target="_blank" rel="noopener noreferrer"
            style={{display:"inline-block",padding:"14px 40px",border:`2px solid ${C.accLt}`,color:C.accLt,textDecoration:"none",fontSize:13,fontWeight:600,letterSpacing:1.5,textTransform:"uppercase",transition:"all 0.3s"}}
            onMouseEnter={e=>{e.target.style.background=C.accLt;e.target.style.color=C.pri;}}
            onMouseLeave={e=>{e.target.style.background="transparent";e.target.style.color=C.accLt;}}>
            {t("Connect with Frontera","Con\u00e9ctese con Frontera",lang)}
          </a>
          <p style={{fontSize:10,color:"#5a7a6a",marginTop:36}}>frontera-vp.com {"\u00b7"} Lima, Peru {"\u00b7"} {"\u00a9"} 2025 Frontera Venture Partners</p>
        </div>
      </div>
    </div>
    </LangCtx.Provider>
  );
}
