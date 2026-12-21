import { Layout } from '@rive-app/canvas';
// Only used by {@link} in the docs.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { Alignment, Fit } from '@rive-app/canvas';
import React, { ComponentProps } from 'react';
import useRive from '../hooks/useRive';

/**
 * Props for the {@link Rive} component. It also takes any `<canvas>` prop:
 * `className` and `style` go on the container `<div>` that sizes the canvas,
 * and everything else, children included, goes on the `<canvas>`. `style`
 * only applies when there's no `className`: with one, size the container
 * in your CSS.
 *
 * Rive instance configuration props are read once, when the instance is
 * created, except for `animations` and `shouldResizeCanvasToContainer`.
 * Forwarded canvas props, children, and applicable container styles still
 * update on re-render.
 */
export interface RiveProps {
  /** The URL of the `.riv` file to load, or its path in your public files. */
  src: string;
  /**
   * The name of the artboard to display. Leave out to show the file's default
   * artboard.
   */
  artboard?: string;
  /** The name of the state machine to play. */
  stateMachine?: string;
  /**
   * @deprecated Starting playback with named animations is deprecated and
   *   will be removed in a future major version. Use
   *   {@link RiveProps.stateMachine} instead.
   */
  animations?: string | string[];
  /**
   * @deprecated Playing several state machines at once is deprecated and will
   *   be removed in a future major version. Use {@link RiveProps.stateMachine}
   *   with a single name instead.
   */
  stateMachines?: string | string[];
  /**
   * How the artboard is fit and aligned in the canvas.
   *
   * @defaultValue `new Layout()`: {@link Fit.Contain}, {@link Alignment.Center}
   * @see {@link https://rive.app/docs/runtimes/react/layouts}
   */
  layout?: Layout;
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
  useOffscreenRenderer?: boolean;
  /**
   * Renders GPU Canvas content, which draws through the runtime's deferred
   * renderer. `@rive-app/react-webgl2` only.
   *
   * Turning it on makes `useOffscreenRenderer` default to `false`, since a
   * GPU Canvas session records for a single `<canvas>`. Only turn it on for
   * graphics that use GPU Canvas content. Each one takes its own WebGL
   * context, and browsers cap how many a page can have, so turning it on for
   * too many at once can throw.
   *
   * @defaultValue false
   * @see {@link https://rive.app/docs/runtimes/react/gpu-canvas}
   * @experimental
   */
  enableGPUCanvas?: boolean;
  /**
   * Renders with inkbleed antialiasing instead of MSAA.
   * `@rive-app/react-webgl2` only. Fills that don't use the clockwise fill
   * rule are converted to clockwise on a best-effort basis.
   *
   * Turning it on makes `useOffscreenRenderer` default to `false`, since
   * inkbleed needs a WebGL context of its own. Browsers cap how many contexts
   * a page can have, so turning it on for too many at once can throw.
   *
   * @defaultValue false
   * @experimental
   */
  enableInkbleed?: boolean;
  /**
   * When true, turns off Rive Listeners: state machines don't receive
   * pointer, keyboard or gamepad input, and no event listeners for them are
   * attached to the canvas.
   *
   * @defaultValue false
   */
  shouldDisableRiveListeners?: boolean;
  /**
   * Whether to size the canvas to its container `<div>` and resize it when
   * the container changes size. Turn it off to size the canvas yourself.
   *
   * @defaultValue true
   */
  shouldResizeCanvasToContainer?: boolean;
  /**
   * When true, the runtime acts on special Rive Events itself. For example,
   * when the state machine reports an OpenUrlEvent, the browser may open its
   * URL. Off by default to prevent unwanted side effects.
   *
   * @defaultValue false
   * @deprecated Rive Events are deprecated and will be removed in a future
   *   major version. Use data binding instead. See
   *   {@link https://rive.app/docs/editor/data-binding/migration-guide#communicating-with-code-via-events}.
   */
  automaticallyHandleEvents?: boolean;
}

/**
 * Plays a Rive file in a canvas sized to a container `<div>`. It always
 * autoplays. To control playback or use data binding, use {@link useRive}
 * instead. Props are read once: to load a different `src`, change the
 * component's `key`.
 *
 * The container fills its parent. Pass `className` to size it with your own
 * CSS instead: the default size and any `style` are dropped, so give the
 * class a width and height.
 *
 * @example
 * ```tsx
 * <Rive src="/hero.riv" stateMachine="Main" className="hero" />
 * ```
 */
const Rive = ({
  src,
  artboard,
  stateMachine,
  animations,
  stateMachines,
  layout,
  // No default: useRive treats a defined value as an explicit choice, and GPU
  // Canvas has to be able to bend the default. Left out of `options` below when
  // undefined, it falls through to defaultOptions — which will still be `true`.
  useOffscreenRenderer,
  enableGPUCanvas,
  enableInkbleed,
  shouldDisableRiveListeners = false,
  shouldResizeCanvasToContainer = true,
  automaticallyHandleEvents = false,
  children,
  ...rest
}: RiveProps & ComponentProps<'canvas'>) => {
  const params = {
    src,
    artboard,
    stateMachine,
    animations,
    layout,
    stateMachines,
    autoplay: true,
    shouldDisableRiveListeners,
    automaticallyHandleEvents,
    enableGPUCanvas,
    enableInkbleed,
  };

  const options = {
    shouldResizeCanvasToContainer,
    ...(useOffscreenRenderer !== undefined && { useOffscreenRenderer }),
  };

  const { RiveComponent } = useRive(params, options);
  return <RiveComponent {...rest}>{children}</RiveComponent>;
};

export default Rive;
