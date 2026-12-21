import { useCallback } from 'react';
import { ViewModelInstance, ViewModelInstanceAssetImage } from '@rive-app/canvas';
// Only used by {@link} in the docs.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { decodeImage } from '@rive-app/canvas';
import { UseViewModelInstanceImageResult, RiveRenderImage } from '../types';
import { useViewModelInstanceProperty } from './useViewModelInstanceProperty';

/**
 * Sets an image property of a view model instance. Image properties are
 * set-only, so there's no value to read.
 *
 * @param path - The property's name, or a `/`-separated path through nested
 *   view model instances: `"avatar"` or `"profile/avatar"`.
 * @param viewModelInstance - The instance that holds the property, bound to
 *   a Rive instance. Can be `null` while it loads.
 * @returns An object with `setValue`, which takes an image from
 *   {@link decodeImage}.
 */
export default function useViewModelInstanceImage(
    path: string,
    viewModelInstance?: ViewModelInstance | null
): UseViewModelInstanceImageResult {
    const result = useViewModelInstanceProperty<ViewModelInstanceAssetImage, undefined, UseViewModelInstanceImageResult>(
        path,
        viewModelInstance,
        {
            getProperty: useCallback((vm, p) => vm.image(p), []),
            getValue: useCallback(() => undefined, []), // Images don't have a readable value
            defaultValue: null,
            buildPropertyOperations: useCallback((safePropertyAccess) => ({
                setValue: (newValue: RiveRenderImage | null) => {
                    safePropertyAccess(prop => { prop.value = newValue; });
                }
            }), [])
        }
    );

    return {
        setValue: result.setValue
    };
}