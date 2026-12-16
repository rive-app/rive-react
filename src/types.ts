import type {
  decodeFont,
  decodeImage,
  Rive,
  RiveFile,
  RiveFileParameters,
  RiveParameters,
  ViewModelInstance,
  ViewModelInstanceArtboard,
} from '@rive-app/canvas';
import { ComponentProps, RefCallback } from 'react';

/**
 * The parameters for {@link useRive}: the web runtime's
 * {@link RiveParameters}, without `canvas`, which comes from the canvas
 * `useRive` renders. Pass `null` to wait: the Rive instance is created once
 * this isn't `null`.
 *
 * One default differs from the web runtime: `useOffscreenRenderer` is `true`,
 * unless `enableGPUCanvas` or `enableInkbleed` is on. See
 * {@link UseRiveOptions.useOffscreenRenderer}.
 */
export type UseRiveParameters =
  | (Partial<Omit<RiveParameters, 'canvas'>> & {
      /**
       * Called with the Rive instance once its file has loaded, before the
       * state machine first advances. Set up data binding here so it applies
       * to the first frame: the view model hooks only bind after it's drawn.
       *
       * @see {@link https://rive.app/docs/runtimes/react/data-binding#binding-before-the-first-frame}
       */
      onRiveReady?: (rive: Rive) => void;
    })
  | null;

/**
 * Options for how {@link useRive} sizes and renders its canvas. Unlike
 * {@link UseRiveParameters}, changes to these take effect on the next render,
 * except for `useOffscreenRenderer`.
 */
export type UseRiveOptions = {
  /**
   * Whether to scale the canvas's resolution by the device pixel ratio, so
   * the graphic is sharp on high-density screens. The ratio is capped at 3.
   *
   * @defaultValue true
   */
  useDevicePixelRatio: boolean;
  /**
   * A device pixel ratio to use instead of the screen's. Only applies when
   * `useDevicePixelRatio` is on.
   */
  customDevicePixelRatio: number;
  /**
   * When true, sets the container's height from its width and the artboard's
   * aspect ratio, so the canvas has the artboard's shape.
   *
   * @defaultValue false
   */
  fitCanvasToArtboardHeight: boolean;
  /**
   * For `@rive-app/react-webgl2`, share one WebGL context across every canvas
   * on the page instead of giving this canvas its own.
   *
   * **We recommend leaving this unset**, which picks the right value for you:
   * - `true` normally, so multiple Rive graphics on a page share one context.
   * - `false` when `enableGPUCanvas` is on, because GPU Canvas needs a context
   *   of its own for each `<canvas>`.
   * - `false` when `enableInkbleed` is on, because inkbleed needs a context of
   *   its own for each `<canvas>`.
   *
   * Setting it explicitly always wins. Setting it to `true` alongside
   * `enableGPUCanvas` means GPU Canvas content will not draw, and alongside
   * `enableInkbleed` means inkbleed stays off.
   */
  useOffscreenRenderer: boolean;
  /**
   * Whether to size the canvas to its container and resize it when the
   * container changes size. Needs {@link RiveState.setContainerRef} on the
   * container, which {@link RiveState.RiveComponent} does for you.
   *
   * @defaultValue true
   */
  shouldResizeCanvasToContainer: boolean;
  /**
   * Whether to stop rendering while the canvas is out of view, and start
   * again when it's back.
   *
   * @defaultValue true
   */
  shouldUseIntersectionObserver?: boolean;
};

export type Dimensions = {
  width: number;
  height: number;
};

/**
 * What {@link useRive} returns. Most apps only need `rive` and
 * `RiveComponent`. The refs are for rendering your own `<canvas>` instead.
 */
