/** Values per 100 g, in hundredths. USDA salt is sodium × 2.5.
 * Each comment identifies the source; null means that nutrient was not reported.
 */
export const foodProductExtraNutrients: Record<
  string,
  {
    saturatedFatPer100gHundredths: number | null;
    saltPer100gHundredths: number | null;
    fiberPer100gHundredths: number | null;
  }
> = {
  // Representative WPC 75: https://home.biedronka.pl/go-active-odzywka-bialkowa-koncentrat-bialek-go-active-bialko-smak-ciasteczkowy-700-g-000000000000593895.html
  'wpc-75-whey-protein-powder': {
    saturatedFatPer100gHundredths: 310,
    saltPer100gHundredths: 32,
    fiberPer100gHundredths: null,
  },
  // https://www.eurial.pl/produkty/papouis-halloumi-plastry-250g/
  'halloumi-cheese': {
    saturatedFatPer100gHundredths: 1820,
    saltPer100gHundredths: 220,
    fiberPer100gHundredths: null,
  },
  // https://zakupy.auchan.pl/products/skyr-jogurt-typu-islandzkiego-naturalny-pi%C4%85tnica-150-g/00871064
  'skyr-plain': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 10,
    fiberPer100gHundredths: null,
  },
  // https://zakupy.auchan.pl/products/twar%C3%B3g-chudy-pi%C4%85tnica-250-g/00588745
  'quark-low-fat': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 10,
    fiberPer100gHundredths: null,
  },
  // https://piatnica.com.pl/produkt/twarog-wiejski-poltlusty-250-g/
  'quark-semi-fat': {
    saturatedFatPer100gHundredths: 240,
    saltPer100gHundredths: 11,
    fiberPer100gHundredths: null,
  },
  // https://piatnica.com.pl/produkt/serek-wiejski-wysokobialkowy/
  'high-protein-cottage-cheese': {
    saturatedFatPer100gHundredths: 200,
    saltPer100gHundredths: 70,
    fiberPer100gHundredths: null,
  },
  // https://sklep.sfd.pl/SFD_NUTRITION_WPC_80_Pure_Protein-opis39228.html
  'wpc-80-whey-protein-powder-plain': {
    saturatedFatPer100gHundredths: 400,
    saltPer100gHundredths: null,
    fiberPer100gHundredths: null,
  },
  // https://allnutrition.pl/ALLNUTRITION_Whey_Protein-opis33284.html
  'whey-protein-powder-flavored': {
    saturatedFatPer100gHundredths: 360,
    saltPer100gHundredths: 30,
    fiberPer100gHundredths: null,
  },
  // https://allnutrition.pl/ALLNUTRITION_Isolate_Protein-opis33551.html
  'wpi-whey-isolate-protein-powder': {
    saturatedFatPer100gHundredths: 180,
    saltPer100gHundredths: 30,
    fiberPer100gHundredths: null,
  },
  // https://allnutrition.pl/ALLNUTRITION_Pro+_Casein-opis42030.html
  'micellar-casein-protein-powder': {
    saturatedFatPer100gHundredths: 100,
    saltPer100gHundredths: 50,
    fiberPer100gHundredths: null,
  },
  // https://www.oskroba.pl/produkty/pieczywo-codzienne/chleby-pszenno-zytnie/chleb-orkiszowy
  'wheat-rye-bread': {
    saturatedFatPer100gHundredths: 30,
    saltPer100gHundredths: 160,
    fiberPer100gHundredths: null,
  },
  'spelt-bread': {
    saturatedFatPer100gHundredths: 30,
    saltPer100gHundredths: 140,
    fiberPer100gHundredths: null,
  },
  'wheat-rye-bread-with-seeds': {
    saturatedFatPer100gHundredths: 50,
    saltPer100gHundredths: 140,
    fiberPer100gHundredths: null,
  },
  // https://cdn.biedronka.pl/_dokumenty/6_Sk%C5%82ady%20Bake%20off_15.02.2024.pdf
  'flaxseed-and-sesame-roll': {
    saturatedFatPer100gHundredths: 130,
    saltPer100gHundredths: 120,
    fiberPer100gHundredths: 350,
  },
  // FDC 2727566, 2727568, 2727575, 2727576; those records do not report the other nutrients.
  'chicken-drumstick-raw': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 23,
    fiberPer100gHundredths: null,
  },
  'chicken-wing-raw': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 21,
    fiberPer100gHundredths: null,
  },
  'pork-chop-raw': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 10,
    fiberPer100gHundredths: null,
  },
  'pork-belly-raw': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 12,
    fiberPer100gHundredths: null,
  },
  // https://cdn.biedronka.pl/_dokumenty/Sklady-Bake-off-12.08.2022.pdf
  'kaiser-roll': {
    saturatedFatPer100gHundredths: 40,
    saltPer100gHundredths: 101,
    fiberPer100gHundredths: null,
  },
  // https://www.kaufland.pl/product/308096729/
  'nutella-hazelnut-cocoa-spread': {
    saturatedFatPer100gHundredths: 1060,
    saltPer100gHundredths: 11,
    fiberPer100gHundredths: null,
  },
  // https://www.wielkaksiegakulinarna.pl/pl/ingredients/pietruszka-korzen
  'parsley-root-raw': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: null,
    fiberPer100gHundredths: 430,
  },
  // https://zakupy.biedronka.pl/biedronka-bulka-poznanska-75-g-0000005777.html
  'poznan-wheat-roll': {
    saturatedFatPer100gHundredths: 40,
    saltPer100gHundredths: 140,
    fiberPer100gHundredths: 250,
  },
  // https://zakupy.biedronka.pl/biedronka-bulka-poranna-65-g-0000003703.html
  'morning-wheat-roll': {
    saturatedFatPer100gHundredths: 40,
    saltPer100gHundredths: 160,
    fiberPer100gHundredths: 290,
  },
  // https://zakupy.biedronka.pl/biedronka-bulka-grahamka-70-g-0000006035.html
  'graham-wheat-roll': {
    saturatedFatPer100gHundredths: 20,
    saltPer100gHundredths: 130,
    fiberPer100gHundredths: 610,
  },
  // https://zakupy.biedronka.pl/biedronka-bulka-sniadaniowa-z-ziarnami-80-g-0000008791.html
  'breakfast-roll-with-seeds': {
    saturatedFatPer100gHundredths: 100,
    saltPer100gHundredths: 140,
    fiberPer100gHundredths: 530,
  },
  // https://zakupy.biedronka.pl/biedronka-bulka-orkiszowa-70-g-0000004284.html
  'spelt-roll-with-seeds': {
    saturatedFatPer100gHundredths: 70,
    saltPer100gHundredths: 150,
    fiberPer100gHundredths: 390,
  },
  asparagus: {
    saturatedFatPer100gHundredths: 4,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 210,
  }, // FDC 168389
  avocado: {
    saturatedFatPer100gHundredths: 213,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 670,
  }, // FDC 171705
  beetroot: {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 20,
    fiberPer100gHundredths: 280,
  }, // FDC 169145
  'bell-pepper-green': {
    saturatedFatPer100gHundredths: 6,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 170,
  }, // FDC 170427
  'bell-pepper-red': {
    saturatedFatPer100gHundredths: 6,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 210,
  }, // FDC 170108
  'bell-pepper-yellow': {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 90,
  }, // FDC 169383
  'bok-choy': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 4,
    fiberPer100gHundredths: 126,
  }, // FDC 2685572
  broccoli: {
    saturatedFatPer100gHundredths: 11,
    saltPer100gHundredths: 8,
    fiberPer100gHundredths: 260,
  }, // FDC 170379
  'brussels-sprouts': {
    saturatedFatPer100gHundredths: 6,
    saltPer100gHundredths: 6,
    fiberPer100gHundredths: 380,
  }, // FDC 170383
  'cabbage-green': {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 5,
    fiberPer100gHundredths: 250,
  }, // FDC 169975
  'cabbage-red': {
    saturatedFatPer100gHundredths: 2,
    saltPer100gHundredths: 7,
    fiberPer100gHundredths: 210,
  }, // FDC 169977
  carrot: {
    saturatedFatPer100gHundredths: 2,
    saltPer100gHundredths: 20,
    fiberPer100gHundredths: 290,
  }, // FDC 168568
  cauliflower: {
    saturatedFatPer100gHundredths: 13,
    saltPer100gHundredths: 8,
    fiberPer100gHundredths: 200,
  }, // FDC 169986
  celery: {
    saturatedFatPer100gHundredths: 4,
    saltPer100gHundredths: 20,
    fiberPer100gHundredths: 160,
  }, // FDC 169988
  'celeriac-raw': {
    saturatedFatPer100gHundredths: 8,
    saltPer100gHundredths: 25,
    fiberPer100gHundredths: 180,
  }, // FDC 170400
  cucumber: {
    saturatedFatPer100gHundredths: 4,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 50,
  }, // FDC 168409
  eggplant: {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 300,
  }, // FDC 169228
  fennel: {
    saturatedFatPer100gHundredths: 9,
    saltPer100gHundredths: 13,
    fiberPer100gHundredths: 310,
  }, // FDC 169385
  garlic: {
    saturatedFatPer100gHundredths: 9,
    saltPer100gHundredths: 4,
    fiberPer100gHundredths: 210,
  }, // FDC 169230
  'green-beans': {
    saturatedFatPer100gHundredths: 5,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 270,
  }, // FDC 169961
  kale: {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 13,
    fiberPer100gHundredths: 410,
  }, // FDC 323505
  leek: { saturatedFatPer100gHundredths: 4, saltPer100gHundredths: 5, fiberPer100gHundredths: 180 }, // FDC 169246
  'lettuce-iceberg': {
    saturatedFatPer100gHundredths: 2,
    saltPer100gHundredths: 3,
    fiberPer100gHundredths: 120,
  }, // FDC 169248
  'mushrooms-button': {
    saturatedFatPer100gHundredths: 5,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 100,
  }, // FDC 169251
  'mushrooms-shiitake': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 250,
  }, // FDC 169242
  'onion-yellow': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 190,
  }, // FDC 790646
  parsnip: {
    saturatedFatPer100gHundredths: 5,
    saltPer100gHundredths: 3,
    fiberPer100gHundredths: 490,
  }, // FDC 170417
  'peas-green': {
    saturatedFatPer100gHundredths: 7,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 570,
  }, // FDC 170419
  'potatoes-raw': {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 210,
  }, // FDC 170026
  pumpkin: {
    saturatedFatPer100gHundredths: 5,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 50,
  }, // FDC 168448
  radish: {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 10,
    fiberPer100gHundredths: 160,
  }, // FDC 169276
  rutabaga: {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 3,
    fiberPer100gHundredths: 230,
  }, // FDC 168454
  spinach: {
    saturatedFatPer100gHundredths: 6,
    saltPer100gHundredths: 20,
    fiberPer100gHundredths: 220,
  }, // FDC 168462
  zucchini: {
    saturatedFatPer100gHundredths: 8,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 110,
  }, // FDC 168565
  'squash-butternut': {
    saturatedFatPer100gHundredths: 2,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 200,
  }, // FDC 169295
  'squash-spaghetti': {
    saturatedFatPer100gHundredths: 12,
    saltPer100gHundredths: 4,
    fiberPer100gHundredths: 150,
  }, // FDC 169298
  'sweet-potato': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: null,
  }, // FDC 2346404
  'tomato-canned': {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 29,
    fiberPer100gHundredths: 190,
  }, // FDC 170051
  'tomato-fresh': {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 120,
  }, // FDC 170457
  turnip: {
    saturatedFatPer100gHundredths: 1,
    saltPer100gHundredths: 17,
    fiberPer100gHundredths: 180,
  }, // FDC 170465
  'corn-on-the-cob': {
    saturatedFatPer100gHundredths: 18,
    saltPer100gHundredths: 4,
    fiberPer100gHundredths: 270,
  }, // FDC 168538
  apple: {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 240,
  }, // FDC 171688
  apricot: {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 151,
  }, // FDC 2710815
  banana: {
    saturatedFatPer100gHundredths: 11,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 260,
  }, // FDC 173944
  blackcurrants: {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: null,
  }, // FDC 173963
  blackberries: {
    saturatedFatPer100gHundredths: 1,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 530,
  }, // FDC 173946
  blueberries: {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 240,
  }, // FDC 171711
  cherries: {
    saturatedFatPer100gHundredths: 4,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 210,
  }, // FDC 171719
  cantaloupe: {
    saturatedFatPer100gHundredths: 5,
    saltPer100gHundredths: 4,
    fiberPer100gHundredths: 90,
  }, // FDC 169092
  'coconut-meat': {
    saturatedFatPer100gHundredths: 2970,
    saltPer100gHundredths: 5,
    fiberPer100gHundredths: 900,
  }, // FDC 170169
  'figs-dried': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 3,
    fiberPer100gHundredths: 980,
  }, // FDC 746768
  gooseberries: {
    saturatedFatPer100gHundredths: 4,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 430,
  }, // FDC 173030
  grapefruit: {
    saturatedFatPer100gHundredths: 1,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 110,
  }, // FDC 173033
  'grapes-red': {
    saturatedFatPer100gHundredths: 5,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 90,
  }, // FDC 174683
  kiwi: { saturatedFatPer100gHundredths: 3, saltPer100gHundredths: 1, fiberPer100gHundredths: 300 }, // FDC 168153
  lemon: {
    saturatedFatPer100gHundredths: 4,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 280,
  }, // FDC 167746
  mango: {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 175,
  }, // FDC 2710833
  persimmon: {
    saturatedFatPer100gHundredths: 2,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 360,
  }, // FDC 169941
  mandarin: {
    saturatedFatPer100gHundredths: 4,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 180,
  }, // FDC 169105
  nectarine: {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 170,
  }, // FDC 169914
  orange: {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 200,
  }, // FDC 746771
  papaya: {
    saturatedFatPer100gHundredths: 8,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 170,
  }, // FDC 169926
  pear: { saturatedFatPer100gHundredths: 2, saltPer100gHundredths: 0, fiberPer100gHundredths: 310 }, // FDC 169118
  peach: {
    saturatedFatPer100gHundredths: 2,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 150,
  }, // FDC 169928
  pineapple: {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: null,
  }, // FDC 168193
  plum: { saturatedFatPer100gHundredths: 2, saltPer100gHundredths: 0, fiberPer100gHundredths: 140 }, // FDC 169949
  pomegranate: {
    saturatedFatPer100gHundredths: 12,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 400,
  }, // FDC 169134
  raspberries: {
    saturatedFatPer100gHundredths: 2,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 650,
  }, // FDC 167755
  strawberries: {
    saturatedFatPer100gHundredths: 2,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 200,
  }, // FDC 167762
  watermelon: {
    saturatedFatPer100gHundredths: 2,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 40,
  }, // FDC 167765
  'wheat-flour': {
    saturatedFatPer100gHundredths: 16,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 270,
  }, // FDC 169761
  'whole-wheat-flour': {
    saturatedFatPer100gHundredths: 43,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 1070,
  }, // FDC 168893
  'rye-flour': {
    saturatedFatPer100gHundredths: 18,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 1180,
  }, // FDC 168886
  'rice-flour-white': {
    saturatedFatPer100gHundredths: 39,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 240,
  }, // FDC 169714
  'cornmeal-yellow': {
    saturatedFatPer100gHundredths: 48,
    saltPer100gHundredths: 312,
    fiberPer100gHundredths: 670,
  }, // FDC 168868
  'oat-flour': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 1050,
  }, // FDC 2261421
  'almond-flour': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 927,
  }, // FDC 2261420
  'potato-flour': {
    saturatedFatPer100gHundredths: 9,
    saltPer100gHundredths: 14,
    fiberPer100gHundredths: 590,
  }, // FDC 168446
  'semolina-flour': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 322,
  }, // FDC 2003588
  'pasta-dry': {
    saturatedFatPer100gHundredths: 28,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 320,
  }, // FDC 169736
  'whole-wheat-pasta-dry': {
    saturatedFatPer100gHundredths: 43,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 920,
  }, // FDC 169738
  'gluten-free-corn-pasta-dry': {
    saturatedFatPer100gHundredths: 29,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 1100,
  }, // FDC 168899
  'rice-white-dry': {
    saturatedFatPer100gHundredths: 18,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 130,
  }, // FDC 168877
  'rice-brown-dry': {
    saturatedFatPer100gHundredths: 59,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 360,
  }, // FDC 169703
  'wild-rice-dry': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 426,
  }, // FDC 2710821
  'bulgur-dry': {
    saturatedFatPer100gHundredths: 23,
    saltPer100gHundredths: 4,
    fiberPer100gHundredths: 1250,
  }, // FDC 170688
  'quinoa-dry': {
    saturatedFatPer100gHundredths: 71,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 700,
  }, // FDC 168874
  'couscous-dry': {
    saturatedFatPer100gHundredths: 12,
    saltPer100gHundredths: 3,
    fiberPer100gHundredths: 500,
  }, // FDC 169699
  'barley-pearled-dry': {
    saturatedFatPer100gHundredths: 24,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 1560,
  }, // FDC 170284
  'buckwheat-groats-dry': {
    saturatedFatPer100gHundredths: 59,
    saltPer100gHundredths: 3,
    fiberPer100gHundredths: 1030,
  }, // FDC 170685
  'millet-dry': {
    saturatedFatPer100gHundredths: 72,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 850,
  }, // FDC 169702
  'oats-rolled-dry': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: null,
  }, // FDC 2346396
  'white-bread': {
    saturatedFatPer100gHundredths: 63,
    saltPer100gHundredths: 120,
    fiberPer100gHundredths: 920,
  }, // FDC 167532
  'whole-wheat-bread': {
    saturatedFatPer100gHundredths: 72,
    saltPer100gHundredths: 114,
    fiberPer100gHundredths: 600,
  }, // FDC 172688
  'rye-bread': {
    saturatedFatPer100gHundredths: 63,
    saltPer100gHundredths: 151,
    fiberPer100gHundredths: 580,
  }, // FDC 172684
  'sourdough-bread': {
    saturatedFatPer100gHundredths: 53,
    saltPer100gHundredths: 151,
    fiberPer100gHundredths: 220,
  }, // FDC 172675
  'pita-bread': {
    saturatedFatPer100gHundredths: 17,
    saltPer100gHundredths: 134,
    fiberPer100gHundredths: 220,
  }, // FDC 174915
  bagel: {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 110,
    fiberPer100gHundredths: 410,
  }, // FDC 167533
  'flour-tortilla': {
    saturatedFatPer100gHundredths: 123,
    saltPer100gHundredths: 186,
    fiberPer100gHundredths: 240,
  }, // FDC 167535
  'corn-tortilla': {
    saturatedFatPer100gHundredths: 45,
    saltPer100gHundredths: 11,
    fiberPer100gHundredths: 630,
  }, // FDC 175036
  breadcrumbs: {
    saturatedFatPer100gHundredths: 70,
    saltPer100gHundredths: 123,
    fiberPer100gHundredths: 270,
  }, // FDC 174924
  'lentils-dry': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: null,
  }, // FDC 2644283
  'chickpeas-dry': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: null,
  }, // FDC 2644282
  'chickpeas-canned': {
    saturatedFatPer100gHundredths: 21,
    saltPer100gHundredths: 62,
    fiberPer100gHundredths: 640,
  }, // FDC 173800
  'black-beans-dry': {
    saturatedFatPer100gHundredths: 37,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 1550,
  }, // FDC 173734
  'black-beans-canned': {
    saturatedFatPer100gHundredths: 8,
    saltPer100gHundredths: 96,
    fiberPer100gHundredths: 690,
  }, // FDC 175188
  'kidney-beans-dry': {
    saturatedFatPer100gHundredths: 15,
    saltPer100gHundredths: 3,
    fiberPer100gHundredths: 1520,
  }, // FDC 173744
  'cannellini-beans-cooked': {
    saturatedFatPer100gHundredths: 9,
    saltPer100gHundredths: 61,
    fiberPer100gHundredths: 630,
  }, // FDC 175249
  'edamame-cooked': {
    saturatedFatPer100gHundredths: 62,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 520,
  }, // FDC 168411
  'tofu-firm': {
    saturatedFatPer100gHundredths: 79,
    saltPer100gHundredths: 3,
    fiberPer100gHundredths: 90,
  }, // FDC 172448
  hummus: {
    saturatedFatPer100gHundredths: 114,
    saltPer100gHundredths: 61,
    fiberPer100gHundredths: 400,
  }, // FDC 172454
  'chicken-breast-raw': {
    saturatedFatPer100gHundredths: 35,
    saltPer100gHundredths: 16,
    fiberPer100gHundredths: null,
  }, // FDC 2646170
  'chicken-thigh-raw': {
    saturatedFatPer100gHundredths: 166,
    saltPer100gHundredths: 16,
    fiberPer100gHundredths: null,
  }, // FDC 2646171
  'roast-chicken-meat-and-skin': {
    saturatedFatPer100gHundredths: 379,
    saltPer100gHundredths: 21,
    fiberPer100gHundredths: 0,
  }, // FDC 171450
  'ground-chicken-raw': {
    saturatedFatPer100gHundredths: 230,
    saltPer100gHundredths: 15,
    fiberPer100gHundredths: 0,
  }, // FDC 171116
  'turkey-breast-raw': {
    saturatedFatPer100gHundredths: 191,
    saltPer100gHundredths: 15,
    fiberPer100gHundredths: 0,
  }, // FDC 171093
  'duck-breast-raw': {
    saturatedFatPer100gHundredths: 1322,
    saltPer100gHundredths: 16,
    fiberPer100gHundredths: 0,
  }, // FDC 172408
  'beef-mince-raw-90-pct-lean': {
    saturatedFatPer100gHundredths: 505,
    saltPer100gHundredths: 15,
    fiberPer100gHundredths: null,
  }, // FDC 2514743
  'beef-mince-raw-80-pct-lean': {
    saturatedFatPer100gHundredths: 685,
    saltPer100gHundredths: 14,
    fiberPer100gHundredths: null,
  }, // FDC 2514744
  'beef-tenderloin-raw': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 11,
    fiberPer100gHundredths: null,
  }, // FDC 2727573
  'beef-ribeye-steak-antrykot-raw': {
    saturatedFatPer100gHundredths: 797,
    saltPer100gHundredths: 11,
    fiberPer100gHundredths: null,
  }, // FDC 2646172
  'beef-strip-steak-raw': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 11,
    fiberPer100gHundredths: null,
  }, // FDC 2727572
  'beef-sirloin-steak-raw': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 11,
    fiberPer100gHundredths: null,
  }, // FDC 2727574
  'beef-top-round-raw': {
    saturatedFatPer100gHundredths: 92,
    saltPer100gHundredths: 14,
    fiberPer100gHundredths: null,
  }, // FDC 746761
  'beef-flank-steak-raw': {
    saturatedFatPer100gHundredths: 355,
    saltPer100gHundredths: 13,
    fiberPer100gHundredths: null,
  }, // FDC 2646175
  'beef-chuck-roast-raw': {
    saturatedFatPer100gHundredths: 634,
    saltPer100gHundredths: 12,
    fiberPer100gHundredths: null,
  }, // FDC 2646174
  'beef-brisket-raw': {
    saturatedFatPer100gHundredths: 259,
    saltPer100gHundredths: 20,
    fiberPer100gHundredths: 0,
  }, // FDC 168607
  'pork-loin-raw': {
    saturatedFatPer100gHundredths: 329,
    saltPer100gHundredths: 10,
    fiberPer100gHundredths: null,
  }, // FDC 2646168
  'pork-tenderloin-raw': {
    saturatedFatPer100gHundredths: 87,
    saltPer100gHundredths: 10,
    fiberPer100gHundredths: null,
  }, // FDC 2646169
  'pork-shoulder-raw': {
    saturatedFatPer100gHundredths: 624,
    saltPer100gHundredths: 16,
    fiberPer100gHundredths: 0,
  }, // FDC 167843
  'bacon-cooked': {
    saturatedFatPer100gHundredths: 1374,
    saltPer100gHundredths: 258,
    fiberPer100gHundredths: 0,
  }, // FDC 167712
  'ham-sliced': {
    saturatedFatPer100gHundredths: 50,
    saltPer100gHundredths: 204,
    fiberPer100gHundredths: 130,
  }, // FDC 173864
  'pork-sausage-cooked': {
    saturatedFatPer100gHundredths: 1296,
    saltPer100gHundredths: 232,
    fiberPer100gHundredths: 0,
  }, // FDC 174579
  'italian-sausage-cooked': {
    saturatedFatPer100gHundredths: 903,
    saltPer100gHundredths: 200,
    fiberPer100gHundredths: 0,
  }, // FDC 174586
  'chorizo-cooked': {
    saturatedFatPer100gHundredths: 945,
    saltPer100gHundredths: 246,
    fiberPer100gHundredths: null,
  }, // FDC 746781
  'lamb-leg-raw': {
    saturatedFatPer100gHundredths: 150,
    saltPer100gHundredths: 15,
    fiberPer100gHundredths: 0,
  }, // FDC 172486
  'ground-lamb-raw': {
    saturatedFatPer100gHundredths: 993,
    saltPer100gHundredths: 19,
    fiberPer100gHundredths: null,
  }, // FDC 172608
  'veal-cutlet-raw': {
    saturatedFatPer100gHundredths: 81,
    saltPer100gHundredths: 22,
    fiberPer100gHundredths: 0,
  }, // FDC 172643
  'salmon-atlantic-raw': {
    saturatedFatPer100gHundredths: 228,
    saltPer100gHundredths: 12,
    fiberPer100gHundredths: null,
  }, // FDC 2684441
  'tuna-canned-in-water': {
    saturatedFatPer100gHundredths: 23,
    saltPer100gHundredths: 13,
    fiberPer100gHundredths: 0,
  }, // FDC 171986
  'tuna-yellowfin-raw': {
    saturatedFatPer100gHundredths: 17,
    saltPer100gHundredths: 11,
    fiberPer100gHundredths: 0,
  }, // FDC 175159
  'cod-atlantic-raw': {
    saturatedFatPer100gHundredths: 4,
    saltPer100gHundredths: 75,
    fiberPer100gHundredths: null,
  }, // FDC 2684444
  'haddock-raw': {
    saturatedFatPer100gHundredths: 9,
    saltPer100gHundredths: 53,
    fiberPer100gHundredths: null,
  }, // FDC 333374
  'pollock-raw': {
    saturatedFatPer100gHundredths: 15,
    saltPer100gHundredths: 40,
    fiberPer100gHundredths: null,
  }, // FDC 173725
  'tilapia-raw': {
    saturatedFatPer100gHundredths: 65,
    saltPer100gHundredths: 23,
    fiberPer100gHundredths: null,
  }, // FDC 2684442
  'trout-rainbow-raw': {
    saturatedFatPer100gHundredths: 138,
    saltPer100gHundredths: 13,
    fiberPer100gHundredths: 0,
  }, // FDC 173717
  'sardines-canned-in-oil': {
    saturatedFatPer100gHundredths: 153,
    saltPer100gHundredths: 77,
    fiberPer100gHundredths: 0,
  }, // FDC 175139
  'mackerel-atlantic-raw': {
    saturatedFatPer100gHundredths: 326,
    saltPer100gHundredths: 23,
    fiberPer100gHundredths: 0,
  }, // FDC 175119
  'herring-atlantic-raw': {
    saturatedFatPer100gHundredths: 204,
    saltPer100gHundredths: 23,
    fiberPer100gHundredths: 0,
  }, // FDC 175116
  'anchovies-canned-in-oil': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 1351,
    fiberPer100gHundredths: null,
  }, // FDC 2747652
  'shrimp-raw': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 119,
    fiberPer100gHundredths: null,
  }, // FDC 2684443
  'shrimp-cooked': {
    saturatedFatPer100gHundredths: 52,
    saltPer100gHundredths: 237,
    fiberPer100gHundredths: 0,
  }, // FDC 171971
  'lobster-cooked': {
    saturatedFatPer100gHundredths: 30,
    saltPer100gHundredths: 57,
    fiberPer100gHundredths: 0,
  }, // FDC 172009
  'scallops-cooked': {
    saturatedFatPer100gHundredths: 22,
    saltPer100gHundredths: 167,
    fiberPer100gHundredths: 0,
  }, // FDC 167742
  'mussels-cooked': {
    saturatedFatPer100gHundredths: 85,
    saltPer100gHundredths: 92,
    fiberPer100gHundredths: 0,
  }, // FDC 174217
  'squid-raw': {
    saturatedFatPer100gHundredths: 36,
    saltPer100gHundredths: 11,
    fiberPer100gHundredths: 0,
  }, // FDC 174223
  'halibut-raw': {
    saturatedFatPer100gHundredths: 73,
    saltPer100gHundredths: 20,
    fiberPer100gHundredths: 0,
  }, // FDC 167638
  'swordfish-raw': {
    saturatedFatPer100gHundredths: 161,
    saltPer100gHundredths: 20,
    fiberPer100gHundredths: 0,
  }, // FDC 173703
  'egg-whole-raw': {
    saturatedFatPer100gHundredths: 313,
    saltPer100gHundredths: 36,
    fiberPer100gHundredths: 0,
  }, // FDC 171287
  'egg-white-raw': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 42,
    fiberPer100gHundredths: 0,
  }, // FDC 172183
  'egg-yolk-raw': {
    saturatedFatPer100gHundredths: 955,
    saltPer100gHundredths: 12,
    fiberPer100gHundredths: 0,
  }, // FDC 172184
  'milk-whole': {
    saturatedFatPer100gHundredths: 186,
    saltPer100gHundredths: 10,
    fiberPer100gHundredths: null,
  }, // FDC 746782
  'milk-2-pct': {
    saturatedFatPer100gHundredths: 111,
    saltPer100gHundredths: 10,
    fiberPer100gHundredths: null,
  }, // FDC 746778
  'milk-skim': {
    saturatedFatPer100gHundredths: 5,
    saltPer100gHundredths: 10,
    fiberPer100gHundredths: null,
  }, // FDC 746776
  'buttermilk-low-fat': {
    saturatedFatPer100gHundredths: 55,
    saltPer100gHundredths: 23,
    fiberPer100gHundredths: null,
  }, // FDC 2259792
  'greek-yogurt-plain-nonfat': {
    saturatedFatPer100gHundredths: 11,
    saltPer100gHundredths: 9,
    fiberPer100gHundredths: null,
  }, // FDC 330137
  'greek-yogurt-plain-whole-milk': {
    saturatedFatPer100gHundredths: 239,
    saltPer100gHundredths: 8,
    fiberPer100gHundredths: null,
  }, // FDC 2259794
  'yogurt-plain-nonfat': {
    saturatedFatPer100gHundredths: 12,
    saltPer100gHundredths: 19,
    fiberPer100gHundredths: 0,
  }, // FDC 170887
  'yogurt-plain-whole-milk': {
    saturatedFatPer100gHundredths: 210,
    saltPer100gHundredths: 12,
    fiberPer100gHundredths: 0,
  }, // FDC 171284
  'yogurt-strawberry': {
    saturatedFatPer100gHundredths: 10,
    saltPer100gHundredths: 8,
    fiberPer100gHundredths: 60,
  }, // FDC 330415
  'cottage-cheese-low-fat': {
    saturatedFatPer100gHundredths: 126,
    saltPer100gHundredths: 80,
    fiberPer100gHundredths: null,
  }, // FDC 328841
  'cottage-cheese-full-fat': {
    saturatedFatPer100gHundredths: 260,
    saltPer100gHundredths: 87,
    fiberPer100gHundredths: null,
  }, // FDC 2346384
  'cheddar-cheese': {
    saturatedFatPer100gHundredths: 1920,
    saltPer100gHundredths: 164,
    fiberPer100gHundredths: null,
  }, // FDC 328637
  'mozzarella-cheese': {
    saturatedFatPer100gHundredths: 1170,
    saltPer100gHundredths: 175,
    fiberPer100gHundredths: null,
  }, // FDC 329370
  'parmesan-cheese': {
    saturatedFatPer100gHundredths: 1550,
    saltPer100gHundredths: 438,
    fiberPer100gHundredths: null,
  }, // FDC 325036
  'feta-cheese': {
    saturatedFatPer100gHundredths: 1117,
    saltPer100gHundredths: 259,
    fiberPer100gHundredths: null,
  }, // FDC 2259796
  'ricotta-cheese-whole-milk': {
    saturatedFatPer100gHundredths: 697,
    saltPer100gHundredths: 26,
    fiberPer100gHundredths: null,
  }, // FDC 746766
  'cream-cheese': {
    saturatedFatPer100gHundredths: 1973,
    saltPer100gHundredths: 92,
    fiberPer100gHundredths: null,
  }, // FDC 2346385
  'sour-cream': {
    saturatedFatPer100gHundredths: 1070,
    saltPer100gHundredths: 13,
    fiberPer100gHundredths: null,
  }, // FDC 2346387
  'heavy-cream': {
    saturatedFatPer100gHundredths: 2303,
    saltPer100gHundredths: 7,
    fiberPer100gHundredths: 0,
  }, // FDC 170859
  'butter-salted': {
    saturatedFatPer100gHundredths: 5137,
    saltPer100gHundredths: 161,
    fiberPer100gHundredths: 0,
  }, // FDC 173410
  'almonds-raw': {
    saturatedFatPer100gHundredths: 379,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 1078,
  }, // FDC 2346393
  walnuts: {
    saturatedFatPer100gHundredths: 605,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 521,
  }, // FDC 2346394
  pecans: {
    saturatedFatPer100gHundredths: 647,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 579,
  }, // FDC 2346395
  cashews: {
    saturatedFatPer100gHundredths: 778,
    saltPer100gHundredths: 3,
    fiberPer100gHundredths: 330,
  }, // FDC 170162
  pistachios: {
    saturatedFatPer100gHundredths: 591,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 1060,
  }, // FDC 170184
  hazelnuts: {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 841,
  }, // FDC 2515375
  'macadamia-nuts': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 756,
  }, // FDC 2515378
  'brazil-nuts': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 598,
  }, // FDC 2515373
  peanuts: {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 801,
  }, // FDC 2515376
  'peanut-butter': {
    saturatedFatPer100gHundredths: 841,
    saltPer100gHundredths: 55,
    fiberPer100gHundredths: 632,
  }, // FDC 2262072
  'almond-butter': {
    saturatedFatPer100gHundredths: 425,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 972,
  }, // FDC 2262074
  tahini: {
    saturatedFatPer100gHundredths: 742,
    saltPer100gHundredths: 9,
    fiberPer100gHundredths: 470,
  }, // FDC 168604
  'sunflower-seeds': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 722,
  }, // FDC 2515381
  'pumpkin-seeds': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 508,
  }, // FDC 2515380
  'chia-seeds': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: null,
  }, // FDC 2710819
  'flaxseed-ground': {
    saturatedFatPer100gHundredths: 328,
    saltPer100gHundredths: 9,
    fiberPer100gHundredths: 2313,
  }, // FDC 2262075
  'sesame-seeds': {
    saturatedFatPer100gHundredths: 696,
    saltPer100gHundredths: 3,
    fiberPer100gHundredths: 1180,
  }, // FDC 170150
  'olive-oil': {
    saturatedFatPer100gHundredths: 1381,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 0,
  }, // FDC 171413
  'canola-oil': {
    saturatedFatPer100gHundredths: 737,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 0,
  }, // FDC 172336
  'sunflower-oil': {
    saturatedFatPer100gHundredths: 1010,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 0,
  }, // FDC 171017
  'coconut-oil': {
    saturatedFatPer100gHundredths: 8248,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 0,
  }, // FDC 171412
  'tomato-sauce': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 104,
    fiberPer100gHundredths: 164,
  }, // FDC 2685579
  'tomato-paste': {
    saturatedFatPer100gHundredths: 10,
    saltPer100gHundredths: 15,
    fiberPer100gHundredths: 410,
  }, // FDC 170459
  salsa: {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 164,
    fiberPer100gHundredths: 180,
  }, // FDC 746777
  ketchup: {
    saturatedFatPer100gHundredths: 1,
    saltPer100gHundredths: 227,
    fiberPer100gHundredths: 30,
  }, // FDC 168556
  mayonnaise: {
    saturatedFatPer100gHundredths: 1170,
    saltPer100gHundredths: 159,
    fiberPer100gHundredths: 0,
  }, // FDC 171009
  'soy-sauce': {
    saturatedFatPer100gHundredths: 4,
    saltPer100gHundredths: 900,
    fiberPer100gHundredths: 70,
  }, // FDC 172473
  'apple-cider-vinegar': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 0,
  }, // FDC 173469
  honey: { saturatedFatPer100gHundredths: 0, saltPer100gHundredths: 1, fiberPer100gHundredths: 20 }, // FDC 169640
  'granulated-sugar': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 0,
  }, // FDC 169655
  'maple-syrup': {
    saturatedFatPer100gHundredths: null,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 0,
  }, // FDC 170276
  'strawberry-jam': {
    saturatedFatPer100gHundredths: 1,
    saltPer100gHundredths: 8,
    fiberPer100gHundredths: 110,
  }, // FDC 169641
  'dark-chocolate': {
    saturatedFatPer100gHundredths: 2449,
    saltPer100gHundredths: 5,
    fiberPer100gHundredths: 1090,
  }, // FDC 170273
  'milk-chocolate': {
    saturatedFatPer100gHundredths: 1851,
    saltPer100gHundredths: 20,
    fiberPer100gHundredths: 340,
  }, // FDC 167587
  'popcorn-air-popped': {
    saturatedFatPer100gHundredths: 64,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 1450,
  }, // FDC 167959
  'potato-chips': {
    saturatedFatPer100gHundredths: 676,
    saltPer100gHundredths: 113,
    fiberPer100gHundredths: 320,
  }, // FDC 167553
  'tortilla-chips': {
    saturatedFatPer100gHundredths: 281,
    saltPer100gHundredths: 82,
    fiberPer100gHundredths: 540,
  }, // FDC 167558
  pretzels: {
    saturatedFatPer100gHundredths: 39,
    saltPer100gHundredths: 310,
    fiberPer100gHundredths: 340,
  }, // FDC 167555
  granola: {
    saturatedFatPer100gHundredths: 396,
    saltPer100gHundredths: 7,
    fiberPer100gHundredths: 890,
  }, // FDC 171646
  'fries-deep-fried': {
    saturatedFatPer100gHundredths: 234,
    saltPer100gHundredths: 53,
    fiberPer100gHundredths: 380,
  }, // FDC 170698
  'fries-oven-baked': {
    saturatedFatPer100gHundredths: 85,
    saltPer100gHundredths: 81,
    fiberPer100gHundredths: 200,
  }, // FDC 169264
  'pizza-cheese-regular-crust': {
    saturatedFatPer100gHundredths: 447,
    saltPer100gHundredths: 150,
    fiberPer100gHundredths: 230,
  }, // FDC 173292
  'pizza-pepperoni-regular-crust': {
    saturatedFatPer100gHundredths: 509,
    saltPer100gHundredths: 171,
    fiberPer100gHundredths: 230,
  }, // FDC 173295
  'hamburger-with-condiments': {
    saturatedFatPer100gHundredths: 357,
    saltPer100gHundredths: 122,
    fiberPer100gHundredths: 180,
  }, // FDC 170694
  'cheeseburger-with-condiments': {
    saturatedFatPer100gHundredths: 580,
    saltPer100gHundredths: 157,
    fiberPer100gHundredths: 190,
  }, // FDC 170691
  'chicken-nuggets-fried': {
    saturatedFatPer100gHundredths: 357,
    saltPer100gHundredths: 149,
    fiberPer100gHundredths: 90,
  }, // FDC 170718
  'frankfurter-sausage-boiled': {
    saturatedFatPer100gHundredths: 822,
    saltPer100gHundredths: 229,
    fiberPer100gHundredths: 0,
  }, // FDC 171633
  falafel: {
    saturatedFatPer100gHundredths: 238,
    saltPer100gHundredths: 74,
    fiberPer100gHundredths: null,
  }, // FDC 172455
  'potato-pancakes': {
    saturatedFatPer100gHundredths: 250,
    saltPer100gHundredths: 191,
    fiberPer100gHundredths: 330,
  }, // FDC 170092
  'mashed-potatoes-with-milk-and-butter': {
    saturatedFatPer100gHundredths: 261,
    saltPer100gHundredths: 79,
    fiberPer100gHundredths: 150,
  }, // FDC 168555
  'rice-noodles-dry': {
    saturatedFatPer100gHundredths: 15,
    saltPer100gHundredths: 46,
    fiberPer100gHundredths: 160,
  }, // FDC 169742
  'butter-croissant': {
    saturatedFatPer100gHundredths: 1166,
    saltPer100gHundredths: 96,
    fiberPer100gHundredths: 260,
  }, // FDC 174987
  'doughnut-jam-filled': {
    saturatedFatPer100gHundredths: 484,
    saltPer100gHundredths: 114,
    fiberPer100gHundredths: 90,
  }, // FDC 172759
  'pancakes-plain': {
    saturatedFatPer100gHundredths: 212,
    saltPer100gHundredths: 110,
    fiberPer100gHundredths: null,
  }, // FDC 175009
  'waffles-plain': {
    saturatedFatPer100gHundredths: 287,
    saltPer100gHundredths: 128,
    fiberPer100gHundredths: null,
  }, // FDC 175039
  'ice-cream-vanilla': {
    saturatedFatPer100gHundredths: 679,
    saltPer100gHundredths: 20,
    fiberPer100gHundredths: 70,
  }, // FDC 167575
  'ice-cream-chocolate': {
    saturatedFatPer100gHundredths: 680,
    saltPer100gHundredths: 19,
    fiberPer100gHundredths: 120,
  }, // FDC 168809
  cheesecake: {
    saturatedFatPer100gHundredths: 992,
    saltPer100gHundredths: 110,
    fiberPer100gHundredths: 40,
  }, // FDC 172711
  brownie: {
    saturatedFatPer100gHundredths: 732,
    saltPer100gHundredths: 86,
    fiberPer100gHundredths: null,
  }, // FDC 174949
  'mustard-yellow': {
    saturatedFatPer100gHundredths: 21,
    saltPer100gHundredths: 276,
    fiberPer100gHundredths: 400,
  }, // FDC 172234
  'dill-pickles': {
    saturatedFatPer100gHundredths: 8,
    saltPer100gHundredths: 202,
    fiberPer100gHundredths: 100,
  }, // FDC 168558
  sauerkraut: {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 165,
    fiberPer100gHundredths: 290,
  }, // FDC 169279
  'green-olives': {
    saturatedFatPer100gHundredths: 203,
    saltPer100gHundredths: 389,
    fiberPer100gHundredths: 330,
  }, // FDC 169096
  'corn-flakes': {
    saturatedFatPer100gHundredths: 23,
    saltPer100gHundredths: 143,
    fiberPer100gHundredths: 270,
  }, // FDC 174648
  'cola-regular': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 0,
  }, // FDC 174852
  'orange-juice': {
    saturatedFatPer100gHundredths: 2,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 20,
  }, // FDC 169098
  'apple-juice-unsweetened': {
    saturatedFatPer100gHundredths: 2,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 20,
  }, // FDC 173933
  'beer-regular': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 0,
  }, // FDC 168746
  'coffee-black-brewed': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 0,
  }, // FDC 171890
  'tea-black-brewed': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 0,
  }, // FDC 173227
  'tomato-soup-ready-to-eat': {
    saturatedFatPer100gHundredths: 6,
    saltPer100gHundredths: 47,
    fiberPer100gHundredths: 50,
  }, // FDC 171176
  'chicken-noodle-soup-ready-to-eat': {
    saturatedFatPer100gHundredths: 19,
    saltPer100gHundredths: 84,
    fiberPer100gHundredths: 50,
  }, // FDC 172909
  'hot-dog-plain-no-sauces': {
    saturatedFatPer100gHundredths: 453,
    saltPer100gHundredths: 177,
    fiberPer100gHundredths: 90,
  }, // 50% FDC 171633, 50% FDC 172796
  'lasagna-with-meat': {
    saturatedFatPer100gHundredths: 494,
    saltPer100gHundredths: 117,
    fiberPer100gHundredths: 150,
  }, // FDC 169850
  'spaghetti-with-meat-sauce': {
    saturatedFatPer100gHundredths: 106,
    saltPer100gHundredths: 58,
    fiberPer100gHundredths: 160,
  }, // FDC 167680
  'macaroni-and-cheese-prepared': {
    saturatedFatPer100gHundredths: 164,
    saltPer100gHundredths: 115,
    fiberPer100gHundredths: 120,
  }, // FDC 169770
  'beef-stew-canned': {
    saturatedFatPer100gHundredths: 219,
    saltPer100gHundredths: 97,
    fiberPer100gHundredths: 90,
  }, // FDC 173330
  'burrito-beans-and-cheese': {
    saturatedFatPer100gHundredths: 231,
    saltPer100gHundredths: 141,
    fiberPer100gHundredths: 420,
  }, // FDC 172039
  'fish-fingers-cooked': {
    saturatedFatPer100gHundredths: 373,
    saltPer100gHundredths: 101,
    fiberPer100gHundredths: 150,
  }, // FDC 174195
  'fish-fillet-breaded-and-fried': {
    saturatedFatPer100gHundredths: 188,
    saltPer100gHundredths: 140,
    fiberPer100gHundredths: 90,
  }, // FDC 169846
  'onion-rings-fried': {
    saturatedFatPer100gHundredths: 419,
    saltPer100gHundredths: 194,
    fiberPer100gHundredths: 270,
  }, // FDC 170697
  'chicken-wings-battered-and-fried': {
    saturatedFatPer100gHundredths: 583,
    saltPer100gHundredths: 80,
    fiberPer100gHundredths: 30,
  }, // FDC 173628
  coleslaw: {
    saturatedFatPer100gHundredths: 191,
    saltPer100gHundredths: 55,
    fiberPer100gHundredths: 190,
  }, // FDC 169026
  'potato-salad': {
    saturatedFatPer100gHundredths: 143,
    saltPer100gHundredths: 132,
    fiberPer100gHundredths: 130,
  }, // FDC 169269
  'baked-beans-canned-vegetarian': {
    saturatedFatPer100gHundredths: 7,
    saltPer100gHundredths: 86,
    fiberPer100gHundredths: 410,
  }, // FDC 175182
  'gouda-cheese': {
    saturatedFatPer100gHundredths: 1761,
    saltPer100gHundredths: 205,
    fiberPer100gHundredths: 0,
  }, // FDC 171241
  'brie-cheese': {
    saturatedFatPer100gHundredths: 1741,
    saltPer100gHundredths: 157,
    fiberPer100gHundredths: 0,
  }, // FDC 172177
  'camembert-cheese': {
    saturatedFatPer100gHundredths: 1526,
    saltPer100gHundredths: 211,
    fiberPer100gHundredths: 0,
  }, // FDC 172178
  'salami-dry-pork': {
    saturatedFatPer100gHundredths: 1189,
    saltPer100gHundredths: 565,
    fiberPer100gHundredths: 0,
  }, // FDC 172938
  'salmon-smoked': {
    saturatedFatPer100gHundredths: 93,
    saltPer100gHundredths: 168,
    fiberPer100gHundredths: 0,
  }, // FDC 173687
  'tuna-canned-in-oil-drained': {
    saturatedFatPer100gHundredths: 153,
    saltPer100gHundredths: 104,
    fiberPer100gHundredths: 0,
  }, // FDC 173708
  'almond-drink-unsweetened': {
    saturatedFatPer100gHundredths: 8,
    saltPer100gHundredths: 18,
    fiberPer100gHundredths: 20,
  }, // FDC 174832
  'soy-drink-original-or-vanilla-fortified': {
    saturatedFatPer100gHundredths: 21,
    saltPer100gHundredths: 12,
    fiberPer100gHundredths: 20,
  }, // FDC 172456
  'chocolate-milk-whole': {
    saturatedFatPer100gHundredths: 210,
    saltPer100gHundredths: 15,
    fiberPer100gHundredths: 80,
  }, // FDC 170879
  'hot-chocolate-with-milk': {
    saturatedFatPer100gHundredths: 143,
    saltPer100gHundredths: 11,
    fiberPer100gHundredths: 100,
  }, // FDC 171277
  'red-wine': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 0,
  }, // FDC 173190
  'white-wine': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 0,
  }, // FDC 174837
  'raisins-seedless': {
    saturatedFatPer100gHundredths: 9,
    saltPer100gHundredths: 7,
    fiberPer100gHundredths: 450,
  }, // FDC 168165
  'apricots-dried': {
    saturatedFatPer100gHundredths: 2,
    saltPer100gHundredths: 3,
    fiberPer100gHundredths: 730,
  }, // FDC 173941
  'dates-dried-deglet-noor': {
    saturatedFatPer100gHundredths: 3,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 800,
  }, // FDC 171726
  'prunes-dried': {
    saturatedFatPer100gHundredths: 9,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 710,
  }, // FDC 168162
  'chocolate-chip-cookies': {
    saturatedFatPer100gHundredths: 1407,
    saltPer100gHundredths: 85,
    fiberPer100gHundredths: null,
  }, // FDC 172808
  'chocolate-cake-without-frosting': {
    saturatedFatPer100gHundredths: 543,
    saltPer100gHundredths: 79,
    fiberPer100gHundredths: 160,
  }, // FDC 172697
  'blueberry-muffin': {
    saturatedFatPer100gHundredths: 284,
    saltPer100gHundredths: 84,
    fiberPer100gHundredths: 110,
  }, // FDC 172765
  'brown-rice-crackers-plain': {
    saturatedFatPer100gHundredths: 57,
    saltPer100gHundredths: 42,
    fiberPer100gHundredths: 420,
  }, // FDC 167966
  'cocoa-powder-unsweetened': {
    saturatedFatPer100gHundredths: 807,
    saltPer100gHundredths: 5,
    fiberPer100gHundredths: 3700,
  }, // FDC 169593
  'pineapple-canned-in-juice-drained': {
    saturatedFatPer100gHundredths: 1,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 130,
  }, // FDC 167767
  'sweetcorn-canned-drained': {
    saturatedFatPer100gHundredths: 25,
    saltPer100gHundredths: 51,
    fiberPer100gHundredths: 200,
  }, // FDC 169214
  'black-olives-canned': {
    saturatedFatPer100gHundredths: 228,
    saltPer100gHundredths: 184,
    fiberPer100gHundredths: 160,
  }, // FDC 169094
  'coconut-milk-canned': {
    saturatedFatPer100gHundredths: 1892,
    saltPer100gHundredths: 3,
    fiberPer100gHundredths: null,
  }, // FDC 170173
  'barbecue-sauce': {
    saturatedFatPer100gHundredths: 5,
    saltPer100gHundredths: 257,
    fiberPer100gHundredths: 90,
  }, // FDC 174523
  'beer-light': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 0,
  }, // FDC 168749
  'rose-wine': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 1,
    fiberPer100gHundredths: 0,
  }, // FDC 171908
  'dessert-wine-sweet': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 0,
  }, // FDC 173176
  'vodka-40-pct-alcohol': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 0,
  }, // FDC 174818
  'rum-40-pct-alcohol': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 0,
  }, // FDC 174817
  'gin-40-pct-alcohol': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 0,
  }, // FDC 174815
  'whiskey-43-pct-alcohol': {
    saturatedFatPer100gHundredths: 0,
    saltPer100gHundredths: 0,
    fiberPer100gHundredths: 0,
  }, // FDC 174819
  'coffee-cream-liqueur-17-pct-alcohol': {
    saturatedFatPer100gHundredths: 966,
    saltPer100gHundredths: 23,
    fiberPer100gHundredths: 0,
  }, // FDC 175098
  'pina-colada-prepared': {
    saturatedFatPer100gHundredths: 164,
    saltPer100gHundredths: 2,
    fiberPer100gHundredths: 30,
  }, // FDC 168752
  'whiskey-sour-prepared': {
    saturatedFatPer100gHundredths: 1,
    saltPer100gHundredths: 5,
    fiberPer100gHundredths: 0,
  }, // FDC 173662
  sake: { saturatedFatPer100gHundredths: 0, saltPer100gHundredths: 1, fiberPer100gHundredths: 0 }, // FDC 167723
};
