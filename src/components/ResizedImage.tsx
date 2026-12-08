import { useState, type ImgHTMLAttributes } from 'react'

// Shop and deal photos come straight from the shop's server at full camera
// size (often 200-300 KB for a 160 px card). This serves them through the
// wsrv.nl image CDN, resized to the width shown and converted to WebP,
// with a 2x version for sharp screens. If the CDN fails, the original
// photo loads instead.
const proxied = (src: string, width: number) =>
  `https://wsrv.nl/?url=${encodeURIComponent(src)}&w=${width}&we&output=webp&q=80`

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width'> & {
  src: string
  // The widest the image is shown at, in CSS pixels.
  width: number
}

export function ResizedImage({ src, width, onError, ...rest }: Props) {
  const [failed, setFailed] = useState(false)
  const canProxy = /^https?:\/\//i.test(src) && !failed

  return (
    <img
      {...rest}
      src={canProxy ? proxied(src, width) : src}
      srcSet={canProxy ? `${proxied(src, width)} 1x, ${proxied(src, width * 2)} 2x` : undefined}
      decoding="async"
      onError={(event) => {
        if (canProxy) setFailed(true)
        onError?.(event)
      }}
    />
  )
}
