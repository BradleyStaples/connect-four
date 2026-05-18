'use client';

import {renderHook, act} from '@testing-library/react';
import useBot from '../useBot';
import {Player, Status, type Position, type Rows} from '../../types';
import {COL_MAX, createEmptyRows, isCellInBounds, LINES} from '../../utils/utils';

jest.mock('spinners-react', () => ({
  SpinnerDotted: () => <div data-testid="spinner-dotted" />,
}));

function withPieces(
  placements: Array<{row: number; col: number; status: Status}>,
): Rows {
  const rows = createEmptyRows().map((r) => [...r]);
  for (const {row, col, status} of placements) {
    rows[row][col] = status;
  }
  return rows;
}

function cloneBoardWithStatusAtMove(
  board: Rows,
  move: Position,
  status: Status,
): Rows {
  const next = board.map((r) => [...r]);
  next[move.row][move.col] = status;
  return next;
}

function getOpenMovesForBoard(board: Rows): Position[] {
  const moves: Position[] = [];
  board.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      if (cell === Status.Open) moves.push({row: rowIndex, col: colIndex});
    });
  });
  return moves;
}

function isWinningPlayForStatus(
  board: Rows,
  status: Status,
  initialCountPosition: Position,
) {
  let hasFour = false;

  Object.keys(LINES).forEach((lineName) => {
    if (hasFour) return;
    let count = 1;
    const directions = LINES[lineName];

    directions.forEach((direction) => {
      if (hasFour) return;
      let currentRow = initialCountPosition.row;
      let currentCol = initialCountPosition.col;
      let cellMatchesStatus = true;

      while (cellMatchesStatus && !hasFour) {
        currentRow = currentRow + direction.y;
        currentCol = currentCol + direction.x;
        const pos = {row: currentRow, col: currentCol};
        cellMatchesStatus =
          isCellInBounds(pos) && board[pos.row][pos.col] === status;
        if (cellMatchesStatus) count += 1;
        if (count >= 4) hasFour = true;
      }
    });
  });

  return hasFour;
}

function getImmediateWinningMovesForStatusOnBoard(
  board: Rows,
  status: Status,
) {
  return getOpenMovesForBoard(board).filter((move) => {
    const next = cloneBoardWithStatusAtMove(board, move, status);
    return isWinningPlayForStatus(next, status, move);
  });
}

function getForkSetupMovesForStatus(board: Rows, status: Status) {
  return getOpenMovesForBoard(board).filter((setupMove) => {
    const afterSetup = cloneBoardWithStatusAtMove(board, setupMove, status);
    return (
      getImmediateWinningMovesForStatusOnBoard(afterSetup, status).length >= 2
    );
  });
}

function renderUseBot(rows: Rows, overrides?: Partial<{currentPlayer: Player; opponentIsBot: boolean}>) {
  return renderHook(() =>
    useBot({
      rows,
      currentPlayer: overrides?.currentPlayer ?? Player.Bot,
      opponentIsBot: overrides?.opponentIsBot ?? true,
    }),
  );
}

