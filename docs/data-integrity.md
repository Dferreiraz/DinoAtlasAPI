# 🧬 Integridade dos Dados

Este documento registra as correções de integridade aplicadas à base JSON da
DinoAtlas API (AUDIT-006), as pendências que permanecem e a **allowlist**
exata usada pelos testes automatizados.

A allowlist executável fica em
[`tests/data/integrity-allowlist.js`](../tests/data/integrity-allowlist.js) e é
validada por [`tests/data/integrity.test.js`](../tests/data/integrity.test.js).

---

## Regras adotadas

- IDs existentes **não são renumerados**.
- Nenhuma formação, época, clado ou família fictícia é criada.
- Nenhuma família legada é removida.
- Novos registros de formação usam IDs reais de catálogo e correspondem a
  formações geológicas existentes, com país e período compatíveis.
- Uma pendência só pode ser ignorada se estiver listada explicitamente na
  allowlist, com o motivo correspondente.
- O teste de integridade falha se uma entrada da allowlist deixar de
  corresponder a uma violação real (entrada obsoleta) ou se surgir qualquer
  violação não listada.
- A taxonomia é validada semanticamente: classificação → clados permitidos,
  família → clado esperado e dinossauro → `familyId`/`cladeId` coerentes.

---

## Correções aplicadas

### 1. Épocas compatíveis com o período

Foram adicionadas duas épocas com nomes estratigráficos reais, sem alterar as
épocas existentes:

| ID | Época              | periodId | Período associado |
| -- | ------------------ | -------- | ----------------- |
| 4  | Triássico Superior | 1        | Triássico         |
| 5  | Jurássico Inferior | 2        | Jurássico         |

### 2. Dinossauros remapeados

Nove registros que apontavam para épocas de períodos diferentes foram
corrigidos. Os IDs públicos foram preservados.

| ID  | Dinossauro      | periodId final | epochId final |
| --- | --------------- | -------------- | ------------- |
| 19  | Plateosaurus    | 1              | 4             |
| 20  | Coelophysis     | 1              | 4             |
| 35  | Dilophosaurus   | 2              | 5             |
| 44  | Cryolophosaurus | 2              | 5             |
| 67  | Eoraptor        | 1              | 4             |
| 73  | Herrerasaurus   | 1              | 4             |
| 79  | Lufengosaurus   | 2              | 5             |
| 88  | Panphagia       | 1              | 4             |
| 98  | Staurikosaurus  | 1              | 4             |

Resultado: **0 incompatibilidades** entre `periodId` do dinossauro e
`periodId` da época.

Além disso, o registro 96 Scelidosaurus teve o `epochId` corrigido de `2`
(Jurássico Superior) para `5` (Jurássico Inferior), coerente com a Formação
Charmouth Mudstone (Jurássico Inferior) e com a própria descrição do registro;
o `periodId` permaneceu `2` (Jurássico).

#### Critério e fontes

As épocas `4` e `5` utilizam nomenclatura cronoestratigráfica padrão
(Triássico Superior e Jurássico Inferior). Os vínculos foram definidos pela
idade geológica amplamente aceita para cada táxon e conferidos com o campo
`sources` já existente em cada registro, que referencia instituições
científicas e, na maioria dos casos, a **Paleobiology Database**.

### 3. Taxonomia: classificação, clados e famílias

A revisão corrigiu **73 `cladeId`** e **11 `classificationId`** em
`dinosaurs.json`, além do `cladeId` das famílias em `families.json`. Os 11
`classificationId` corrigidos são os marginocéfalos (10 Ceratopsidae + 1
Pachycephalosauridae), que estavam como `2` (Sauropodomorpha) e passaram para
`3` (Ornithischia). Nenhum `familyId` de dinossauro foi reatribuído nesta
etapa.

#### Clados cadastrados (8)

Foram acrescentados três clados reais para acomodar famílias que não podem ser
colocadas corretamente em Coelurosauria, Macronaria ou outro clado já
existente:

