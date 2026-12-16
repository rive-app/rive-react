import { useState, useEffect } from 'react';
import type {
  UseRiveFileParameters,
  RiveFileState,
  FileStatus,
} from '../types';
import { EventType, RiveFile } from '@rive-app/canvas';
import { safeCleanup } from '../utils';

/**
 * Loads a Rive file once, so several Rive instances can share it without
 * fetching or parsing it again.
 *
 * Changing `src`, `buffer` or `enableGPUCanvas` loads the file again; other
 * changes are ignored. The file is cleaned up when the component unmounts or
 * the file is loaded again. A file with `enableGPUCanvas` can't be shared:
 * load it in each component that shows it.
 *
 * @param params - What to load: `src` or `buffer`, and how.
 * @returns The file and how far loading it has got.
 *
 * @example
 * ```tsx
 * const { riveFile, status } = useRiveFile({ src: "/hero.riv" });
 * const { RiveComponent } = useRive(
 *   status === "success" && riveFile ? { riveFile, autoplay: true } : null
 * );
 * ```
 *
 * @see {@link https://rive.app/docs/runtimes/react/caching-a-rive-file}
 */
function useRiveFile(params: UseRiveFileParameters): RiveFileState {
  const [riveFile, setRiveFile] = useState<RiveFile | null>(null);
  const [status, setStatus] = useState<FileStatus>('idle');

  useEffect(() => {
    let file: RiveFile | null = null;

    const loadRiveFile = async () => {
      try {
        setStatus('loading');
        file = new RiveFile(params);
        file.init();
        file.on(EventType.Load, () => {
          // We request an instance to add +1 to the referencesCount so it doesn't get destroyed
          // while this hook is active
          file?.getInstance();
          setRiveFile(file);
          setStatus('success');
        });
        file.on(EventType.LoadError, () => {
          setStatus('failed');
        });
        setRiveFile(file);
      } catch (error) {
        console.error(error);
        setStatus('failed');
      }
    };

    loadRiveFile();

    return () => {
      safeCleanup('RiveFile unmount', () => file?.cleanup());
    };
    // `enableGPUCanvas` is in here because a file's rendering mode is fixed at
    // import and has no setter — toggling it has to re-import, or it is a
    // silent no-op.
  }, [params.src, params.buffer, params.enableGPUCanvas]);

  return { riveFile, status };
}

export default useRiveFile;
