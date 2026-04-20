'use client';

import {useCallback, useState} from 'react';
import type {ChangePlayerTurn} from '../types';
import {Player as PlayerValue} from '../types';

export default function usePlayers() {
  const [opponentIsBot, setOpponentIsBot] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState(PlayerValue.PlayerOne);

  const updateTurn = useCallback<ChangePlayerTurn>(() => {
    const isPlayerOne = currentPlayer === PlayerValue.PlayerOne;
    if (isPlayerOne) {
      const opponent = opponentIsBot ? PlayerValue.Bot : PlayerValue.PlayerTwo;
      setCurrentPlayer(opponent);
    } else {
      setCurrentPlayer(PlayerValue.PlayerOne);
    }
  }, [currentPlayer, opponentIsBot]);

  const resetTurnOrder = () => {
    setCurrentPlayer(PlayerValue.PlayerOne);
  };

  const toggleOponentType = () => {
    setOpponentIsBot((state) => !state);
    if (currentPlayer === PlayerValue.PlayerTwo && !opponentIsBot) {
      setCurrentPlayer(PlayerValue.Bot);
    } else if (currentPlayer === PlayerValue.Bot && opponentIsBot) {
      setCurrentPlayer(PlayerValue.PlayerTwo);
    }
  };

  return {
    currentPlayer,
    opponentIsBot,
    updateTurn,
    toggleOponentType,
    resetTurnOrder,
  };
}
