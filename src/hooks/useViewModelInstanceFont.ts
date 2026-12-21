import { useCallback } from 'react';
import { ViewModelInstance, ViewModelInstanceAssetFont } from '@rive-app/canvas';
// Only used by {@link} in the docs.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { decodeFont } from '@rive-app/canvas';
import { UseViewModelInstanceFontResult, RiveDecodedFont } from '../types';
import { useViewModelInstanceProperty } from './useViewModelInstanceProperty';

/**
 * Sets a font property of a view model instance. Font properties are
 * set-only, so there's no value to read.
 *
 * @param path - The property's name, or a `/`-separated path through nested
 *   view model instances: `"titleFont"` or `"card/titleFont"`.
 * @param viewModelInstance - The instance that holds the property, bound to
 *   a Rive instance. Can be `null` while it loads.
 * @returns An object with `setValue`, which takes a font from
 *   {@link decodeFont}.
 */
export default function useViewModelInstanceFont(
    path: string,
    viewModelInstance?: ViewModelInstance | null
): UseViewModelInstanceFontResult {
    const result = useViewModelInstanceProperty<ViewModelInstanceAssetFont, undefined, UseViewModelInstanceFontResult>(
        path,
        viewModelInstance,
        {
            getProperty: useCallback((vm, p) => vm.font(p), []),
            getValue: useCallback(() => undefined, []),
            defaultValue: null,
            buildPropertyOperations: useCallback((safePropertyAccess) => ({
                setValue: (newValue: RiveDecodedFont | null) => {
                    safePropertyAccess(prop => {
                        // TODO: Can remove the type assertion once JS has value setter with FontWrapper
                        prop.value = newValue as unknown as typeof prop.value;
                    });
                }
            }), [])
        }
    );

    return {
        setValue: result.setValue
    };
}
