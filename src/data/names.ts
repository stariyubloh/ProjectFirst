export type Country = {
  name: string;   
  code: string 
  names: string[];
};

export const countries: Country[] = [
  {
    name: 'Україна', code: 'ua',
    names: ['Anya', 'Sofia', 'Katya', 'Oleksandra', 'Yulia', 'Nastya', 'Veronica', 'Yana'],
  },
  {
    name: 'Італія', code: 'it',
    names: ['Serena', 'Aurora', 'Francecsa', 'Martina', 'Alice', 'Maria', 'Rosa', 'Olivia'],
  },
  {
    name: 'Іспанія', code: 'es',
    names: ['Lucia', 'Martina', 'Valeria', 'Vera', 'Isabella', 'Camila', 'Zoe', 'Jimena'],
  },
  {
    name: 'Франція', code: 'fr',
    names: ['Alma', 'Romy', 'Adele', 'Suzanne', 'Estelle', 'Nicole', 'Mia', 'Lea'],
  },
  {
    name: 'Польща', code: 'pl',
    names: ['Jessica', 'Ashley', 'Emily', 'Megan', 'Brittany', 'Taylor', 'Rachel', 'Kayla'],
  },
  {
    name: 'Німеччина', code: "de",
    names: ['Mila', 'Lotte', 'Amelie', 'Thea', 'Ida', 'Lina', 'Clara', 'Carla'],
  },
  {
    name: 'Швеція', code: 'se',
    names: ['Camille', 'Léa', 'Océane', 'Pauline', 'Sophie', 'Margot', 'Lucie', 'Mathilde'],
  },
   {
    name: 'Британія', code: 'gb',
    names: ['Camille', 'Chloé','Juliette','Sophie','Olivia', 'Amelia', 'Isabella', 'Freya'],
  }
];