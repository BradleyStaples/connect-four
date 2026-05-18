'use client';

import {renderHook, act} from '@testing-library/react';
import usePosition from '../usePosition';
import {COL_MAX, ROW_MAX} from '../../utils/utils';

describe('usePosition', () => {
  describe('isPositionValid', () => {
    it('returns false for the initial sentinel position stored in state', () => {
      const {result} = renderHook(() => usePosition());
      expect(result.current.getLastPlayedPosition()).toBeUndefined();
      expect(
        result.current.isPositionValid({row: -1, col: -1}),
      ).toBe(false);
    });

    it('returns true for in-bounds positions', () => {
      const {result} = renderHook(() => usePosition());
      expect(result.current.isPositionValid({row: 0, col: 0})).toBe(true);
      expect(result.current.isPositionValid({row: 5, col: 6})).toBe(true);
    });

    it('returns false for out-of-bounds rows and columns', () => {
      const {result} = renderHook(() => usePosition());

      expect(result.current.isPositionValid({row: -1, col: 0})).toBe(false);
      expect(result.current.isPositionValid({row: ROW_MAX, col: 0})).toBe(
        false,
      );
      expect(result.current.isPositionValid({row: 0, col: -1})).toBe(false);
      expect(result.current.isPositionValid({row: 0, col: COL_MAX})).toBe(
        false,
      );
    });
  });

  describe('getLastPlayedPosition', () => {
    it('returns undefined before any valid move is recorded', () => {
      const {result} = renderHook(() => usePosition());
      expect(result.current.getLastPlayedPosition()).toBeUndefined();
    });

    it('returns the last valid position after updateLastPlayedPosition', () => {
      const {result} = renderHook(() => usePosition());

      act(() => {
        result.current.updateLastPlayedPosition({row: 5, col: 2});
      });

      expect(result.current.getLastPlayedPosition()).toEqual({
        row: 5,
        col: 2,
      });
    });

    it('returns undefined again when updated to an invalid position', () => {
      const {result} = renderHook(() => usePosition());

      act(() => {
        result.current.updateLastPlayedPosition({row: 4, col: 3});
      });
      expect(result.current.getLastPlayedPosition()).toEqual({
        row: 4,
        col: 3,
      });

      act(() => {
        result.current.updateLastPlayedPosition({row: 99, col: 0});
      });

      expect(result.current.getLastPlayedPosition()).toEqual({
        row: 4,
        col: 3,
      });
    });
  });

  describe('valueIsPosition', () => {
    it('returns false for undefined and null', () => {
      const {result} = renderHook(() => usePosition());
      expect(result.current.valueIsPosition(undefined)).toBe(false);
      expect(result.current.valueIsPosition(null as unknown as undefined)).toBe(
        false,
      );
    });

    it('returns true when row and col are defined', () => {
      const {result} = renderHook(() => usePosition());
      expect(result.current.valueIsPosition({row: 0, col: 0})).toBe(true);
      expect(result.current.valueIsPosition({row: 5, col: 6})).toBe(true);
    });

    it('returns false when row or col is missing', () => {
      const {result} = renderHook(() => usePosition());
      expect(result.current.valueIsPosition({col: 2} as {row: number; col: number})).toBe(
        false,
      );
      expect(result.current.valueIsPosition({row: 1} as {row: number; col: number})).toBe(
        false,
      );
    });
  });

  describe('updateLastPlayedPosition', () => {
    it('stores a valid in-bounds position', () => {
      const {result} = renderHook(() => usePosition());

      act(() => {
        result.current.updateLastPlayedPosition({row: 3, col: 4});
      });

      expect(result.current.getLastPlayedPosition()).toEqual({
        row: 3,
        col: 4,
      });
    });

    it('ignores out-of-bounds positions', () => {
      const {result} = renderHook(() => usePosition());

      act(() => {
        result.current.updateLastPlayedPosition({row: ROW_MAX, col: 0});
      });

      expect(result.current.getLastPlayedPosition()).toBeUndefined();
    });

    it('replaces a previous valid position with a new valid one', () => {
      const {result} = renderHook(() => usePosition());

      act(() => {
        result.current.updateLastPlayedPosition({row: 5, col: 0});
      });
      act(() => {
        result.current.updateLastPlayedPosition({row: 2, col: 6});
      });

      expect(result.current.getLastPlayedPosition()).toEqual({
        row: 2,
        col: 6,
      });
    });
  });
});
