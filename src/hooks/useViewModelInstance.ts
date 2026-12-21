import { useState, useEffect } from 'react';
import type { ViewModel, ViewModelInstance } from '@rive-app/canvas';
import { UseViewModelInstanceParameters } from '../types';
// Only used by {@link} in the docs.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { UseRiveParameters } from '../types';
import { scheduleBind } from '../bindScheduler';
import { resolveViewModelInstance } from '../resolveViewModelInstance';

/**
 * Gets an instance of a view model and, with `rive`, binds it to the Rive
 * instance so its properties drive the graphic. Read and set its properties
 * with hooks such as {@link useViewModelInstanceNumber}.
 *
 * Each call gets its own copy, so two components that call this hook with
 * the same parameters don't share an instance: get it once and pass it down.
 * A new copy is made whenever a parameter changes.
 *
 * The bind happens after the first frame is drawn. To bind before it, use
 * the `onRiveReady` option of {@link UseRiveParameters} instead.
 *
 * @param viewModel - The view model, from {@link useViewModel}. Can be
 *   `null` while it loads.
 * @param params - Which instance to get, and the Rive instance to bind it
 *   to. Leave out to get the default instance without binding it.
 * @returns The instance, or `null` until the view model has loaded or if
 *   it has no such instance.
 *
 * @example
 * ```tsx
 * const { rive, RiveComponent } = useRive({
 *   src: "/hero.riv",
 *   stateMachine: "Main",
 *   autoplay: true,
 * });
 * const viewModel = useViewModel(rive);
 * const instance = useViewModelInstance(viewModel, { rive });
 * const { value: score, setValue: setScore } = useViewModelInstanceNumber(
 *   "score",
 *   instance
 * );
 * ```
 */
export default function useViewModelInstance(
    viewModel: ViewModel | null,
    params?: UseViewModelInstanceParameters
): ViewModelInstance | null {
    const { name, useDefault = false, useNew = false, rive } = params ?? {};
    const [instance, setInstance] = useState<ViewModelInstance | null>(null);

    useEffect(() => {
        if (!viewModel) {
            setInstance(null);
            return;
        }

        // useDefault is the implicit default, so it needs no dedicated branch.
        const result = resolveViewModelInstance(viewModel, { name, useNew });

        setInstance(result);

        if (rive && result && rive.viewModelInstance !== result) {
            // Set the main instance (cheap) and schedule a coalesced bind() —
            // deduped with any other view model hook binding in the same commit,
            // rather than a full bind() per set. Equivalent to the previous
            // bindViewModelInstance(result), just batched.
            rive.setViewModelInstance(result);
            scheduleBind(rive);
        }
    }, [viewModel, name, useDefault, useNew, rive]);

    return instance;
} 