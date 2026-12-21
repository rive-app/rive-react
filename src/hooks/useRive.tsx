import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  ComponentProps,
  RefCallback,
} from 'react';
import { Rive, EventType, Fit } from '@rive-app/canvas';
import { UseRiveParameters, UseRiveOptions, RiveState } from '../types';
import useResizeCanvas from './useResizeCanvas';
import useDevicePixelRatio from './useDevicePixelRatio';
import { defaultOptions, getOptions, safeCleanup } from '../utils';
import useIntersectionObserver from './useIntersectionObserver';

type RiveComponentProps = {
  setContainerRef: RefCallback<HTMLElement>;
  setCanvasRef: RefCallback<HTMLCanvasElement>;
};

function RiveComponent({
  setContainerRef,
  setCanvasRef,
  className = '',
  style,
  children,
  ...rest
}: RiveComponentProps & ComponentProps<'canvas'>) {
  const containerStyle = {
    width: '100%',
    height: '100%',
    ...style,
  };

  return (
    <div
      ref={setContainerRef}
      className={className}
      {...(!className && { style: containerStyle })}
    >
      <canvas
        ref={setCanvasRef}
        style={{ verticalAlign: 'top', width: 0, height: 0 }}
        {...rest}
      >
        {children}
      </canvas>
    </div>
  );
}

/**
 * Creates a Rive instance and a component to render its canvas. `rive` stays
 * `null` until the file has loaded.
 *
 * `riveParams` is read once, when the Rive instance is created: after the
 * canvas mounts and `riveParams` isn't `null`. Later changes are ignored,
 * except for `animations`. The Rive instance is cleaned up when the canvas
 * unmounts. By default, it stops rendering while the canvas is out of view.
 *
 * @param riveParams - What to load and play. Pass `null` to wait until you
 *   have it.
 * @param opts - How to size and render the canvas.
 * @returns The Rive instance, the component to render, and refs for
 *   rendering your own canvas instead.
 *
 * @example
 * ```tsx
 * function Hero() {
 *   const { rive, RiveComponent } = useRive({
 *     src: "/hero.riv",
 *     stateMachine: "Main",
 *     autoplay: true,
 *   });
 *   return <RiveComponent onClick={() => rive?.pause()} />;
 * }
 * ```
 */
