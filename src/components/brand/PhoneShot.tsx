import Image from 'next/image'

/**
 * PhoneShot — a real app screenshot in the same phone frame as the hero's.
 *
 * The screenshots in /public/app-screens were taken from the Android app at
 * 1080×2340 and saved at 720×1560, so the frame keeps that ratio.
 *
 * Position and size come from the caller's className (the slides place two
 * phones absolutely and size them by height), so the frame sets neither; the
 * aspect ratio turns that height into the width.
 *
 * Loaded eagerly but at low priority: the slides that hold these start off
 * screen, and a lazy image would only begin loading as its slide arrives —
 * showing an empty phone for the length of the transition.
 */

interface PhoneShotProps {
  src: string
  alt: string
  className?: string
}

const PhoneShot = ({ src, alt, className = '' }: PhoneShotProps) => (
  <div
    className={`aspect-[1080/2340] overflow-hidden rounded-[2.5rem] border-4 border-neutral-700 bg-black shadow-2xl ${className}`}
  >
    <Image src={src} alt={alt} fill className="object-cover" sizes="280px" loading="eager" fetchPriority="low" />
  </div>
)

export default PhoneShot
