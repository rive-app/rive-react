import { useState, useEffect } from 'react';
import { EventType, Rive, StateMachineInput } from '@rive-app/canvas';

/**
 * Gets an input of a state machine from the Rive instance. Set its `value`,
 * or call `fire()` for a trigger.
 *
 * The input is looked up when `rive` changes or its file loads. Changing the
 * names later has no effect.
 *
 * @param rive - The Rive instance. Can be `null` while it loads.
 * @param stateMachineName - The name of the state machine.
 * @param inputName - The name of the input.
 * @param initialValue - A value to set on the input when it's found: a
 *   number or a boolean, to match the input. Leave out for triggers.
 * @returns The input, or `null` until the Rive instance has loaded or if the
 *   state machine has no input with that name.
 *
 * @deprecated State machine inputs are deprecated and will be removed in a
 *   future major version. Use data binding instead. See
 *   {@link https://rive.app/docs/editor/data-binding/migration-guide#state-machine-inputs}.
 */
export default function useStateMachineInput(
  rive: Rive | null,
  stateMachineName?: string,
  inputName?: string,
  initialValue?: number | boolean
) {
  const [input, setInput] = useState<StateMachineInput | null>(null);

  useEffect(() => {
    function setStateMachineInput() {
      if (!rive || !stateMachineName || !inputName) {
        setInput(null);
      }

      if (rive && stateMachineName && inputName) {
        const inputs = rive.stateMachineInputs(stateMachineName);
        if (inputs) {
          const selectedInput = inputs.find(
            (input) => input.name === inputName
          );
          if (initialValue !== undefined && selectedInput) {
            selectedInput.value = initialValue;
          }
          setInput(selectedInput || null);
        }
      } else {
        setInput(null);
      }
    }
    setStateMachineInput();
    if (rive) {
      rive.on(EventType.Load, () => {
        // Check if the component/canvas is mounted before setting state to avoid setState
        // on an unmounted component in some rare cases
        setStateMachineInput();
      });
    }
  }, [rive]);

  return input;
}
