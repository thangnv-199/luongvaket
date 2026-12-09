import { Draft, produce } from 'immer';
import { PrimitiveAtom, useAtom } from 'jotai';
import { useCallback } from 'react';

type DraftFunction<T> = (draft: Draft<T>) => void;

/**
 * @hook
 * @description useAtom (jotai) nhưng cập nhật kiểu immer: setState((draft) => { draft.a = 1 })
 */
const useAtomImmerState = <T>(atom: PrimitiveAtom<T>) => {
  const [state, setState] = useAtom(atom);

  const setImmerState = useCallback(
    (valOrUpdater: T | DraftFunction<T>) =>
      setState((prev) =>
        typeof valOrUpdater === 'function'
          ? produce(prev, valOrUpdater as DraftFunction<T>)
          : valOrUpdater
      ),
    [setState]
  );

  return [state, setImmerState] as const;
};

export default useAtomImmerState;
