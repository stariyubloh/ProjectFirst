
import type { Style } from './styles';
import type { Archetype } from './archtypes';
export type RosterRow = [string, number, number, number, number, number, number, number, Style,number, Archetype?,string?];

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
      ['Anya', 24, 62, 70, 58, 66, 55, 1, 'boxing' , 3,'underdog'],
      ['Veronica', 26, 74, 52, 68, 60, 72, 2,'jiujitsu' , 5,'alpha'],
      ['Nastya', 25, 48, 78, 50, 64, 45, 3,'wrestling' ,  2,'wildcard'],
      ['Oleksandra', 25, 66, 60, 72, 55, 58, 4,'boxing' ,  2,'technician'],
      ['Katya', 31, 70, 48, 76, 52, 69, 5,'wrestling' , 4,'showboat'],
      ['Sofia', 28, 55, 74, 60, 70, 50, 6,'boxing' , 3,'brawler'],
    ],
  },
  {
    code: 'it', club: 'Італія', country: 'Італія',
    fighters: [
      ['Aurora', 39, 60, 72, 66, 58, 52, 7,'boxing' ,  3,'veteran'],
      ['Francesca', 30, 72, 50, 74, 55, 66, 8,'jiujitsu' , 4,'showboat'],
      ['Alice', 36, 50, 76, 54, 68, 46, 9,'jiujitsu' , 3,'technician'],
      ['Rosa', 29, 68, 62, 64, 60, 60, 10,'boxing' , 2,'alpha'],
      ['Serena', 30, 64, 46, 78, 50, 70, 11,'wrestling' , 4,'wildcard'],
      ['Maria', 24, 58, 70, 62, 72, 48, 12,'jiujitsu' , 5,'rebel'],
    ],
  },
  {
    code: 'fr', club: 'Франція', country: 'Франція',
    fighters: [
      ['Lucía', 31, 64, 68, 56, 70, 54, 13,'wrestling' ,  3,'showboat'],
      ['Martina', 31, 76, 48, 66, 58, 74, 14,'wrestling' , 3,'iceQueen'],
      ['Valeria', 29, 46, 80, 52, 62, 44, 15,'taekwondo' , 4,'wildcard'],
      ['Vera', 22, 62, 58, 70, 64, 62, 16,'taekwondo' ,  3,'underdog'],
      ['Camila', 24, 70, 64, 60, 56, 66, 17,'taekwondo' , 2,'technician'],
      ['Zoe', 23, 68, 44, 74, 48, 72, 18,'taekwondo' , 3,'prodigy'],
    ],
  },
  {
    code: 'es', club: 'Іспанія', country: 'Іспанія',
    fighters: [
      ['Camille', 23, 58, 74, 68, 60, 52, 19,'boxing' ,3,'berserker'],
      ['Manon', 42, 66, 56, 72, 62, 60, 20,'wrestling' , 3, 'veteran'],
      ['Margaux', 25, 52, 72, 58, 66, 50, 21,'jiujitsu' ,2,'glassCannon'],
      ['Juliette', 26, 72, 60, 64, 54, 68, 22,'wrestling' ,1,'ironWall'],
      ['Capucine', 31, 60, 50, 78, 56, 64, 23,'taekwondo' , 3,'strategist'],
      ['Inès', 29, 56, 76, 60, 70, 48, 24,'wrestling' , 2,'brawler'],
    ],
  },
  {
    code: 'pl', club: 'Польща', country: 'Польща',
    fighters: [
      ['Agnieszka', 25, 76, 52, 62, 64, 72, 25,'taekwondo' , 3,'underdog'],
      ['Weronika', 30, 60, 66, 64, 68, 54, 26,'jiujitsu' , 2,'alpha'],
      ['Zofia', 39, 70, 54, 70, 56, 70, 27,'taekwondo' , 4,'alpha'],
      ['Karolina', 30, 64, 70, 58, 62, 58, 28,'wrestling' ,4,'brawler'],
      ['Dominika', 29, 50, 74, 52, 66, 46, 29,'boxing' , 2,'iceQueen'],
      ['Kamila', 40, 68, 46, 72, 52, 68, 30,'wrestling' , 2,'ironWall'],
    ],
  },
  {
    code: 'de', club: 'Німеччина', country: 'Німеччина',
    fighters: [
      ['Greta', 32, 70, 58, 66, 60, 64, 31,'boxing' , 2,'brawler'],
      ['Svenja', 26, 78, 46, 68, 58, 76, 32,'jiujitsu' , 3,'showboat'],
      ['Franziska', 40, 58, 68, 62, 70, 52, 33,'wrestling' , 4,'veteran'],
      ['Lena', 23, 52, 72, 56, 66, 48, 34,'taekwondo' , 2,'underdog'],
      ['Britta', 23, 66, 44, 76, 50, 70, 35,'wrestling' ,3,'underdog'],
      ['Nadine', 28, 64, 60, 70, 62, 60, 36,'wrestling' , 5,'berserker'],
    ],
  },
  {
    code: 'ru', club: 'Росія', country: 'Росія',
    fighters: [
      ['Astrid', 30, 68, 62, 64, 66, 58, 37,'jiujitsu' ,2,'rebel'],
      ['Saga', 28, 56, 74, 58, 70, 50, 38,'boxing' , 3,'iceQueen'],
      ['Freja', 24, 72, 54, 70, 58, 66, 39,'jiujitsu' , 4,'strategist'],
      ['Elsa', 22, 48, 78, 52, 64, 44, 40,'taekwondo' , 3,'glassCannon'],
      ['Sigrid', 23, 74, 48, 72, 54, 72, 41,'wrestling' ,3,'wildcard'],
      ['Linnea', 27, 62, 66, 62, 60, 56, 42,'boxing' , 4,'alpha'],
    ],
  },
  {
    code: 'gb', club: 'Британія', country: 'Британія',
    fighters: [
      ['Charlotte', 26, 66, 64, 68, 62, 60, 43,'boxing' , 3,'showboat'],
      ['Poppy', 27, 54, 76, 56, 68, 48, 44,'wrestling' , 3,'ironWall'],
      ['Imogen', 30, 72, 52, 74, 56, 68, 45,'jiujitsu' , 2,'technician'],
      ['Harriet', 22, 60, 70, 60, 66, 54, 46,'taekwondo' ,4,'prodigy'],
      ['Eleanor', 34, 68, 46, 76, 52, 70, 47,'boxing' , 3,'veteran'],
      ['Phoebe', 27, 64, 58, 66, 64, 62, 48,'taekwondo' , 4,'strategist'],
    ],
  },
  {
    code: 'us', club: 'США', country: 'США',
    fighters: [
      ['Jessica', 24, 68, 62, 64, 60, 62, 49, 'muaitai', 3],
      ['Ashley', 21, 58, 72, 60, 66, 52, 50, 'karate', 4],
      ['Megan', 28, 74, 52, 68, 58, 72, 51, 'taekwondo', 3],
      ['Taylor', 19, 50, 76, 54, 68, 46, 52, 'judo', 5],
      ['Brooke', 26, 64, 58, 72, 62, 60, 53, 'boxing', 3],
      ['Savannah', 31, 70, 48, 74, 54, 70, 54, 'muaitai', 2],
    ],
  },
  {
    code: 'jp', club: 'Японія', country: 'Японія',
    fighters: [
      ['Yuki', 22, 56, 74, 70, 62, 50, 55, 'taekwondo', 4],
      ['Sakura', 19, 48, 78, 58, 66, 44, 56, 'jiujitsu', 5],
      ['Haruka', 27, 64, 60, 74, 64, 58, 57, 'boxing', 3],
      ['Mio', 24, 60, 70, 66, 58, 54, 58, 'karate', 3],
      ['Noriko', 30, 66, 50, 76, 56, 66, 59, 'judo', 2],
      ['Akari', 21, 54, 72, 62, 70, 48, 60, 'wrestling', 4],
    ],
  },
  {
    code: 'cn', club: 'Китай', country: 'Китай',
    fighters: [
      ['Camila', 23, 62, 68, 66, 64, 56, 61, 'jiujitsu', 4],
      ['Beatriz', 27, 72, 54, 70, 60, 68, 62, 'judo', 3],
      ['Larissa', 20, 52, 76, 56, 68, 46, 63, 'taekwondo', 5],
      ['Fernanda', 25, 68, 62, 64, 58, 62, 64, 'jiujitsu', 3],
      ['Gabriela', 29, 70, 50, 72, 54, 70, 65, 'muaitai', 2],
      ['Thaís', 22, 58, 72, 60, 66, 52, 66, 'wrestling', 4],
    ],
  },
  {
    code: 'kr', club: 'Південна Корея', country: 'Південна Корея',
    fighters: [
      ['Andreea', 25, 66, 60, 68, 62, 62, 67, 'karate', 3],
      ['Ioana', 21, 56, 72, 58, 68, 50, 68, 'muaitai', 4],
      ['Elena', 29, 72, 50, 70, 56, 72, 69, 'jiujitsu', 2],
      ['Maria', 19, 48, 76, 54, 66, 44, 70, 'boxing', 5],
      ['Cristina', 26, 62, 62, 66, 64, 58, 71, 'wrestling', 3],
      ['Diana', 32, 68, 46, 74, 52, 68, 72, 'taekwondo', 1],
    ],
  },
  {
    code: 'mx', club: 'Мексика', country: 'Мексика',
    fighters: [
      ['Valeria', 23, 60, 74, 64, 62, 54, 73, 'judo', 4],
      ['Ximena', 20, 52, 76, 56, 68, 46, 74, 'muaitai', 5],
      ['Guadalupe', 28, 74, 52, 68, 58, 72, 75, 'karate', 2],
      ['Daniela', 24, 66, 60, 70, 60, 60, 76, 'jiujitsu', 3],
      ['Renata', 27, 62, 62, 68, 64, 58, 77, 'boxing', 3],
      ['Itzel', 22, 58, 70, 62, 66, 52, 78, 'muaitai', 4],
    ],
  },
  {
    code: 'br', club: 'Бразилія', country: 'Бразилія',
    fighters: [
      ['Mei', 22, 58, 74, 68, 62, 50, 79, 'wrestling', 4],
      ['Lan', 26, 64, 62, 72, 60, 58, 80, 'judo', 3],
      ['Xiu', 19, 50, 78, 56, 66, 44, 81, 'boxing', 5],
      ['Jing', 29, 70, 52, 74, 56, 68, 82, 'boxing', 2],
      ['Hua', 24, 62, 66, 66, 64, 56, 83, 'muaitai', 3],
      ['Yan', 31, 68, 48, 76, 52, 70, 84, 'jiujitsu', 1],
    ],
  },
  {
    code: 'nl', club: 'Нідерланди', country: 'Нідерланди',
    fighters: [
      ['Elif', 24, 66, 62, 66, 62, 62, 85, 'karate', 3],
      ['Zeynep', 20, 54, 74, 58, 68, 48, 86, 'wrestling', 5],
      ['Ayşe', 28, 74, 50, 68, 56, 74, 87, 'judo', 2],
      ['Merve', 22, 60, 70, 62, 64, 54, 88, 'karate', 4],
      ['Selin', 26, 64, 60, 72, 60, 60, 89, 'wrestling', 3],
      ['Büşra', 30, 68, 48, 74, 54, 68, 90, 'muaitai', 2],
    ],
  },  
  {
    code: 'ro', club: 'Румунія', country: 'Румунія',
    fighters: [
      ['Inês', 23, 60, 70, 66, 64, 54, 91, 'boxing', 4],
      ['Matilde', 20, 52, 76, 56, 68, 46, 92, 'taekwondo', 5],
      ['Joana', 27, 68, 56, 70, 60, 66, 93, 'muaitai', 3],
      ['Rita', 25, 64, 62, 68, 58, 60, 94, 'jiujitsu', 3],
      ['Sofia', 29, 70, 50, 72, 54, 70, 95, 'judo', 2],
      ['Marta', 22, 58, 72, 60, 66, 52, 96, 'wrestling', 4], 
    ],
  },
];