'use client';

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {Rows, UpdateRows} from '../types';
import {Status as StatusValue, type Status} from '../types';
import {createEmptyRows} from '../utils/utils';

export interface UpdateRowsCallback {
  row: number;
  col: number;
  status: Status;
}

interface Props {
  callback?: ({row, col, status}: UpdateRowsCallback) => void;
}

export default function useRows({callback}: Props) {
  const initialRows = useMemo<Rows>(() => createEmptyRows(), []);
  const [rows, setRows] = useState(initialRows);
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  });

  const resetRows = () => {
    setRows(initialRows);
  };

  const updateRows = useCallback(
    ({row, col, status}: UpdateRows) => {
      const newRows = rows.map((r) => [...r]);
      newRows[row][col] = status;
      if (row > 0 && newRows[row - 1][col] === StatusValue.Ineligible) {
        newRows[row - 1][col] = StatusValue.Open;
      }
      setRows(newRows);
      callbackRef.current?.({row, col, status});
    },
    [rows],
  );
  return {rows, updateRows, resetRows};
}