export type RiveState = {
  /** The canvas element, or `null` until it mounts. */
  canvas: HTMLCanvasElement | null;
  /** The canvas's container element, or `null` until it mounts. */
  container: HTMLElement | null;
  /** A ref callback for your own `<canvas>`. */
  setCanvasRef: RefCallback<HTMLCanvasElement>;
  /**
   * A ref callback for the element around your own `<canvas>`. Without it,
   * the canvas isn't sized to its container.
   */
  setContainerRef: RefCallback<HTMLElement>;
  /** The Rive instance, or `null` until its file has loaded. */
  rive: Rive | null;
  /**
   * A component that renders the canvas in a container `<div>`, with both
   * refs set. It takes any `<canvas>` prop: `className` and `style` go on
   * the container, and everything else on the `<canvas>`.
   */
  RiveComponent: (props: ComponentProps<'canvas'>) => JSX.Element;
};

/**
 * The parameters for {@link useRiveFile}: the web runtime's
 * {@link RiveFileParameters}, without `onLoad` and `onLoadError`. Watch
 * {@link RiveFileState.status} instead.
 */
export type UseRiveFileParameters = Partial<
  Omit<RiveFileParameters, 'onLoad' | 'onLoadError'>
>;

/**
 * How far {@link useRiveFile} has got: `"idle"` before it starts, then
 * `"loading"`, then `"success"` or `"failed"`.
 */
export type FileStatus = 'idle' | 'loading' | 'failed' | 'success';

/** What {@link useRiveFile} returns. */
export type RiveFileState = {
  /**
   * The file, or `null` before loading starts. Wait for `status` to be
   * `"success"` before passing it to {@link useRive}.
   */
  riveFile: RiveFile | null;
  /** How far loading the file has got. */
  status: FileStatus;
};

/**
 * Parameters for useViewModel hook.
 *
 * @property name - When provided, specifies the name of the ViewModel to retrieve.
 * @property useDefault - When true, uses the default ViewModel from the Rive instance.
 */
export type UseViewModelParameters =
  | { name: string; useDefault?: never }
  | { useDefault?: boolean; name?: never };

/**
 * Parameters for useViewModelInstance hook.
 *
 * @property name - When provided, specifies the name of the instance to retrieve.
 * @property useDefault - When true, uses the default instance from the ViewModel.
 * @property useNew - When true, creates a new instance of the ViewModel.
 * @property rive - If provided, automatically binds the instance to this Rive instance.
 */
export type UseViewModelInstanceParameters =
  | { name: string; useDefault?: never; useNew?: never; rive?: Rive | null }
  | { useDefault?: boolean; name?: never; useNew?: never; rive?: Rive | null }
  | { useNew?: boolean; name?: never; useDefault?: never; rive?: Rive | null };

/**
 * Parameters for useGlobalViewModelInstance. Selects which instance to resolve
 * from the view model (default when none given); `rive` binds it.
 *
 * @property instanceName - Resolve the view model instance with this instance name.
 * @property useNew - Create a new blank instance of the view model.
 * @property instance - Register this caller-supplied instance directly. May be null while it loads.
 * @property rive - Registers the instance as the global and schedules a coalesced
 * bind. Required for the hook to register/bind anything.
 */
export type UseGlobalViewModelInstanceParameters =
  | { instanceName: string; useNew?: never; instance?: never; rive?: Rive | null }
  | { useNew?: boolean; instanceName?: never; instance?: never; rive?: Rive | null }
  | { instance?: ViewModelInstance | null; instanceName?: never; useNew?: never; rive?: Rive | null };

/**
 * Parameters for interacting with trigger properties of a ViewModelInstance
 * @property onTrigger - Callback that runs when the trigger fires
 */
export type UseViewModelInstanceTriggerParameters = {
  onTrigger?: () => void;
};

