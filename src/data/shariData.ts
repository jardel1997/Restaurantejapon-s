export const RAW_IMAGES = {
  barca: '/src/assets/images/shari_barca_hero_1796141728629.jpg',
  panorama: '/src/assets/images/shari_panorama_salao_1796141729204.jpg',
  combinado: '/src/assets/images/shari_combinado_pedra_1796141728660.jpg',
  nigiri: '/src/assets/images/shari_nigiri_salmao_1796141730213.jpg',
  temakiRolls: '/src/assets/images/shari_temaki_rolls_1796141730648.jpg',
  balcao: '/src/assets/images/shari_dia_balcao_1796141730944.jpg',
} as const;

export type DishKey =
  | 'combinado'
  | 'nigiri'
  | 'temaki'
  | 'filadelfia'
  | 'hotroll'
  | 'gyoza'
  | 'uramaki'
  | 'sashimi'
  | 'joe'
  | 'hossomaki';

export interface ProcessedAssets {
  barcaCutout: string;
  combinadoCutout: string;
  dishes: Record<DishKey, string>;
  diaPhotos: string[];
  muralPhotos: string[];
}

export const DEFAULT_ASSETS: ProcessedAssets = {
  barcaCutout: RAW_IMAGES.barca,
  combinadoCutout: RAW_IMAGES.combinado,
  dishes: {
    combinado: RAW_IMAGES.combinado,
    nigiri: RAW_IMAGES.nigiri,
    temaki: RAW_IMAGES.temakiRolls,
    filadelfia: RAW_IMAGES.temakiRolls,
    hotroll: RAW_IMAGES.temakiRolls,
    gyoza: RAW_IMAGES.temakiRolls,
    uramaki: RAW_IMAGES.combinado,
    sashimi: RAW_IMAGES.nigiri,
    joe: RAW_IMAGES.combinado,
    hossomaki: RAW_IMAGES.combinado,
  },
  diaPhotos: [
    RAW_IMAGES.nigiri,
    RAW_IMAGES.balcao,
    RAW_IMAGES.balcao,
    RAW_IMAGES.combinado,
    RAW_IMAGES.nigiri,
    RAW_IMAGES.panorama,
    RAW_IMAGES.temakiRolls,
    RAW_IMAGES.panorama,
  ],
  muralPhotos: [
    RAW_IMAGES.nigiri,
    RAW_IMAGES.temakiRolls,
    RAW_IMAGES.panorama,
    RAW_IMAGES.balcao,
    RAW_IMAGES.combinado,
    RAW_IMAGES.barca,
  ],
};

export interface MarqueeItem {
  label: string;
  dishKey: DishKey;
}

export const MARQUEE_ITEMS: MarqueeItem[] = [
  { label: 'Nigiri', dishKey: 'nigiri' },
  { label: 'Temaki', dishKey: 'temaki' },
  { label: 'Uramaki', dishKey: 'uramaki' },
  { label: 'Sashimi', dishKey: 'sashimi' },
  { label: 'Hot roll', dishKey: 'hotroll' },
  { label: 'Gyoza', dishKey: 'gyoza' },
  { label: 'Joe', dishKey: 'joe' },
  { label: 'Hossomaki', dishKey: 'hossomaki' },
];

export type ColorRole = 'hero' | 'papel' | 'tinta' | 'fria' | 'quente' | 'acento' | 'destaque';

export interface DiaHora {
  hora: string;
  titulo: string;
  texto: string;
  corFundo: ColorRole;
  corTexto: ColorRole;
  photoIndices: [number, number];
  photoAlts: [string, string];
}

