import { useCallback } from 'react';
import { ViewModelInstance, ViewModelInstanceTrigger } from '@rive-app/canvas';
import { UseViewModelInstanceTriggerParameters, UseViewModelInstanceTriggerResult } from '../types';
import { useViewModelInstanceProperty } from './useViewModelInstanceProperty';

/**
 * Fires a trigger property of a view model instance, and calls you back when
 * it fires.
 *
 * @param path - The property's name, or a `/`-separated path through nested
 *   view model instances: `"onTap"` or `"button/onTap"`.
 * @param viewModelInstance - The instance that holds the property, bound to
 *   a Rive instance. Can be `null` while it loads.
 * @param params - What to do when the trigger fires.
 * @returns An object with `trigger`, which fires the trigger.
 */
export default function useViewModelInstanceTrigger(
    path: string,
    viewModelInstance?: ViewModelInstance | null,
    params?: UseViewModelInstanceTriggerParameters
): UseViewModelInstanceTriggerResult {
    const { onTrigger } = params ?? {};

    const { trigger } = useViewModelInstanceProperty<ViewModelInstanceTrigger, undefined, UseViewModelInstanceTriggerResult>(
        path,
        viewModelInstance,
        {
            getProperty: useCallback((vm, p) => vm.trigger(p), []),
            getValue: useCallback(() => undefined, []), // Triggers don't have a 'value'
            defaultValue: null,
            onPropertyEvent: onTrigger,
            buildPropertyOperations: useCallback((safePropertyAccess) => ({
                trigger: () => {

                    safePropertyAccess(prop => {
                        prop.trigger();
                    });
                }
            }), [])
        }
    );

    return { trigger };
} 