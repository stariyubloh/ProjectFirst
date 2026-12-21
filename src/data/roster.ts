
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
      ['Veronique', 27, 74, 52, 68, 60, 72, 2,'jiujitsu' , 'taekwondo'],
      ['Nastya', 19, 48, 78, 50, 64, 45, 3,'wrestling' , 'boxing'],
      ['Oleksandra', 24, 66, 60, 72, 55, 58, 4,'boxing' , 'wrestling'],
      ['Katya', 30, 70, 48, 76, 52, 69, 5,'wrestling' , 'jiujitsu'],
      ['Sofia', 21, 55, 74, 60, 70, 50, 6,'boxing' , 'jiujitsu'],
    ],
  },
  {
    code: 'it', club: 'Італія', country: 'Італія',
    fighters: [
      ['Aurora', 23, 60, 72, 66, 58, 52, 7,'boxing' , 'wrestling'],
      ['Francesca', 28, 72, 50, 74, 55, 66, 8,'jiujitsu' , 'taekwondo'],
      ['Alice', 20, 50, 76, 54, 68, 46, 9,'jiujitsu' , 'wrestling'],
      ['Rosa', 25, 68, 62, 64, 60, 60, 10,'boxing' , 'wrestling'],
      ['Serena', 31, 64, 46, 78, 50, 70, 11,'wrestling' , 'boxing'],
      ['Maria', 22, 58, 70, 62, 72, 48, 12,'jiujitsu' , 'boxing'],
    ],
  },
  {
    code: 'es', club: 'Іспанія', country: 'Іспанія',
    fighters: [
      ['Lucía', 21, 64, 68, 56, 70, 54, 13,'wrestling' , 'taekwondo'],
      ['Martina', 29, 76, 48, 66, 58, 74, 14,'wrestling' , 'jiujitsu'],
      ['Valeria', 19, 46, 80, 52, 62, 44, 15,'taekwondo' , 'jiujitsu'],
      ['Vera', 26, 62, 58, 70, 64, 62, 16,'taekwondo' , 'wrestling'],
      ['Camila', 24, 70, 64, 60, 56, 66, 17,'taekwondo' , 'jiujitsu'],
      ['Zoe', 32, 68, 44, 74, 48, 72, 18,'taekwondo' , 'boxing'],
    ],
  },
  {
    code: 'fr', club: 'Франція', country: 'Франція',
    fighters: [
      ['Camille', 23, 58, 74, 68, 60, 52, 19,'boxing' , 'wrestling'],
      ['Manon', 27, 66, 56, 72, 62, 60, 20,'wrestling' , 'boxing'],
      ['Margaux', 20, 52, 72, 58, 66, 50, 21,'jiujitsu' , 'taekwondo'],
      ['Juliette', 25, 72, 60, 64, 54, 68, 22,'wrestling' , 'jiujitsu'],
      ['Capucine', 30, 60, 50, 78, 56, 64, 23,'taekwondo' , 'boxing'],
      ['Inès', 22, 56, 76, 60, 70, 48, 24,'wrestling' , 'boxing'],
    ],
  },
  {
    code: 'pl', club: 'Польща', country: 'Польща',
    fighters: [
      ['Agnieszka', 26, 76, 52, 62, 64, 72, 25,'taekwondo' , 'jiujitsu'],
      ['Weronika', 21, 60, 66, 64, 68, 54, 26,'jiujitsu' , 'boxing'],
      ['Zofia', 29, 70, 54, 70, 56, 70, 27,'taekwondo' , 'boxing'],
      ['Karolina', 23, 64, 70, 58, 62, 58, 28,'wrestling' , 'jiujitsu'],
      ['Dominika', 19, 50, 74, 52, 66, 46, 29,'boxing' , 'taekwondo'],
      ['Kamila', 31, 68, 46, 72, 52, 68, 30,'wrestling' , 'boxing'],
    ],
  },
  {
    code: 'de', club: 'Німеччина', country: 'Німеччина',
    fighters: [
      ['Greta', 24, 70, 58, 66, 60, 64, 31,'boxing' , 'jiujitsu'],
      ['Svenja', 28, 78, 46, 68, 58, 76, 32,'jiujitsu' , 'wrestling'],
      ['Franziska', 22, 58, 68, 62, 70, 52, 33,'wrestling' , 'boxing'],
      ['Lena', 20, 52, 72, 56, 66, 48, 34,'taekwondo' , 'jiujitsu'],
      ['Britta', 32, 66, 44, 76, 50, 70, 35,'wrestling' , 'taekwondo'],
      ['Nadine', 26, 64, 60, 70, 62, 60, 36,'wrestling' , 'jiujitsu'],
    ],
  },
  {
    code: 'se', club: 'Швеція', country: 'Швеція',
    fighters: [
      ['Astrid', 25, 68, 62, 64, 66, 58, 37,'jiujitsu' , 'boxing'],
      ['Saga', 21, 56, 74, 58, 70, 50, 38,'boxing' , 'taekwondo'],
      ['Freja', 27, 72, 54, 70, 58, 66, 39,'jiujitsu' , 'taekwondo'],
      ['Elsa', 19, 48, 78, 52, 64, 44, 40,'taekwondo' , 'jiujitsu'],
      ['Sigrid', 30, 74, 48, 72, 54, 72, 41,'wrestling' , 'jiujitsu'],
      ['Linnea', 23, 62, 66, 62, 60, 56, 42,'boxing' , 'wrestling'],
    ],
  },
  {
    code: 'gb', club: 'Британія', country: 'Британія',
    fighters: [
      ['Charlotte', 24, 66, 64, 68, 62, 60, 43,'boxing' , 'taekwondo'],
      ['Poppy', 20, 54, 76, 56, 68, 48, 44,'wrestling' , 'boxing'],
      ['Imogen', 28, 72, 52, 74, 56, 68, 45,'jiujitsu' , 'taekwondo'],
      ['Harriet', 22, 60, 70, 60, 66, 54, 46,'taekwondo' , 'wrestling'],
      ['Eleanor', 31, 68, 46, 76, 52, 70, 47,'boxing' , 'jiujitsu'],
      ['Phoebe', 26, 64, 58, 66, 64, 62, 48,'taekwondo' , 'boxing'],
    ],
  },
];