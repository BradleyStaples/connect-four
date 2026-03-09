'use client';

import {useCallback, useMemo, useState} from 'react';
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

  const updateRows = useCallback(
    ({row, col, status}: UpdateRows) => {
      console.log('useRows > updateRows()');
      setRows((rows) => {
        rows[row][col] = status;
        if (row > 0 && rows[row - 1][col] === StatusValue.Ineligible) {
          rows[row - 1][col] = StatusValue.Open;
        }
        return rows;
      });
      callback?.({row, col, status});
    },
    [rows],
  );
  return {rows, updateRows};
}
