import type {Player, Status, Position, Rows, RowsCountTracker} from '../types';
import {Status as StatusValue, Player as PlayerValue} from '../types';

export const ROW_MAX: number = 6;
export const COL_MAX: number = 7;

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

export const createRowsCountTracker = (): RowsCountTracker => {
  return new Array(ROW_MAX).fill([]).map(() => {
    return new Array(COL_MAX).fill(undefined);
  });
};
