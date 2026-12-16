import { useCallback } from 'react';
import { ViewModelInstance, ViewModelInstanceNumber } from '@rive-app/canvas';
import { UseViewModelInstanceNumberResult } from '../types';
import { useViewModelInstanceProperty } from './useViewModelInstanceProperty';

/**
 * Reads and sets a number property of a view model instance. The component
 * re-renders when the value changes, whether you set it or the graphic does.
 *
 * @param path - The property's name, or a `/`-separated path through nested
 *   view model instances: `"speed"` or `"car/speed"`.
 * @param viewModelInstance - The instance that holds the property, bound to
 *   a Rive instance. Can be `null` while it loads.
 * @returns An object with `value` and `setValue`.
 */
export default function useViewModelInstanceNumber(
    path: string,
    viewModelInstance?: ViewModelInstance | null
): UseViewModelInstanceNumberResult {
    const result = useViewModelInstanceProperty<ViewModelInstanceNumber, number, Omit<UseViewModelInstanceNumberResult, 'value'>>(
        path,
        viewModelInstance,
        {
            getProperty: useCallback((vm, p) => vm.number(p), []),
            getValue: useCallback((prop) => prop.value, []),
            defaultValue: null,
            buildPropertyOperations: useCallback((safePropertyAccess) => ({
                setValue: (newValue: number) => {
                    safePropertyAccess(prop => { prop.value = newValue; });
                }
            }), [])
        }
    );

    return {
        value: result.value,
        setValue: result.setValue
    };
} 