export const DIA_HORAS: DiaHora[] = [
  {
    hora: '06h',
    titulo: 'O peixe chega',
    texto:
      'Salmão, atum e peixe branco direto da Ceagesp, no gelo. O sushiman escolhe peça por peça antes de a cidade acordar.',
    corFundo: 'fria',
    corTexto: 'papel',
    photoIndices: [0, 1],
    photoAlts: [
      'Cortes frescos de salmão e sashimi preparados no balcão',
      'Sushiman separando e fatiando o peixe fresco na tábua',
    ],
  },
  {
    hora: '10h',
    titulo: 'O arroz descansa',
    texto:
      'Doze quilos de arroz por dia, temperado com vinagre de arroz e abanado na tina de madeira até ficar morno.',
    corFundo: 'papel',
    corTexto: 'tinta',
    photoIndices: [2, 3],
    photoAlts: [
      'Mãos moldando o shari morno ao lado da tina de madeira hangiri',
      'Arroz temperado montado em nigiris e uramakis na pedra',
    ],
  },
  {
    hora: '12h',
    titulo: 'O balcão abre',
    texto:
      'Catorze lugares de frente para os sushimen. No almoço, executivo com missoshiru e oito peças por R$ 49.',
    corFundo: 'acento',
    corTexto: 'tinta',
    photoIndices: [4, 5],
    photoAlts: [
      'Prato de nigiri e sashimi servido no balcão de madeira',
      'Sushimen trabalhando atrás do balcão no salão da Liberdade',
    ],
  },
  {
    hora: '23h',
    titulo: 'Último temaki',
    texto:
      'O rodízio vai até as 23h e a cozinha só apaga a luz depois do último pedido do delivery.',
    corFundo: 'tinta',
    corTexto: 'papel',
    photoIndices: [6, 7],
    photoAlts: [
      'Temaki de salmão, hot rolls e gyoza saindo nos últimos pedidos',
      'Salão iluminado por lanternas vermelhas no fim da noite',
    ],
  },
];

export interface PanoramaTag {
  id: string;
  titulo: string;
  detalhe: string;
  leftPercent: number;
  topPercent: number;
}

export const PANORAMA_TAGS: PanoramaTag[] = [
  {
    id: 'tabua',
    titulo: 'A tábua',
    detalhe: 'Salmão cortado na hora',
    leftPercent: 16,
    topPercent: 48,
  },
  {
    id: 'balcao',
    titulo: 'O balcão',
    detalhe: '3 sushimen, 14 lugares',
    leftPercent: 48,
    topPercent: 38,
  },
  {
    id: 'salao',
    titulo: 'O salão',
    detalhe: 'Rodízio das 18h às 23h',
    leftPercent: 80,
    topPercent: 45,
  },
];

export interface CardapioCard {
  id: string;
  dishKey: DishKey;
  nome: string;
  preco: number;
  precoLabel: string;
  quantidade: string;
  descricao: string;
  cor: 'papel' | 'quente' | 'acento' | 'hero';
  destaque?: string;
  categoria: 'Combinados' | 'Sushi' | 'Temaki & Rolls' | 'Quentes';
}

export const CARDAPIO_CARDS: CardapioCard[] = [
  {
    id: 'combinado',
    dishKey: 'combinado',
    nome: 'Combinado',
    preco: 129,
    precoLabel: 'R$ 129',
    quantidade: '32 peças · serve 2',
    descricao: 'Nigiri, sashimi, uramaki, hossomaki e joe de salmão.',
    cor: 'papel',
    destaque: 'Mais pedido',
    categoria: 'Combinados',
  },
  {
    id: 'nigiri',
    dishKey: 'nigiri',
    nome: 'Nigiri',
    preco: 18,
    precoLabel: 'R$ 18',
    quantidade: '2 peças',
    descricao: 'Arroz morno, salmão cortado na hora e um toque de wasabi.',
    cor: 'quente',
    categoria: 'Sushi',
  },
  {
    id: 'temaki',
    dishKey: 'temaki',
    nome: 'Temaki',
    preco: 34,
    precoLabel: 'R$ 34',
    quantidade: '1 cone',
    descricao: 'Nori crocante, salmão em cubos, cream cheese e cebolinha.',
    cor: 'acento',
    categoria: 'Temaki & Rolls',
  },
  {
    id: 'filadelfia',
    dishKey: 'filadelfia',
    nome: 'Filadélfia',
    preco: 39,
    precoLabel: 'R$ 39',
    quantidade: '8 peças',
    descricao: 'Salmão, cream cheese e gergelim por fora.',
    cor: 'hero',
    categoria: 'Temaki & Rolls',
  },
  {
    id: 'hotroll',
    dishKey: 'hotroll',
    nome: 'Hot roll',
    preco: 36,
    precoLabel: 'R$ 36',
    quantidade: '10 peças',
    descricao: 'Empanado na hora, molho tarê e cebolinha.',
    cor: 'papel',
    categoria: 'Quentes',
  },
  {
    id: 'gyoza',
    dishKey: 'gyoza',
    nome: 'Gyoza',
    preco: 32,
    precoLabel: 'R$ 32',
    quantidade: '6 unidades',
    descricao: 'Recheio de porco e legumes, fundo crocante na chapa.',
    cor: 'quente',
    categoria: 'Quentes',
  },
];

