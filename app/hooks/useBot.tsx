import {type ReactNode, useState} from 'react';
import {SpinnerDotted} from 'spinners-react';
import type {Position, Rows, Player} from '../types';
import {Status, Player as PlayerValue} from '../types';
import {COL_MAX, LINE_VECTORS, LINES, isCellInBounds} from '../utils/utils';

interface Props {
  rows: Rows;
  currentPlayer: Player;
  opponentIsBot: boolean;
}

interface Return {
  getNextMove: () => Position | undefined;
  pauseToThink: (callback: () => void) => void;
  thinkingOverlay: ReactNode | null;
}

export default function useBot({
  rows,
  currentPlayer,
  opponentIsBot,
}: Props): Return {
  const [isThinking, setIsThinking] = useState(false);

  const getOpenMovesForBoard = (board: Rows): Position[] => {
    const moves: Position[] = [];
    board.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        if (cell === Status.Open) moves.push({row: rowIndex, col: colIndex});
      });
    });
    return moves;
  };

  const getOpenMoves = (): Position[] => {
    return getOpenMovesForBoard(rows);
  };

  const cloneRowsWithMove = (move: Position): Rows => {
    const next = rows.map((r) => [...r]);
    next[move.row][move.col] = Status.Bot;
    return next;
  };

  const cloneBoardWithStatusAtMove = (
    board: Rows,
    move: Position,
    status: Status,
  ): Rows => {
    const next = board.map((r) => [...r]);
    next[move.row][move.col] = status;
    return next;
  };

  const isWinningPlayForStatus = (
    board: Rows,
    status: Status,
    initialCountPosition: Position,
  ) => {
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
  };

  const getImmediateWinningMovesForStatusOnBoard = (
    board: Rows,
    status: Status,
  ) => {
    const openMoves = getOpenMovesForBoard(board);
    return openMoves.filter((move) => {
      const next = cloneBoardWithStatusAtMove(board, move, status);
      return isWinningPlayForStatus(next, status, move);
    });
  };

  const getImmediateWinningMovesForStatus = (status: Status) => {
    return getImmediateWinningMovesForStatusOnBoard(rows, status);
  };

  const getForkSetupMovesForStatus = (status: Status) => {
    const openMoves = getOpenMoves();
    return openMoves.filter((setupMove) => {
      const afterSetup = cloneBoardWithStatusAtMove(rows, setupMove, status);
      const immediateWinsAfterSetup = getImmediateWinningMovesForStatusOnBoard(
        afterSetup,
        status,
      );
      return immediateWinsAfterSetup.length >= 2;
    });
  };

  const evaluateMove = (move: Position) => {
    const next = cloneRowsWithMove(move);

    const perLineMax: number[] = [];

    for (const {x: dx, y: dy} of LINE_VECTORS) {
      let bestForLine = 0;

      for (let offset = -3; offset <= 0; offset++) {
        const start = {
          row: move.row + dy * offset,
          col: move.col + dx * offset,
        };
        const window: Position[] = new Array(4)
          .fill(null)
          .map((_, i) => ({row: start.row + dy * i, col: start.col + dx * i}));
        if (!window.every(isCellInBounds)) continue;

        let hasOpponent = false;
        let botCount = 0;
        for (const p of window) {
          const s = next[p.row][p.col];
          if (s === Status.PlayerOne) {
            hasOpponent = true;
            break;
          }
          if (s === Status.Bot) botCount += 1;
        }
        if (hasOpponent) continue;

        // "room for a 4th afterwards": window has no opponent blockers, so a 4-line is possible.
        bestForLine = Math.max(bestForLine, botCount);
      }

      perLineMax.push(bestForLine);
    }

    const bestInRow = Math.max(...perLineMax);
    const multiLineCount = perLineMax.filter((n) => n >= 2).length;
    const totalPotential = perLineMax.reduce((sum, n) => sum + n, 0);
    const centerCol = Math.floor((COL_MAX - 1) / 2);
    const distToCenter = Math.abs(move.col - centerCol);

    return {
      move,
      bestInRow,
      multiLineCount,
      totalPotential,
      distToCenter,
      row: move.row,
    };
  };

  const getNextMove = () => {
    if (opponentIsBot === false || currentPlayer !== PlayerValue.Bot) {
      return undefined;
    }

    const openMoves = getOpenMoves();
    if (openMoves.length === 0) return undefined;

    // 1) If the bot can win immediately, do it.
    // 2) If Player 1 has an immediate winning move, block it if possible.
    // 3) If not, Player 1 has created a fork-setup move that will create a
    //    dual-threat 3-move play, block that after only 2 moves to prevent
    //    the future 3rd from being unbeatable.
    const botWinningMoves = getImmediateWinningMovesForStatus(Status.Bot);
    const p1WinningMoves = getImmediateWinningMovesForStatus(Status.PlayerOne);
    const p1ForkSetupMoves = getForkSetupMovesForStatus(Status.PlayerOne);

    const movesToConsider = (() => {
      if (botWinningMoves.length > 0) {
        return openMoves.filter((m) =>
          botWinningMoves.some((w) => w.row === m.row && w.col === m.col),
        );
      }

      if (p1WinningMoves.length > 0) {
        return openMoves.filter((m) =>
          p1WinningMoves.some((w) => w.row === m.row && w.col === m.col),
        );
      }

      if (p1ForkSetupMoves.length > 0) {
        return openMoves.filter((m) =>
          p1ForkSetupMoves.some((w) => w.row === m.row && w.col === m.col),
        );
      }

      return openMoves;
    })();

    const scored = movesToConsider.map(evaluateMove);
    scored.sort((a, b) => {
      // 4) Prefer placements that lead to more checkers in a row (with room for 4).
      if (b.bestInRow !== a.bestInRow) return b.bestInRow - a.bestInRow;
      // 5) Tiebreaker: most future possibilities (multiple lines).
      if (b.multiLineCount !== a.multiLineCount)
        return b.multiLineCount - a.multiLineCount;
      if (b.totalPotential !== a.totalPotential)
        return b.totalPotential - a.totalPotential;
      // 6) Prefer closest to horizontal center.
      if (a.distToCenter !== b.distToCenter)
        return a.distToCenter - b.distToCenter;
      // 7) Prefer closest to vertical bottom.
      return b.row - a.row;
    });

    return scored[0]?.move;
  };

  const pauseToThink = (callback: () => void) => {
    setIsThinking(true);
    const thinkingVariance = Math.round(Math.random() * 150);
    const varianceDirection = Math.random() < 0.5 ? -1 : 1;
    const thinkingTime = 1500 + varianceDirection * thinkingVariance;

    setTimeout(() => {
      callback();
      setIsThinking(false);
    }, thinkingTime);
  };

  const thinkingOverlay = (() => {
    if (!isThinking) return null;

    return (
      <div
        className='thinking-frame pointer-events-none absolute inset-0 z-20 grid grid-cols-7 grid-rows-6 gap-4 p-4'
        aria-hidden
      >
        <div className='thinking-spinner absolute inset-0'>
          <SpinnerDotted
            size={250}
            thickness={120}
            speed={150}
            color='rgba(253, 253, 0, 0.9)'
          />
        </div>
      </div>
    );
  })();

  return {getNextMove, pauseToThink, thinkingOverlay};
}
