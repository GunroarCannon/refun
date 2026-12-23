import type { Subject } from '../core/types';

export type Humour = 'full' | 'little' | 'off';
export type TextSize = 'normal' | 'large' | 'larger';
export type Theme = 'auto' | 'light' | 'dark';

export interface PeepLook {
  head: string;
  face: string;
  skinColor: string;
  headContrastColor: string;
  clothingColor: string;
  accessories: string | null;
}

export interface Settings {
  examDay: string;
  studyDays: number[];
  ifThen: string;
  textSize: TextSize;
  theme: Theme;
  sound: boolean;
  humour: Humour;
  palette: string;
  peep: PeepLook | null;
  firstRunDone: boolean;
  lookAroundDone: boolean;
  /** The ready ritual before the first session of the day. */
  ritual: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  // Plan for 15 March, the earliest possible day (docs/01). She changes it when her slip arrives.
  examDay: '2027-03-15',
  studyDays: [0, 1, 2, 3, 4, 5],
  ifThen: '',
  textSize: 'normal',
  theme: 'auto',
  sound: true,
  humour: 'full',
  palette: 'exercise-book',
  peep: null,
  firstRunDone: false,
  lookAroundDone: false,
  ritual: true,
};

export const PALETTES: { id: string; name: string; colours: Record<'app' | Subject, string> }[] = [
  { id: 'exercise-book', name: 'Exercise book', colours: { app: '#FFC81E', english: '#FF7FB0', biology: '#9BDB4D', chemistry: '#FF9142', physics: '#62B0FF' } },
  { id: 'danfo', name: 'Danfo', colours: { app: '#FFC21A', english: '#F7A3C6', biology: '#7FD1A0', chemistry: '#FF8A5B', physics: '#8DB4F2' } },
  { id: 'harmattan', name: 'Harmattan', colours: { app: '#EBC982', english: '#E59E9A', biology: '#B3C77E', chemistry: '#D9935A', physics: '#94B6CC' } },
  { id: 'owambe', name: 'Owambe', colours: { app: '#FFD23F', english: '#FF86C8', biology: '#5FD9A0', chemistry: '#FF9A5C', physics: '#B39DFF' } },
  { id: 'suya', name: 'Suya', colours: { app: '#FFD86B', english: '#FF93A0', biology: '#BFD45A', chemistry: '#F58A45', physics: '#8CCBDD' } },
  { id: 'lagoon', name: 'Lagoon', colours: { app: '#6FD9CF', english: '#F29CC6', biology: '#A9DD6E', chemistry: '#FFB05C', physics: '#85AEFF' } },
];
