'use client';

import {renderHook, act} from '@testing-library/react';
import useRows from '../useRows';
import {Status} from '../../types';

describe('useRows', () => {
  it('initializes with ineligible cells except bottom row open', () => {
    const {result} = renderHook(() => useRows({}));

    const rows = result.current.rows;
    expect(rows).toHaveLength(6);
    expect(rows.map((r) => r.length)).toEqual([7, 7, 7, 7, 7, 7]);

    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 7; col++) {
        expect(rows[row][col]).toBe(Status.Ineligible);
      }
    }

    for (let col = 0; col < 7; col++) {
      expect(rows[5][col]).toBe(Status.Open);
    }
  });

  it('updates a cell status and opens the cell above if it was ineligible', () => {
    const {result} = renderHook(() => useRows({}));

    act(() => {
      result.current.updateRows({row: 5, col: 2, status: Status.PlayerOne});
    });

    expect(result.current.rows[5][2]).toBe(Status.PlayerOne);
    expect(result.current.rows[4][2]).toBe(Status.Open);
  });

  it('does not change the cell above when it is not ineligible', () => {
    const {result} = renderHook(() => useRows({}));

    act(() => {
      result.current.updateRows({row: 5, col: 3, status: Status.PlayerTwo});
    });
    expect(result.current.rows[4][3]).toBe(Status.Open);

    act(() => {
      result.current.updateRows({row: 4, col: 3, status: Status.Bot});
    });

    expect(result.current.rows[4][3]).toBe(Status.Bot);
    expect(result.current.rows[3][3]).toBe(Status.Open);

    const before = result.current.rows[3][3];
    act(() => {
      result.current.updateRows({row: 4, col: 3, status: Status.PlayerOne});
    });

    // row 3 col 3 was already open, should remain unchanged
    expect(result.current.rows[3][3]).toBe(before);
  });

  it('resetRows restores the initial grid', () => {
    const {result} = renderHook(() => useRows({}));

    act(() => {
      result.current.updateRows({row: 5, col: 0, status: Status.PlayerOne});
    });
    expect(result.current.rows[5][0]).toBe(Status.PlayerOne);

    act(() => {
      result.current.updateRows({row: 5, col: 1, status: Status.PlayerTwo});
    });

    expect(result.current.rows[5][0]).toBe(Status.PlayerOne);
    expect(result.current.rows[5][1]).toBe(Status.PlayerTwo);

    act(() => {
      result.current.resetRows();
    });

    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 7; col++) {
        expect(result.current.rows[row][col]).toBe(Status.Ineligible);
      }
    }
    for (let col = 0; col < 7; col++) {
      expect(result.current.rows[5][col]).toBe(Status.Open);
    }
  });

  it('does not mutate the previous rows arrays when updating', () => {
    const {result} = renderHook(() => useRows({}));

    const beforeRowsRef = result.current.rows;
    const beforeCell = beforeRowsRef[5][4];

    act(() => {
      result.current.updateRows({row: 5, col: 4, status: Status.PlayerOne});
    });

    expect(result.current.rows).not.toBe(beforeRowsRef);
    expect(beforeRowsRef[5][4]).toBe(beforeCell);
  });

  it('invokes the latest callback on updateRows', () => {
    const cb1 = jest.fn();
    const cb2 = jest.fn();

    const {result, rerender} = renderHook(
      ({
        callback,
      }: {
        callback?: ({
          row,
          col,
          status,
        }: {
          row: number;
          col: number;
          status: Status;
        }) => void;
      }) => useRows({callback}),
      {initialProps: {callback: cb1}},
    );

    act(() => {
      result.current.updateRows({row: 5, col: 6, status: Status.PlayerOne});
    });
    expect(cb1).toHaveBeenCalledTimes(1);
    expect(cb1).toHaveBeenCalledWith({
      row: 5,
      col: 6,
      status: Status.PlayerOne,
    });

    rerender({callback: cb2});

    act(() => {
      result.current.updateRows({row: 5, col: 5, status: Status.PlayerTwo});
    });

    expect(cb1).toHaveBeenCalledTimes(1);
    expect(cb2).toHaveBeenCalledTimes(1);
    expect(cb2).toHaveBeenCalledWith({
      row: 5,
      col: 5,
      status: Status.PlayerTwo,
    });
  });
});
