import { Lesson } from './types';

export const INITIAL_LESSONS: Lesson[] = [
  // --- Home Row ---
  {
    id: 'l1',
    number: 1,
    title: 'Home Row Basics',
    content: 'fff jjj fff jjj fjf jfj fff jjj fff jjj fjf jfj fff jjj fff jjj fjf jfj fff jjj fff jjj fjf jfj',
    difficulty: 'Beginner',
    focusKeys: ['f', 'j'],
  },
  {
    id: 'l2',
    number: 2,
    title: 'Adding D and K',
    content: 'dfjk dfjk kkk ddd kjd djk ddd kkk dfjk dfjk kjd djk ddd kkk dfjk dfjk kjd djk ddd kkk',
    difficulty: 'Beginner',
    focusKeys: ['d', 'k', 'f', 'j'],
  },
  {
    id: 'l3',
    number: 3,
    title: 'Home Row Full',
    content: 'asdf jkl; asdf jkl; sad had lad fad dad kad las gas has dash sash lash flask glass alfalfa',
    difficulty: 'Beginner',
    focusKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
  },
  
  // --- Top Row ---
  {
    id: 'l4',
    number: 4,
    title: 'Top Row: R and U',
    content: 'frju frju ruf fur rug jug rug fur jug ruf fur jug rug fur jug jar far tar jar far tar',
    difficulty: 'Beginner',
    focusKeys: ['r', 'u', 'f', 'j'],
  },
  {
    id: 'l5',
    number: 5,
    title: 'Top Row: E and I',
    content: 'deki deki die kid red rid ire dire ride side tide wide hide kid ride side tide wide',
    difficulty: 'Beginner',
    focusKeys: ['e', 'i', 'd', 'k'],
  },
  {
    id: 'l6',
    number: 6,
    title: 'Top Row Full',
    content: 'qwertyuiop poiuytrewq quit power top pot quiet tree were root tour pour tier wire tire fire',
    difficulty: 'Intermediate',
    focusKeys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  },

  // --- Bottom Row ---
  {
    id: 'l7',
    number: 7,
    title: 'Bottom Row: V and M',
    content: 'fvjm fvjm vim jam van man vim jam van man cam dam ham mam vim jam van man cam dam ham',
    difficulty: 'Intermediate',
    focusKeys: ['v', 'm', 'f', 'j'],
  },
  {
    id: 'l8',
    number: 8,
    title: 'Bottom Row Full',
    content: 'zxcvbnm mnbvcxz van cab zen ban can fan man pan ran tan van ban can fan man pan ran tan',
    difficulty: 'Intermediate',
    focusKeys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
  },

  // --- Reviews & Advanced ---
  {
    id: 'l20',
    number: 20,
    title: 'Mixed Rows Review',
    content: 'the quick brown fox jumps over the lazy dog the quick brown fox jumps over the lazy dog the quick brown fox',
    difficulty: 'Advanced',
    focusKeys: [],
  },
  {
    id: 'l21',
    number: 21,
    title: 'Capitalization',
    content: 'The Quick Brown Fox Jumps Over The Lazy Dog. A Journey of a Thousand Miles Begins with a Single Step.',
    difficulty: 'Advanced',
    focusKeys: ['Shift'],
  },
  {
    id: 'l22',
    number: 22,
    title: 'Punctuation Practice',
    content: "It's a beautiful day; isn't it? Yes, indeed! code = ['hello', 'world']; // This is a comment.",
    difficulty: 'Advanced',
    focusKeys: ["'", ';', '?', '!', ','],
  },
  
  // --- AI ---
  {
    id: 'ai-gen',
    number: 99,
    title: 'AI Generated Challenge',
    content: 'Loading AI content...', 
    difficulty: 'Advanced',
    focusKeys: [],
  }
];

export const KEYBOARD_LAYOUT = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
  ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['Caps Lock', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'Enter'],
  ['Shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'Shift'],
  ['Space']
];

export const MOCK_HISTORY_DATA = [
  { date: '2023-10-01', wpm: 20 },
  { date: '2023-10-05', wpm: 28 },
  { date: '2023-10-10', wpm: 35 },
  { date: '2023-10-15', wpm: 32 },
  { date: '2023-10-20', wpm: 45 },
  { date: '2023-10-25', wpm: 52 },
];
