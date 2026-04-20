import type {Coordinates, Direction, Lines, Player, Position, Rows, Status} from '../types';
import {Status as StatusValue, Player as PlayerValue} from '../types';

export const ROW_MAX: number = 6;
export const COL_MAX: number = 7;

export const DIRECTIONS: Direction = {
  top: {x: 0, y: -1},
  topRight: {x: 1, y: -1},
  right: {x: 1, y: 0},
  bottomRight: {x: 1, y: 1},
  bottom: {x: 0, y: 1},
  bottomLeft: {x: -1, y: 1},
  left: {x: -1, y: 0},
  topLeft: {x: -1, y: -1},
};

export const LINES: Lines = {
  vertical: [DIRECTIONS.top, DIRECTIONS.bottom],
  horizontal: [DIRECTIONS.left, DIRECTIONS.right],
  diagonalForwards: [DIRECTIONS.topRight, DIRECTIONS.bottomLeft],
  diagonalBackwards: [DIRECTIONS.topLeft, DIRECTIONS.bottomRight],
};

// One representative direction per 4-in-a-row line (avoids duplicates).
export const LINE_VECTORS: Coordinates[] = [
  DIRECTIONS.right,
  DIRECTIONS.bottom,
  DIRECTIONS.bottomRight,
  DIRECTIONS.topRight,
];

export const statusForPlayer = (player: Player): Status => {
  if (player === PlayerValue.PlayerOne) return StatusValue.PlayerOne;
  if (player === PlayerValue.PlayerTwo) return StatusValue.PlayerTwo;
  return StatusValue.Bot;
};

export const playerFromStatus = (status: Status): Player => {
  if (status === StatusValue.PlayerOne) return PlayerValue.PlayerOne;
  if (status === StatusValue.PlayerTwo) return PlayerValue.PlayerTwo;
  return PlayerValue.Bot;
};

export const statusIsPlayer = (status: Status): boolean => {
  const playerStatuses = [
    StatusValue.PlayerOne,
    StatusValue.PlayerTwo,
    StatusValue.Bot,
  ];
  return playerStatuses.includes(status);
};

export const isCellInBounds = (position: Position) => {
  const {row, col} = position;
  const rowIndexInBounds = 0 <= row && row < ROW_MAX;
  const colIndexInBounds = 0 <= col && col < COL_MAX;
  return rowIndexInBounds && colIndexInBounds;
};

export const createEmptyRows = () => {
  const rows: Rows = new Array(ROW_MAX).fill([]);
  return rows.map((_: Status[], rowIndex: number) => {
    const status =
      rowIndex === ROW_MAX - 1 ? StatusValue.Open : StatusValue.Ineligible;
    return new Array(COL_MAX).fill(status);
  });
};