| ID | Clado            | Situação | Famílias associadas |
| -- | ---------------- | -------- | ------------------- |
| 1  | Coelurosauria    | existente | Tyrannosauridae, Dromaeosauridae, Therizinosauridae |
| 2  | Marginocephalia  | existente | Ceratopsidae, Pachycephalosauridae |
| 3  | Thyreophora      | existente | Stegosauridae, Ankylosauridae |
| 4  | Macronaria       | existente | Brachiosauridae, Titanosauria |
| 5  | Ornithopoda      | existente | Hadrosauridae, Iguanodontidae |
| 6  | Tetanurae        | adicionado | Spinosauridae, Allosauridae, Carcharodontosauridae |
| 7  | Ceratosauria     | adicionado | Abelisauridae |
| 8  | Diplodocoidea    | adicionado | Diplodocidae |

Coelurosauria é um subclado de Tetanurae; na base, as famílias de
coelurossauros usam o clado mais específico (`1`) e as famílias tetanuras
não-coelurossauras usam `6`. Diplodocoidea é o grupo irmão de Macronaria
dentro de Neosauropoda, por isso Diplodocidae usa `8` e não `4`.

Matriz validada em teste (`classificationId` → `cladeId` permitido):

| classificationId | Classificação     | Clados permitidos |
| ---------------- | ----------------- | ----------------- |
| 1                | Theropoda         | 1 Coelurosauria, 6 Tetanurae, 7 Ceratosauria |
| 2                | Sauropodomorpha   | 4 Macronaria, 8 Diplodocoidea |
| 3                | Ornithischia      | 2 Marginocephalia, 3 Thyreophora, 5 Ornithopoda |

Resultado: **0 inconsistências** entre `classificationId`, `cladeId` e a
família do dinossauro. Todos os 8 clados são utilizados por pelo menos um
dinossauro. Distribuição final de `cladeId`:

| Clade | Dinossauros |
| ----- | ----------- |
| 1 Coelurosauria | 27 |
| 2 Marginocephalia | 11 |
| 3 Thyreophora | 10 |
| 4 Macronaria | 7 |
| 5 Ornithopoda | 15 |
| 6 Tetanurae | 18 |
| 7 Ceratosauria | 4 |
| 8 Diplodocoidea | 8 |

#### `cladeId` das famílias

Todas as 25 famílias (as 16 canônicas/únicas e as 9 duplicatas legadas) agora
possuem `cladeId` explícito e coerente com a descrição taxonômica:

| Família              | IDs (legado, canônico) | cladeId |
| -------------------- | ---------------------- | ------- |
| Tyrannosauridae      | 1                      | 1 Coelurosauria |
| Ceratopsidae         | 2, 13                  | 2 Marginocephalia |
| Stegosauridae        | 3, 14                  | 3 Thyreophora |
| Brachiosauridae      | 4, 12                  | 4 Macronaria |
| Dromaeosauridae      | 5, 15                  | 1 Coelurosauria |
| Spinosauridae        | 6, 11                  | 6 Tetanurae |
| Allosauridae         | 7, 16                  | 6 Tetanurae |
| Ankylosauridae       | 8, 23                  | 3 Thyreophora |
| Diplodocidae         | 9, 19                  | 8 Diplodocoidea |
| Hadrosauridae        | 10, 21                 | 5 Ornithopoda |
| Abelisauridae        | 17                     | 7 Ceratosauria |
| Carcharodontosauridae | 18                    | 6 Tetanurae |
| Titanosauria         | 20                     | 4 Macronaria |
| Iguanodontidae       | 22                     | 5 Ornithopoda |
| Pachycephalosauridae | 24                     | 2 Marginocephalia |
| Therizinosauridae    | 25                     | 1 Coelurosauria |

#### Decisão sobre as famílias legadas 2–10

Os IDs legados `2` a `10` **permanecem na base** por compatibilidade com os
IDs públicos já existentes. Eles não são referenciados por nenhum dinossauro,
não foram removidos nem renumerados e agora possuem o mesmo `cladeId` da
família canônica correspondente. Os 9 nomes duplicados continuam registrados
explicitamente na allowlist (`DUPLICATE_FAMILY_NAMES`) e em
`LEGACY_FAMILY_IDS`.

### 4. Associações de formação (42 → 0)

As 42 exceções de formação da allowlist foram resolvidas com base em fonte
estratigráfica externa e verificadas contra o país e o período de cada
formação:

- **29 referências órfãs** de formação → todas apontam agora para formações
  reais existentes em `formations.json`;
- **9 divergências formação × período** → todas corrigidas;
- **4 divergências formação × país** → todas corrigidas;
- **30 novas formações reais** foram adicionadas (`formations.json`: 16 → 46
  registros, IDs 1–46 sem lacunas), sem criar formações fictícias;
