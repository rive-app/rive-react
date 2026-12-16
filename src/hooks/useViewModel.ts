import { useState, useEffect } from 'react';
import { Rive, ViewModel, EventType } from '@rive-app/canvas';
import { UseViewModelParameters } from '../types';

/**
 * Gets a view model from the Rive instance's file, to get instances of with
 * {@link useViewModelInstance}.
 *
 * @param rive - The Rive instance. Can be `null` while it loads.
 * @param params - Which view model to get. Leave out to get the view model
 *   assigned to the current artboard in the editor.
 * @returns The view model, or `null` until the file has loaded or if the
 *   file has no such view model.
 */
export default function useViewModel(
    rive: Rive | null,
    params?: UseViewModelParameters
): ViewModel | null {
    const { name, useDefault = false } = params ?? {};
    const [viewModel, setViewModel] = useState<ViewModel | null>(null);

    useEffect(() => {
        function fetchViewModel() {
            if (!rive) {
                setViewModel(null);
                return;
            }

            let model: ViewModel | null = null;

            if (name != null) {
                model = rive.viewModelByName?.(name) || null;
            } else if (useDefault) {
                model = rive.defaultViewModel() || null;
            } else {
                model = rive.defaultViewModel() || null;
            }

            setViewModel(model);
        }

        fetchViewModel();

        if (rive) {
            rive.on(EventType.Load, fetchViewModel);
        }

        return () => {
            if (rive) {
                rive.off(EventType.Load, fetchViewModel);
            }
        };
    }, [rive, name, useDefault]);

    return viewModel;
} 