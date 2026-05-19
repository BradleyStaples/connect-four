import {Player, Status} from '../../types';
import {
  COL_MAX,
  createEmptyRows,
  DIRECTIONS,
  isCellInBounds,
  LINE_VECTORS,
  LINES,
  playerFromStatus,
  ROW_MAX,
  statusForPlayer,
  statusIsPlayer,
} from '../utils';

describe('utils', () => {
  describe('board dimensions', () => {
    it('defines ROW_MAX and COL_MAX', () => {
      expect(ROW_MAX).toBe(6);
      expect(COL_MAX).toBe(7);
    });
  });

  describe('DIRECTIONS', () => {
    it('defines all eight direction vectors', () => {
      expect(DIRECTIONS.top).toEqual({x: 0, y: -1});
      expect(DIRECTIONS.topRight).toEqual({x: 1, y: -1});
      expect(DIRECTIONS.right).toEqual({x: 1, y: 0});
      expect(DIRECTIONS.bottomRight).toEqual({x: 1, y: 1});
      expect(DIRECTIONS.bottom).toEqual({x: 0, y: 1});
      expect(DIRECTIONS.bottomLeft).toEqual({x: -1, y: 1});
      expect(DIRECTIONS.left).toEqual({x: -1, y: 0});
      expect(DIRECTIONS.topLeft).toEqual({x: -1, y: -1});
    });
  });

  describe('LINES', () => {
    it('pairs opposing directions for each line type', () => {
      expect(LINES.vertical).toEqual([DIRECTIONS.top, DIRECTIONS.bottom]);
      expect(LINES.horizontal).toEqual([DIRECTIONS.left, DIRECTIONS.right]);
      expect(LINES.diagonalForwards).toEqual([
        DIRECTIONS.topRight,
        DIRECTIONS.bottomLeft,
      ]);
      expect(LINES.diagonalBackwards).toEqual([
        DIRECTIONS.topLeft,
        DIRECTIONS.bottomRight,
      ]);
    });
  });

  describe('LINE_VECTORS', () => {
    it('lists one representative direction per winning line', () => {
      expect(LINE_VECTORS).toEqual([
        DIRECTIONS.right,
        DIRECTIONS.bottom,
        DIRECTIONS.bottomRight,
        DIRECTIONS.topRight,
      ]);
    });
  });

  describe('statusForPlayer', () => {
    it('maps each player to the corresponding status', () => {
      expect(statusForPlayer(Player.PlayerOne)).toBe(Status.PlayerOne);
      expect(statusForPlayer(Player.PlayerTwo)).toBe(Status.PlayerTwo);
      expect(statusForPlayer(Player.Bot)).toBe(Status.Bot);
    });
  });

  describe('playerFromStatus', () => {
    it('maps player statuses back to players', () => {
      expect(playerFromStatus(Status.PlayerOne)).toBe(Player.PlayerOne);
      expect(playerFromStatus(Status.PlayerTwo)).toBe(Player.PlayerTwo);
      expect(playerFromStatus(Status.Bot)).toBe(Player.Bot);
    });

    it('maps non-player statuses to Bot', () => {
      expect(playerFromStatus(Status.Open)).toBe(Player.Bot);
      expect(playerFromStatus(Status.Ineligible)).toBe(Player.Bot);
    });
  });

  describe('statusIsPlayer', () => {
    it('returns true for player disc statuses', () => {
      expect(statusIsPlayer(Status.PlayerOne)).toBe(true);
      expect(statusIsPlayer(Status.PlayerTwo)).toBe(true);
      expect(statusIsPlayer(Status.Bot)).toBe(true);
    });

    it('returns false for board slot statuses', () => {
      expect(statusIsPlayer(Status.Open)).toBe(false);
      expect(statusIsPlayer(Status.Ineligible)).toBe(false);
    });
  });

  describe('isCellInBounds', () => {
    it('returns true for valid board positions', () => {
      expect(isCellInBounds({row: 0, col: 0})).toBe(true);
      expect(isCellInBounds({row: 5, col: 6})).toBe(true);
    });

    it('returns false for out-of-bounds rows', () => {
      expect(isCellInBounds({row: -1, col: 0})).toBe(false);
      expect(isCellInBounds({row: ROW_MAX, col: 0})).toBe(false);
    });

    it('returns false for out-of-bounds columns', () => {
      expect(isCellInBounds({row: 0, col: -1})).toBe(false);
      expect(isCellInBounds({row: 0, col: COL_MAX})).toBe(false);
    });
  });

  describe('createEmptyRows', () => {
    it('creates a 6x7 grid with bottom row open and others ineligible', () => {
      const rows = createEmptyRows();

      expect(rows).toHaveLength(ROW_MAX);
      expect(rows.every((row) => row.length === COL_MAX)).toBe(true);

      for (let row = 0; row < ROW_MAX - 1; row++) {
        for (let col = 0; col < COL_MAX; col++) {
          expect(rows[row][col]).toBe(Status.Ineligible);
        }
      }

      for (let col = 0; col < COL_MAX; col++) {
        expect(rows[ROW_MAX - 1][col]).toBe(Status.Open);
      }
    });

    it('returns independent row arrays', () => {
      const rows = createEmptyRows();

      rows[0][0] = Status.PlayerOne;
      rows[1][0] = Status.PlayerTwo;

      expect(rows[0][0]).toBe(Status.PlayerOne);
      expect(rows[1][0]).toBe(Status.PlayerTwo);
      expect(rows[2][0]).toBe(Status.Ineligible);
    });
  });
});