export default function useRive(
  riveParams?: UseRiveParameters,
  opts: Partial<UseRiveOptions> = {}
): RiveState {
  const [canvasElem, setCanvasElem] = useState<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const riveRef = useRef<Rive | null>(null);

  const [rive, setRive] = useState<Rive | null>(null);

  const isParamsLoaded = Boolean(riveParams);
  const options = getOptions(opts);

  /**
   * GPU Canvas records into a deferred session bound to ONE canvas. The
   * offscreen renderer is the opposite: it shares a single GL context across
   * every `<canvas>` on the page. Hand the JS runtime both and it warns, re-imports the file in
   * immediate mode, and GPU Canvas content silently never draws.
   *
   * The JS runtime's own default for `useOffscreenRenderer` is `false`; the `true`
   * is React runtime's (see `defaultOptions`). So opting into GPU Canvas only has
   * to unwind React's default — an explicit value from the caller still wins, and
   * still loses GPU Canvas, which the effect below warns about.
   *
   * Inkbleed is the same: it needs the canvas's own context, created with
   * depth/stencil and without MSAA, which the shared offscreen context isn't.
   */
  const explicitOffscreenRenderer =
    riveParams?.useOffscreenRenderer ?? opts.useOffscreenRenderer;

  // A file's rendering mode is fixed at import and wins over the instance's own
  // flag, so a `riveFile` built with `enableGPUCanvas: true` needs a
  // non-offscreen renderer even when `useRive` was never told about it.
  // `deferredRequested` is marked `@internal` on the runtime's RiveFile.
  const wantsGPUCanvas =
    Boolean(riveParams?.enableGPUCanvas) ||
    Boolean(riveParams?.riveFile?.deferredRequested);

  const wantsInkbleed = Boolean(riveParams?.enableInkbleed);

  const useOffscreenRenderer =
    explicitOffscreenRenderer ??
    (wantsGPUCanvas || wantsInkbleed
      ? false
      : defaultOptions.useOffscreenRenderer);

  // The runtime warns about this too, but from where it sits it cannot say that
  // a hook option is what turned the offscreen renderer on.
  useEffect(() => {
    if (wantsGPUCanvas && useOffscreenRenderer) {
      console.warn(
        '[Rive] GPU Canvas and `useOffscreenRenderer` cannot both be on. ' +
          'A GPU Canvas session records for a single <canvas>, while the offscreen ' +
          'renderer shares one context across every <canvas> on the page. This ' +
          'instance falls back to immediate rendering and GPU Canvas content will ' +
          'not draw — drop the explicit `useOffscreenRenderer: true` to use it.'
      );
    }
  }, [wantsGPUCanvas, useOffscreenRenderer]);

  useEffect(() => {
    if (wantsInkbleed && useOffscreenRenderer) {
      console.warn(
        '[Rive] `enableInkbleed` and `useOffscreenRenderer` cannot both be on. ' +
          'Inkbleed needs a WebGL context of its own, while the offscreen renderer ' +
          'shares one context across every <canvas> on the page. This instance ' +
          'renders without inkbleed — drop the explicit `useOffscreenRenderer: true` ' +
          'to use it.'
      );
    }
  }, [wantsInkbleed, useOffscreenRenderer]);

  const devicePixelRatio = useDevicePixelRatio();

  /**
   * When the canvas/parent container resize, reset the Rive layout to match the
   * new (0, 0, canvas.width, canvas.height) bounds in the render loop
   */
  const onCanvasHasResized = useCallback(() => {
    if (rive) {
      if (rive.layout && rive.layout.fit === Fit.Layout) {
        if (canvasElem) {
          const resizeFactor = devicePixelRatio * rive.layout.layoutScaleFactor;
          rive.devicePixelRatioUsed = devicePixelRatio;
          rive.artboardWidth = canvasElem?.width / resizeFactor;
          rive.artboardHeight = canvasElem?.height / resizeFactor;
        }
      }

      rive.startRendering();
      rive.resizeToCanvas();
    }
  }, [rive, devicePixelRatio]);

  // Watch the canvas parent container resize and size the canvas to match
  useResizeCanvas({
    riveLoaded: !!rive,
    canvasElem,
    containerRef,
    options,
    onCanvasHasResized,
    artboardBounds: rive?.bounds,
  });

  /**
   * Ref callback called when the canvas element mounts and unmounts.
   */
  const setCanvasRef: RefCallback<HTMLCanvasElement> = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      // Safari releases a canvas' backing store when the element is
      // collected, which can lag well behind unmount. Zeroing the dimensions
      // frees it synchronously. Read the previous canvas from a ref, because
      // canvasElem is never updated in this callback
      const previousCanvas = canvasRef.current;
      canvasRef.current = canvas;

      if (canvas === null && previousCanvas) {
        // A null ref is not always an unmount. React detaches and re-attaches
        // the same element when it re-runs a mount on strict mode -- so
        // defer and release only if this element did not come back.
        queueMicrotask(() => {
          if (canvasRef.current !== previousCanvas) {
            previousCanvas.height = 0;
            previousCanvas.width = 0;
          }
        });
      }

      setCanvasElem(canvas);
    },
    []
  );

  useEffect(() => {
    if (!canvasElem || !riveParams) {
      return;
    }
    let isLoaded = rive != null;
    let r: Rive | null;
    if (rive == null) {
      const { onRiveReady, ...restRiveParams } = riveParams;
      r = new Rive({
        ...restRiveParams,
        useOffscreenRenderer,
        canvas: canvasElem,
      });
      if (riveRef.current != null) {
        safeCleanup('replacing a previous instance', () =>
          riveRef.current!.cleanup()
        );
      }
      riveRef.current = r;
      r.on(EventType.Load, () => {
        isLoaded = true;

        if (onRiveReady) {
          onRiveReady(r!);
        }

        // Check if the component/canvas is mounted before setting state to avoid setState
        // on an unmounted component in some rare cases
        if (canvasElem) {
          setRive(r);
        } else {
          // If unmounted, cleanup the rive object immediately
          safeCleanup('unmounted before load', () => r!.cleanup());
        }
      });
    }
    return () => {
      if (!isLoaded) {
        safeCleanup('teardown before load', () => r?.cleanup());
      }
    };
  }, [canvasElem, isParamsLoaded, rive]);
  /**
   * Ref callback called when the container element mounts
   */
  const setContainerRef: RefCallback<HTMLElement> = useCallback(
    (container: HTMLElement | null) => {
      containerRef.current = container;
    },
    []
  );

  /**
   * Set up IntersectionObserver to stop rendering if the animation is not in
   * view.
   */
  const { observe, unobserve } = useIntersectionObserver();

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    let isPaused = false;
    // This is a workaround to retest whether an element is offscreen or not.
    // There seems to be a bug in Chrome that triggers an intersection change when an element
    // is moved within the DOM using insertBefore.
    // For some reason, when this is called whithin the context of a React application, the
    // intersection callback is called only once reporting isIntersecting as false but never
    // triggered back with isIntersecting as true.
    // For this reason we retest after 10 millisecond whether the element is actually off the
    // viewport or not.
    const retestIntersection = () => {
      if (canvasElem && isPaused) {
        const size = canvasElem.getBoundingClientRect();
        const isIntersecting =
          size.width > 0 &&
          size.height > 0 &&
          size.top <
            (window.innerHeight || document.documentElement.clientHeight) &&
          size.bottom > 0 &&
          size.left <
            (window.innerWidth || document.documentElement.clientWidth) &&
          size.right > 0;
        if (isIntersecting) {
          rive?.startRendering();
          isPaused = false;
        }
      }
    };
    const onChange = (entry: IntersectionObserverEntry) => {
      entry.isIntersecting
        ? rive && rive.startRendering()
        : rive && rive.stopRendering();
      isPaused = !entry.isIntersecting;
      clearTimeout(timeoutId);
      if (!entry.isIntersecting && entry.boundingClientRect.width === 0) {
        timeoutId = setTimeout(retestIntersection, 10);
      }
    };
    if (canvasElem && options.shouldUseIntersectionObserver !== false) {
      observe(canvasElem, onChange);
    }
    return () => {
      clearTimeout(timeoutId);
      if (canvasElem) {
        unobserve(canvasElem);
      }
    };
  }, [
    observe,
    unobserve,
    rive,
    canvasElem,
    options.shouldUseIntersectionObserver,
  ]);

  /**
   * On unmount, call cleanup to cleanup any WASM generated objects that need
   * to be manually destroyed.
   */
  useEffect(() => {
    return () => {
      if (rive) {
        // setRive(null) runs either way — a half-destroyed instance is unusable.
        safeCleanup('unmount', () => rive.cleanup());
        setRive(null);
      }
    };
  }, [rive, canvasElem]);

  useEffect(() => {
    return () => {
      if (riveRef.current != null) {
        safeCleanup('final unmount', () => riveRef.current!.cleanup());
      }
    };
  }, []);

  /**
   * Listen for changes in the animations params
   */
  const animations = riveParams?.animations;
  useEffect(() => {
    if (rive && animations) {
      if (rive.isPlaying) {
        rive.stop(rive.animationNames);
        rive.play(animations);
      } else if (rive.isPaused) {
        rive.stop(rive.animationNames);
        rive.pause(animations);
      }
    }
  }, [animations, rive]);

  const Component = useCallback(
    (props: ComponentProps<'canvas'>): JSX.Element => {
      return (
        <RiveComponent
          setContainerRef={setContainerRef}
          setCanvasRef={setCanvasRef}
          {...props}
        />
      );
    },
    [setCanvasRef, setContainerRef]
  );

  return {
    canvas: canvasElem,
    container: containerRef.current,
    setCanvasRef,
    setContainerRef,
    rive,
    RiveComponent: Component,
  };
}
