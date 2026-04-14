'use client';

import {useCallback, useMemo} from 'react';
import type {
  Coordinates,
  Direction,
  Lines,
  Player,
  Position,
  Rows,
  Status,
} from '../types';
import {Status as StatusValue, type RowsCountTracker} from '../types';
import {
  statusForPlayer,
  createRowsCountTracker,
  createEmptyRows,
} from '../utils/utils';
import usePosition from './usePosition';

type Counts = {[k: string]: number};

interface DirectionToCount {
  status: Status;
  start: Position;
  direction: Coordinates;
  countTracker: RowsCountTracker;
}

// interface LineCount {
//   cells: Position[];
//   length: number;
//   lineName: string;
// }

interface CountsForPlayer {
  currentPlayer: Player;
  initialCountPosition: Position;
}

interface Props {
  rows: Rows;
}

// real, to do: rank by scores (# in a row)
// if tied, rank by # of concurrent possibilities it advances
// if tied still, aim towards center

// to do: how to keep data for counting?
//   - count bottom to top, left to right
//   - try to count only once, and only update as plays happen
//   - bot needs counts for each of its turns to decide where to play
//      - ?? starting position, end position, length, id ??
//   - scoring will need to know as soon as line of 4 happens

export default function useCounts({rows}: Props) {
  const {isPositionValid} = usePosition();

  const directions = useMemo<Direction>(() => {
    return {
      top: {x: 0, y: -1},
      topRight: {x: 1, y: -1},
      right: {x: 1, y: 0},
      bottomRight: {x: 1, y: 1},
      bottom: {x: 0, y: 1},
      bottomLeft: {x: -1, y: 1},
      left: {x: -1, y: 0},
      topLeft: {x: -1, y: -1},
    };
  }, []);

  const lines = useMemo(() => {
    const lines: Lines = {
      vertical: [directions.top, directions.bottom],
      horizontal: [directions.left, directions.right],
      diagonalForwards: [directions.topRight, directions.bottomLeft],
      diagonalBackwards: [directions.topLeft, directions.bottomRight],
    };
    return lines;
  }, []);

  const cellIsValid = useCallback(
    (row: number, col: number) => {
      // each check builds upon the previous, only need to return the last one
      const positionIsValid = isPositionValid({row, col});
      const rowIsArray = positionIsValid && Array.isArray(rows);
      const currentRowIsArray = rowIsArray && Array.isArray(rows[row]);
      return currentRowIsArray;
    },
    [rows],
  );

  const cellIsInUse = useCallback(
    (row: number, col: number, statuses: Status | Status[]) => {
      const statusesToCheck = Array.isArray(statuses) ? statuses : [statuses];
      const isValidCell = cellIsValid(row, col);
      return isValidCell ? statusesToCheck.includes(rows[row][col]) : false;
    },
    [rows],
  );

  const countInDirection = ({
    status,
    start,
    direction,
    countTracker,
  }: DirectionToCount) => {
    if (status === StatusValue.Open || status === StatusValue.Ineligible) {
      return 0;
    }

    let currentRow = start.row;
    let currentCol = start.col;
    let cellMatchesStatus = cellIsInUse(currentRow, currentCol, status);
    let isAlreadyCounted = countTracker[currentRow][currentCol];

    if (isAlreadyCounted) {
      return 0;
    }

    let count = 0;
    while (cellMatchesStatus) {
      countTracker[currentRow][currentCol] = true;

      if (isAlreadyCounted) {
        break;
      }

      count += 1;
      currentRow = currentRow + direction.y;
      currentCol = currentCol + direction.x;
      cellMatchesStatus = cellIsInUse(currentRow, currentCol, status);
      isAlreadyCounted = countTracker[currentRow][currentCol];
    }

    return count;
  };

  // todo: rework initialCountPosition to use usePosition's getLastPlayedPosition() ?
  const countsForPlayer = ({
    currentPlayer,
    initialCountPosition,
  }: CountsForPlayer) => {
    const status = statusForPlayer(currentPlayer);
    const counts: Counts = {};
    const countTracker: RowsCountTracker = createRowsCountTracker();

    Object.keys(lines).forEach((lineName) => {
      const directions = lines[lineName];
      directions.forEach((direction, directionIndex) => {
        const key = lineName + directionIndex;
        counts[key] = countInDirection({
          status,
          start: initialCountPosition,
          direction,
          countTracker,
        });
      });
    });

    return counts;
  };

  // todo: rework initialCountPosition to use usePosition's getLastPlayedPosition() ?
  const isWinningPlay = ({
    currentPlayer,
    initialCountPosition,
  }: CountsForPlayer) => {
    const status = statusForPlayer(currentPlayer);
    const counts: Counts = {};
    let currentRow = initialCountPosition.row;
    let currentCol = initialCountPosition.col;
    let hasFour = false;

    Object.keys(lines).forEach((lineName) => {
      counts[lineName] = 1;
      const directions = lines[lineName];

      directions.forEach((direction) => {
        currentRow = initialCountPosition.row;
        currentCol = initialCountPosition.col;
        // firstCell for each direction always matches, is equal to initialCountPosition
        let cellMatchesStatus = true;

        while (cellMatchesStatus && !hasFour) {
          currentRow = currentRow + direction.y;
          currentCol = currentCol + direction.x;
          cellMatchesStatus = cellIsInUse(currentRow, currentCol, status);
          if (cellMatchesStatus) {
            counts[lineName] += 1;
          }
          if (counts[lineName] >= 4) {
            hasFour = true;
          }
        }
      });
    });

    return hasFour;
  };

  const isBoardFull = useMemo(() => {
    let currentRow = 0;
    let currentCol = 0;
    let hasEmptyCells = false;
    const emptyStatuses = [StatusValue.Open, StatusValue.Ineligible];

    Object.keys(lines).forEach((lineName) => {
      const directions = lines[lineName];
      directions.forEach((direction) => {
        while (!hasEmptyCells) {
          hasEmptyCells = cellIsInUse(currentRow, currentCol, emptyStatuses);
          currentRow = currentRow + direction.y;
          currentCol = currentCol + direction.x;
        }
      });
    });
    // board is full if there are no cells that are empty
    return !hasEmptyCells;
  }, [rows]);

  return {countsForPlayer, isWinningPlay, isBoardFull};
}
