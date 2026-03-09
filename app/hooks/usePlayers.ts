'use client';

import {useCallback, useState} from 'react';
import type {Player, ChangePlayerTurn} from '../types';
import {Player as PlayerValue} from '../types';

export default function usePlayers() {
  const [opponentIsBot, setOpponentIsBot] = useState(false);
  const [opponents, setOpponents] = useState({
    current: PlayerValue.PlayerTwo,
    next: PlayerValue.Bot,
  });
  const [currentPlayer, setCurrentPlayer] = useState(PlayerValue.PlayerOne);

  const updateTurn = useCallback<ChangePlayerTurn>(() => {
    const isPlayerOne = currentPlayer === PlayerValue.PlayerOne;
    console.log('usePlayers > updateTurn()');
    if (isPlayerOne) {
      const opponent = opponentIsBot ? PlayerValue.Bot : PlayerValue.PlayerTwo;
      setCurrentPlayer(opponent);
    } else {
      setCurrentPlayer(PlayerValue.PlayerOne);
    }
  }, [currentPlayer, opponentIsBot]);

  const toggleOponentType = () => {
    const updatedOpponentIsBot = !opponentIsBot;
    const currentOpponent = updatedOpponentIsBot
      ? PlayerValue.Bot
      : PlayerValue.PlayerTwo;
    const nextOpponent = updatedOpponentIsBot
      ? PlayerValue.PlayerTwo
      : PlayerValue.Bot;

    setOpponentIsBot(() => updatedOpponentIsBot);
    setOpponents({current: currentOpponent, next: nextOpponent});
  };

  return {
    currentPlayer,
    opponentIsBot,
    updateTurn,
    toggleOponentType,
    opponents,
  };
}
