'use client';

import {renderHook, act} from '@testing-library/react';
import usePlayers from '../usePlayers';
import {Player} from '../../types';

describe('usePlayers', () => {
  it('initializes with Player One as current player and human opponent', () => {
    const {result} = renderHook(() => usePlayers());

    expect(result.current.currentPlayer).toBe(Player.PlayerOne);
    expect(result.current.opponentIsBot).toBe(false);
  });

  describe('updateTurn', () => {
    it('switches from Player One to Player Two when opponent is human', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.updateTurn();
      });

      expect(result.current.currentPlayer).toBe(Player.PlayerTwo);
    });

    it('switches from Player One to Bot when opponent is bot', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.toggleOponentType();
      });
      act(() => {
        result.current.updateTurn();
      });

      expect(result.current.currentPlayer).toBe(Player.Bot);
    });

    it('switches from Player Two back to Player One', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.updateTurn();
      });
      act(() => {
        result.current.updateTurn();
      });

      expect(result.current.currentPlayer).toBe(Player.PlayerOne);
    });

    it('switches from Bot back to Player One', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.toggleOponentType();
      });
      act(() => {
        result.current.updateTurn();
      });
      expect(result.current.currentPlayer).toBe(Player.Bot);

      act(() => {
        result.current.updateTurn();
      });

      expect(result.current.currentPlayer).toBe(Player.PlayerOne);
    });

    it('alternates turns between Player One and Player Two in human mode', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.updateTurn();
      });
      expect(result.current.currentPlayer).toBe(Player.PlayerTwo);

      act(() => {
        result.current.updateTurn();
      });
      expect(result.current.currentPlayer).toBe(Player.PlayerOne);

      act(() => {
        result.current.updateTurn();
      });
      expect(result.current.currentPlayer).toBe(Player.PlayerTwo);
    });

    it('alternates turns between Player One and Bot in bot mode', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.toggleOponentType();
      });

      act(() => {
        result.current.updateTurn();
      });
      expect(result.current.currentPlayer).toBe(Player.Bot);

      act(() => {
        result.current.updateTurn();
      });
      expect(result.current.currentPlayer).toBe(Player.PlayerOne);

      act(() => {
        result.current.updateTurn();
      });
      expect(result.current.currentPlayer).toBe(Player.Bot);
    });
  });

  describe('resetTurnOrder', () => {
    it('resets current player to Player One without changing opponent type', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.toggleOponentType();
      });
      act(() => {
        result.current.updateTurn();
      });
      expect(result.current.currentPlayer).toBe(Player.Bot);
      expect(result.current.opponentIsBot).toBe(true);

      act(() => {
        result.current.resetTurnOrder();
      });

      expect(result.current.currentPlayer).toBe(Player.PlayerOne);
      expect(result.current.opponentIsBot).toBe(true);
    });

    it('resets to Player One from Player Two in human mode', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.updateTurn();
      });
      expect(result.current.currentPlayer).toBe(Player.PlayerTwo);

      act(() => {
        result.current.resetTurnOrder();
      });

      expect(result.current.currentPlayer).toBe(Player.PlayerOne);
      expect(result.current.opponentIsBot).toBe(false);
    });
  });

  describe('toggleOponentType', () => {
    it('toggles opponentIsBot from false to true', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.toggleOponentType();
      });

      expect(result.current.opponentIsBot).toBe(true);
    });

    it('toggles opponentIsBot from true back to false', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.toggleOponentType();
      });
      act(() => {
        result.current.toggleOponentType();
      });

      expect(result.current.opponentIsBot).toBe(false);
    });

    it('does not change current player when toggling from Player One', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.toggleOponentType();
      });

      expect(result.current.currentPlayer).toBe(Player.PlayerOne);
    });

    it('switches current player from Player Two to Bot when enabling bot opponent', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.updateTurn();
      });
      expect(result.current.currentPlayer).toBe(Player.PlayerTwo);

      act(() => {
        result.current.toggleOponentType();
      });

      expect(result.current.opponentIsBot).toBe(true);
      expect(result.current.currentPlayer).toBe(Player.Bot);
    });

    it('switches current player from Bot to Player Two when disabling bot opponent', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.toggleOponentType();
      });
      act(() => {
        result.current.updateTurn();
      });
      expect(result.current.currentPlayer).toBe(Player.Bot);

      act(() => {
        result.current.toggleOponentType();
      });

      expect(result.current.opponentIsBot).toBe(false);
      expect(result.current.currentPlayer).toBe(Player.PlayerTwo);
    });

    it('does not remap current player when toggling while it is Player One in bot mode', () => {
      const {result} = renderHook(() => usePlayers());

      act(() => {
        result.current.toggleOponentType();
      });
      expect(result.current.currentPlayer).toBe(Player.PlayerOne);

      act(() => {
        result.current.toggleOponentType();
      });

      expect(result.current.currentPlayer).toBe(Player.PlayerOne);
      expect(result.current.opponentIsBot).toBe(false);
    });
  });
});
