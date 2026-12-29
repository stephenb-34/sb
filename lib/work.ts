export const contact = {
  email: "Sb@stephenbarrington.com",
  instagram: "https://www.instagram.com/stephen.barrington_",
};

export type View = {
  image: string;
  top?: number;
  line?: number;
  focusX: number;
  shade?: number;
  dim?: number;
  ink: "light" | "dark";
};

export type Look = {
  slug: string;
  title: string;
  publication: string;
  credit: string;
  film?: string;
  landscape: View;
  portrait: View;
};

export const looks: Look[] = [
  {
    slug: "the-arts-issue",
    title: "The Arts Issue",
    publication: "Vogue Portugal",
    credit: "Photography Jay Zoo",
    landscape: { image: "arts-issue", line: 0.485, focusX: 0.44, ink: "dark" },
    portrait: { image: "arts-issue-portrait", line: 0.54, focusX: 0.45, ink: "dark" },
  },
  {
    slug: "entelechy",
    title: "Entelechy",
    publication: "Numéro Netherlands",
    credit: "Photography Ryan Tandya",
    landscape: { image: "entelechy", top: 0.12, focusX: 0.5, dim: 0.2, ink: "light" },
    portrait: { image: "entelechy-portrait", top: 0.06, focusX: 0.5, dim: 0.16, ink: "light" },
  },
  {
    slug: "state-of-control",
    title: "State of Control",
    publication: "Numéro Netherlands",
    credit: "Photography Apolinaria Kozlova",
    landscape: { image: "state-of-control", focusX: 0.5, shade: 0.35, dim: 0.24, ink: "light" },
    portrait: { image: "state-of-control-portrait", focusX: 0.55, shade: 0.35, dim: 0.24, ink: "light" },
  },
  {
    slug: "anti",
    title: "Anti",
    publication: "Numéro Netherlands",
    credit: "Photography Jay Zoo",
    landscape: { image: "anti", focusX: 0.5, shade: 0.35, dim: 0.12, ink: "light" },
    portrait: { image: "anti-portrait", focusX: 0.54, dim: 0.12, ink: "light" },
  },
  {
    slug: "laro-jr",
    title: "Laro Jr",
    publication: "Schön!",
    credit: "Photography Giuseppe Attanasio",
    landscape: { image: "laro", focusX: 0.5, shade: 0.35, dim: 0.26, ink: "light" },
    portrait: { image: "laro-portrait", focusX: 0.5, shade: 0.35, dim: 0.26, ink: "light" },
  },
  {
    slug: "alla",
    title: "Alla",
    publication: "Le Mile",
    credit: "Photography Stefan Kokovic",
    landscape: { image: "alla", top: 0.04, focusX: 0.5, shade: 0.45, dim: 0.16, ink: "light" },
    portrait: { image: "alla", focusX: 0.6, shade: 0.45, dim: 0.16, ink: "light" },
  },
];

export const closing: { view: View; film: string } = {
  view: { image: "closing", line: 0.5, focusX: 0.5, dim: 0.5, ink: "light" },
  film: "/images/closing.mp4",
};

export type Frame = {
  image: string;
  alt: string;
  width: number;
  height: number;
  credit?: string;
};

export type Shoot = {
  slug: string;
  title: string;
  publication: string;
  credit?: string;
  story?: string;
  cover?: string;
  spreads: Frame[][];
};

