import { useCallback } from 'react';
import { ViewModelInstanceBoolean, ViewModelInstance } from '@rive-app/canvas';
import { UseViewModelInstanceBooleanResult } from '../types';
import { useViewModelInstanceProperty } from './useViewModelInstanceProperty';

/**
 * Reads and sets a boolean property of a view model instance. The component
 * re-renders when the value changes, whether you set it or the graphic does.
 *
 * @param path - The property's name, or a `/`-separated path through nested
 *   view model instances: `"isOpen"` or `"menu/isOpen"`.
 * @param viewModelInstance - The instance that holds the property, bound to
 *   a Rive instance. Can be `null` while it loads.
 * @returns An object with `value` and `setValue`.
 */
export default function useViewModelInstanceBoolean(
    path: string,
    viewModelInstance?: ViewModelInstance | null
): UseViewModelInstanceBooleanResult {
    const result = useViewModelInstanceProperty<ViewModelInstanceBoolean, boolean, Omit<UseViewModelInstanceBooleanResult, 'value'>>(
        path,
        viewModelInstance,
        {
            getProperty: useCallback((vm, p) => vm.boolean(p), []),
            getValue: useCallback((prop) => prop.value, []),
            defaultValue: null,
            buildPropertyOperations: useCallback((safePropertyAccess) => ({
                setValue: (newValue: boolean) => {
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