export const FULL_MENU_EXTRAS: CardapioCard[] = [
  {
    id: 'sashimi',
    dishKey: 'sashimi',
    nome: 'Sashimi de salmão',
    preco: 44,
    precoLabel: 'R$ 44',
    quantidade: '10 fatias',
    descricao: 'Corte alto da barriga e lombo, servido no gelo com rabanete.',
    cor: 'acento',
    categoria: 'Sushi',
  },
  {
    id: 'joe',
    dishKey: 'joe',
    nome: 'Joe de salmão',
    preco: 28,
    precoLabel: 'R$ 28',
    quantidade: '4 peças',
    descricao: 'Enrolado de salmão fresco com salmão batido, cebolinha e ovas.',
    cor: 'hero',
    categoria: 'Sushi',
  },
  {
    id: 'missoshiru',
    dishKey: 'nigiri',
    nome: 'Missoshiru da casa',
    preco: 16,
    precoLabel: 'R$ 16',
    quantidade: '1 tigela',
    descricao: 'Caldo dashi quente, missô branco, tofu macio e cebolinha.',
    cor: 'papel',
    categoria: 'Quentes',
  },
  {
    id: 'barca-shari',
    dishKey: 'combinado',
    nome: 'Barca Shari',
    preco: 189,
    precoLabel: 'R$ 189',
    quantidade: '48 peças · serve 3',
    descricao: 'Nossa barca de madeira com nigiri, sashimi de atum e salmão, joe e uramaki.',
    cor: 'quente',
    categoria: 'Combinados',
  },
];

export interface MuralPolaroid {
  id: string;
  frase: string;
  autor: string;
  bairro: string;
  leftPercent: number;
  topPercent: number;
  rotateDeg: number;
  photoIndex: number;
}

export const MURAL_POLAROIDS: MuralPolaroid[] = [
  {
    id: 'p1',
    frase: 'Sexta de balcão e nigiri saindo morno na mão.',
    autor: 'Camila T.',
    bairro: 'Aclimação',
    leftPercent: 3,
    topPercent: 3,
    rotateDeg: -6,
    photoIndex: 0,
  },
  {
    id: 'p2',
    frase: 'Temaki crocante até a última mordida.',
    autor: 'Lucas M.',
    bairro: 'Paraíso',
    leftPercent: 36,
    topPercent: 1,
    rotateDeg: 4,
    photoIndex: 1,
  },
  {
    id: 'p3',
    frase: 'Três sushimen que não param nem às 22h.',
    autor: 'Rafaela K.',
    bairro: 'Liberdade',
    leftPercent: 69,
    topPercent: 5,
    rotateDeg: -4,
    photoIndex: 2,
  },
  {
    id: 'p4',
    frase: 'O arroz ainda vem na temperatura certa.',
    autor: 'Thiago N.',
    bairro: 'Vila Mariana',
    leftPercent: 9,
    topPercent: 52,
    rotateDeg: 5,
    photoIndex: 3,
  },
  {
    id: 'p5',
    frase: 'Combinado de domingo que salvou a noite.',
    autor: 'Beatriz S.',
    bairro: 'Pinheiros',
    leftPercent: 41,
    topPercent: 50,
    rotateDeg: -3,
    photoIndex: 4,
  },
  {
    id: 'p6',
    frase: 'Barca inteira para comemorar em grupo.',
    autor: 'Henrique O.',
    bairro: 'Bela Vista',
    leftPercent: 72,
    topPercent: 53,
    rotateDeg: 6,
    photoIndex: 5,
  },
];

export const COMANDA_INFO = {
  mesa: 'MESA 07',
  endereco: 'Rua Galvão Bueno, 412 · Liberdade, São Paulo',
  horarios: [
    { label: 'Seg a qui', valor: '11h30 às 23h' },
    { label: 'Sex e sáb', valor: '11h30 à 0h' },
    { label: 'Domingo', valor: '12h às 22h' },
    { label: 'Rodízio', valor: 'R$ 119 por pessoa' },
  ],
  telefone: '(11) 3208-4419',
  telefoneHref: 'tel:+551132084419',
  despedida: 'Arigatô! Volte com fome.',
  copyright: '© 2026 Shari · @sharisushi',
};
