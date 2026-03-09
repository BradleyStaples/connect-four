'use client';

import {useState} from 'react';
import type {Position} from '../types';
import {isCellInBounds} from '../utils/utils';

export default function usePosition() {
  const initialPosition: Position = {row: -1, col: -1};
  const [lastPlayedPosition, setLastPlayedPosition] =
    useState<Position>(initialPosition);

  const isPositionValid = (position: Position) => {
    if (position === initialPosition) return false;
    return isCellInBounds(position);
  };

  const getLastPlayedPosition = () => {
    if (isPositionValid(lastPlayedPosition)) {
      return lastPlayedPosition;
    }
    return undefined;
  };

  const valueIsPosition = (value: undefined | Position): value is Position => {
    if (!value) return false;
    const possiblePosition = value as Position;
    return (
      possiblePosition.col !== undefined && possiblePosition.row !== undefined
    );
  };

  const updateLastPlayedPosition = ({row, col}: Position) => {
    console.log('usePosition > updateLastPlayedPosition() #1');
    if (isPositionValid({row, col})) {
      console.log('usePosition > updateLastPlayedPosition() #2');
      setLastPlayedPosition({row, col});
    }
  };

  return {
    getLastPlayedPosition,
    isPositionValid,
    valueIsPosition,
    updateLastPlayedPosition,
  };
}
