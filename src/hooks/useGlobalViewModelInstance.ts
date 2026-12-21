import { useState, useEffect } from 'react';
import type { ViewModel, ViewModelInstance } from '@rive-app/canvas';
// Only used by {@link} in the docs.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { Rive } from '@rive-app/canvas';
import { UseGlobalViewModelInstanceParameters } from '../types';
import { scheduleBind } from '../bindScheduler';
import { resolveViewModelInstance } from '../resolveViewModelInstance';

/**
 * Gets an instance for a global view model and, with `rive`, sets it as that
 * global's instance and binds it. The main view model instance and the other
 * globals are kept.
 *
 * To read the instance already bound to a global, use
 * {@link Rive.globalViewModelInstance} instead. Like
 * {@link useViewModelInstance}, resolving from a view model gets a per-call
 * copy. A supplied `instance` is used as-is and can be shared between calls.
 * The bind happens after the first frame is drawn.
 *
 * @param viewModel - The view model to get the instance from, from
 *   {@link useViewModel}. Can be `null` while it loads, or when you pass
 *   your own `instance`.
 * @param name - The name of the global view model.
 * @param params - Which instance to use, and the Rive instance to set it on.
 *   Leave out to get the default instance without setting it.
 * @returns The instance, or `null` until it's available. It's returned even
 *   if the file has no global view model named `name`, in which case
 *   nothing is set.
 */
export default function useGlobalViewModelInstance(
    viewModel: ViewModel | null,
    name: string,
    params?: UseGlobalViewModelInstanceParameters
): ViewModelInstance | null {
    const { instanceName, useNew = false, instance, rive } = params ?? {};
    const [resolvedInstance, setResolvedInstance] =
        useState<ViewModelInstance | null>(null);

    useEffect(() => {
        // A null viewModel (with no supplied instance) means "not ready yet".
        const result = resolveViewModelInstance(viewModel, {
            name: instanceName,
            useNew,
            instance,
        });

        setResolvedInstance(result);

        // Register as the global for `name` and schedule a coalesced bind
        // (deduped with any other view model hook binding in the same commit).
        if (rive && name && result) {
            const didSet = rive.setGlobalViewModelInstance(name, result);
            if (didSet) {
                scheduleBind(rive);
            }
        }
    }, [viewModel, name, instanceName, useNew, instance, rive]);

    return resolvedInstance;
}
