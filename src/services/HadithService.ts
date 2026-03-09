import axios from 'axios';

const BASE_URL = 'https://api.hadith.gading.dev';

export interface HadithBook {
  name: string;
  id: string;
  available: number;
}

export interface HadithSection {
  id: string;
  name: string;
  range: string;
}

export interface Hadith {
  number: number;
  arab: string;
  id: string;
}

// Popular books from api.hadith.gading.dev
const BOOKS = [
  { id: 'bukhari', name: 'صحيح البخاري', available: 6638 },
  { id: 'muslim', name: 'صحيح مسلم', available: 4930 },
  { id: 'abu-daud', name: 'سنن أبي داود', available: 4419 },
  { id: 'tirmidzi', name: 'جامع الترمذي', available: 3625 },
  { id: 'nasai', name: 'سنن النسائي', available: 5364 },
  { id: 'ibnu-majah', name: 'سنن ابن ماجه', available: 4285 },
  { id: 'malik', name: 'موطأ مالك', available: 1587 },
  { id: 'ahmad', name: 'مسند أحمد', available: 4305 },
  { id: 'darimi', name: 'سنن الدارمي', available: 2949 },
];

export const HadithService = {
  getBooks: () => BOOKS,

  getSections: async (bookId: string) => {
    const book = BOOKS.find(b => b.id === bookId);
    if (!book) return [];

    const sections: HadithSection[] = [];
    const pageSize = 100;
    const total = book.available;

    for (let i = 1; i <= total; i += pageSize) {
      const end = Math.min(i + pageSize - 1, total);
      sections.push({
        id: `${i}-${end}`,
        name: `الأحاديث ${i} - ${end}`,
        range: `${i}-${end}`
      });
    }
    return sections;
  },

  getHadithsBySection: async (bookId: string, sectionId: string) => {
    // sectionId is range "start-end"
    const response = await axios.get(`${BASE_URL}/books/${bookId}?range=${sectionId}`);
    return response.data.data.hadiths as Hadith[];
  },

  getHadithOfTheDay: async () => {
    try {
      // Pick a random book from Bukhari or Muslim for authenticity
      const bookId = Math.random() > 0.5 ? 'bukhari' : 'muslim';
      const book = BOOKS.find(b => b.id === bookId)!;
      
      // Instead of a single random number which might 404, fetch a range and pick one
      const start = Math.floor(Math.random() * (book.available - 20)) + 1;
      const end = start + 20;
      
      const response = await axios.get(`${BASE_URL}/books/${bookId}?range=${start}-${end}`);
      const hadiths = response.data.data.hadiths;
      
      if (!hadiths || hadiths.length === 0) throw new Error('No hadiths found');
      
      const randomHadith = hadiths[Math.floor(Math.random() * hadiths.length)];
      
      return {
        text: randomHadith.arab,
        number: randomHadith.number,
        source: book.name,
        grades: []
      };
    } catch (error) {
      console.error('Error fetching Hadith of the Day', error);
      // Fallback Hadith
      return {
        text: "قال رسول الله صلى الله عليه وسلم: «إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى، فمن كانت هجرته إلى الله ورسوله فهجرته إلى الله ورسوله، ومن كانت هجرته لدنيا يصيبها أو امرأة ينكحها فهجرته إلى ما هاجر إليه».",
        source: "صحيح البخاري",
        number: 1,
        grades: []
      };
    }
  },

  getMultipleRandomHadiths: async (count: number = 5) => {
    try {
      const bookId = Math.random() > 0.5 ? 'bukhari' : 'muslim';
      const book = BOOKS.find(b => b.id === bookId)!;
      const start = Math.floor(Math.random() * (book.available - count - 10)) + 1;
      const end = start + count + 10;
      
      const response = await axios.get(`${BASE_URL}/books/${bookId}?range=${start}-${end}`);
      const hadiths = response.data.data.hadiths;
      
      if (!hadiths || hadiths.length === 0) return [];
      
      // Shuffle and take count
      const shuffled = [...hadiths].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, count).map((h: any) => ({
        text: h.arab,
        number: h.number,
        source: book.name,
        grades: []
      }));
    } catch (error) {
      console.error('Error fetching multiple hadiths', error);
      return [];
    }
  }
};
