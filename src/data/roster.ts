
import type { Style } from './styles';
export type RosterRow = [string, number, number, number, number, number, number, number, Style, Style];

export type RosterClub = {
  code: string;  
  club: string;     
  country: string;  
  fighters: RosterRow[];
};

export const roster: RosterClub[] = [
  {
    code: 'ua', club: 'Україна', country: 'Україна',
    fighters: [
      ['Anya', 22, 62, 70, 58, 66, 55, 1, 'boxing' , 'taekwondo'],
      ['Veronique', 27, 74, 52, 68, 60, 72, 2,'boxing' , 'taekwondo'],
      ['Nastya', 19, 48, 78, 50, 64, 45, 3,'boxing' , 'taekwondo'],
      ['Oleksandra', 24, 66, 60, 72, 55, 58, 4,'boxing' , 'taekwondo'],
      ['Katya', 30, 70, 48, 76, 52, 69, 5,'boxing' , 'taekwondo'],
      ['Sofia', 21, 55, 74, 60, 70, 50, 6,'boxing' , 'taekwondo'],
    ],
  },
  {
    code: 'it', club: 'Італія', country: 'Італія',
    fighters: [
      ['Aurora', 23, 60, 72, 66, 58, 52, 7,'boxing' , 'taekwondo'],
      ['Francesca', 28, 72, 50, 74, 55, 66, 8,'boxing' , 'taekwondo'],
      ['Alice', 20, 50, 76, 54, 68, 46, 9,'boxing' , 'taekwondo'],
      ['Rosa', 25, 68, 62, 64, 60, 60, 10,'boxing' , 'taekwondo'],
      ['Serena', 31, 64, 46, 78, 50, 70, 11,'boxing' , 'taekwondo'],
      ['Maria', 22, 58, 70, 62, 72, 48, 12,'boxing' , 'taekwondo'],
    ],
  },
  {
    code: 'es', club: 'Іспанія', country: 'Іспанія',
    fighters: [
      ['Lucía', 21, 64, 68, 56, 70, 54, 13,'boxing' , 'taekwondo'],
      ['Martina', 29, 76, 48, 66, 58, 74, 14,'boxing' , 'taekwondo'],
      ['Valeria', 19, 46, 80, 52, 62, 44, 15,'boxing' , 'taekwondo'],
      ['Vera', 26, 62, 58, 70, 64, 62, 16,'boxing' , 'taekwondo'],
      ['Camila', 24, 70, 64, 60, 56, 66, 17,'boxing' , 'taekwondo'],
      ['Zoe', 32, 68, 44, 74, 48, 72, 18,'boxing' , 'taekwondo'],
    ],
  },
  {
    code: 'fr', club: 'Франція', country: 'Франція',
    fighters: [
      ['Camille', 23, 58, 74, 68, 60, 52, 19,'boxing' , 'taekwondo'],
      ['Manon', 27, 66, 56, 72, 62, 60, 20,'boxing' , 'taekwondo'],
      ['Margaux', 20, 52, 72, 58, 66, 50, 21,'boxing' , 'taekwondo'],
      ['Juliette', 25, 72, 60, 64, 54, 68, 22,'boxing' , 'taekwondo'],
      ['Capucine', 30, 60, 50, 78, 56, 64, 23,'boxing' , 'taekwondo'],
      ['Inès', 22, 56, 76, 60, 70, 48, 24,'boxing' , 'taekwondo'],
    ],
  },
  {
    code: 'pl', club: 'Польща', country: 'Польща',
    fighters: [
      ['Agnieszka', 26, 76, 52, 62, 64, 72, 25,'boxing' , 'taekwondo'],
      ['Weronika', 21, 60, 66, 64, 68, 54, 26,'boxing' , 'taekwondo'],
      ['Zofia', 29, 70, 54, 70, 56, 70, 1,'boxing' , 'taekwondo'],
      ['Karolina', 23, 64, 70, 58, 62, 58, 2,'boxing' , 'taekwondo'],
      ['Dominika', 19, 50, 74, 52, 66, 46, 3,'boxing' , 'taekwondo'],
      ['Kamila', 31, 68, 46, 72, 52, 68, 4,'boxing' , 'taekwondo'],
    ],
  },
  {
    code: 'de', club: 'Німеччина', country: 'Німеччина',
    fighters: [
      ['Greta', 24, 70, 58, 66, 60, 64, 5,'boxing' , 'taekwondo'],
      ['Svenja', 28, 78, 46, 68, 58, 76, 6,'boxing' , 'taekwondo'],
      ['Franziska', 22, 58, 68, 62, 70, 52, 7,'boxing' , 'taekwondo'],
      ['Lena', 20, 52, 72, 56, 66, 48, 8,'boxing' , 'taekwondo'],
      ['Britta', 32, 66, 44, 76, 50, 70, 9,'boxing' , 'taekwondo'],
      ['Nadine', 26, 64, 60, 70, 62, 60, 10,'boxing' , 'taekwondo'],
    ],
  },
  {
    code: 'se', club: 'Швеція', country: 'Швеція',
    fighters: [
      ['Astrid', 25, 68, 62, 64, 66, 58, 11,'boxing' , 'taekwondo'],
      ['Saga', 21, 56, 74, 58, 70, 50, 12,'boxing' , 'taekwondo'],
      ['Freja', 27, 72, 54, 70, 58, 66, 13,'boxing' , 'taekwondo'],
      ['Elsa', 19, 48, 78, 52, 64, 44, 14,'boxing' , 'taekwondo'],
      ['Sigrid', 30, 74, 48, 72, 54, 72, 15,'boxing' , 'taekwondo'],
      ['Linnea', 23, 62, 66, 62, 60, 56, 16,'boxing' , 'taekwondo'],
    ],
  },
  {
    code: 'gb', club: 'Британія', country: 'Британія',
    fighters: [
      ['Charlotte', 24, 66, 64, 68, 62, 60, 17,'boxing' , 'taekwondo'],
      ['Poppy', 20, 54, 76, 56, 68, 48, 18,'boxing' , 'taekwondo'],
      ['Imogen', 28, 72, 52, 74, 56, 68, 19,'boxing' , 'taekwondo'],
      ['Harriet', 22, 60, 70, 60, 66, 54, 20,'boxing' , 'taekwondo'],
      ['Eleanor', 31, 68, 46, 76, 52, 70, 21,'boxing' , 'taekwondo'],
      ['Phoebe', 26, 64, 58, 66, 64, 62, 22,'boxing' , 'taekwondo'],
    ],
  },
];