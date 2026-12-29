// Зовнішній опис дівчат. Ключ це файл портрета, тому опис «переїжджає» разом із фото.
// Заповнюй лише те, що потрібно: порожні поля гра не показує.
export type Appearance = {
  height: string;  // зріст
  weight: string;  // вага
  build: string;   // статура
  hair: string;    // волосся
  note: string;    // особлива риса (показується курсивом)
};

export const APPEARANCE: Record<string, Appearance> = {
  // Anya (Україна)
  'p1.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, toned, small chest, narrow waist, well-proportioned',
    hair: 'light brown/blonde, tied back, medium length',
    note: 'large ornamental tattoo under the chest and a small one on the arm',
  },
  // Veronica (Україна)
  'p2.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'athletic and slim, well-trained, defined arm and leg muscles, medium chest',
    hair: 'chestnut with red tones, in a high bun',
    note: 'heavily tattooed: a snake on her stomach, a butterfly, lettering, flowers on her legs',
  },
  // Nastya (Україна)
  'p3.jpg': {
    height: '162–167 cm', weight: '58–64 kg',
    build: 'medium, slightly softer, defined hips and glutes, medium chest',
    hair: 'bright red, medium length, worn loose',
    note: 'snake tattoo on her thigh and several small tattoos on arms and body',
  },
  // Oleksandra (Україна)
  'p4.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium, soft curves, noticeable hips, small-to-medium chest',
    hair: 'dark brown, long, thick and curly',
    note: 'navel piercing, star tattoo on her arm',
  },
  // Katya (Україна)
  'p5.jpg': {
    height: '165–170 cm', weight: '58–65 kg',
    build: 'curvy, rugged athletic build, large chest, defined waist, full hips',
    hair: 'bright red, long and wavy',
    note: 'several small tattoos, piercings and jewellery',
  },
  // Sofia (Україна)
  'p6.jpg': {
    height: '167–172 cm', weight: '62–68 kg',
    build: 'medium-curvy, soft shape, large chest, noticeable belly and hips',
    hair: 'bright red, long and wavy',
    note: 'tattoos on arms and legs',
  },
  // Aurora (Італія)
  'p7.jpg': {
    height: '168–173 cm', weight: '55–60 kg',
    build: 'slim, toned, well-proportioned, medium chest',
    hair: 'light blonde, long, with bangs',
    note: 'navel piercing',
  },
  // Francesca (Італія)
  'p8.jpg': {
    height: '162–167 cm', weight: '52–57 kg',
    build: 'slim, toned, small chest, narrow waist',
    hair: 'dark red/burgundy, short to medium, straight',
    note: 'many tattoos: lettering on her stomach, flowers, arm tattoos',
  },
  // Alice (Італія)
  'p9.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium build with full curves, large chest, noticeable hips',
    hair: 'dark, short, tied up',
    note: 'no noticeable tattoos',
  },
  // Rosa (Італія)
  'p10.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'athletic, well-trained, defined leg and glute muscles, medium chest',
    hair: 'dark, short, tied up',
    note: 'very toned, athletic figure',
  },
  // Serena (Італія)
  'p11.jpg': {
    height: '160–165 cm', weight: '60–67 kg',
    build: 'curvy, large chest, full hips, soft shape',
    hair: 'blonde with pink and blue streaks, tied up',
    note: '"Lucky You" tattoo on her stomach, many arm tattoos, a scar on her leg',
  },
  // Maria (Італія)
  'p12.jpg': {
    height: '162–167 cm', weight: '50–55 kg',
    build: 'very slim and petite, small chest, narrow waist',
    hair: 'black with purple bangs, long and straight',
    note: 'tattoos all over (arms, chest, stomach, legs), wears a choker',
  },
  // Lucía (Іспанія)
  'p13.jpg': {
    height: '160–165 cm', weight: '58–65 kg',
    build: 'medium-curvy, soft shape, noticeable belly and hips, medium chest',
    hair: 'dark brown, medium length, straight',
    note: 'nose and navel piercings',
  },
  // Martina (Іспанія)
  'p14.jpg': {
    height: '168–173 cm', weight: '55–60 kg',
    build: 'slim, well-proportioned, medium chest, long legs',
    hair: 'light blonde, long and straight',
    note: 'almost no visible tattoos or piercings',
  },
  // Valeria (Іспанія)
  'p15.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, toned, small chest, narrow waist',
    hair: 'red with bangs, long and straight',
    note: 'arm tattoo, studded belt',
  },
  // Vera (Іспанія)
  'p16.jpg': {
    height: '168–173 cm', weight: '52–57 kg',
    build: 'very slim, model-like, toned, small chest',
    hair: 'light brown, long and straight',
    note: 'almost no tattoos',
  },
  // Camila (Іспанія)
  'p17.jpg': {
    height: '170–175 cm', weight: '55–60 kg',
    build: 'slim, long legs, well-proportioned, medium chest',
    hair: 'bright red, long and wavy',
    note: 'almost no tattoos',
  },
  // Zoe (Іспанія)
  'p18.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'athletic and slim, well-trained, defined glutes and legs, medium chest',
    hair: 'dark, long and straight',
    note: 'no noticeable tattoos',
  },
  // Camille (Франція)
  'p19.jpg': {
    height: '160–165 cm', weight: '65–72 kg',
    build: 'curvy and sturdy, soft shape, big belly, full hips and chest',
    hair: 'blue, short to medium',
    note: 'arm tattoo',
  },
  // Manon (Франція)
  'p20.jpg': {
    height: '160–165 cm', weight: '65–72 kg',
    build: 'curvy, large chest, soft belly, full hips',
    hair: 'light blonde, tied up',
    note: 'no noticeable tattoos',
  },
  // Margaux (Франція)
  'p21.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'slim-athletic, toned, defined waist, medium-to-large chest, shapely hips',
    hair: 'dark with burgundy ends, long and straight',
    note: 'no noticeable tattoos',
  },
  // Juliette (Франція)
  'p22.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium chest, noticeable hips',
    hair: 'light brown, medium length, wavy',
    note: 'wears glasses, almost no tattoos',
  },
  // Capucine (Франція)
  'p23.jpg': {
    height: '168–173 cm', weight: '58–64 kg',
    build: 'medium, toned, medium-to-large chest, well-proportioned',
    hair: 'black, long and straight',
    note: 'no noticeable tattoos',
  },
  // Inès (Франція)
  'p24.jpg': {
    height: '160–165 cm', weight: '55–62 kg',
    build: 'medium, slightly softer, small-to-medium chest, noticeable belly',
    hair: 'blonde with blue streaks, medium length',
    note: 'shoulder tattoo',
  },
  // Agnieszka (Польща)
  'p25.jpg': {
    height: '168–173 cm', weight: '52–57 kg',
    build: 'very slim, model-like, toned abs, small chest, long legs',
    hair: 'dark brown, long and straight',
    note: 'no noticeable tattoos',
  },
  // Weronika (Польща)
  'p26.jpg': {
    height: '162–167 cm', weight: '52–57 kg',
    build: 'slim, toned, small chest, narrow waist',
    hair: 'black, long and straight',
    note: 'heavily tattooed arms and body, navel piercing',
  },
  // Zofia (Польща)
  'p27.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'bodybuilder-type, highly defined muscles (arms, abs, shoulders), small chest',
    hair: 'blonde, medium length, straight',
    note: 'extremely muscular physique',
  },
  // Karolina (Польща)
  'p28.jpg': {
    height: '165–170 cm', weight: '60–67 kg',
    build: 'rugged athletic, defined arm and shoulder muscles, medium chest, sturdy build',
    hair: 'black, long and straight',
    note: 'navel piercing, noticeable musculature',
  },
  // Dominika (Польща)
  'p29.jpg': {
    height: '160–165 cm', weight: '58–65 kg',
    build: 'curvy, very large chest, soft shape, noticeable hips',
    hair: 'platinum blonde, long and wavy',
    note: 'no noticeable tattoos',
  },
  // Kamila (Польща)
  'p30.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'athletic and slim, toned abs, medium chest, defined arms',
    hair: 'platinum blonde, long and straight',
    note: 'no noticeable tattoos, good muscle tone',
  },
  // Greta (Німеччина)
  'p31.jpg': {
    height: '162–167 cm', weight: '52–57 kg',
    build: 'slim, toned, small-to-medium chest, narrow waist',
    hair: 'chestnut, short to medium, wavy',
    note: 'small tattoo on the hip, a scar or mark on the arm',
  },
  // Svenja (Німеччина)
  'p32.jpg': {
    height: '168–173 cm', weight: '52–57 kg',
    build: 'very slim, model-like, toned, small chest, long legs',
    hair: 'light blonde, long, wavy (wet)',
    note: 'no noticeable tattoos',
  },
  // Franziska (Німеччина)
  'p33.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'athletic and slim, toned, medium chest, visible arm and ab muscles',
    hair: 'light brown, long and straight',
    note: 'navel piercing, mature look (40+)',
  },
  // Lena (Німеччина)
  'p34.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, well-proportioned, medium chest, narrow waist',
    hair: 'dark brown, long and straight',
    note: 'no noticeable tattoos',
  },
  // Britta (Німеччина)
  'p35.jpg': {
    height: '160–165 cm', weight: '50–55 kg',
    build: 'very slim and petite, small chest, narrow hips',
    hair: 'light brown, medium length, with bangs, in pigtails',
    note: 'small shoulder tattoos',
  },
  // Nadine (Німеччина)
  'p36.jpg': {
    height: '160–165 cm', weight: '58–65 kg',
    build: 'curvy, large chest, full hips and glutes, soft shape',
    hair: 'powder pink, short bob',
    note: 'many tattoos (roses, lettering), navel piercing',
  },
  // Astrid (Швеція)
  'p37.jpg': {
    height: '170–175 cm', weight: '58–64 kg',
    build: 'slim-athletic, toned, medium chest, long legs',
    hair: 'platinum blonde, long and straight',
    note: 'many large tattoos all over (mandala on the stomach, sleeves, legs)',
  },
  // Saga (Швеція)
  'p38.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium chest, noticeable hips',
    hair: 'honey blonde, long and wavy',
    note: 'no noticeable tattoos',
  },
  // Freja (Швеція)
  'p39.jpg': {
    height: '162–167 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium chest, noticeable hips',
    hair: 'dark brown, medium length, wavy',
    note: 'many tattoos (a wolf, flowers, a skull on the thigh)',
  },
  // Elsa (Швеція)
  'p40.jpg': {
    height: '160–165 cm', weight: '58–65 kg',
    build: 'curvy, large chest, full hips, soft shape',
    hair: 'ash blonde, medium length, straight',
    note: 'navel piercing',
  },
  // Sigrid (Швеція)
  'p41.jpg': {
    height: '160–165 cm', weight: '58–65 kg',
    build: 'medium-curvy, soft shape, medium chest, noticeable belly and hips',
    hair: 'platinum ash blonde, medium length, wavy',
    note: 'lots of bright tattoos all over (arms, stomach, legs)',
  },
  // Linnea (Швеція)
  'p42.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'slim, toned, medium chest, narrow waist',
    hair: 'black, long and straight',
    note: 'large tattoo on the neck/chest, arm tattoos, navel piercing',
  },
  // Charlotte (Британія)
  'p43.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium with full curves, medium-to-large chest, noticeable hips',
    hair: 'dark brown, medium length, straight',
    note: 'no noticeable large tattoos',
  },
  // Poppy (Британія)
  'p44.jpg': {
    height: '165–170 cm', weight: '48–53 kg',
    build: 'very slim, model-like, petite, small chest, long legs',
    hair: 'dark, long and straight',
    note: 'no noticeable tattoos',
  },
  // Imogen (Британія)
  'p45.jpg': {
    height: '165–170 cm', weight: '58–64 kg',
    build: 'athletic medium, sturdy, medium chest, noticeable hips and legs',
    hair: 'blonde, long and straight',
    note: 'small arm tattoos',
  },
  // Harriet (Британія)
  'p46.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, toned, small chest, narrow waist',
    hair: 'light blonde, medium length, straight',
    note: 'no noticeable tattoos',
  },
  // Eleanor (Британія)
  'p47.jpg': {
    height: '165–170 cm', weight: '58–64 kg',
    build: 'athletic, defined arm and ab muscles, medium chest, strong legs',
    hair: 'bright red, long and wavy',
    note: 'sleeve tattoo on the arm',
  },
  // Phoebe (Британія)
  'p48.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'athletic and slim, very toned, defined muscles, medium chest, shapely hips',
    hair: 'dark locs, medium length',
    note: 'no noticeable tattoos, very defined figure',
  },
  // Jessica (США)
  'p49.jpg': {
    height: '168–173 cm', weight: '55–60 kg',
    build: 'slim-athletic, toned, medium chest, narrow waist',
    hair: 'dark brown, tied up',
    note: 'no noticeable tattoos',
  },
  // Ashley (США)
  'p50.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'athletic, toned, medium chest, visible musculature',
    hair: 'light brown, tied up',
    note: 'sporty, wrestler\'s build',
  },
  // Megan (США)
  'p51.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, very toned, defined abs, medium chest',
    hair: 'black with copper ends, medium length, wavy',
    note: 'no large tattoos',
  },
  // Taylor (США)
  'p52.jpg': {
    height: '165–170 cm', weight: '58–64 kg',
    build: 'athletic medium, sturdy, medium chest, visible arm muscles',
    hair: 'blonde, tied up',
    note: 'small arm tattoo',
  },
  // Brooke (США)
  'p53.jpg': {
    height: '168–173 cm', weight: '52–57 kg',
    build: 'very slim, model-like, toned, small chest, long legs',
    hair: 'dark, tied up',
    note: 'no noticeable tattoos',
  },
  // Savannah (США)
  'p54.jpg': {
    height: '165–170 cm', weight: '50–55 kg',
    build: 'slim and petite, small chest, narrow waist',
    hair: 'light brown, in a bun',
    note: 'many tattoos on arms and body',
  },
  // Yuki (Японія)
  'p55.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'medium, soft curves, medium-to-large chest, noticeable hips',
    hair: 'light brown, long and wavy',
    note: 'small chest tattoo',
  },
  // Sakura (Японія)
  'p56.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium chest, noticeable belly',
    hair: 'dark brown, tied up',
    note: 'several tattoos on arms, chest and stomach',
  },
  // Haruka (Японія)
  'p57.jpg': {
    height: '168–173 cm', weight: '52–57 kg',
    build: 'very slim, model-like, toned, small-to-medium chest, long legs',
    hair: 'dark brown, long and straight',
    note: 'no noticeable tattoos',
  },
  // Mio (Японія)
  'p58.jpg': {
    height: '160–165 cm', weight: '52–57 kg',
    build: 'slim, toned, medium chest, narrow waist',
    hair: 'platinum blonde, very short (bob/pixie)',
    note: 'arm and stomach tattoos, nose and navel piercings',
  },
  // Noriko (Японія)
  'p59.jpg': {
    height: '160–165 cm', weight: '48–53 kg',
    build: 'very slim and petite, small chest, narrow hips',
    hair: 'blonde, two braids',
    note: 'sporty, wrestler\'s build',
  },
  // Akari (Японія)
  'p60.jpg': {
    height: '160–165 cm', weight: '50–55 kg',
    build: 'slim-athletic, visible arm muscles, small chest',
    hair: 'dark brown, tied up',
    note: 'nose and navel piercings, sporty build',
  },
  // Camila (Бразилія)
  'p61.jpg': {
    height: '160–165 cm', weight: '58–65 kg',
    build: 'medium-curvy, sturdy, large chest, noticeable arms and hips',
    hair: 'dark brown, tied up',
    note: 'navel piercing, sporty wrestler\'s build',
  },
  // Beatriz (Бразилія)
  'p62.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim-athletic, toned, small chest, defined abs',
    hair: 'light brown, long braid',
    note: 'sporty build',
  },
  // Larissa (Бразилія)
  'p63.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium chest, noticeable belly',
    hair: 'platinum blonde, very short (pixie)',
    note: 'no noticeable tattoos',
  },
  // Fernanda (Бразилія)
  'p64.jpg': {
    height: '160–165 cm', weight: '50–55 kg',
    build: 'slim and petite, small chest',
    hair: 'light brown, ponytail with bangs',
    note: 'no noticeable tattoos',
  },
  // Gabriela (Бразилія)
  'p65.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium-to-large chest',
    hair: 'platinum blonde, medium length, straight',
    note: 'no noticeable tattoos',
  },
  // Thaís (Бразилія)
  'p66.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim-athletic, toned, small chest',
    hair: 'light brown, tied up',
    note: 'sporty build',
  },
  // Andreea (Румунія)
  'p67.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, well-proportioned, medium chest, narrow waist',
    hair: 'light brown, long and wavy',
    note: 'no noticeable tattoos',
  },
  // Ioana (Румунія)
  'p68.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'athletic, defined arm muscles, medium chest',
    hair: 'dark red, very short',
    note: 'noticeable musculature',
  },
  // Elena (Румунія)
  'p69.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, toned, small-to-medium chest',
    hair: 'blonde, long, in a ponytail',
    note: 'gothic style, no large tattoos',
  },
  // Maria (Румунія)
  'p70.jpg': {
    height: '160–165 cm', weight: '50–55 kg',
    build: 'slim, soft shape, small-to-medium chest',
    hair: 'light brown, medium length, wavy',
    note: 'no noticeable tattoos',
  },
  // Cristina (Румунія)
  'p71.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium chest, noticeable belly',
    hair: 'black, short',
    note: 'tattoos on arms and stomach',
  },
  // Diana (Румунія)
  'p72.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, very toned, defined abs, medium chest',
    hair: 'dark brown, long',
    note: 'no noticeable tattoos',
  },
  // Valeria (Мексика)
  'p73.jpg': {
    height: '160–165 cm', weight: '52–57 kg',
    build: 'slim, toned, medium chest',
    hair: 'dark brown, short, asymmetrical',
    note: 'many arm tattoos',
  },
  // Ximena (Мексика)
  'p74.jpg': {
    height: '160–165 cm', weight: '60–68 kg',
    build: 'curvy and sturdy, large chest, noticeable belly and arms',
    hair: 'dark, tied up',
    note: 'wears glasses, solid athletic build',
  },
  // Guadalupe (Мексика)
  'p75.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'medium, toned, medium-to-large chest',
    hair: 'light brown, medium length',
    note: 'no noticeable tattoos',
  },
  // Daniela (Мексика)
  'p76.jpg': {
    height: '160–165 cm', weight: '50–55 kg',
    build: 'slim and petite, small chest',
    hair: 'light brown, medium length',
    note: 'rhinestone nose piercing',
  },
  // Renata (Мексика)
  'p77.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium chest, noticeable hips',
    hair: 'blonde, long and wavy',
    note: 'small arm tattoo',
  },
  // Itzel (Мексика)
  'p78.jpg': {
    height: '165–170 cm', weight: '60–67 kg',
    build: 'curvy, very large chest, toned abs, defined hips',
    hair: 'dark brown, long and wavy',
    note: 'many tattoos on arms, stomach and thighs, navel piercing',
  },
  // Mei (Китай)
  'p79.jpg': {
    height: '165–170 cm', weight: '50–55 kg',
    build: 'very slim and petite, small chest',
    hair: 'very light, almost white blonde, tied up',
    note: 'no noticeable tattoos',
  },
  // Lan (Китай)
  'p80.jpg': {
    height: '160–165 cm', weight: '60–68 kg',
    build: 'curvy and sturdy, soft shape, large chest, noticeable belly',
    hair: 'dark brown, tied up',
    note: 'no noticeable tattoos',
  },
  // Xiu (Китай)
  'p81.jpg': {
    height: '165–170 cm', weight: '50–55 kg',
    build: 'very slim and petite, small chest',
    hair: 'light brown, tied up',
    note: 'sporty build',
  },
  // Jing (Китай)
  'p82.jpg': {
    height: '160–165 cm', weight: '50–55 kg',
    build: 'slim and petite, small chest, visible ribs',
    hair: 'light brown with ginger ends, tied up',
    note: 'shoulder tattoo',
  },
  // Hua (Китай)
  'p83.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'athletic and slim, toned, medium chest, visible musculature',
    hair: 'light brown, tied up',
    note: 'sporty build',
  },
  // Yan (Китай)
  'p84.jpg': {
    height: '160–165 cm', weight: '52–57 kg',
    build: 'slim, soft shape, small-to-medium chest',
    hair: 'blonde, two long braids',
    note: 'tattoos on arms and thigh',
  },
  // Elif (Туреччина)
  'p85.jpg': {
    height: '160–165 cm', weight: '50–55 kg',
    build: 'slim and petite, small chest',
    hair: 'light brown, medium length, straight',
    note: 'no noticeable tattoos',
  },
  // Zeynep (Туреччина)
  'p86.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium chest',
    hair: 'dark with pink-purple streaks, two ponytails',
    note: 'bright arm tattoo',
  },
  // Ayşe (Туреччина)
  'p87.jpg': {
    height: '160–165 cm', weight: '58–65 kg',
    build: 'medium-curvy, large chest, soft shape, noticeable belly',
    hair: 'blonde, in a bun',
    note: 'no noticeable tattoos',
  },
  // Merve (Туреччина)
  'p88.jpg': {
    height: '160–165 cm', weight: '52–57 kg',
    build: 'slim, toned, medium chest, defined hips',
    hair: 'dark brown, long and wavy',
    note: 'tattoos on stomach, arm and thigh, navel piercing, scars on the arm',
  },
  // Selin (Туреччина)
  'p89.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'athletic and slim, toned, medium chest',
    hair: 'dark brown, tied up',
    note: 'arm tattoo',
  },
  // Büşra (Туреччина)
  'p90.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'slim, toned, medium chest, shapely hips',
    hair: 'light brown, long and straight',
    note: 'no noticeable tattoos',
  },
  // Inês (Португалія)
  'p91.jpg': {
    height: '160–165 cm', weight: '50–55 kg',
    build: 'slim and petite, small chest',
    hair: 'blonde, two long braids',
    note: '"Beautiful" tattoo on the chest',
  },
  // Matilde (Португалія)
  'p92.jpg': {
    height: '168–173 cm', weight: '52–57 kg',
    build: 'very slim, model-like, toned, small chest',
    hair: 'dark brown, long and straight',
    note: 'no noticeable tattoos',
  },
  // Joana (Португалія)
  'p93.jpg': {
    height: '160–165 cm', weight: '52–57 kg',
    build: 'athletic and slim, visible arm muscles, small chest',
    hair: 'blonde, ponytail',
    note: 'small stomach tattoo',
  },
  // Rita (Португалія)
  'p94.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, well-proportioned, small-to-medium chest',
    hair: 'chestnut, medium-length bob',
    note: 'no noticeable tattoos',
  },
  // Sofia (Португалія)
  'p95.jpg': {
    height: '160–165 cm', weight: '58–65 kg',
    build: 'curvy, large chest, soft shape, noticeable arms',
    hair: 'dark brown, tied up',
    note: 'arm tattoos',
  },
  // Marta (Португалія)
  'p96.jpg': {
    height: '165–170 cm', weight: '58–64 kg',
    build: 'medium-curvy, large chest, toned waist',
    hair: 'black, long and wavy',
    note: 'heavily tattooed all over (a hamsa on the stomach, lettering, flowers)',
  },
  // Sloane (підпілля)
  'p97.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium-to-large chest',
    hair: 'bright red, long',
    note: 'arm tattoo',
  },
  // Freya (підпілля)
  'p98.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim-athletic, toned, small chest, defined abs',
    hair: 'light brown, tied up',
    note: 'many tattoos (a large one on the torso, sleeves, legs)',
  },
  // Rocco (підпілля)
  'p99.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium-to-large chest',
    hair: 'black, wet, medium length',
    note: 'chest tattoo',
  },
  // Anika (підпілля)
  'p100.jpg': {
    height: '160–165 cm', weight: '52–57 kg',
    build: 'slim, soft shape, medium chest, noticeable hips',
    hair: 'light brown, long and straight',
    note: 'wears glasses, no noticeable tattoos',
  },
  // Marta (підпілля)
  'p101.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, toned, small chest, long legs',
    hair: 'dark brown, long and straight',
    note: 'navel piercing',
  },
  // Olga (підпілля)
  'p102.jpg': {
    height: '160–165 cm', weight: '52–57 kg',
    build: 'slim, toned, medium chest, narrow waist',
    hair: 'dark brown, long and straight',
    note: 'no noticeable tattoos',
  },
  // Brenna (підпілля)
  'p103.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, well-proportioned, medium chest',
    hair: 'platinum blonde, medium length, straight',
    note: 'no noticeable tattoos',
  },
  // Morgan (підпілля)
  'p104.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, toned, small-to-medium chest',
    hair: 'red, long and wavy',
    note: 'no noticeable tattoos',
  },
  // Tamsin (підпілля)
  'p105.jpg': {
    height: '165–170 cm', weight: '50–55 kg',
    build: 'very slim, model-like, small chest, long legs',
    hair: 'light brown, long and straight',
    note: 'no noticeable tattoos',
  },
  // Nadia (підпілля)
  'p106.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, toned, small chest, narrow waist',
    hair: 'black, long and straight',
    note: 'no noticeable tattoos',
  },
  // Iris (підпілля)
  'p107.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium chest, noticeable hips',
    hair: 'light brown, long, wet',
    note: 'no noticeable tattoos',
  },
  // Ines (підпілля)
  'p108.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, toned, small chest, long legs',
    hair: 'light brown, ponytail',
    note: 'small arm tattoo',
  },
  // Ingrid (підпілля), Hana (підпілля), Zelda (підпілля)
  'p109.jpg': {
    height: '165–170 cm', weight: '58–65 kg',
    build: 'curvy, large chest, soft shape, noticeable hips',
    hair: 'light brown, long',
    note: 'no noticeable tattoos',
  },
  // Valeria (підпілля), Rhea (підпілля)
  'p110.jpg': {
    height: '168–173 cm', weight: '55–60 kg',
    build: 'slim, well-proportioned, medium chest, long legs',
    hair: 'light brown, long and wavy',
    note: 'no noticeable tattoos',
  },
  // Gia (підпілля)
  'p111.jpg': {
    height: '165–170 cm', weight: '58–64 kg',
    build: 'medium-curvy, toned, medium-to-large chest, defined hips',
    hair: 'dark brown, long and curly',
    note: 'no noticeable tattoos',
  },
  // Ksenia (підпілля), Lexi (підпілля)
  'p112.jpg': {
    height: '160–165 cm', weight: '52–57 kg',
    build: 'slim, toned, medium chest',
    hair: 'dark brown, loose and wavy',
    note: 'a few tattoos on arms and thigh',
  },
  // Selene (підпілля), Talon (підпілля)
  'p113.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'medium, toned, medium chest',
    hair: 'red, long',
    note: 'no noticeable tattoos',
  },
  // Lucia (підпілля), Ivy (підпілля)
  'p114.jpg': {
    height: '168–173 cm', weight: '55–60 kg',
    build: 'athletic and slim, very toned, defined abs, medium chest',
    hair: 'blonde, tied up',
    note: 'no noticeable tattoos, good muscle tone',
  },
  // Svetlana (підпілля), Hera (підпілля)
  'p115.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium-to-large chest',
    hair: 'chestnut, medium length, wavy',
    note: 'ice cream tattoo on the arm',
  },
  // Magda (підпілля), Diana (підпілля)
  'p116.jpg': {
    height: '160–165 cm', weight: '52–57 kg',
    build: 'slim, toned, medium chest, narrow waist',
    hair: 'black, long and straight',
    note: 'thigh tattoo',
  },
  // Raven (підпілля), Bianca (підпілля)
  'p117.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium with full curves, large chest, noticeable hips',
    hair: 'dark brown, long and wavy',
    note: 'no noticeable tattoos',
  },
  // Lilith (підпілля), Fiona (підпілля)
  'p118.jpg': {
    height: '160–165 cm', weight: '55–60 kg',
    build: 'medium, toned, medium chest, noticeable hips',
    hair: 'dark, wet, tied up',
    note: 'small arm tattoo',
  },
  // Zoya (підпілля), Nika (підпілля)
  'p119.jpg': {
    height: '160–165 cm', weight: '52–57 kg',
    build: 'slim, toned, medium chest',
    hair: 'blonde, short to medium, wavy',
    note: 'no noticeable tattoos',
  },
  // Kaelen (підпілля), Juno (підпілля)
  'p120.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium chest, noticeable hips',
    hair: 'blonde, medium length, wavy',
    note: 'arm tattoos',
  },
  // Yuki (підпілля), Pola (підпілля)
  'p121.jpg': {
    height: '160–165 cm', weight: '52–57 kg',
    build: 'slim, soft shape, medium chest, noticeable hips',
    hair: 'bright pink/raspberry, long and straight',
    note: 'no noticeable tattoos',
  },
  // Noor (підпілля)
  'p122.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, well-proportioned, medium chest, narrow waist',
    hair: 'light brown/dark blonde, medium length, wavy',
    note: 'no noticeable tattoos',
  },
  // Amara (підпілля)
  'p123.jpg': {
    height: '168–173 cm', weight: '50–55 kg',
    build: 'very slim, model-like, petite frame, small chest, long legs',
    hair: 'platinum blonde, very long and straight',
    note: 'no noticeable tattoos',
  },
  // Keira (підпілля)
  'p124.jpg': {
    height: '160–165 cm', weight: '52–57 kg',
    build: 'slim, soft shape, medium chest, noticeable hips',
    hair: 'red, medium length, wavy',
    note: 'no noticeable tattoos',
  },
  // Dina (підпілля)
  'p125.jpg': {
    height: '160–165 cm', weight: '58–65 kg',
    build: 'medium-curvy, large chest, soft shape, noticeable hips',
    hair: 'blonde, medium length, wavy (one small braid)',
    note: 'no noticeable tattoos',
  },
  // Rosa (підпілля)
  'p126.jpg': {
    height: '165–170 cm', weight: '52–57 kg',
    build: 'slim, toned, medium chest',
    hair: 'dark brown, long and wavy',
    note: 'no noticeable tattoos',
  },
  // Tia (підпілля)
  'p127.jpg': {
    height: '168–173 cm', weight: '55–60 kg',
    build: 'slim and athletic, toned, medium chest, shapely hips',
    hair: 'blonde, medium length, wavy',
    note: 'no noticeable tattoos',
  },
  // Serena (підпілля)
  'p128.jpg': {
    height: '165–170 cm', weight: '58–65 kg',
    build: 'curvy, very large chest, toned waist',
    hair: 'black, very long and straight',
    note: 'arm tattoo',
  },
  // Athena (підпілля)
  'p129.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'medium, soft shape, medium chest, noticeable hips',
    hair: 'blonde, short (bob), wavy',
    note: 'no noticeable tattoos',
  },
  // Elena (підпілля)
  'p130.jpg': {
    height: '170–175 cm', weight: '55–60 kg',
    build: 'slim, toned, medium-to-large chest',
    hair: 'light brown, wet, tied up',
    note: 'no noticeable tattoos',
  },
  // Mila (підпілля)
  'p131.jpg': {    
    height: '165–170 cm', weight: '55–60 kg',
    build: 'medium, toned, medium-to-large chest, narrow waist',
    hair: 'black, long braid with bangs',
    note: 'tattoos on the arm and thigh',},
  // Carmen (підпілля)
  'p132.jpg': {
    height: '165–170 cm', weight: '55–60 kg',
    build: 'medium, toned, medium-to-large chest, narrow waist',
    hair: 'black, long braid with bangs',
    note: 'tattoos on the arm and thigh',
  },
};