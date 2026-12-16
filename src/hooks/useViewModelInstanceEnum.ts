import { useCallback } from 'react';
import { ViewModelInstance, ViewModelInstanceEnum } from '@rive-app/canvas';
import { UseViewModelInstanceEnumResult } from '../types';
import { useViewModelInstanceProperty } from './useViewModelInstanceProperty';

/**
 * Reads and sets an enum property of a view model instance. The component
 * re-renders when the value changes, whether you set it or the graphic does.
 *
 * @param path - The property's name, or a `/`-separated path through nested
 *   view model instances: `"mode"` or `"player/mode"`.
 * @param viewModelInstance - The instance that holds the property, bound to
 *   a Rive instance. Can be `null` while it loads.
 * @returns The value's name, the values it can take, and a setter.
 */
export default function useViewModelInstanceEnum(
  path: string,
  viewModelInstance?: ViewModelInstance | null
): UseViewModelInstanceEnumResult {
  const result = useViewModelInstanceProperty<
    ViewModelInstanceEnum,
    string,
    Omit<UseViewModelInstanceEnumResult, 'value' | 'values'>,
    string[]
  >(path, viewModelInstance, {
    getProperty: useCallback((vm, p) => vm.enum(p), []),
    getValue: useCallback((prop) => prop.value, []),
    defaultValue: null,
    getExtendedData: useCallback((prop: any) => prop.values, []),
    buildPropertyOperations: useCallback(
      (safePropertyAccess) => ({
        setValue: (newValue: string) => {
          safePropertyAccess((prop) => {
            prop.value = newValue;
          });
        },
      }),
      []
    ),
  });

  return {
    value: result.value,
    values: result.extendedData || [],
    setValue: result.setValue,
  };
}
