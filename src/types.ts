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
 * Options for how {@link useRive} sizes and renders its canvas.
 * `useOffscreenRenderer` is read when the Rive instance is created.
 * `customDevicePixelRatio` changes apply on a device pixel ratio change
 * event, rather than immediately on re-render.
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
   * the container, and everything else on the `<canvas>`. `style` only
   * applies when there's no `className`: with one, size the container in
   * your CSS. Without either, the container fills its parent.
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
 * Which view model {@link useViewModel} gets: one by `name`, or the default
 * view model. Leave out to get the default.
 */
export type UseViewModelParameters =
  | {
      /** The name of the view model to get. */
      name: string;
      useDefault?: never;
    }
  | {
      /**
       * Whether to get the view model assigned to the current artboard in the
       * editor. It's also what you get with no `name`.
       */
      useDefault?: boolean;
      name?: never;
    };

/**
 * Which instance {@link useViewModelInstance} gets: one saved in the file by
 * `name`, a new one with `useNew`, or the default instance. Leave out to get
 * the default. Add `rive` to bind the instance to a Rive instance.
 */
export type UseViewModelInstanceParameters =
  | {
      /** The name of an instance saved in the file. */
      name: string;
      useDefault?: never;
      useNew?: never;
      /**
       * The Rive instance to bind it to, as its main view model instance.
       * Can be `null` while it loads.
       */
      rive?: Rive | null;
    }
  | {
      /**
       * Whether to get the view model's default instance, as set in the
       * editor. It's also what you get with no `name` or `useNew`.
       */
      useDefault?: boolean;
      name?: never;
      useNew?: never;
      /**
       * The Rive instance to bind it to, as its main view model instance.
       * Can be `null` while it loads.
       */
      rive?: Rive | null;
    }
  | {
      /**
       * Whether to create a new instance, with each property at its type's
       * default value, such as `0` or `""`.
       */
      useNew?: boolean;
      name?: never;
      useDefault?: never;
      /**
       * The Rive instance to bind it to, as its main view model instance.
       * Can be `null` while it loads.
       */
      rive?: Rive | null;
    };

/**
 * Which instance {@link useGlobalViewModelInstance} uses: one saved in the
 * file by `instanceName`, a new one with `useNew`, your own `instance`, or
 * the view model's default instance. Leave out to get the default. Nothing
 * is registered or bound without `rive`.
 */
export type UseGlobalViewModelInstanceParameters =
  | {
      /** The name of an instance saved in the file. */
      instanceName: string;
      useNew?: never;
      instance?: never;
      /**
       * The Rive instance to register it with. Can be `null` while it loads.
       */
      rive?: Rive | null;
    }
  | {
      /**
       * Whether to create a new instance, with each property at its type's
       * default value, such as `0` or `""`.
       */
      useNew?: boolean;
      instanceName?: never;
      instance?: never;
      /**
       * The Rive instance to register it with. Can be `null` while it loads.
       */
      rive?: Rive | null;
    }
  | {
      /**
       * An instance you already have, to use instead of getting one from the
       * view model. Can be `null` while it loads.
       */
      instance?: ViewModelInstance | null;
      instanceName?: never;
      useNew?: never;
      /**
       * The Rive instance to register it with. Can be `null` while it loads.
       */
      rive?: Rive | null;
    };

/** Options for {@link useViewModelInstanceTrigger}. */
export type UseViewModelInstanceTriggerParameters = {
  /**
   * Called each time the trigger fires, whether you fire it or the graphic
   * does.
   */
  onTrigger?: () => void;
};

/** What {@link useViewModelInstanceNumber} returns. */
export type UseViewModelInstanceNumberResult = {
  /**
   * The property's value, or `null` until the property is found. It updates
   * on the bound Rive instance's next frame, not as soon as you set it.
   */
  value: number | null;
  /**
   * Sets the property's value. Does nothing until the property is found.
   *
   * @param value - The new value.
   */
  setValue: (value: number) => void;
};

/** What {@link useViewModelInstanceString} returns. */
export type UseViewModelInstanceStringResult = {
  /**
   * The property's value, or `null` until the property is found. It updates
   * on the bound Rive instance's next frame, not as soon as you set it.
   */
  value: string | null;
  /**
   * Sets the property's value. Does nothing until the property is found.
   *
   * @param value - The new value.
   */
  setValue: (value: string) => void;
};

/** What {@link useViewModelInstanceBoolean} returns. */
export type UseViewModelInstanceBooleanResult = {
  /**
   * The property's value, or `null` until the property is found. It updates
   * on the bound Rive instance's next frame, not as soon as you set it.
   */
  value: boolean | null;
  /**
   * Sets the property's value. Does nothing until the property is found.
   *
   * @param value - The new value.
   */
  setValue: (value: boolean) => void;
};

/**
 * What {@link useViewModelInstanceColor} returns. The setters do nothing
 * until the property is found. Color channels go from 0 to 255.
 */