describe('useBot', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  describe('getNextMove', () => {
    it('returns undefined when opponent is not a bot', () => {
      const rows = createEmptyRows();
      const {result} = renderUseBot(rows, {opponentIsBot: false});
      expect(result.current.getNextMove()).toBeUndefined();
    });

    it('returns undefined when current player is not the bot', () => {
      const rows = createEmptyRows();
      const {result} = renderUseBot(rows, {currentPlayer: Player.PlayerOne});
      expect(result.current.getNextMove()).toBeUndefined();
    });

    it('returns undefined when current player is Player Two', () => {
      const rows = createEmptyRows();
      const {result} = renderUseBot(rows, {currentPlayer: Player.PlayerTwo});
      expect(result.current.getNextMove()).toBeUndefined();
    });

    it('returns undefined when there are no open moves', () => {
      const rows: Rows = Array.from({length: 6}, () =>
        Array.from({length: 7}, () => Status.Bot),
      );
      const {result} = renderUseBot(rows);
      expect(result.current.getNextMove()).toBeUndefined();
    });

    it('takes an immediate horizontal winning move for the bot', () => {
      const rows = withPieces([
        {row: 5, col: 0, status: Status.Bot},
        {row: 5, col: 1, status: Status.Bot},
        {row: 5, col: 2, status: Status.Bot},
      ]);
      const {result} = renderUseBot(rows);
      expect(result.current.getNextMove()).toEqual({row: 5, col: 3});
    });

    it('takes an immediate vertical winning move for the bot', () => {
      const rows = withPieces([
        {row: 2, col: 4, status: Status.Open},
        {row: 3, col: 4, status: Status.Bot},
        {row: 4, col: 4, status: Status.Bot},
        {row: 5, col: 4, status: Status.Bot},
      ]);
      const {result} = renderUseBot(rows);
      expect(result.current.getNextMove()).toEqual({row: 2, col: 4});
    });

    it('blocks an immediate Player 1 winning move when bot cannot win', () => {
      const rows = withPieces([
        {row: 5, col: 0, status: Status.PlayerOne},
        {row: 5, col: 1, status: Status.PlayerOne},
        {row: 5, col: 2, status: Status.PlayerOne},
      ]);
      const {result} = renderUseBot(rows);
      expect(result.current.getNextMove()).toEqual({row: 5, col: 3});
    });

    it('prefers a bot win over blocking Player 1', () => {
      const rows = withPieces([
        {row: 5, col: 0, status: Status.Bot},
        {row: 5, col: 1, status: Status.Bot},
        {row: 5, col: 2, status: Status.Bot},
        {row: 4, col: 0, status: Status.PlayerOne},
        {row: 4, col: 1, status: Status.PlayerOne},
        {row: 4, col: 2, status: Status.PlayerOne},
      ]);
      const {result} = renderUseBot(rows);
      expect(result.current.getNextMove()).toEqual({row: 5, col: 3});
    });

    it('blocks a Player 1 fork-setup move when there is no immediate win for either side', () => {
      const rows = withPieces([
        {row: 2, col: 3, status: Status.Open},
        {row: 3, col: 3, status: Status.PlayerOne},
        {row: 4, col: 3, status: Status.PlayerOne},
        {row: 5, col: 2, status: Status.PlayerOne},
        {row: 5, col: 4, status: Status.PlayerOne},
      ]);

      const p1Wins = getImmediateWinningMovesForStatusOnBoard(rows, Status.PlayerOne);
      const p1Forks = getForkSetupMovesForStatus(rows, Status.PlayerOne);
      expect(p1Wins).toHaveLength(0);
      expect(p1Forks.length).toBeGreaterThan(0);

      const {result} = renderUseBot(rows);
      const move = result.current.getNextMove();
      expect(move).toBeDefined();
      expect(p1Forks.some((f) => f.row === move!.row && f.col === move!.col)).toBe(
        true,
      );
    });

    it('prefers the center column on an empty board when no tactical moves exist', () => {
      const rows = createEmptyRows();
      const centerCol = Math.floor((COL_MAX - 1) / 2);
      const {result} = renderUseBot(rows);
      expect(result.current.getNextMove()).toEqual({row: 5, col: centerCol});
    });

    it('prefers a move that extends the longest bot line when no tactical moves exist', () => {
      const rows = withPieces([
        {row: 5, col: 2, status: Status.Bot},
        {row: 5, col: 3, status: Status.Bot},
      ]);
      const {result} = renderUseBot(rows);
      expect(result.current.getNextMove()).toEqual({row: 5, col: 4});
    });
  });

  describe('pauseToThink', () => {
    it('shows thinking overlay, then runs callback and hides overlay after delay', () => {
      const rows = createEmptyRows();
      const {result} = renderUseBot(rows);
      const callback = jest.fn();

      expect(result.current.thinkingOverlay).toBeNull();

      act(() => {
        result.current.pauseToThink(callback);
      });

      expect(result.current.thinkingOverlay).not.toBeNull();

      act(() => {
        jest.advanceTimersByTime(1575);
      });

      expect(callback).toHaveBeenCalledTimes(1);
      expect(result.current.thinkingOverlay).toBeNull();
    });

    it('uses shorter delay when random variance is negative', () => {
      jest.spyOn(Math, 'random')
        .mockReturnValueOnce(0.5)
        .mockReturnValueOnce(0);

      const rows = createEmptyRows();
      const {result} = renderUseBot(rows);
      const callback = jest.fn();

      act(() => {
        result.current.pauseToThink(callback);
      });

      act(() => {
        jest.advanceTimersByTime(1425);
      });

      expect(callback).toHaveBeenCalledTimes(1);
    });
  });

  describe('thinkingOverlay', () => {
    it('renders spinner markup while thinking', () => {
      const rows = createEmptyRows();
      const {result} = renderUseBot(rows);

      act(() => {
        result.current.pauseToThink(() => {});
      });

      const overlay = result.current.thinkingOverlay as {
        props: {className: string; 'aria-hidden': boolean};
      };
      expect(overlay).not.toBeNull();
      expect(overlay.props.className).toContain('thinking-frame');
      expect(overlay.props['aria-hidden']).toBe(true);
    });
  });
});
