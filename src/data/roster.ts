
import type { Style } from './styles';
export type RosterRow = [string, number, number, number, number, number, number, number, Style, Style,number];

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
      ['Anya', 22, 62, 70, 58, 66, 55, 1, 'boxing' , 'taekwondo', 3],
      ['Veronique', 27, 74, 52, 68, 60, 72, 2,'jiujitsu' , 'taekwondo', 5],
      ['Nastya', 19, 48, 78, 50, 64, 45, 3,'wrestling' , 'boxing', 2],
      ['Oleksandra', 24, 66, 60, 72, 55, 58, 4,'boxing' , 'wrestling', 2],
      ['Katya', 30, 70, 48, 76, 52, 69, 5,'wrestling' , 'jiujitsu',4],
      ['Sofia', 21, 55, 74, 60, 70, 50, 6,'boxing' , 'jiujitsu',3],
    ],
  },
  {
    code: 'it', club: 'Італія', country: 'Італія',
    fighters: [
      ['Aurora', 23, 60, 72, 66, 58, 52, 7,'boxing' , 'wrestling', 3],
      ['Francesca', 28, 72, 50, 74, 55, 66, 8,'jiujitsu' , 'taekwondo',4],
      ['Alice', 20, 50, 76, 54, 68, 46, 9,'jiujitsu' , 'wrestling',3],
      ['Rosa', 25, 68, 62, 64, 60, 60, 10,'boxing' , 'wrestling',2],
      ['Serena', 31, 64, 46, 78, 50, 70, 11,'wrestling' , 'boxing',4],
      ['Maria', 22, 58, 70, 62, 72, 48, 12,'jiujitsu' , 'boxing',5],
    ],
  },
  {
    code: 'es', club: 'Іспанія', country: 'Іспанія',
    fighters: [
      ['Lucía', 21, 64, 68, 56, 70, 54, 13,'wrestling' , 'taekwondo', 3],
      ['Martina', 29, 76, 48, 66, 58, 74, 14,'wrestling' , 'jiujitsu', 3],
      ['Valeria', 19, 46, 80, 52, 62, 44, 15,'taekwondo' , 'jiujitsu', 4],
      ['Vera', 26, 62, 58, 70, 64, 62, 16,'taekwondo' , 'wrestling', 3],
      ['Camila', 24, 70, 64, 60, 56, 66, 17,'taekwondo' , 'jiujitsu',2],
      ['Zoe', 32, 68, 44, 74, 48, 72, 18,'taekwondo' , 'boxing',3],
    ],
  },
  {
    code: 'fr', club: 'Франція', country: 'Франція',
    fighters: [
      ['Camille', 23, 58, 74, 68, 60, 52, 19,'boxing' , 'wrestling',3],
      ['Manon', 27, 66, 56, 72, 62, 60, 20,'wrestling' , 'boxing',3],
      ['Margaux', 20, 52, 72, 58, 66, 50, 21,'jiujitsu' , 'taekwondo',2],
      ['Juliette', 25, 72, 60, 64, 54, 68, 22,'wrestling' , 'jiujitsu',1],
      ['Capucine', 30, 60, 50, 78, 56, 64, 23,'taekwondo' , 'boxing',3],
      ['Inès', 22, 56, 76, 60, 70, 48, 24,'wrestling' , 'boxing',2],
    ],
  },
  {
    code: 'pl', club: 'Польща', country: 'Польща',
    fighters: [
      ['Agnieszka', 26, 76, 52, 62, 64, 72, 25,'taekwondo' , 'jiujitsu',3],
      ['Weronika', 21, 60, 66, 64, 68, 54, 26,'jiujitsu' , 'boxing',2],
      ['Zofia', 29, 70, 54, 70, 56, 70, 27,'taekwondo' , 'boxing',4],
      ['Karolina', 23, 64, 70, 58, 62, 58, 28,'wrestling' , 'jiujitsu',4],
      ['Dominika', 19, 50, 74, 52, 66, 46, 29,'boxing' , 'taekwondo',2],
      ['Kamila', 31, 68, 46, 72, 52, 68, 30,'wrestling' , 'boxing',2],
    ],
  },
  {
    code: 'de', club: 'Німеччина', country: 'Німеччина',
    fighters: [
      ['Greta', 24, 70, 58, 66, 60, 64, 31,'boxing' , 'jiujitsu',2],
      ['Svenja', 28, 78, 46, 68, 58, 76, 32,'jiujitsu' , 'wrestling',3],
      ['Franziska', 22, 58, 68, 62, 70, 52, 33,'wrestling' , 'boxing',4],
      ['Lena', 20, 52, 72, 56, 66, 48, 34,'taekwondo' , 'jiujitsu',2],
      ['Britta', 32, 66, 44, 76, 50, 70, 35,'wrestling' , 'taekwondo',3],
      ['Nadine', 26, 64, 60, 70, 62, 60, 36,'wrestling' , 'jiujitsu',5],
    ],
  },
  {
    code: 'se', club: 'Швеція', country: 'Швеція',
    fighters: [
      ['Astrid', 25, 68, 62, 64, 66, 58, 37,'jiujitsu' , 'boxing',2],
      ['Saga', 21, 56, 74, 58, 70, 50, 38,'boxing' , 'taekwondo',3],
      ['Freja', 27, 72, 54, 70, 58, 66, 39,'jiujitsu' , 'taekwondo',4],
      ['Elsa', 19, 48, 78, 52, 64, 44, 40,'taekwondo' , 'jiujitsu',3],
      ['Sigrid', 30, 74, 48, 72, 54, 72, 41,'wrestling' , 'jiujitsu',3],
      ['Linnea', 23, 62, 66, 62, 60, 56, 42,'boxing' , 'wrestling',4],
    ],
  },
  {
    code: 'gb', club: 'Британія', country: 'Британія',
    fighters: [
      ['Charlotte', 24, 66, 64, 68, 62, 60, 43,'boxing' , 'taekwondo',3],
      ['Poppy', 20, 54, 76, 56, 68, 48, 44,'wrestling' , 'boxing',3],
      ['Imogen', 28, 72, 52, 74, 56, 68, 45,'jiujitsu' , 'taekwondo',2],
      ['Harriet', 22, 60, 70, 60, 66, 54, 46,'taekwondo' , 'wrestling',4],
      ['Eleanor', 31, 68, 46, 76, 52, 70, 47,'boxing' , 'jiujitsu',3],
      ['Phoebe', 26, 64, 58, 66, 64, 62, 48,'taekwondo' , 'boxing',4],
    ],
  },
];