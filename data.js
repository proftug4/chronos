// Older boundary in Ma, then bilingual name. Younger boundaries follow the next row.
export const ranks = ['Éon|Eon', 'Era|Era', 'Período|Period', 'Época|Epoch']
const parse = (s) => s.split('\n').map((row) => [+row.split(' ')[0], row.slice(row.indexOf(' ') + 1)])
export const scale = [
  parse(`4540 Hadeano|Hadean
4031 Arcaico|Archean
2500 Proterozóico|Proterozoic
538.8 Fanerozóico|Phanerozoic`),
  parse(`4031 Eoarcaico|Eoarchean
3600 Paleoarcaico|Paleoarchean
3200 Mesoarcaico|Mesoarchean
2800 Neoarcaico|Neoarchean
2500 Paleoproterozóico|Paleoproterozoic
1600 Mesoproterozóico|Mesoproterozoic
1000 Neoproterozóico|Neoproterozoic
538.8 Paleozóico|Paleozoic
251.902 Mesozóico|Mesozoic
66 Cenozóico|Cenozoic`),
  parse(`2500 Sidérico|Siderian
2300 Riácico|Rhyacian
2050 Orosírico|Orosirian
1800 Estatérico|Statherian
1600 Calímico|Calymmian
1400 Ectásico|Ectasian
1200 Esténico|Stenian
1000 Tónico|Tonian
720 Criogénico|Cryogenian
635 Ediacárico|Ediacaran
538.8 Câmbrico|Cambrian
486.85 Ordovícico|Ordovician
443.1 Silúrico|Silurian
419.62 Devónico|Devonian
358.86 Carbónico|Carboniferous
298.9 Pérmico|Permian
251.902 Triásico|Triassic
201.4 Jurássico|Jurassic
143.1 Cretácico|Cretaceous
66 Paleogénico|Paleogene
23.04 Neogénico|Neogene
2.58 Quaternário|Quaternary`),
  parse(`538.8 Terreneuviano|Terreneuvian
521 Época 2|Epoch 2
506.5 Miaolingiano|Miaolingian
497 Furongiano|Furongian
486.85 Ordovícico inicial|Early Ordovician
471.3 Ordovícico médio|Middle Ordovician
458.2 Ordovícico tardio|Late Ordovician
443.1 Llandovery
432.9 Wenlock
426.7 Ludlow
422.7 Pridoli
419.62 Devónico inicial|Early Devonian
393.47 Devónico médio|Middle Devonian
382.31 Devónico tardio|Late Devonian
358.86 Mississípico inicial|Early Mississippian
346.7 Mississípico médio|Middle Mississippian
330.3 Mississípico tardio|Late Mississippian
323.4 Pensilvânico inicial|Early Pennsylvanian
315.2 Pensilvânico médio|Middle Pennsylvanian
307 Pensilvânico tardio|Late Pennsylvanian
298.9 Cisuraliano|Cisuralian
274.4 Guadalupiano|Guadalupian
259.51 Lopingiano|Lopingian
251.902 Triásico inicial|Early Triassic
246.7 Triásico médio|Middle Triassic
237 Triásico tardio|Late Triassic
201.4 Jurássico inicial|Early Jurassic
174.7 Jurássico médio|Middle Jurassic
161.5 Jurássico tardio|Late Jurassic
143.1 Cretácico inicial|Early Cretaceous
100.5 Cretácico tardio|Late Cretaceous
66 Paleocénico|Paleocene
56 Eocénico|Eocene
33.9 Oligocénico|Oligocene
23.04 Miocénico|Miocene
5.333 Pliocénico|Pliocene
2.58 Plistocénico|Pleistocene
0.0117 Holocénico|Holocene`),
]
export function units(t) {
  return scale.map((rows) => {
    const i = rows.findLastIndex(([age]) => t <= age)
    return i < 0 ? null : { start: rows[i][0], end: rows[i + 1]?.[0] || 0, name: rows[i][1] }
  })
}
export const themes = [
  'Tectónica|Tectonics',
  'Vida|Life',
  'Clima|Climate',
  'Extinções|Extinctions',
  'Humanidade|Humankind',
]
export const events =
  `4540;0;Nasce a Terra|Earth forms;Poeira e rocha em órbita do Sol agregam-se. Os impactos libertam calor e os metais densos afundam-se em direcção ao núcleo.|Orbiting dust and rock accrete. Impacts release heat and dense metals sink towards the core.
4400;0;Vestígios de água|Traces of water;Zircões antigos sugerem que já havia interacção entre água líquida e crosta. A extensão dos oceanos permanece incerta.|Ancient zircons suggest liquid water interacted with crust. The extent of oceans remains uncertain.
3500;1;Vida microbiana|Microbial life;Estruturas laminadas semelhantes a estromatólitos sugerem comunidades microbianas em águas pouco profundas. A origem da vida pode ser anterior.|Layered structures resembling stromatolites suggest shallow-water microbial communities. Life may be older.
2700;1;Luz como energia|Energy from light;Micróbios usam a luz para obter energia. A data em que a fotossíntese começou a libertar oxigénio é controversa.|Microbes harvest energy from light. The date when photosynthesis began releasing oxygen is debated.
2400;2;Grande Oxidação|Great Oxidation;O oxigénio produzido por micróbios começa a acumular-se na atmosfera. Minerais nas rochas guardam sinais desta mudança.|Oxygen produced by microbes begins accumulating in the atmosphere. Minerals preserve traces of this change.
1800;1;Células com núcleo|Cells with nuclei;Fósseis desta fase podem pertencer a eucariontes. As mitocôndrias descendem de bactérias incorporadas por outras células.|Fossils from this interval may be eukaryotic. Mitochondria descend from bacteria incorporated into other cells.
1050;1;Muitas células|Many cells;Algas fósseis revelam organização multicelular. A multicelularidade surgiu de forma independente em várias linhagens.|Fossil algae show multicellular organisation. Multicellularity arose independently in multiple lineages.
1000;0;Rodínia|Rodinia;Vários blocos continentais reúnem-se num supercontinente. A posição relativa de alguns destes blocos continua em discussão.|Continental blocks assemble into a supercontinent. Some of their relative positions remain debated.
700;2;Terra gelada|Frozen Earth;Depósitos glaciares de baixas latitudes sugerem gelo até perto do equador. Não sabemos quanto mar ficou exposto.|Low-latitude glacial deposits suggest ice near the equator. How much ocean remained open is uncertain.
575;1;Jardins de Ediacara|Ediacaran gardens;Organismos de corpo mole deixam impressões nos sedimentos marinhos. Muitos não têm parentes vivos óbvios.|Soft-bodied organisms leave impressions in marine sediments. Many have no obvious living relatives.
530;1;Explosão Câmbrica|Cambrian explosion;Diversificam-se os animais marinhos, incluindo artrópodes e cordados. Conchas e esqueletos enriquecem o registo fóssil.|Marine animals diversify, including arthropods and chordates. Shells and skeletons enrich the fossil record.
470;1;Plantas em terra|Plants on land;Esporos fossilizados sugerem que pequenas plantas já vivem fora de água. A vegetação altera os solos e o ciclo do carbono.|Fossil spores suggest small plants already live on land. Vegetation alters soils and the carbon cycle.
444;3;Crise do Ordovícico|Ordovician crisis;Glaciação e mudanças do nível do mar coincidem com grandes perdas entre os invertebrados marinhos.|Glaciation and changing sea levels coincide with major losses among marine invertebrates.
375;1;Barbatanas e membros|Fins and limbs;Alguns vertebrados de águas pouco profundas apresentam uma combinação de características de peixes e tetrápodes.|Some shallow-water vertebrates combine fish and tetrapod features.
372;3;Crises do Devónico|Devonian crises;Vários episódios de perda de diversidade atingem os recifes. Há sinais de falta de oxigénio nos oceanos.|Repeated losses of diversity affect reefs. There are signs of oxygen depletion in the oceans.
310;1;Florestas pantanosas|Swamp forests;Grandes licófitas dominam florestas equatoriais. Restos vegetais soterrados vão formar camadas de carvão.|Giant lycophytes dominate equatorial forests. Buried plant debris will form coal seams.
300;0;Pangeia|Pangaea;A colisão de grandes continentes ergue montanhas. O vasto oceano Pantalassa rodeia a maior parte das terras reunidas.|Colliding continents raise mountains. The vast Panthalassa Ocean surrounds most of the assembled land.
251.902;3;Extinção do Pérmico|End-Permian extinction;A maior extinção em massa conhecida coincide com vulcanismo na Sibéria, forte aquecimento e perda de oxigénio oceânico.|The largest known mass extinction coincides with Siberian volcanism, severe warming and ocean oxygen loss.
230;1;Primeiros dinossauros|Early dinosaurs;Pequenos dinossauros partilham o território com muitos outros répteis. A linhagem dos mamíferos também se diversifica.|Small dinosaurs share the land with many other reptiles. The mammalian lineage also diversifies.
201.4;3;Fim do Triásico|End of the Triassic;Vulcanismo à escala continental acompanha uma extinção. Dinossauros diversificam-se nos ecossistemas que se seguem.|Continental-scale volcanism accompanies an extinction. Dinosaurs diversify in the ecosystems that follow.
180;0;Abertura do Atlântico|Atlantic opening;A Pangeia fragmenta-se. Nova crosta oceânica cresce entre a América do Norte e África.|Pangaea breaks apart. New oceanic crust grows between North America and Africa.
150;1;Dinossauros com penas|Feathered dinosaurs;Archaeopteryx combina penas de voo com dentes e cauda óssea. As aves são um ramo dos dinossauros terópodes.|Archaeopteryx combines flight feathers with teeth and a bony tail. Birds are a branch of theropod dinosaurs.
125;1;Plantas com flor|Flowering plants;As angiospérmicas tornam-se mais visíveis no registo fóssil e diversificam-se em conjunto com muitos insectos.|Angiosperms become more visible in the fossil record and diversify alongside many insects.
66;3;Impacto de Chicxulub|Chicxulub impact;Um asteróide atinge a actual península do Iucatão. Desaparecem os dinossauros não avianos. As aves sobrevivem.|An asteroid strikes the present-day Yucatán Peninsula. Non-avian dinosaurs vanish. Birds survive.
60;1;Mamíferos em expansão|Mammals diversify;Depois da extinção, vários grupos de mamíferos exploram novos nichos, com grande variedade de tamanhos e dietas.|After the extinction, mammal groups expand into new niches with a wide range of sizes and diets.
56;2;Pulso de calor|A pulse of heat;Uma grande entrada de carbono no sistema oceano-atmosfera acompanha o máximo térmico do Paleocénico–Eocénico.|A large carbon input into the ocean and atmosphere accompanies the Paleocene–Eocene Thermal Maximum.
34;2;Gelo na Antárctida|Antarctic ice;O clima arrefece e uma grande calote de gelo cresce sobre a Antárctida, alterando o nível do mar.|Climate cools and a large ice sheet grows over Antarctica, changing sea level.
7;4;Primeiros hominínios|Early hominins;Fósseis africanos como Sahelanthropus podem estar próximos da divergência entre as linhagens humana e dos chimpanzés.|African fossils such as Sahelanthropus may lie near the divergence of human and chimpanzee lineages.
3.2;4;Lucy;O esqueleto de Australopithecus afarensis mostra adaptações à marcha bípede e características úteis para trepar.|An Australopithecus afarensis skeleton shows adaptations to walking upright and features useful for climbing.
2.58;2;Ciclos glaciares|Glacial cycles;Calotes de gelo avançam e recuam no hemisfério norte. Variações orbitais influenciam a distribuição da energia solar.|Ice sheets advance and retreat in the northern hemisphere. Orbital changes influence the distribution of solar energy.
0.3;4;Homo sapiens;Fósseis africanos documentam as primeiras populações conhecidas da nossa espécie. Outras linhagens humanas coexistem com elas.|African fossils document the earliest known populations of our species. Other human lineages coexist with them.
0.065;4;Dispersão humana|Human dispersal;Uma de várias expansões para fora de África contribui para a ancestralidade de muitas populações actuais.|One of several expansions out of Africa contributes to the ancestry of many populations today.
0.021;2;Máximo glacial|Glacial maximum;Vastas massas de gelo cobrem parte da América do Norte e da Europa. O nível médio do mar está cerca de 120 m abaixo do actual.|Vast ice sheets cover parts of North America and Europe. Mean sea level is about 120 m below present.
0.0117;2;Um clima mais quente|A warmer climate;Começa o actual intervalo interglaciar. O degelo transforma as costas e o nível do mar sobe durante milhares de anos.|The current interglacial begins. Melting ice reshapes coastlines and sea level rises for thousands of years.
0.01;4;Cultivar a terra|Farming the land;Comunidades em várias regiões domesticam plantas e animais em processos independentes, transformando paisagens.|Communities in several regions independently domesticate plants and animals, transforming landscapes.
0;2;Terra actual|Earth today;Vivemos num intervalo quente entre glaciações. A actividade humana está a alterar o clima e a biodiversidade à escala planetária.|We live in a warm interval between glaciations. Human activity is changing climate and biodiversity on a planetary scale.`
    .split('\n')
    .map((s) => {
      const [age, k, title, body] = s.split(';')
      return { age: +age, k: +k, title, body }
    })
