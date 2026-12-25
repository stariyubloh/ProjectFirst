
import type { Style } from './styles';
import type { Archetype } from './archtypes';
export type RosterRow = [string, number, number, number, number, number, number, number, Style, Style,number, Archetype?];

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
      ['Anya', 24, 62, 70, 58, 66, 55, 1, 'boxing' , 'taekwondo', 3,'underdog'],
      ['Veronique', 26, 74, 52, 68, 60, 72, 2,'jiujitsu' , 'taekwondo', 5,'alpha'],
      ['Nastya', 25, 48, 78, 50, 64, 45, 3,'wrestling' , 'boxing', 2,'wildcard'],
      ['Oleksandra', 25, 66, 60, 72, 55, 58, 4,'boxing' , 'wrestling', 2,'technician'],
      ['Katya', 31, 70, 48, 76, 52, 69, 5,'wrestling' , 'jiujitsu',4,'showboat'],
      ['Sofia', 28, 55, 74, 60, 70, 50, 6,'boxing' , 'jiujitsu',3,'brawler'],
    ],
  },
  {
    code: 'it', club: 'Італія', country: 'Італія',
    fighters: [
      ['Aurora', 39, 60, 72, 66, 58, 52, 7,'boxing' , 'wrestling', 3,'veteran'],
      ['Francesca', 30, 72, 50, 74, 55, 66, 8,'jiujitsu' , 'taekwondo',4,'showboat'],
      ['Alice', 36, 50, 76, 54, 68, 46, 9,'jiujitsu' , 'wrestling',3,'technician'],
      ['Rosa', 29, 68, 62, 64, 60, 60, 10,'boxing' , 'wrestling',2,'alpha'],
      ['Serena', 30, 64, 46, 78, 50, 70, 11,'wrestling' , 'boxing',4,'wildcard'],
      ['Maria', 24, 58, 70, 62, 72, 48, 12,'jiujitsu' , 'boxing',5,'rebel'],
    ],
  },
  {
    code: 'es', club: 'Іспанія', country: 'Іспанія',
    fighters: [
      ['Lucía', 31, 64, 68, 56, 70, 54, 13,'wrestling' , 'taekwondo', 3,'showboat'],
      ['Martina', 31, 76, 48, 66, 58, 74, 14,'wrestling' , 'jiujitsu', 3,'iceQueen'],
      ['Valeria', 29, 46, 80, 52, 62, 44, 15,'taekwondo' , 'jiujitsu', 4,'wildcard'],
      ['Vera', 22, 62, 58, 70, 64, 62, 16,'taekwondo' , 'wrestling', 3,'underdog'],
      ['Camila', 24, 70, 64, 60, 56, 66, 17,'taekwondo' , 'jiujitsu',2,'technician'],
      ['Zoe', 23, 68, 44, 74, 48, 72, 18,'taekwondo' , 'boxing',3,'prodigy'],
    ],
  },
  {
    code: 'fr', club: 'Франція', country: 'Франція',
    fighters: [
      ['Camille', 23, 58, 74, 68, 60, 52, 19,'boxing' , 'wrestling',3,'berserker'],
      ['Manon', 42, 66, 56, 72, 62, 60, 20,'wrestling' , 'boxing',3,'veteran'],
      ['Margaux', 25, 52, 72, 58, 66, 50, 21,'jiujitsu' , 'taekwondo',2,'glassCannon'],
      ['Juliette', 26, 72, 60, 64, 54, 68, 22,'wrestling' , 'jiujitsu',1,'ironWall'],
      ['Capucine', 31, 60, 50, 78, 56, 64, 23,'taekwondo' , 'boxing',3,'strategist'],
      ['Inès', 29, 56, 76, 60, 70, 48, 24,'wrestling' , 'boxing',2,'brawler'],
    ],
  },
  {
    code: 'pl', club: 'Польща', country: 'Польща',
    fighters: [
      ['Agnieszka', 25, 76, 52, 62, 64, 72, 25,'taekwondo' , 'jiujitsu',3,'underdog'],
      ['Weronika', 30, 60, 66, 64, 68, 54, 26,'jiujitsu' , 'boxing',2,'alpha'],
      ['Zofia', 39, 70, 54, 70, 56, 70, 27,'taekwondo' , 'boxing',4,'alpha'],
      ['Karolina', 30, 64, 70, 58, 62, 58, 28,'wrestling' , 'jiujitsu',4,'brawler'],
      ['Dominika', 29, 50, 74, 52, 66, 46, 29,'boxing' , 'taekwondo',2,'iceQueen'],
      ['Kamila', 40, 68, 46, 72, 52, 68, 30,'wrestling' , 'boxing',2,'ironWall'],
    ],
  },
  {
    code: 'de', club: 'Німеччина', country: 'Німеччина',
    fighters: [
      ['Greta', 32, 70, 58, 66, 60, 64, 31,'boxing' , 'jiujitsu',2,'brawler'],
      ['Svenja', 26, 78, 46, 68, 58, 76, 32,'jiujitsu' , 'wrestling',3,'showboat'],
      ['Franziska', 40, 58, 68, 62, 70, 52, 33,'wrestling' , 'boxing',4,'veteran'],
      ['Lena', 23, 52, 72, 56, 66, 48, 34,'taekwondo' , 'jiujitsu',2,'underdog'],
      ['Britta', 23, 66, 44, 76, 50, 70, 35,'wrestling' , 'taekwondo',3,'underdog'],
      ['Nadine', 28, 64, 60, 70, 62, 60, 36,'wrestling' , 'jiujitsu',5,'berserker'],
    ],
  },
  {
    code: 'se', club: 'Швеція', country: 'Швеція',
    fighters: [
      ['Astrid', 30, 68, 62, 64, 66, 58, 37,'jiujitsu' , 'boxing',2,'rebel'],
      ['Saga', 28, 56, 74, 58, 70, 50, 38,'boxing' , 'taekwondo',3,'iceQueen'],
      ['Freja', 24, 72, 54, 70, 58, 66, 39,'jiujitsu' , 'taekwondo',4,'strategist'],
      ['Elsa', 22, 48, 78, 52, 64, 44, 40,'taekwondo' , 'jiujitsu',3,'glassCannon'],
      ['Sigrid', 23, 74, 48, 72, 54, 72, 41,'wrestling' , 'jiujitsu',3,'wildcard'],
      ['Linnea', 27, 62, 66, 62, 60, 56, 42,'boxing' , 'wrestling',4,'alpha'],
    ],
  },
  {
    code: 'gb', club: 'Британія', country: 'Британія',
    fighters: [
      ['Charlotte', 26, 66, 64, 68, 62, 60, 43,'boxing' , 'taekwondo',3,'showboat'],
      ['Poppy', 27, 54, 76, 56, 68, 48, 44,'wrestling' , 'boxing',3,'ironWall'],
      ['Imogen', 30, 72, 52, 74, 56, 68, 45,'jiujitsu' , 'taekwondo',2,'technician'],
      ['Harriet', 22, 60, 70, 60, 66, 54, 46,'taekwondo' , 'wrestling',4,'prodigy'],
      ['Eleanor', 34, 68, 46, 76, 52, 70, 47,'boxing' , 'jiujitsu',3,'veteran'],
      ['Phoebe', 27, 64, 58, 66, 64, 62, 48,'taekwondo' , 'boxing',4,'strategist'],
    ],
  },
];