export type UseViewModelInstanceColorResult = {
  /**
   * The property's value as a signed 32-bit ARGB integer, or `null` until
   * the property is found. Colors with an alpha of 128 or more, such as any
   * opaque color, read as negative numbers: use `value >>> 0` to compare it
   * with a hex literal like `0xFFFF0000`. It updates on the bound Rive
   * instance's next frame, not as soon as you set it.
   */
  value: number | null;
  /**
   * Sets the color and its alpha.
   *
   * @param value - A 32-bit ARGB integer, such as `0xFFFF0000`.
   */
  setValue: (value: number) => void;
  /**
   * Sets the color, keeping its alpha.
   *
   * @param r - Red.
   * @param g - Green.
   * @param b - Blue.
   */
  setRgb: (r: number, g: number, b: number) => void;
  /**
   * Sets the color and its alpha.
   *
   * @param r - Red.
   * @param g - Green.
   * @param b - Blue.
   * @param a - Alpha.
   */
  setRgba: (r: number, g: number, b: number, a: number) => void;
  /**
   * Sets the alpha, keeping the color.
   *
   * @param a - Alpha.
   */
  setAlpha: (a: number) => void;
  /**
   * Sets the alpha as an opacity, keeping the color.
   *
   * @param o - Opacity, from 0 to 1. Values outside the range are clamped.
   */
  setOpacity: (o: number) => void;
};

/** What {@link useViewModelInstanceEnum} returns. */
export type UseViewModelInstanceEnumResult = {
  /**
   * The name of the property's value, or `null` until the property is found.
   * It updates on the bound Rive instance's next frame, not as soon as you
   * set it.
   */
  value: string | null;
  /**
   * Sets the property's value by name. Does nothing until the property is
   * found, or if `value` isn't one of `values`.
   *
   * @param value - One of `values`.
   */
  setValue: (value: string) => void;
  /**
   * The values the property can take, in order. Empty until the property is
   * found.
   */
  values: string[];
};

/** What {@link useViewModelInstanceTrigger} returns. */
export type UseViewModelInstanceTriggerResult = {
  /** Fires the trigger. Does nothing until the property is found. */
  trigger: () => void;
};

/**
 * An image decoded with {@link decodeImage}, to set on an image property
 * with {@link useViewModelInstanceImage}.
 */
export type RiveRenderImage = Awaited<ReturnType<typeof decodeImage>>;

/** What {@link useViewModelInstanceImage} returns. */
export type UseViewModelInstanceImageResult = {
  /**
   * Sets the property's image. Does nothing until the property is found.
   *
   * @param value - An image decoded with {@link decodeImage}, or `null` to
   *   clear it.
   */
  setValue: (value: RiveRenderImage | null) => void;
};

/**
 * A font decoded with {@link decodeFont}, to set on a font property with
 * {@link useViewModelInstanceFont}.
 */
export type RiveDecodedFont = Awaited<ReturnType<typeof decodeFont>>;

/** What {@link useViewModelInstanceFont} returns. */
export type UseViewModelInstanceFontResult = {
  /**
   * Sets the property's font. Does nothing until the property is found.
   *
   * @param value - A font decoded with {@link decodeFont}, or `null` to
   *   clear it.
   */
  setValue: (value: RiveDecodedFont | null) => void;
};

/**
 * What {@link useViewModelInstanceList} returns. The functions do nothing
 * until the property is found.
 */
export type UseViewModelInstanceListResult = {
  /** The number of instances in the list, or `0` until it's found. */
  length: number;
  /**
   * Adds an instance to the end of the list.
   *
   * @param instance - The instance to add.
   */
  addInstance: (instance: ViewModelInstance) => void;
  /**
   * Inserts an instance into the list.
   *
   * @param instance - The instance to add.
   * @param index - Where to insert it, from 0 to `length`.
   * @returns Whether it was added: `false` if `index` is out of range or
   *   the property isn't found.
   */
  addInstanceAt: (instance: ViewModelInstance, index: number) => boolean;
  /**
   * Removes an instance from the list.
   *
   * @param instance - The instance to remove.
   */
  removeInstance: (instance: ViewModelInstance) => void;
  /**
   * Removes the instance at a position in the list. Does nothing if `index`
   * is out of range.
   *
   * @param index - From 0 to `length` - 1.
   */
  removeInstanceAt: (index: number) => void;
  /**
   * The instance at a position in the list.
   *
   * @param index - From 0 to `length` - 1.
   * @returns The instance, or `null` if `index` is out of range or the
   *   property isn't found.
   */
  getInstanceAt: (index: number) => ViewModelInstance | null;
  /**
   * Swaps two instances in the list. Does nothing if either index is out of
   * range.
   *
   * @param a - The position of the first instance.
   * @param b - The position of the second instance.
   */
  swap: (a: number, b: number) => void;
};

/** What {@link useViewModelInstanceArtboard} returns. */
export type UseViewModelInstanceArtboardResult = {
  /**
   * Sets the property's artboard. Does nothing until the property is found.
   *
   * @param value - An artboard from {@link Rive.getBindableArtboard}.
   */
  setValue: (
    value: ViewModelInstanceArtboard extends { value: infer T } ? T : never
  ) => void;
};
