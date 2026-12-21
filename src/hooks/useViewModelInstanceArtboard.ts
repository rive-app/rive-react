import { useCallback } from 'react';
import { ViewModelInstance, ViewModelInstanceArtboard } from '@rive-app/canvas';
// Only used by {@link} in the docs.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { Rive } from '@rive-app/canvas';
import { UseViewModelInstanceArtboardResult } from '../types';
import { useViewModelInstanceProperty } from './useViewModelInstanceProperty';

/**
 * Sets an artboard property of a view model instance, to choose which
 * artboard a nested artboard shows. Artboard properties are set-only, so
 * there's no value to read.
 *
 * @param path - The property's name, or a `/`-separated path through nested
 *   view model instances: `"slot"` or `"card/slot"`.
 * @param viewModelInstance - The instance that holds the property, bound to
 *   a Rive instance. Can be `null` while it loads.
 * @returns An object with `setValue`, which takes an artboard from
 *   {@link Rive.getBindableArtboard}.
 */
export default function useViewModelInstanceArtboard(
    path: string,
    viewModelInstance?: ViewModelInstance | null
): UseViewModelInstanceArtboardResult {
    const result = useViewModelInstanceProperty<ViewModelInstanceArtboard, undefined, UseViewModelInstanceArtboardResult>(
        path,
        viewModelInstance,
        {
            getProperty: useCallback((vm, p) => vm.artboard(p), []),
            getValue: useCallback(() => undefined, []), // Artboards properties don't currently have a readable value
            defaultValue: null,
            buildPropertyOperations: useCallback((safePropertyAccess) => ({
                setValue: (newValue) => {
                    safePropertyAccess(prop => { prop.value = newValue; });
                }
            }), [])
        }
    );

    return {
        setValue: result.setValue
    };
}