# Regional flag artwork: sources and licenses

`data/subflags/<A3>.json` are generated, normalized and optimized bundles loaded lazily per country alongside `data/states/<A3>.json`, so the static app and state-flag quizzes work offline after a country is visited. The builder removes XML/editor metadata, prefixes SVG IDs, SVGO-optimizes artwork that stays small enough, and rasterizes larger artwork to WebP; the flag designs themselves retain their source license.

## Source repositories

- **United States, Australia, Canada, and most Mexican state/province flags:** [hayleox/flags](https://github.com/hayleox/flags), under `svg/<country>/<ISO-3166-2-subdivision>.svg`. The repository states that most flags are public domain reproductions from Wikimedia Commons. Its [`SPECIAL_LICENSES.csv`](https://github.com/hayleox/flags/blob/master/SPECIAL_LICENSES.csv) identifies exceptions; the city-flag entries in that list are not bundled here.
- **Russian federal subjects:** [russian-flags/regions](https://github.com/russian-flags/regions), under `assets/<region-code>/index.svg`. The package explicitly says the artwork keeps its original licenses; consult the upstream SVG/file source before reuse.
- **Brazilian states and the remaining Mexican flags:** individual Wikimedia Commons files listed below. Each file page is the authority for its author and license; review it before redistribution.

## Wikimedia Commons files bundled directly

| Subdivision code | Commons file |
| --- | --- |
| BR-RS | [Bandeira do Rio Grande do Sul](https://commons.wikimedia.org/wiki/File:Bandeira_do_Rio_Grande_do_Sul.svg) |
| BR-RR | [Bandeira de Roraima](https://commons.wikimedia.org/wiki/File:Bandeira_de_Roraima.svg) |
| BR-PA | [Bandeira do Pará](https://commons.wikimedia.org/wiki/File:Bandeira_do_Par%C3%A1.svg) |
| BR-AC | [Bandeira do Acre](https://commons.wikimedia.org/wiki/File:Bandeira_do_Acre.svg) |
| BR-AP | [Bandeira do Amapá](https://commons.wikimedia.org/wiki/File:Bandeira_do_Amap%C3%A1.svg) |
| BR-MS | [Bandeira de Mato Grosso do Sul](https://commons.wikimedia.org/wiki/File:Bandeira_de_Mato_Grosso_do_Sul.svg) |
| BR-PR | [Bandeira do Paraná](https://commons.wikimedia.org/wiki/File:Bandeira_do_Paran%C3%A1.svg) |
| BR-SC | [Bandeira de Santa Catarina](https://commons.wikimedia.org/wiki/File:Bandeira_de_Santa_Catarina.svg) |
| BR-AM | [Bandeira do Amazonas](https://commons.wikimedia.org/wiki/File:Bandeira_do_Amazonas.svg) |
| BR-RO | [Bandeira de Rondônia](https://commons.wikimedia.org/wiki/File:Bandeira_de_Rond%C3%B4nia.svg) |
| BR-MT | [Bandeira de Mato Grosso](https://commons.wikimedia.org/wiki/File:Bandeira_de_Mato_Grosso.svg) |
| BR-MA | [Bandeira do Maranhão](https://commons.wikimedia.org/wiki/File:Bandeira_do_Maranh%C3%A3o.svg) |
| BR-PI | [Bandeira do Piauí](https://commons.wikimedia.org/wiki/File:Bandeira_do_Piau%C3%AD.svg) |
| BR-CE | [Bandeira do Ceará](https://commons.wikimedia.org/wiki/File:Bandeira_do_Cear%C3%A1.svg) |
| BR-RN | [Bandeira do Rio Grande do Norte](https://commons.wikimedia.org/wiki/File:Bandeira_do_Rio_Grande_do_Norte.svg) |
| BR-PB | [Bandeira da Paraíba](https://commons.wikimedia.org/wiki/File:Bandeira_da_Para%C3%ADba.svg) |
| BR-PE | [Bandeira de Pernambuco](https://commons.wikimedia.org/wiki/File:Bandeira_de_Pernambuco.svg) |
| BR-AL | [Bandeira de Alagoas](https://commons.wikimedia.org/wiki/File:Bandeira_de_Alagoas.svg) |
| BR-SE | [Bandeira de Sergipe](https://commons.wikimedia.org/wiki/File:Bandeira_de_Sergipe.svg) |
| BR-BA | [Bandeira da Bahia](https://commons.wikimedia.org/wiki/File:Bandeira_da_Bahia.svg) |
| BR-ES | [Bandeira do Espírito Santo](https://commons.wikimedia.org/wiki/File:Bandeira_do_Esp%C3%ADrito_Santo.svg) |
| BR-RJ | [Bandeira do estado do Rio de Janeiro](https://commons.wikimedia.org/wiki/File:Bandeira_do_estado_do_Rio_de_Janeiro.svg) |
| BR-SP | [Bandeira do estado de São Paulo](https://commons.wikimedia.org/wiki/File:Bandeira_do_estado_de_S%C3%A3o_Paulo.svg) |
| BR-GO | [Flag of Goiás](https://commons.wikimedia.org/wiki/File:Flag_of_Goi%C3%A1s.svg) |
| BR-DF | [Bandeira do Distrito Federal (Brasil)](https://commons.wikimedia.org/wiki/File:Bandeira_do_Distrito_Federal_(Brasil).svg) |
| BR-MG | [Bandeira de Minas Gerais](https://commons.wikimedia.org/wiki/File:Bandeira_de_Minas_Gerais.svg) |
| BR-TO | [Bandeira do Tocantins](https://commons.wikimedia.org/wiki/File:Bandeira_do_Tocantins.svg) |
| MX-BCN | [Flag of Baja California](https://commons.wikimedia.org/wiki/File:Flag_of_Baja_California.svg) |
| MX-CAM | [Flag of Campeche](https://commons.wikimedia.org/wiki/File:Flag_of_Campeche.svg) |
| MX-HID | [Flag of Hidalgo](https://commons.wikimedia.org/wiki/File:Flag_of_Hidalgo.svg) |
| MX-MIC | [Flag of Michoacan](https://commons.wikimedia.org/wiki/File:Flag_of_Michoacan.svg) |
| MX-NLE | [Flag of Nuevo Leon](https://commons.wikimedia.org/wiki/File:Flag_of_Nuevo_Leon.svg) |
| MX-QUE | [Flag of Queretaro](https://commons.wikimedia.org/wiki/File:Flag_of_Queretaro.svg) |
| MX-SLP | [Flag of San Luis Potosi](https://commons.wikimedia.org/wiki/File:Flag_of_San_Luis_Potosi.svg) |
| MX-TLA | [Flag of Tlaxcala](https://commons.wikimedia.org/wiki/File:Flag_of_Tlaxcala.svg) |
| MX-VER | [Flag of Veracruz](https://commons.wikimedia.org/wiki/File:Flag_of_Veracruz.svg) |
| MX-YUC | [Flag of Yucatan](https://commons.wikimedia.org/wiki/File:Flag_of_Yucatan.svg) |

## Additional global sources

- **ISO 3166-2 subdivision flags for the Americas and Europe (plus legacy Australia):** [amckenna41/iso3166-flags](https://github.com/amckenna41/iso3166-flags), under `iso3166-2-flags/<country>/<code>.(svg|png|jpg|jpeg)`. The repository compiles flags from Wikimedia Commons and other public sources; each upstream file page remains the authority for authorship and license.
- **Wikidata / Wikimedia Commons fallback:** items with a flag image (`P41`) and Wikimedia Commons files (`Special:FilePath`), for subdivisions not present in the ISO repository.

The per-subdivision source mapping is stored in `scripts/sources/subflags.json`; `scripts/build-subflags.js` builds the country bundles and `npm run build:subflags` rebuilds them.