- **7 registros** tiveram `countryId` ajustado para refletir o país real de
  descoberta (incluindo o acréscimo do Egito para Carcharodontosaurus, que
  mantém Marrocos e Argélia).

As listas `ORPHAN_FORMATION_REFERENCES`, `FORMATION_PERIOD_MISMATCHES` e
`FORMATION_COUNTRY_MISMATCHES` da allowlist estão **vazias**. Resultado:
**0 pendências de formação**.

#### Novas formações adicionadas

| ID | Formação | País | Período | Dinossauros associados |
| -- | -------- | ---- | ------- | ---------------------- |
| 7  | Formação Candeleros | Argentina | Cretáceo | 12 Giganotosaurus |
| 8  | Formação Sainte-Barbe Clays | Bélgica | Cretáceo | 14 Iguanodon |
| 12 | Formação La Amarga | Argentina | Cretáceo | 18 Amargasaurus |
| 14 | Formação Chinle | Estados Unidos | Triássico | 20 Coelophysis |
| 15 | Formação Solnhofen | Alemanha | Jurássico | 21 Archaeopteryx |
| 16 | Formação Nemegt | Mongólia | Cretáceo | 23 Gallimimus, 33 Therizinosaurus, 34 Deinocheirus, 99 Tarbosaurus |
| 19 | Formação Iren Dabasu | China | Cretáceo | 71 Gigantoraptor |
| 22 | Formação Mackunda | Austrália | Cretáceo | 43 Muttaburrasaurus |
| 23 | Formação Hanson | Antártida | Jurássico | 44 Cryolophosaurus |
| 24 | Formação Yixian | China | Cretáceo | 55 Beipiaosaurus, 75 Incisivosaurus |
| 27 | Formação Jingangkou | China | Cretáceo | 50 Tsintaosaurus |
| 28 | Formação Huincul | Argentina | Cretáceo | 13 Argentinosaurus |
| 29 | Formação Cerro Fortaleza | Argentina | Cretáceo | 63 Dreadnoughtus |
| 30 | Formação Portezuelo | Argentina | Cretáceo | 81 Megaraptor |
| 31 | Formação Cerro Barcino | Argentina | Cretáceo | 89 Patagotitan |
| 32 | Formação Kimmeridge Clay | Reino Unido | Jurássico | 60 Dacentrurus |
| 33 | Formação Oxford Clay | Reino Unido | Jurássico | 68 Eustreptospondylus |
| 34 | Formação Charmouth Mudstone | Reino Unido | Jurássico | 96 Scelidosaurus |
| 35 | Formação Fruitland | Estados Unidos | Cretáceo | 47 Pentaceratops |
| 36 | Formação Two Medicine | Estados Unidos | Cretáceo | 54 Bambiraptor |
| 37 | Formação Ischigualasto | Argentina | Triássico | 67 Eoraptor, 73 Herrerasaurus, 88 Panphagia |
| 38 | Formação Lufeng | China | Jurássico | 79 Lufengosaurus |
| 39 | Formação Shishugou | China | Jurássico | 82 Monolophosaurus |
| 40 | Formação Shaximiao | China | Jurássico | 86 Omeisaurus |
| 41 | Formação Santa Maria | Brasil | Triássico | 98 Staurikosaurus |
| 42 | Formação Eumeralla | Austrália | Cretáceo | 78 Leaellynasaura |
| 43 | Formação Snow Hill Island | Antártida | Cretáceo | 53 Antarctopelta |
| 44 | Formação Jiufotang | China | Cretáceo | 45 Microraptor |
| 45 | Formação Hongtuya | China | Cretáceo | 97 Shantungosaurus |
| 46 | Formação Painten | Alemanha | Jurássico | 22 Compsognathus |

Duas associações órfãs foram redirecionadas para formações já existentes:
24 Oviraptor → 3 Formação Djadokhta e 74 Hypsilophodon → 11 Formação Wessex.

#### Reatribuições de formação nos dinossauros

