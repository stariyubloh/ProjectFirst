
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
      ['Anya', 22, 62, 70, 58, 66, 55, 1, 'boxing' , 'taekwondo', 3,'underdog'],
      ['Veronique', 27, 74, 52, 68, 60, 72, 2,'jiujitsu' , 'taekwondo', 5,'alpha'],
      ['Nastya', 19, 48, 78, 50, 64, 45, 3,'wrestling' , 'boxing', 2,'wildcard'],
      ['Oleksandra', 24, 66, 60, 72, 55, 58, 4,'boxing' , 'wrestling', 2,'technician'],
      ['Katya', 30, 70, 48, 76, 52, 69, 5,'wrestling' , 'jiujitsu',4,'showboat'],
      ['Sofia', 21, 55, 74, 60, 70, 50, 6,'boxing' , 'jiujitsu',3,'brawler'],
    ],
  },
  {
    code: 'it', club: 'Італія', country: 'Італія',
    fighters: [
      ['Aurora', 23, 60, 72, 66, 58, 52, 7,'boxing' , 'wrestling', 3,'veteran'],
      ['Francesca', 28, 72, 50, 74, 55, 66, 8,'jiujitsu' , 'taekwondo',4,'showboat'],
      ['Alice', 20, 50, 76, 54, 68, 46, 9,'jiujitsu' , 'wrestling',3,'technician'],
      ['Rosa', 25, 68, 62, 64, 60, 60, 10,'boxing' , 'wrestling',2,'alpha'],
      ['Serena', 31, 64, 46, 78, 50, 70, 11,'wrestling' , 'boxing',4,'wildcard'],
      ['Maria', 22, 58, 70, 62, 72, 48, 12,'jiujitsu' , 'boxing',5,'rebel'],
    ],
  },
  {
    code: 'es', club: 'Іспанія', country: 'Іспанія',
    fighters: [
      ['Lucía', 21, 64, 68, 56, 70, 54, 13,'wrestling' , 'taekwondo', 3,'showboat'],
      ['Martina', 29, 76, 48, 66, 58, 74, 14,'wrestling' , 'jiujitsu', 3,'iceQueen'],
      ['Valeria', 19, 46, 80, 52, 62, 44, 15,'taekwondo' , 'jiujitsu', 4,'wildcard'],
      ['Vera', 26, 62, 58, 70, 64, 62, 16,'taekwondo' , 'wrestling', 3,'underdog'],
      ['Camila', 24, 70, 64, 60, 56, 66, 17,'taekwondo' , 'jiujitsu',2,'technician'],
      ['Zoe', 32, 68, 44, 74, 48, 72, 18,'taekwondo' , 'boxing',3,'prodigy'],
    ],
  },
  {
    code: 'fr', club: 'Франція', country: 'Франція',
    fighters: [
      ['Camille', 23, 58, 74, 68, 60, 52, 19,'boxing' , 'wrestling',3,'berserker'],
      ['Manon', 27, 66, 56, 72, 62, 60, 20,'wrestling' , 'boxing',3,'veteran'],
      ['Margaux', 20, 52, 72, 58, 66, 50, 21,'jiujitsu' , 'taekwondo',2,'glassCannon'],
      ['Juliette', 25, 72, 60, 64, 54, 68, 22,'wrestling' , 'jiujitsu',1,'ironWall'],
      ['Capucine', 30, 60, 50, 78, 56, 64, 23,'taekwondo' , 'boxing',3,'strategist'],
      ['Inès', 22, 56, 76, 60, 70, 48, 24,'wrestling' , 'boxing',2,'brawler'],
    ],
  },
  {
    code: 'pl', club: 'Польща', country: 'Польща',
    fighters: [
      ['Agnieszka', 26, 76, 52, 62, 64, 72, 25,'taekwondo' , 'jiujitsu',3,'underdog'],
      ['Weronika', 21, 60, 66, 64, 68, 54, 26,'jiujitsu' , 'boxing',2,'alpha'],
      ['Zofia', 29, 70, 54, 70, 56, 70, 27,'taekwondo' , 'boxing',4,'alpha'],
      ['Karolina', 23, 64, 70, 58, 62, 58, 28,'wrestling' , 'jiujitsu',4,'brawler'],
      ['Dominika', 19, 50, 74, 52, 66, 46, 29,'boxing' , 'taekwondo',2,'iceQueen'],
      ['Kamila', 31, 68, 46, 72, 52, 68, 30,'wrestling' , 'boxing',2,'ironWall'],
    ],
  },
  {
    code: 'de', club: 'Німеччина', country: 'Німеччина',
    fighters: [
      ['Greta', 24, 70, 58, 66, 60, 64, 31,'boxing' , 'jiujitsu',2,'brawler'],
      ['Svenja', 28, 78, 46, 68, 58, 76, 32,'jiujitsu' , 'wrestling',3,'showboat'],
      ['Franziska', 22, 58, 68, 62, 70, 52, 33,'wrestling' , 'boxing',4,'veteran'],
      ['Lena', 20, 52, 72, 56, 66, 48, 34,'taekwondo' , 'jiujitsu',2,'underdog'],
      ['Britta', 32, 66, 44, 76, 50, 70, 35,'wrestling' , 'taekwondo',3,'underdog'],
      ['Nadine', 26, 64, 60, 70, 62, 60, 36,'wrestling' , 'jiujitsu',5,'berserker'],
    ],
  },
  {
    code: 'se', club: 'Швеція', country: 'Швеція',
    fighters: [
      ['Astrid', 25, 68, 62, 64, 66, 58, 37,'jiujitsu' , 'boxing',2,'rebel'],
      ['Saga', 21, 56, 74, 58, 70, 50, 38,'boxing' , 'taekwondo',3,'iceQueen'],
      ['Freja', 27, 72, 54, 70, 58, 66, 39,'jiujitsu' , 'taekwondo',4,'strategist'],
      ['Elsa', 19, 48, 78, 52, 64, 44, 40,'taekwondo' , 'jiujitsu',3,'glassCannon'],
      ['Sigrid', 30, 74, 48, 72, 54, 72, 41,'wrestling' , 'jiujitsu',3,'wildcard'],
      ['Linnea', 23, 62, 66, 62, 60, 56, 42,'boxing' , 'wrestling',4,'alpha'],
    ],
  },
  {
    code: 'gb', club: 'Британія', country: 'Британія',
    fighters: [
      ['Charlotte', 24, 66, 64, 68, 62, 60, 43,'boxing' , 'taekwondo',3,'showboat'],
      ['Poppy', 20, 54, 76, 56, 68, 48, 44,'wrestling' , 'boxing',3,'ironWall'],
      ['Imogen', 28, 72, 52, 74, 56, 68, 45,'jiujitsu' , 'taekwondo',2,'technician'],
      ['Harriet', 22, 60, 70, 60, 66, 54, 46,'taekwondo' , 'wrestling',4,'prodigy'],
      ['Eleanor', 31, 68, 46, 76, 52, 70, 47,'boxing' , 'jiujitsu',3,'veteran'],
      ['Phoebe', 26, 64, 58, 66, 64, 62, 48,'taekwondo' , 'boxing',4,'strategist'],
    ],
  },
];