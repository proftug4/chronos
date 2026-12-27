export function sources(tr) {
  const link = (url, name) =>
    '<li><a target="_blank" rel="noopener" href="https://' + url + '">' + name + '</a></li>'
  return (
    '<div class="tag">Chronos · 4.54 billion years at your fingertips</div><p>' +
    tr(
      'Em Ma, os valores crescem para o passado. A vista geral dá o mesmo espaço a seis intervalos de duração desigual. Use a lupa ou escolha um intervalo para uma escala linear. Os limites exactos no cursor pertencem à unidade mais recente.|Ma values increase into the past. The overview gives equal space to six unequal durations. Zoom or select a range for a linear scale. Exact boundaries belong to the younger unit.',
    ) +
    '</p><h3>' +
    tr('Tempo e vida|Time and life') +
    '</h3><p>' +
    tr(
      'Limites nominais da ICS, edição de Dezembro de 2024. A viagem começa na idade estimada da Terra (4540 ± 50 Ma), dentro do Hadeano. Datas de acontecimentos são referências aproximadas, por vezes para processos longos ou controversos. O resumo recorda o último marco atingido. Síntese original de factos, sem reprodução de textos ou tabelas.|Nominal ICS boundaries, December 2024 edition. The journey begins at Earth’s estimated age (4540 ± 50 Ma), within the Hadean. Event dates are approximate anchors, sometimes for long or debated processes. The summary recalls the most recent milestone reached. Original synthesis of facts without reproduction of source text or tables.',
    ) +
    '</p><ul>' +
    link(
      'stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf',
      'ICS · Cohen et al. (2013, v2024/12)',
    ) +
    link('pubs.usgs.gov/gip/geotime/age.html', 'USGS · Age of the Earth') +
    link('www.nps.gov/subjects/geology/time-scale.htm', 'NPS · Geologic Time Scale') +
    link('doi.org/10.1038/nature13068', 'Lyons et al. (2014) · Oxygen') +
    link('doi.org/10.1126/sciadv.1600983', 'Hoffman et al. (2017) · Snowball Earth') +
    link('doi.org/10.1126/science.215.4539.1501', 'Raup & Sepkoski (1982) · Mass extinctions') +
    link(
      'humanorigins.si.edu/evidence/human-fossils/species/homo-sapiens',
      'Smithsonian · Homo sapiens',
    ) +
    link(
      'www.ipcc.ch/report/ar6/wg1/chapter/chapter-2/',
      'IPCC AR6 (2021) · Changing state of the climate',
    ) +
    '</ul><h3>' +
    tr('Cartografia|Maps') +
    '</h3><p>' +
    tr(
      'Até 540 Ma usamos a grelha mais próxima, com passos de cerca de 5 Ma e resolução de 1°. Relevo, cores, textura e nuvens são estilizados. Os verdes indicam terras baixas, sem inferir vegetação. Não há simulação do movimento das placas. A imagem moderna substitui a grelha de 0 Ma, também em datas glaciares recentes. Antes de 540 Ma, seis ilustrações procedimentais não localizam continentes reais. O gelo criogénico representa um cenário extremo.|Through 540 Ma we use the nearest grid, roughly every 5 Ma at 1° resolution. Relief, colour, texture and clouds are stylised. Green indicates lowlands without implying vegetation. Plate motion is not simulated. Modern imagery replaces the 0 Ma grid, including for recent glacial dates. Beyond 540 Ma six procedural illustrations do not locate actual continents. Cryogenian ice depicts an extreme scenario.',
    ) +
    '</p><ul>' +
    link('doi.org/10.5281/zenodo.5460860', 'C. R. Scotese & N. Wright (2018) · PALEOMAP PaleoDEMs') +
    link('www.earthbyte.org/paleodem-resource-scotese-and-wright-2018/', 'EarthByte · NetCDF') +
    link('creativecommons.org/licenses/by/4.0/', 'CC BY 4.0 · PALEOMAP') +
    link(
      'science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/',
      'NASA Earth Observatory · Reto Stöckli, Blue Marble Next Generation (08/2004)',
    ) +
    '</ul><h3>' +
    tr('Observações e direitos|Observations and rights') +
    '</h3><p>' +
    tr(
      'NASA e NOAA, dados públicos federais dos EUA. Médias anuais até 2024, sem extrapolação, arredondadas e sujeitas a revisão. CO₂ local medido em Mauna Loa, com substituições da série NOAA. Altimetria entre 66° S e 66° N. As curvas instrumentais não incluem bandas de incerteza. Consulta das fontes em 27/12/2026. Só as ligações bibliográficas exigem rede após a instalação offline.|NASA and NOAA, US federal public data. Annual averages through 2024, without extrapolation, rounded and subject to revision. Local CO₂ at Mauna Loa including substitutions in the NOAA record. Altimetry between 66° S and 66° N. Instrumental curves omit uncertainty bands. Sources accessed 27 December 2026. Only reference links require a network after offline installation.',
    ) +
    '</p><ul>' +
    link(
      'github.com/EJJudd/PhanDA/blob/main/5_Outputs/PhanDA_GMSTandCO2_percentiles.csv',
      'Judd et al. (2024) · PhanDA · ' +
        tr(
          '85 intervalos originais, percentis seleccionados e arredondados|85 original intervals, selected and rounded percentiles',
        ),
    ) +
    link('creativecommons.org/licenses/by/4.0/', 'PhanDA · CC BY 4.0') +
    link('data.giss.nasa.gov/gistemp/', 'NASA GISS · GISTEMP v4, LOTI') +
    link('gml.noaa.gov/ccgg/trends/', 'NOAA GML · Lan, Tans & Thoning') +
    link('github.com/datasets/co2-ppm', 'DataHub · NOAA CO₂') +
    link('www.star.nesdis.noaa.gov/socd/lsa/SeaLevelRise/', 'NOAA Laboratory for Satellite Altimetry') +
    link('github.com/datasets/sea-level-rise', 'DataHub · NOAA GMSL') +
    '</ul>'
  )
}
