import { useCallback } from 'react';
import { ViewModelInstanceColor, ViewModelInstance } from '@rive-app/canvas';
import { UseViewModelInstanceColorResult } from '../types';
import { useViewModelInstanceProperty } from './useViewModelInstanceProperty';

/**
 * Reads and sets a color property of a view model instance. The component
 * re-renders when the value changes, whether you set it or the graphic does.
 *
 * @param path - The property's name, or a `/`-separated path through nested
 *   view model instances: `"tint"` or `"button/tint"`.
 * @param viewModelInstance - The instance that holds the property, bound to
 *   a Rive instance. Can be `null` while it loads.
 * @returns An object with `value`, an ARGB integer, and setters for it in
 *   several forms: `setValue`, `setRgb`, `setRgba`, `setAlpha` and
 *   `setOpacity`.
 */
export default function useViewModelInstanceColor(
    path: string,
    viewModelInstance?: ViewModelInstance | null
): UseViewModelInstanceColorResult {
    const result = useViewModelInstanceProperty<ViewModelInstanceColor, number, Omit<UseViewModelInstanceColorResult, 'value'>>(
        path,
        viewModelInstance,
        {
            getProperty: useCallback((vm, p) => vm.color(p), []),
            getValue: useCallback((prop) => prop.value, []),
            defaultValue: null,
            buildPropertyOperations: useCallback((safePropertyAccess) => ({
                setValue: (newValue: number) => {
                    safePropertyAccess(prop => { prop.value = newValue; });
                },

                setRgb: (r: number, g: number, b: number) => {
                    safePropertyAccess(prop => { prop.rgb(r, g, b); });
                },

                setRgba: (r: number, g: number, b: number, a: number) => {
                    safePropertyAccess(prop => { prop.rgba(r, g, b, a); });
                },

                setAlpha: (a: number) => {
                    safePropertyAccess(prop => { prop.alpha(a); });
                },

                setOpacity: (o: number) => {
                    safePropertyAccess(prop => { prop.opacity(o); });
                }
            }), [])
        }
    );

    return {
        value: result.value,
        setValue: result.setValue,
        setRgb: result.setRgb,
        setRgba: result.setRgba,
        setAlpha: result.setAlpha,
        setOpacity: result.setOpacity
    };
} 