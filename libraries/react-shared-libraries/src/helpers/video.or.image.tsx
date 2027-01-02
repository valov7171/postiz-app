import { FC } from 'react';
import { clsx } from 'clsx';
import { hasExtension } from '@gitroom/helpers/utils/has.extension';
export const VideoOrImage: FC<{
  src: string;
  autoplay: boolean;
  isContain?: boolean;
  imageClassName?: string;
  videoClassName?: string;
  // Lets a non-autoplay caller (e.g. a calendar thumbnail grid) ask the browser
  // to load just enough to paint the first frame, instead of a black box.
  // Omitted => unchanged behaviour. (SailTok)
  preload?: 'none' | 'metadata' | 'auto';
}> = (props) => {
  const { src, autoplay, isContain, imageClassName, videoClassName, preload } =
    props;
  if (hasExtension(src, 'mp4')) {
    return (
      <video
        src={src}
        autoPlay={autoplay}
        preload={preload}
        playsInline={true}
        className={clsx('w-full h-full', videoClassName)}
        muted={true}
        loop={true}
      />
    );
  }
  return (
    <img
      className={clsx(
        isContain ? 'object-contain' : 'object-cover',
        'w-full h-full',
        imageClassName
      )}
      src={src}
    />
  );
};
