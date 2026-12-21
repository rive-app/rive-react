import {
  useEffect,
  useState,
  MutableRefObject,
  useCallback,
  useRef,
} from 'react';
import { Bounds } from '@rive-app/canvas';
// Only used by {@link} in the docs.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { Rive } from '@rive-app/canvas';
import { Dimensions, UseRiveOptions } from '../types';
import useDevicePixelRatio from './useDevicePixelRatio';
import useContainerSize from './useContainerSize';
import { getOptions } from '../utils';

/** What {@link useResizeCanvas} sizes, and when. */
interface UseResizeCanvasProps {
  /**
   * Whether the Rive instance has loaded. Nothing is sized until it has.
   *
   * @defaultValue false
   */
  riveLoaded: boolean;
  /** The canvas to size, or `null` until it mounts. */
  canvasElem: HTMLCanvasElement | null;
  /** A ref to the canvas's container, whose size the canvas follows. */
  containerRef: MutableRefObject<HTMLElement | null>;
  /**
   * Called after the canvas is first sized and after each resize. With a
   * Rive instance, call {@link Rive.resizeToCanvas} here so the artboard is
   * laid out for the new size.
   */
  onCanvasHasResized?: () => void;
  /**
   * How to size the canvas. Only the sizing options apply:
   * `shouldResizeCanvasToContainer`, `useDevicePixelRatio`,
   * `customDevicePixelRatio` and `fitCanvasToArtboardHeight`.
   */
  options?: Partial<UseRiveOptions>;
  /**
   * The artboard's bounds, from {@link Rive.bounds}. Only needed with
   * `fitCanvasToArtboardHeight`.
   */
  artboardBounds?: Bounds;
}

/**
 * Sizes a canvas to its container, and resizes it when the container's size
 * or the device pixel ratio changes. {@link useRive} and the `Rive`
 * component already do this: use it when you create the Rive instance
 * yourself.
 *
 * @param props - The canvas, its container, and how to size it.
 */
export default function useResizeCanvas({
  riveLoaded = false,
  canvasElem,
  containerRef,
  options = {},
  onCanvasHasResized,
  artboardBounds,
}: UseResizeCanvasProps) {
  const presetOptions = getOptions(options);
  const lastContainerDimensions = useRef<Dimensions>({
    height: 0,
    width: 0,
  });

  const [
    { height: lastCanvasHeight, width: lastCanvasWidth },
    setLastCanvasSize,
  ] = useState<Dimensions>({
    height: 0,
    width: 0,
  });

  const [isFirstSizing, setIsFirstSizing] = useState(true);

  const {
    fitCanvasToArtboardHeight,
    shouldResizeCanvasToContainer,
    useDevicePixelRatio: shouldUseDevicePixelRatio,
    customDevicePixelRatio,
  } = presetOptions;

  const containerSize = useContainerSize(
    containerRef,
    shouldResizeCanvasToContainer
  );
  const currentDevicePixelRatio = useDevicePixelRatio(customDevicePixelRatio);

  const { maxX, maxY } = artboardBounds ?? {};

  const getContainerDimensions = useCallback(() => {
    const width = containerRef.current?.clientWidth ?? 0;
    const height = containerRef.current?.clientHeight ?? 0;
    if (fitCanvasToArtboardHeight && artboardBounds) {
      const { maxY, maxX } = artboardBounds;
      return { width, height: width * (maxY / maxX) };
    }
    return {
      width,
      height,
    };
  }, [containerRef, fitCanvasToArtboardHeight, maxX, maxY]);

  useEffect(() => {
    // If Rive is not ready, the container is not ready, or the user supplies a flag
    // to not resize the canvas to the container, then return early
    if (
      !shouldResizeCanvasToContainer ||
      !containerRef.current ||
      !riveLoaded
    ) {
      return;
    }

    const { width, height } = getContainerDimensions();

    const { height: lastContainerHeight, width: lastContainerWidth } =
      lastContainerDimensions.current;

    let hasResized = false;
    if (canvasElem) {
      // Check if the canvas parent container bounds have changed and set
      // new values accordingly
      const boundsChanged =
        width !== lastContainerWidth || height !== lastContainerHeight;
      if (presetOptions.fitCanvasToArtboardHeight && boundsChanged) {
        containerRef.current.style.height = height + 'px';
        hasResized = true;
      }
      if (presetOptions.useDevicePixelRatio) {
        // Check if devicePixelRatio may have changed and get new canvas
        // width/height values to set the size
        const canvasSizeChanged =
          width * currentDevicePixelRatio !== lastCanvasWidth ||
          height * currentDevicePixelRatio !== lastCanvasHeight;
        if (boundsChanged || canvasSizeChanged) {
          const newCanvasWidthProp = currentDevicePixelRatio * width;
          const newCanvasHeightProp = currentDevicePixelRatio * height;
          canvasElem.width = newCanvasWidthProp;
          canvasElem.height = newCanvasHeightProp;
          canvasElem.style.width = width + 'px';
          canvasElem.style.height = height + 'px';
          setLastCanvasSize({
            width: newCanvasWidthProp,
            height: newCanvasHeightProp,
          });
          hasResized = true;
        }
      } else if (boundsChanged) {
        canvasElem.width = width;
        canvasElem.height = height;
        setLastCanvasSize({
          width: width,
          height: height,
        });
        hasResized = true;
      }

      lastContainerDimensions.current = { width, height };
    }

    // Callback to perform any Rive-related actions after resizing the canvas
    // (i.e., reset the Rive layout in the render loop)
    if (onCanvasHasResized && (isFirstSizing || hasResized)) {
      onCanvasHasResized && onCanvasHasResized();
    }
    isFirstSizing && setIsFirstSizing(false);
  }, [
    canvasElem,
    containerRef,
    containerSize,
    currentDevicePixelRatio,
    getContainerDimensions,
    isFirstSizing,
    setIsFirstSizing,
    lastCanvasHeight,
    lastCanvasWidth,
    onCanvasHasResized,
    shouldResizeCanvasToContainer,
    fitCanvasToArtboardHeight,
    shouldUseDevicePixelRatio,
    riveLoaded,
  ]);

  // Reset width and height values when the canvas changes
  useEffect(() => {
    setLastCanvasSize({
      width: 0,
      height: 0,
    });
  }, [canvasElem]);
}
