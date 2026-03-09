export enum Status {
  PlayerOne = 'Player 1',
  PlayerTwo = 'Player 2',
  Bot = 'Computer',
  Ineligible = 'Ineligible',
  Open = 'Open',
}

export enum Player {
  PlayerOne = 'Player 1',
  PlayerTwo = 'Player 2',
  Bot = 'Computer',
}

export enum Disc {
  PlayerOne = 'Red',
  PlayerTwo = 'Yellow',
  Bot = 'Yellow',
}

export type ChangePlayerTurn = () => void;

export type Rows = Status[][];

export interface UpdateRows extends Position {
  status: Status;
}

export type RowsCountTracker = (Boolean | undefined)[][];

export interface Position {
  row: number;
  col: number;
}

export interface Coordinates {
  x: number;
  y: number;
}

export type Direction = {[key: string]: Coordinates};

export type Lines = {[k: string]: [Coordinates, Coordinates]};