| Dinossauro | Formação anterior | Formação final | Caso |
| ---------- | ----------------- | -------------- | ---- |
| 12 Giganotosaurus | 7 (órfã) | 7 Formação Candeleros | órfã |
| 13 Argentinosaurus | 7 (órfã) | 28 Formação Huincul | órfã |
| 63 Dreadnoughtus | 7 (órfã) | 29 Formação Cerro Fortaleza | órfã |
| 81 Megaraptor | 7 (órfã) | 30 Formação Portezuelo | órfã |
| 89 Patagotitan | 7 (órfã) | 31 Formação Cerro Barcino | órfã |
| 14 Iguanodon | 8 (órfã) | 8 Formação Sainte-Barbe Clays | órfã |
| 60 Dacentrurus | 8 (órfã) | 32 Formação Kimmeridge Clay | órfã |
| 68 Eustreptospondylus | 8 (órfã) | 33 Formação Oxford Clay | órfã |
| 74 Hypsilophodon | 8 (órfã) | 11 Formação Wessex | órfã |
| 96 Scelidosaurus | 8 (órfã) | 34 Formação Charmouth Mudstone | órfã |
| 18 Amargasaurus | 12 (órfã) | 12 Formação La Amarga | órfã |
| 20 Coelophysis | 14 (órfã) | 14 Formação Chinle | órfã |
| 21 Archaeopteryx | 15 (órfã) | 15 Formação Solnhofen | órfã |
| 22 Compsognathus | 15 (órfã) | 46 Formação Painten | órfã |
| 23 Gallimimus | 16 (órfã) | 16 Formação Nemegt | órfã |
| 24 Oviraptor | 16 (órfã) | 3 Formação Djadokhta | órfã |
| 71 Gigantoraptor | 16 (órfã) | 19 Formação Iren Dabasu | órfã |
| 99 Tarbosaurus | 16 (órfã) | 16 Formação Nemegt | órfã |
| 33 Therizinosaurus | 19 (órfã) | 16 Formação Nemegt | órfã |
| 34 Deinocheirus | 19 (órfã) | 16 Formação Nemegt | órfã |
| 43 Muttaburrasaurus | 22 (órfã) | 22 Formação Mackunda | órfã |
| 78 Leaellynasaura | 22 (órfã) | 42 Formação Eumeralla | órfã |
| 44 Cryolophosaurus | 23 (órfã) | 23 Formação Hanson | órfã |
| 53 Antarctopelta | 23 (órfã) | 43 Formação Snow Hill Island | órfã |
| 45 Microraptor | 24 (órfã) | 44 Formação Jiufotang | órfã |
| 55 Beipiaosaurus | 24 (órfã) | 24 Formação Yixian | órfã |
| 75 Incisivosaurus | 24 (órfã) | 24 Formação Yixian | órfã |
| 50 Tsintaosaurus | 27 (órfã) | 27 Formação Jingangkou | órfã |
| 97 Shantungosaurus | 27 (órfã) | 45 Formação Hongtuya | órfã |
| 47 Pentaceratops | 2 Formação Morrison | 35 Formação Fruitland | período |
| 54 Bambiraptor | 2 Formação Morrison | 36 Formação Two Medicine | período |
| 67 Eoraptor | 6 Formação Anacleto | 37 Formação Ischigualasto | período |
| 73 Herrerasaurus | 6 Formação Anacleto | 37 Formação Ischigualasto | período |
| 79 Lufengosaurus | 3 Formação Djadokhta | 38 Formação Lufeng | período e país |
| 82 Monolophosaurus | 3 Formação Djadokhta | 39 Formação Shishugou | período e país |
| 86 Omeisaurus | 3 Formação Djadokhta | 40 Formação Shaximiao | período e país |
| 88 Panphagia | 6 Formação Anacleto | 37 Formação Ischigualasto | período |
| 98 Staurikosaurus | 25 Formação Romualdo | 41 Formação Santa Maria | período |

#### Ajustes de `countryId`

| Dinossauro | `countryId` anterior | `countryId` final | Justificativa |
| ---------- | -------------------- | ----------------- | ------------- |
| 23 Gallimimus | `[3]` China | `[2]` Mongólia | Fósseis procedem da Formação Nemegt, Mongólia |
| 24 Oviraptor | `[3]` China | `[2]` Mongólia | Fósseis procedem da Formação Djadokhta, Mongólia |
| 33 Therizinosaurus | `[3, 10]` China, Rússia | `[2]` Mongólia | Fósseis procedem da Formação Nemegt, Mongólia |
| 34 Deinocheirus | `[3]` China | `[2]` Mongólia | Fósseis procedem da Formação Nemegt, Mongólia |
| 38 Carcharodontosaurus | `[12, 13]` Marrocos, Argélia | `[4, 12, 13]` Egito, Marrocos, Argélia | O registro usa a Formação Bahariya (Egito); o Egito foi incluído sem remover os demais países de ocorrência |
| 45 Microraptor | `[10]` Rússia | `[3]` China | Fósseis procedem da Formação Jiufotang, China |
| 50 Tsintaosaurus | `[10]` Rússia | `[3]` China | Fósseis procedem da Formação Jingangkou, China |

