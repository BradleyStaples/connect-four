'use client';

import type {ReactElement, ReactNode} from 'react';
import {renderHook, act} from '@testing-library/react';
import useDropAnimation from '../useDropAnimation';
import {Player} from '../../types';
import {COL_MAX, ROW_MAX} from '../../utils/utils';

const DROP_DURATION = 600;
const CELL_SIZE = 92;

function getDropDuration(row: number) {
  const fewerRows = ROW_MAX - 1 - row;
  return DROP_DURATION - fewerRows * 100;
}

function getRowDelta(row: number) {
  return ROW_MAX - 1 - row;
}

function findElementByClassPart(
  node: ReactNode,
  classPart: string,
): ReactElement | null {
  if (!node) return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElementByClassPart(child, classPart);
      if (found) return found;
    }
    return null;
  }

  const el = node as ReactElement;
  if (!el?.props) return null;

  const className = el.props.className;
  if (typeof className === 'string' && className.includes(classPart)) {
    return el;
  }

  return findElementByClassPart(el.props.children, classPart);
}

function getStyleProp(
  el: ReactElement,
  prop: string,
): string | undefined {
  const style = el.props.style as Record<string, string> | undefined;
  return style?.[prop];
}

function renderUseDropAnimation(
  overrides?: Partial<{
    currentPlayer: Player;
    isDropAllowed: (row: number, col: number) => boolean;
    onDrop: (args: {row: number; col: number; player: Player}) => void;
    setIsDisabled: (disabled: boolean) => void;
  }>,
) {
  const onDrop = jest.fn();
  const isDropAllowed = jest.fn().mockReturnValue(true);
  const setIsDisabled = jest.fn();
  const currentPlayer = overrides?.currentPlayer ?? Player.PlayerOne;

  const hook = renderHook(
    (props: {
      onDrop: typeof onDrop;
      isDropAllowed: typeof isDropAllowed;
      currentPlayer: Player;
      setIsDisabled: typeof setIsDisabled;
    }) =>
      useDropAnimation({
        onDrop: props.onDrop,
        isDropAllowed: props.isDropAllowed,
        currentPlayer: props.currentPlayer,
        setIsDisabled: props.setIsDisabled,
      }),
    {
      initialProps: {
        onDrop: overrides?.onDrop ?? onDrop,
        isDropAllowed: overrides?.isDropAllowed ?? isDropAllowed,
        currentPlayer,
        setIsDisabled: overrides?.setIsDisabled ?? setIsDisabled,
      },
    },
  );

  return {
    ...hook,
    onDrop: overrides?.onDrop ?? onDrop,
    isDropAllowed: overrides?.isDropAllowed ?? isDropAllowed,
    setIsDisabled: overrides?.setIsDisabled ?? setIsDisabled,
  };
}