export type UseViewModelInstanceNumberResult = {
  /**
   * The current value of the number.
   */
  value: number | null;
  /**
   * Set the value of the number.
   * @param value - The value to set the number to.
   */
  setValue: (value: number) => void;
};
export type UseViewModelInstanceStringResult = {
  /**
   * The current value of the string.
   */
  value: string | null;
  /**
   * Set the value of the string.
   * @param value - The value to set the string to.
   */
  setValue: (value: string) => void;
};
export type UseViewModelInstanceBooleanResult = {
  /**
   * The current value of the boolean.
   */
  value: boolean | null;
  /**
   * Set the value of the boolean.
   * @param value - The value to set the boolean to.
   */
  setValue: (value: boolean) => void;
};

export type UseViewModelInstanceColorResult = {
  /**
   * The current value of the color.
   */
  value: number | null;
  /**
   * Set the value of the color.
   * @param value - The value to set the color to.
   */
  setValue: (value: number) => void;
  /**
   * Set the red value of the color.
   * @param r - The red value to set the color to.
   */
  setRgb: (r: number, g: number, b: number) => void;
  /**
   * Set the red, green, blue, and alpha values of the color.
   * @param r - The red value to set the color to.
   * @param g - The green value to set the color to.
   * @param b - The blue value to set the color to.
   * @param a - The alpha value to set the color to.
   */
  setRgba: (r: number, g: number, b: number, a: number) => void;
  /**
   * Set the alpha value of the color.
   * @param a - The alpha value to set the color to.
   */
  setAlpha: (a: number) => void;
  /**
   * Set the opacity value of the color.
   * @param o - The opacity value to set the color to.
   */
  setOpacity: (o: number) => void;
};

export type UseViewModelInstanceEnumResult = {
  /**
   * The current value of the enum.
   */
  value: string | null;
  /**
   * Set the value of the enum.
   * @param value - The value to set the enum to.
   */
  setValue: (value: string) => void;
  /**
   * The values of the enum.
   */
  values: string[];
};

export type UseViewModelInstanceTriggerResult = {
  /**
   * Fires the property trigger.
   */
  trigger: () => void;
};

export type RiveRenderImage = Awaited<ReturnType<typeof decodeImage>>;

export type UseViewModelInstanceImageResult = {
  /**
   * Set the value of the image.
   * @param value - The image to set.
   */
  setValue: (value: RiveRenderImage | null) => void;
};

export type RiveDecodedFont = Awaited<ReturnType<typeof decodeFont>>;

export type UseViewModelInstanceFontResult = {
  /**
   * Set the value of the font.
   * @param value - The decoded font to set (from `decodeFont`), or null to clear.
   */
  setValue: (value: RiveDecodedFont | null) => void;
};

export type UseViewModelInstanceListResult = {
  /**
   * The current length of the list.
   */
  length: number;
  /**
   * Add an instance to the end of the list.
   * @param instance - The ViewModelInstance to add.
   */
  addInstance: (instance: ViewModelInstance) => void;
  /**
   * Add an instance at a specific index in the list.
   * @param instance - The ViewModelInstance to add.
   * @param index - The index to add the instance at.
   * @returns True if the instance was successfully added, false otherwise.
   */
  addInstanceAt: (instance: ViewModelInstance, index: number) => boolean;
  /**
   * Remove an instance from the list.
   * @param instance - The ViewModelInstance to remove.
   */
  removeInstance: (instance: ViewModelInstance) => void;
  /**
   * Remove an instance at a specific index from the list.
   * @param index - The index to remove the instance from.
   */
  removeInstanceAt: (index: number) => void;
  /**
   * Get an instance at a specific index from the list.
   * @param index - The index to get the instance from.
   * @returns The ViewModelInstance at the index, or null if not found.
   */
  getInstanceAt: (index: number) => ViewModelInstance | null;
  /**
   * Swap two instances in the list.
   * @param a - The first index.
   * @param b - The second index.
   */
  swap: (a: number, b: number) => void;
};

export type UseViewModelInstanceArtboardResult = {
  /**
   * Set the value of the artboard.
   * @param value - The artboard to set.
   */
  setValue: (
    value: ViewModelInstanceArtboard extends { value: infer T } ? T : never
  ) => void;
};
