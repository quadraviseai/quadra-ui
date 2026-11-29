import { useCallback, useState, type Dispatch, type SetStateAction } from 'react';

/** Shares a state value between a consumer-controlled prop and an internal default. */
export function useControllableState<T>(
  controlledValue: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void,
): readonly [T, Dispatch<SetStateAction<T>>] {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolledValue;
  const setValue = useCallback<Dispatch<SetStateAction<T>>>(nextValue => {
    const next = typeof nextValue === 'function'
      ? (nextValue as (previous: T) => T)(value)
      : nextValue;
    if (Object.is(value, next)) return;
    if (!isControlled) setUncontrolledValue(next);
    onChange?.(next);
  }, [isControlled, onChange, value]);

  return [value, setValue] as const;
}