Os registros 79 Lufengosaurus, 82 Monolophosaurus e 86 Omeisaurus já
possuíam `countryId: [3]` (China); a correção da formação para Lufeng,
Shishugou e Shaximiao eliminou a divergência formação × país sem alterar o
país do registro.

#### Critério e fontes das formações

As associações foram conferidas em fontes paleontológicas externas reais:
registros de ocorrência do **Paleobiology Database** (formação, país e
intervalo estratigráfico) e páginas da **Wikipédia em inglês** dos táxons e
das formações, consultadas em 2026-12-25. Nenhuma formação, referência
bibliográfica ou URL foi inventada; os registros novos em `formations.json`
contêm apenas dados factuais de país, período e descrição. Quando o táxon
possui mais de uma formação ou país de ocorrência, foi usada a localidade
tipo/principal documentada e preservado o país de descoberta no registro.

### 5. Semântica de `countryId`

`countryId` representa o(s) país(es) onde o fóssil foi descoberto.

---

## Pendências documentadas

### 1. Associações de formação (0)

Não há pendências de formação. As listas de referências órfãs, divergências
formação × período e divergências formação × país estão vazias na allowlist e
os testes garantem que qualquer nova violação falhe imediatamente.

### 2. Nomes de famílias duplicados (9)

| Nome             | IDs       | Situação |
| ---------------- | --------- | -------- |
| Ceratopsidae     | 2, 13     | ID 2 legado sem uso; ID 13 canônico; mesmo `cladeId` |
| Stegosauridae    | 3, 14     | ID 3 legado sem uso; ID 14 canônico; mesmo `cladeId` |
| Brachiosauridae  | 4, 12     | ID 4 legado sem uso; ID 12 canônico; mesmo `cladeId` |
| Dromaeosauridae  | 5, 15     | ID 5 legado sem uso; ID 15 canônico; mesmo `cladeId` |
| Spinosauridae    | 6, 11     | ID 6 legado sem uso; ID 11 canônico; mesmo `cladeId` |
| Allosauridae     | 7, 16     | ID 7 legado sem uso; ID 16 canônico; mesmo `cladeId` |
| Ankylosauridae   | 8, 23     | ID 8 legado sem uso; ID 23 canônico; mesmo `cladeId` |
| Diplodocidae     | 9, 19     | ID 9 legado sem uso; ID 19 canônico; mesmo `cladeId` |
| Hadrosauridae    | 10, 21    | ID 10 legado sem uso; ID 21 canônico; mesmo `cladeId` |

Os IDs legados (`2` a `10`) permanecem na base por compatibilidade, não são
referenciados por nenhum dinossauro e não foram removidos nem renumerados.

---

## Verificações automatizadas

O comando:

```bash
npm run test:data
```

verifica, entre outros pontos:

- IDs únicos e tipos corretos;
- existência de todas as referências escalares e de `countryId`;
- reciprocidade entre dinossauros, descobertas e imagens;
- compatibilidade entre época e período;
- coerência entre continente do dinossauro e continente dos países;
- matriz classificação → clados permitidos;
- `cladeId` presente e coerente em todas as famílias;
- coerência entre `dinosaurs.familyId`, `families.cladeId`,
  `dinosaurs.cladeId` e `dinosaurs.classificationId`;
- uso efetivo de todos os clados cadastrados;
- correspondência exata entre violações reais e entradas da allowlist;
- ausência de entradas obsoletas na allowlist.

---

## Limitações

- As atribuições de `familyId` existentes foram preservadas; esta etapa
  corrige `classificationId`, `cladeId` e a coerência entre dinossauro,
  família e clado, sem reatribuir famílias científicas.
- As fontes gerais de cada dinossauro continuam disponíveis no campo `sources`
  de `server/database/dinosaurs.json`.
- Não foram criadas formações fictícias, nem removidos ou renumerados IDs
  públicos existentes.
