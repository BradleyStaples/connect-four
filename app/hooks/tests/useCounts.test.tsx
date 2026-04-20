'use client';

import {renderHook} from '@testing-library/react';
import useCounts from '../useCounts';
import {Player, Status, type Rows} from '../../types';
import {createEmptyRows} from '../../utils/utils';

function withPieces(
  placements: Array<{row: number; col: number; status: Status}>,
): Rows {
  const rows = createEmptyRows().map((r) => [...r]);
  for (const {row, col, status} of placements) {
    rows[row][col] = status;
  }
  return rows;
}

describe('useCounts', () => {
  describe('isBoardFull', () => {
    it('is false when board contains Open/Ineligible cells', () => {
      const rows = createEmptyRows();
      const {result} = renderHook(() => useCounts({rows}));
      expect(result.current.isBoardFull).toBe(false);
    });

    it('is true when every cell is occupied by a player/bot status', () => {
      const rows: Rows = Array.from({length: 6}, () =>
        Array.from({length: 7}, () => Status.PlayerOne),
      );
      const {result} = renderHook(() => useCounts({rows}));
      expect(result.current.isBoardFull).toBe(true);
    });

    it('is false when a single cell is Open', () => {
      const rows: Rows = Array.from({length: 6}, () =>
        Array.from({length: 7}, () => Status.PlayerTwo),
      );
      rows[0][0] = Status.Open;
      const {result} = renderHook(() => useCounts({rows}));
      expect(result.current.isBoardFull).toBe(false);
    });

    it('is false when a single cell is Ineligible', () => {
      const rows: Rows = Array.from({length: 6}, () =>
        Array.from({length: 7}, () => Status.Bot),
      );
      rows[0][0] = Status.Ineligible;
      const {result} = renderHook(() => useCounts({rows}));
      expect(result.current.isBoardFull).toBe(false);
    });
  });

  describe('isWinningPlay', () => {
    it('detects a horizontal connect-four', () => {
      const rows = withPieces([
        {row: 5, col: 0, status: Status.PlayerOne},
        {row: 5, col: 1, status: Status.PlayerOne},
        {row: 5, col: 2, status: Status.PlayerOne},
        {row: 5, col: 3, status: Status.PlayerOne},
      ]);

      const {result} = renderHook(() => useCounts({rows}));
      expect(
        result.current.isWinningPlay({
          currentPlayer: Player.PlayerOne,
          initialCountPosition: {row: 5, col: 1},
        }),
      ).toBe(true);
    });

    it('detects a vertical connect-four', () => {
      const rows = withPieces([
        {row: 5, col: 4, status: Status.PlayerTwo},
        {row: 4, col: 4, status: Status.PlayerTwo},
        {row: 3, col: 4, status: Status.PlayerTwo},
        {row: 2, col: 4, status: Status.PlayerTwo},
      ]);

      const {result} = renderHook(() => useCounts({rows}));
      expect(
        result.current.isWinningPlay({
          currentPlayer: Player.PlayerTwo,
          initialCountPosition: {row: 4, col: 4},
        }),
      ).toBe(true);
    });

    it('detects a diagonal (topRight/bottomLeft) connect-four', () => {
      const rows = withPieces([
        {row: 5, col: 0, status: Status.PlayerOne},
        {row: 4, col: 1, status: Status.PlayerOne},
        {row: 3, col: 2, status: Status.PlayerOne},
        {row: 2, col: 3, status: Status.PlayerOne},
      ]);

      const {result} = renderHook(() => useCounts({rows}));
      expect(
        result.current.isWinningPlay({
          currentPlayer: Player.PlayerOne,
          initialCountPosition: {row: 3, col: 2},
        }),
      ).toBe(true);
    });

    it('detects a diagonal (topLeft/bottomRight) connect-four', () => {
      const rows = withPieces([
        {row: 2, col: 0, status: Status.Bot},
        {row: 3, col: 1, status: Status.Bot},
        {row: 4, col: 2, status: Status.Bot},
        {row: 5, col: 3, status: Status.Bot},
      ]);

      const {result} = renderHook(() => useCounts({rows}));
      expect(
        result.current.isWinningPlay({
          currentPlayer: Player.Bot,
          initialCountPosition: {row: 4, col: 2},
        }),
      ).toBe(true);
    });

    it('returns false when there are only three in a row', () => {
      const rows = withPieces([
        {row: 5, col: 0, status: Status.PlayerOne},
        {row: 5, col: 1, status: Status.PlayerOne},
        {row: 5, col: 2, status: Status.PlayerOne},
      ]);

      const {result} = renderHook(() => useCounts({rows}));
      expect(
        result.current.isWinningPlay({
          currentPlayer: Player.PlayerOne,
          initialCountPosition: {row: 5, col: 1},
        }),
      ).toBe(false);
    });

    it('returns false (and does not throw) when the initial position is out of bounds', () => {
      const rows = withPieces([
        {row: 5, col: 0, status: Status.PlayerOne},
        {row: 5, col: 1, status: Status.PlayerOne},
        {row: 5, col: 2, status: Status.PlayerOne},
        {row: 5, col: 3, status: Status.PlayerOne},
      ]);

      const {result} = renderHook(() => useCounts({rows}));
      expect(
        result.current.isWinningPlay({
          currentPlayer: Player.PlayerOne,
          initialCountPosition: {row: -1, col: -1},
        }),
      ).toBe(false);
    });
  });
});