describe('useDropAnimation', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('startDropAnimation', () => {
    it('does nothing when the drop is not allowed', () => {
      const isDropAllowed = jest.fn().mockReturnValue(false);
      const {result, onDrop, setIsDisabled} = renderUseDropAnimation({
        isDropAllowed,
      });

      act(() => {
        result.current.startDropAnimation(5, 2);
      });

      expect(isDropAllowed).toHaveBeenCalledWith(5, 2);
      expect(result.current.dropAnimationOverlay).toBeNull();
      expect(onDrop).not.toHaveBeenCalled();
      expect(setIsDisabled).not.toHaveBeenCalled();
    });

    it('does nothing when a drop animation is already in progress', () => {
      const {result, onDrop} = renderUseDropAnimation();

      act(() => {
        result.current.startDropAnimation(5, 1);
      });
      expect(result.current.dropAnimationOverlay).not.toBeNull();

      act(() => {
        result.current.startDropAnimation(5, 3);
      });

      act(() => {
        jest.advanceTimersByTime(getDropDuration(5));
      });

      expect(onDrop).toHaveBeenCalledTimes(1);
      expect(onDrop).toHaveBeenCalledWith({
        row: 5,
        col: 1,
        player: Player.PlayerOne,
      });
    });

    it('calls onDrop and re-enables input after the drop duration', () => {
      const {result, onDrop, setIsDisabled} = renderUseDropAnimation();

      act(() => {
        result.current.startDropAnimation(5, 4);
      });

      expect(onDrop).not.toHaveBeenCalled();
      expect(setIsDisabled).not.toHaveBeenCalled();

      act(() => {
        jest.advanceTimersByTime(getDropDuration(5) - 1);
      });
      expect(onDrop).not.toHaveBeenCalled();

      act(() => {
        jest.advanceTimersByTime(1);
      });

      expect(onDrop).toHaveBeenCalledTimes(1);
      expect(onDrop).toHaveBeenCalledWith({
        row: 5,
        col: 4,
        player: Player.PlayerOne,
      });
      expect(setIsDisabled).toHaveBeenCalledWith(false);
      expect(result.current.dropAnimationOverlay).toBeNull();
    });

    it('uses a shorter duration for higher rows', () => {
      const {result, onDrop} = renderUseDropAnimation();

      act(() => {
        result.current.startDropAnimation(0, 2);
      });

      act(() => {
        jest.advanceTimersByTime(getDropDuration(0) - 1);
      });
      expect(onDrop).not.toHaveBeenCalled();

      act(() => {
        jest.advanceTimersByTime(1);
      });

      expect(onDrop).toHaveBeenCalledWith({
        row: 0,
        col: 2,
        player: Player.PlayerOne,
      });
      expect(getDropDuration(0)).toBe(100);
      expect(getDropDuration(5)).toBe(600);
    });

    it('captures the current player at animation start', () => {
      const {result, onDrop, rerender} = renderUseDropAnimation({
        currentPlayer: Player.PlayerTwo,
      });

      act(() => {
        result.current.startDropAnimation(5, 0);
      });

      rerender({
        onDrop,
        isDropAllowed: jest.fn().mockReturnValue(true),
        currentPlayer: Player.Bot,
        setIsDisabled: jest.fn(),
      });

      act(() => {
        jest.advanceTimersByTime(getDropDuration(5));
      });

      expect(onDrop).toHaveBeenCalledWith({
        row: 5,
        col: 0,
        player: Player.PlayerTwo,
      });
    });

    it('calls the latest onDrop callback when the animation completes', () => {
      const onDrop1 = jest.fn();
      const onDrop2 = jest.fn();
      const {result, rerender} = renderUseDropAnimation({onDrop: onDrop1});

      act(() => {
        result.current.startDropAnimation(4, 3);
      });

      rerender({
        onDrop: onDrop2,
        isDropAllowed: jest.fn().mockReturnValue(true),
        currentPlayer: Player.PlayerOne,
        setIsDisabled: jest.fn(),
      });

      act(() => {
        jest.advanceTimersByTime(getDropDuration(4));
      });

      expect(onDrop1).not.toHaveBeenCalled();
      expect(onDrop2).toHaveBeenCalledWith({
        row: 4,
        col: 3,
        player: Player.PlayerOne,
      });
    });

    it('clears the pending timeout on unmount', () => {
      const {result, onDrop, unmount} = renderUseDropAnimation();

      act(() => {
        result.current.startDropAnimation(5, 2);
      });

      unmount();

      act(() => {
        jest.advanceTimersByTime(getDropDuration(5));
      });

      expect(onDrop).not.toHaveBeenCalled();
    });
  });

  describe('dropAnimationOverlay', () => {
    it('is null when no animation is running', () => {
      const {result} = renderUseDropAnimation();
      expect(result.current.dropAnimationOverlay).toBeNull();
    });

    it('renders frame styles based on drop row', () => {
      const row = 2;
      const {result} = renderUseDropAnimation();

      act(() => {
        result.current.startDropAnimation(row, 1);
      });

      const frame = result.current.dropAnimationOverlay as ReactElement;
      expect(frame.props.className).toContain('dropping-disc-frame');
      expect(frame.props['aria-hidden']).toBe(true);
      expect(getStyleProp(frame, '--drop-height')).toBe(
        `calc(100% - ${getRowDelta(row) * CELL_SIZE}px)`,
      );
    });

    it('renders track and disc styles for the dropping column', () => {
      const row = 5;
      const col = 3;
      const {result} = renderUseDropAnimation();

      act(() => {
        result.current.startDropAnimation(row, col);
      });

      const frame = result.current.dropAnimationOverlay as ReactElement;
      const track = findElementByClassPart(frame, 'dropping-disc-track');
      const disc = findElementByClassPart(frame, 'dropping-disc');

      expect(track).not.toBeNull();
      expect(disc).not.toBeNull();
      expect(getStyleProp(track!, '--drop-y')).toBe(`${row * CELL_SIZE}px`);
      expect(getStyleProp(track!, '--drop-duration')).toBe(
        `${(getDropDuration(row) / 1000).toFixed(2)}s`,
      );
    });

    it('applies disc-p1 for Player One', () => {
      const {result} = renderUseDropAnimation({currentPlayer: Player.PlayerOne});

      act(() => {
        result.current.startDropAnimation(5, 0);
      });

      const disc = findElementByClassPart(
        result.current.dropAnimationOverlay as ReactElement,
        'disc-p1',
      );
      expect(disc).not.toBeNull();
    });

    it('applies disc-p2 for Player Two', () => {
      const {result} = renderUseDropAnimation({currentPlayer: Player.PlayerTwo});

      act(() => {
        result.current.startDropAnimation(5, 0);
      });

      const disc = findElementByClassPart(
        result.current.dropAnimationOverlay as ReactElement,
        'disc-p2',
      );
      expect(disc).not.toBeNull();
    });

    it('applies disc-bot for the bot', () => {
      const {result} = renderUseDropAnimation({currentPlayer: Player.Bot});

      act(() => {
        result.current.startDropAnimation(5, 0);
      });

      const disc = findElementByClassPart(
        result.current.dropAnimationOverlay as ReactElement,
        'disc-bot',
      );
      expect(disc).not.toBeNull();
    });

    it('renders a cell grid with a track only in the top row of the drop column', () => {
      const col = 4;
      const {result} = renderUseDropAnimation();

      act(() => {
        result.current.startDropAnimation(5, col);
      });

      const frame = result.current.dropAnimationOverlay as ReactElement;
      const cells = findElementByClassPart(frame, 'dropping-disc-cell');
      expect(cells).not.toBeNull();

      let trackCount = 0;
      const countTracks = (node: ReactNode): void => {
        if (!node) return;
        if (Array.isArray(node)) {
          node.forEach(countTracks);
          return;
        }
        const el = node as ReactElement;
        if (
          typeof el.props?.className === 'string' &&
          el.props.className.includes('dropping-disc-track')
        ) {
          trackCount += 1;
        }
        countTracks(el.props.children);
      };
      countTracks(frame);

      expect(trackCount).toBe(1);
      expect(ROW_MAX * COL_MAX).toBe(42);
    });
  });
});
