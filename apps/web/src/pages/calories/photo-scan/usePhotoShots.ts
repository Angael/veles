import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { shrinkPhoto } from '@/lib/shrinkPhoto';

export type PhotoShot = { file: File; id: number; url: string };

/**
 * Keeps the photos taken so far, starting with a draft's. Each one is shrunk right away, one at a
 * time, so camera files do not fill the phone's memory; previews are released with the form.
 */
export function usePhotoShots(maxCount: number, initialFiles: File[]) {
  const [shots, setShots] = useState<PhotoShot[]>([]);
  const [processing, setProcessing] = useState(0);
  const nextId = useRef(0);
  const urls = useRef(new Set<string>());

  const queue = useRef(Promise.resolve());

  function toShot(file: File): PhotoShot {
    const url = URL.createObjectURL(file);
    urls.current.add(url);
    return { file, id: nextId.current++, url };
  }

  const restore = useEffectEvent(() => {
    if (initialFiles.length > 0) setShots(initialFiles.map(toShot));
  });

  useEffect(() => {
    const ownedUrls = urls.current;
    restore();
    return () => {
      for (const url of ownedUrls) URL.revokeObjectURL(url);
      ownedUrls.clear();
    };
  }, []);

  async function add(files: File[]) {
    const accepted = files.slice(0, Math.max(0, maxCount - shots.length - processing));
    setProcessing((count) => count + accepted.length);
    // A photo can arrive while earlier ones are still being shrunk, so all calls share one queue.
    queue.current = queue.current.then(async () => {
      for (const original of accepted) {
        const file = await shrinkPhoto(original);
        const shot = toShot(file);
        setShots((current) => [...current, shot]);
        setProcessing((count) => count - 1);
      }
    });
    await queue.current;
  }

  function remove(shot: PhotoShot) {
    URL.revokeObjectURL(shot.url);
    urls.current.delete(shot.url);
    setShots((current) => current.filter((item) => item.id !== shot.id));
  }

  return { add, processing, remove, shots };
}
