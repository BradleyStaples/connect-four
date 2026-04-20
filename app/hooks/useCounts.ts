'use client';

import {useCallback, useMemo} from 'react';
import type {Player, Position, Rows, Status} from '../types';
import {Status as StatusValue} from '../types';
import {LINES, statusForPlayer} from '../utils/utils';
import usePosition from './usePosition';

type Counts = {[k: string]: number};

interface CountsForPlayer {
  currentPlayer: Player;
  initialCountPosition: Position;
}

interface Props {
  rows: Rows;
}

export default function useCounts({rows}: Props) {
  const {isPositionValid} = usePosition();

  const cellIsValid = useCallback(
    (row: number, col: number) => {
      // each check builds upon the previous, only need to return the last one
      const positionIsValid = isPositionValid({row, col});
      const rowIsArray = positionIsValid && Array.isArray(rows);
      const currentRowIsArray = rowIsArray && Array.isArray(rows[row]);
      return currentRowIsArray;
    },
    [rows, isPositionValid],
  );

  const cellIsInUse = useCallback(
    (row: number, col: number, statuses: Status | Status[]) => {
      const statusesToCheck = Array.isArray(statuses) ? statuses : [statuses];
      const isValidCell = cellIsValid(row, col);
      return isValidCell ? statusesToCheck.includes(rows[row][col]) : false;
    },
    [rows, cellIsValid],
  );

  // to do: rework initialCountPosition to use usePosition's getLastPlayedPosition() ?
  const isWinningPlay = ({
    currentPlayer,
    initialCountPosition,
  }: CountsForPlayer) => {
    const status = statusForPlayer(currentPlayer);
    const counts: Counts = {};
    let currentRow = initialCountPosition.row;
    let currentCol = initialCountPosition.col;
    let hasFour = false;

    Object.keys(LINES).forEach((lineName) => {
      counts[lineName] = 1;
      const directions = LINES[lineName];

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
    return rows.every((row) =>
      row.every(
        (cell) => cell !== StatusValue.Open && cell !== StatusValue.Ineligible,
      ),
    );
  }, [rows]);

  return {isWinningPlay, isBoardFull};
}
