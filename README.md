# Chronos — 4.54 billion years at your fingertips

Atlas interactivo bilingue da história da Terra. Use o cursor para viajar no tempo e o botão da data para escolher uma unidade geológica ou introduzir uma idade em Ma. Arraste o globo, use dois dedos para ampliar, ou use as setas e Enter. Em Comparar, seleccione a data de cada mapa. O gráfico permite escolher um ano e actualizar a cronologia.

## Execução e testes

Sem compilação. Execute `python -m http.server 8042 --bind 127.0.0.1` e abra http://127.0.0.1:8042/ . O armazenamento offline requer HTTPS ou localhost e espaço disponível para cerca de 6 MB. Não há serviços de dados em execução.

* `node scripts/check.mjs` com Node 24 verifica os limites, fichas, mapas, ficheiros e séries.
* `python scripts/test.py` com Playwright e /usr/bin/chromium testa a interface com o servidor local activo. Aceita como argumento um URL terminado em barra.
* `python scripts/test_indicators.py` verifica o acesso aos cinco indicadores pela ficha e pelo botão global, em PT/EN, com rato, teclado, toque e sem rede (servidor local activo; aceita o mesmo argumento URL).
* `python scripts/test_indicator_update.py /caminho/para/versao-anterior` simula a actualização do cache `chronos-3` para `chronos-4` e uma reversão local usando `chronos-5`; usa um servidor próprio. Ambos os testes aceitam `CHROMIUM_PATH` para seleccionar o executável Chromium.
* Publicação estática pela raiz do ramo publicado no GitHub Pages. Após mudar recursos, execute `python scripts/assets.py` e altere a versão em sw.js.

## Dados e método

Consulte o botão de informação para a bibliografia bilingue, métodos, licenças e incertezas em sources.js. data.js contém os limites nominais da carta ICS 2024/12 e 36 marcos aproximados. A escala inicial tem seis secções de igual largura. As ampliações são lineares. A resolução temporal do cursor não representa precisão científica.

* Mapas derivados de C. R. Scotese & N. Wright (2018), [PALEOMAP PaleoDEMs](https://doi.org/10.5281/zenodo.5460860), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Execute `python scripts/maps.py ficheiro.zip` com o [arquivo NetCDF de 1°](https://www.earthbyte.org/paleodem-resource-scotese-and-wright-2018/), numpy, scipy, h5py e Pillow. Reamostragem bilinear, textura sintética, cor hipsométrica, relevo sombreado e compressão WebP. Seis ilustrações pré-câmbricas sem georreferenciação científica e nuvens decorativas geradas pelo mesmo programa. A projecção ortográfica é calculada em globe.js.
* maps/0.jpg — NASA Earth Observatory, Reto Stöckli, [Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/), Agosto de 2004, com batimetria. Dados públicos NASA. Não representa as linhas de costa glaciares.
* scripts/climate.py lê cópias locais intituladas temp ([NASA](https://data.giss.nasa.gov/gistemp/tabledata_v4/GLB.Ts+dSST.csv)), mlo ([NOAA](https://raw.githubusercontent.com/datasets/co2-ppm/master/data/co2-mm-mlo.csv)) e alt ([NOAA](https://raw.githubusercontent.com/datasets/sea-level-rise/master/data/satellite-gmsl-annual.csv)). O ficheiro climate.json guarda ano, anomalia térmica em °C, CO₂ em ppm e variação do nível do mar em mm relativamente a 1993. null indica ausência ou ano incompleto. Os fornecedores podem rever as séries. Versão fechada em 2024.
* O mesmo programa lê phanda ([Judd et al., 2024, PhanDA](https://github.com/EJJudd/PhanDA/blob/main/5_Outputs/PhanDA_GMSTandCO2_percentiles.csv), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). phanda.json contém limites e centro em Ma e os percentis 5, 50 e 95 de temperatura global e CO₂ em cada intervalo, arredondados às décimas. Mantêm-se os limites originais do estudo mesmo quando diferem da carta ICS.