export const shoots: Shoot[] = [
  {
    slug: "the-arts-issue",
    title: "The Arts Issue",
    publication: "Vogue Portugal",
    credit: "Jay Zoo",
    story: "https://www.vogue.pt/fashion-film-art-issue-nov-story-stephen",
    spreads: [
      [
        { image: "shoots/arts-issue-1", alt: "Model in a full dark leather gown and pale headscarf", width: 3654, height: 4728 },
        { image: "shoots/arts-issue-2", alt: "Model in a wire headpiece and long patterned dress beside a black circle", width: 2310, height: 2989 },
      ],
      [
        { image: "shoots/arts-issue-3", alt: "Model in white lying face down across a long table, one heel in the air", width: 2550, height: 3300 },
      ],
      [
        { image: "shoots/arts-issue-4", alt: "Model with arms crossed overhead in a pale corset and a skirt of dried flowers", width: 5397, height: 6984 },
        { image: "shoots/arts-issue-5", alt: "Seated model in white with a beaded mask covering the face", width: 5343, height: 6914 },
      ],
      [
        { image: "shoots/arts-issue-6", alt: "Model in tall white boots and a dark crochet look with trailing fringe", width: 2550, height: 3300 },
        { image: "shoots/arts-issue-7", alt: "Model in a fitted dress and brimmed hat beside dark geometric blocks", width: 2550, height: 3300 },
      ],
      [
        { image: "shoots/arts-issue-8", alt: "Model upside down in a lace top and ruffled skirt with polka dot shoes", width: 4429, height: 5731 },
        { image: "shoots/arts-issue-9", alt: "Model in a long white dress seen between two tall white panels", width: 5343, height: 6914 },
      ],
    ],
  },
  {
    slug: "entelechy",
    title: "Entelechy",
    publication: "Numéro Netherlands",
    credit: "Ryan Tandya",
    story: "https://www.numeronetherlands.com/fashion/entelechy-editorial-by-ryan-tandya",
    spreads: [
      [
        { image: "shoots/entelechy-1", alt: "Model in a lilac pleated top and wide black trousers in front of a mirror", width: 4672, height: 7008 },
        { image: "shoots/entelechy-2", alt: "Model in a pale pink coat, one arm raised, casting a shadow", width: 4672, height: 7008 },
      ],
      [
        { image: "shoots/entelechy-3", alt: "Model in a white hood and yellow bustier dress, arms stretched across a lit wall", width: 7008, height: 4672 },
      ],
      [
        { image: "shoots/entelechy-4", alt: "Model in a blue pleated dress and white hood in a beam of light", width: 4672, height: 7008 },
        { image: "shoots/entelechy-5", alt: "Model in a magenta sculpted top and tall boots beside a concrete pillar", width: 4672, height: 7008 },
      ],
    ],
  },
  {
    slug: "state-of-control",
    title: "State of Control",
    publication: "Numéro Netherlands",
    credit: "Apolinaria Kozlova",
    story: "https://www.numeronetherlands.com/fashion/state-of-control-by-stephen-barrington",
    spreads: [
      [
        { image: "shoots/control-1", alt: "Model in a shaggy dusty pink coat with arms spread", width: 3773, height: 5281 },
        { image: "shoots/control-2", alt: "Model crouching in a black skirt and black pleated collar", width: 3634, height: 5087 },
      ],
      [
        { image: "shoots/control-3", alt: "Close portrait of a model in a black ribbed collar", width: 3488, height: 4884 },
        { image: "shoots/control-4", alt: "Two models in black and white looks leaning together", width: 4000, height: 5600 },
      ],
      [
        { image: "shoots/control-5", alt: "Model in a cream silk skirt and lace stockings, arms crossed", width: 3072, height: 4095 },
        { image: "shoots/control-6", alt: "Model in a wide black feathered hat, white lace collar and sheer black gloves", width: 3826, height: 5356 },
      ],
    ],
  },
  {
    slug: "anti",
    title: "Anti",
    publication: "Numéro Netherlands",
    credit: "Jay Zoo",
    story: "https://www.numeronetherlands.com/fashion/exclusive-editorial-by-jay-zoo",
    spreads: [
      [
        { image: "shoots/anti-1", alt: "Model in a red knit and wide red trousers against a teal wall", width: 3200, height: 4000 },
        { image: "shoots/anti-2", alt: "Two models in sculpted red and cream looks in an empty office", width: 3091, height: 4000 },
      ],
      [
        { image: "shoots/anti-3", alt: "Model in dark velvet and a hood standing on a metal chair", width: 3092, height: 4000 },
        { image: "shoots/anti-4", alt: "Model in a grey jacket leaning on a pale reception desk", width: 3091, height: 4000 },
      ],
      [
        { image: "shoots/anti-5", alt: "Model in a white lace mask, white shorts and black boots", width: 3091, height: 4000 },
        { image: "shoots/anti-6", alt: "Model in a long white coat leaning against office windows", width: 3091, height: 4000 },
      ],
    ],
  },
  {
    slug: "laro-jr",
    title: "Laro Jr",
    publication: "Schön!",
    credit: "Giuseppe Attanasio",
    spreads: [
      [
        { image: "shoots/laro-1", alt: "Laro Jr in a leather jacket with a shearling collar and checked boxer shorts", width: 6144, height: 8192 },
        { image: "shoots/laro-2", alt: "Laro Jr in a white tank top and a woven leather skirt with long fringe", width: 3619, height: 5426 },
      ],
      [
        { image: "shoots/laro-3", alt: "Laro Jr in a burgundy leather corset, tattooed hands crossed over his chest", width: 5464, height: 8192 },
      ],
    ],
  },
  {
    slug: "alla",
    title: "Alla",
    publication: "Le Mile",
    credit: "Stefan Kokovic",
    story: "https://www.lemilemagazine.com/art-archive/alla-kostromichova-interview",
    cover: "shoots/alla-2",
    spreads: [
      [
        { image: "shoots/alla-1", alt: "Black and white portrait of Alla in a large black sleeve", width: 2200, height: 1944 },
      ],
      [
        { image: "shoots/alla-2", alt: "Black and white photo of Alla mid kick in a wide black gown", width: 880, height: 1100 },
        { image: "shoots/alla-3", alt: "Alla in a long pale lace dress", width: 880, height: 1100 },
      ],
      [
        { image: "shoots/alla-4", alt: "Black and white photo of Alla in a black tulle hat and pale lace tights, hands over her chest", width: 880, height: 1100 },
        { image: "shoots/alla-5", alt: "Black and white photo of Alla in a short black coat and white shoes", width: 880, height: 1100 },
      ],
      [
        { image: "shoots/alla-6", alt: "Black and white portrait of Alla in a black tulle hat, looking over her shoulder", width: 880, height: 1100 },
      ],
      [
        { image: "shoots/alla-7", alt: "Black and white portrait of Alla with her head resting on a black sleeve", width: 880, height: 1100 },
        { image: "shoots/alla-8", alt: "Black and white photo of Alla in a black cutout top", width: 880, height: 1100 },
      ],
    ],
  },
  {
    slug: "archives",
    title: "Archives",
    publication: "Additional work",
    spreads: [
      [
        { image: "shoots/archive-1", alt: "Model with pale curls and dark lips in a red ruffled dress", width: 3744, height: 5616 },
      ],
      [
        { image: "shoots/archive-2", alt: "Black and white photo of a model in a studded top and long black skirt, arms raised", width: 4928, height: 7404, credit: "Stefan Kokovic" },
        { image: "shoots/archive-3", alt: "Model in black tulle against a blue grey backdrop", width: 4928, height: 7404, credit: "Stefan Kokovic" },
      ],
      [
        { image: "shoots/archive-4", alt: "Model in a long fringed top sitting on a park bench", width: 2650, height: 1987, credit: "Dan Carter" },
      ],
      [
        { image: "shoots/archive-5", alt: "Model in a tiered yellow tartan skirt and dark jacket beside a gold mirror", width: 1667, height: 2500 },
        { image: "shoots/archive-6", alt: "Model in a dark jacket, full black skirt and pale hat against a chalkboard", width: 1667, height: 2500 },
      ],
      [
        { image: "shoots/archive-7", alt: "Model in black feathers leaning forward in a dim red kitchen", width: 1793, height: 1080, credit: "Skies Carter" },
      ],
      [
        { image: "shoots/archive-8", alt: "Black and white photo of a model in a skirt covered in fabric flowers", width: 4928, height: 7404, credit: "Stefan Kokovic" },
        { image: "shoots/archive-9", alt: "Black and white photo of a model in a heart top and black tights, legs apart", width: 4928, height: 7404, credit: "Stefan Kokovic" },
      ],
      [
        { image: "shoots/archive-10", alt: "Black and white photo of a model in a long black coat with a sharp pointed collar", width: 4928, height: 7404 },
        { image: "shoots/archive-11", alt: "Black and white photo of a model in a zipped jacket with full fur sleeves and a slit black skirt", width: 4928, height: 7404 },
      ],
      [
        { image: "shoots/archive-12", alt: "Model in a dark denim jacket and jeans, hands on hips", width: 4928, height: 7404 },
        { image: "shoots/archive-13", alt: "Model bending forward in a silver quilted cape and black tights", width: 4928, height: 7404 },
      ],
      [
        { image: "shoots/archive-14", alt: "Dark portrait of a model in a black strapless top and silver earrings", width: 1006, height: 1554, credit: "Stefan Kokovic" },
        { image: "shoots/archive-15", alt: "Dark portrait of a model wrapped in black fabric with silver bracelets", width: 1006, height: 1554, credit: "Stefan Kokovic" },
      ],
      [
        { image: "shoots/archive-16", alt: "Two models face to face in pale textured tops and gold jewellery", width: 3921, height: 5489 },
        { image: "shoots/archive-17", alt: "Model in a grey ruffled knit dress leaning on a concrete pillar", width: 1366, height: 2048 },
      ],
      [
        { image: "shoots/archive-18", alt: "Model leaning back in red ruffled trousers against a wooden wall", width: 900, height: 1349 },
        { image: "shoots/archive-19", alt: "Two models in earthy layered looks among concrete ruins", width: 3072, height: 4096 },
      ],
      [
        { image: "shoots/archive-20", alt: "Behind the scenes, two people adjusting a purple look on a model", width: 2336, height: 3504 },
        { image: "shoots/archive-21", alt: "Behind the scenes, models being styled in a white office", width: 1536, height: 2048 },
      ],
      [
        { image: "shoots/archive-22", alt: "Behind the scenes, a person in a red tank top adjusting a model's grey jacket in a garden", width: 1200, height: 1600 },
        { image: "shoots/archive-23", alt: "Behind the scenes, a security screen showing rooms filled with clothing rails", width: 3024, height: 4032 },
      ],
    ],
  },
];
