import { useEffect, useMemo, useState, type ImgHTMLAttributes } from 'react';
import { getImageUrlCandidates } from '../../services/imageUtils';

interface ProductImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError'> {
  src: string;
  onAllFailed?: () => void;
}

/**
 * Resilient image component for Google Drive, HTTPS, and data URLs.
 * Automatically sets `referrerPolicy="no-referrer"` and cycles through
 * Google Drive thumbnail fallback URLs if the primary URL fails.
 */
export function ProductImage({
  src,
  onAllFailed,
  alt = '',
  ...rest
}: ProductImageProps) {
  const candidates = useMemo(() => getImageUrlCandidates(src), [src]);
  const [candidateIdx, setCandidateIdx] = useState(0);

  useEffect(() => {
    setCandidateIdx(0);
  }, [src]);

  const activeSrc = candidates[candidateIdx];
  if (!activeSrc) return null;

  return (
    <img
      {...rest}
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (candidateIdx + 1 < candidates.length) {
          setCandidateIdx((i) => i + 1);
        } else {
          onAllFailed?.();
        }
      }}
    />
  );
}
