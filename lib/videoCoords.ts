export interface Size {
  width: number
  height: number
}

export interface Point {
  x: number
  y: number
}

/**
 * The video element is displayed with CSS `object-fit: cover`, meaning it's
 * scaled up and center-cropped to fill its container. Canvas drawing (and
 * later, hand -> sphere position mapping) needs to account for that crop so
 * an overlay lines up with what the user actually sees on screen.
 *
 * normX/normY are MediaPipe's normalized landmark coordinates (0-1) in the
 * video's *native* resolution. Returns pixel coordinates within the
 * container, unmirrored (mirror separately if the video is mirrored).
 */
export function mapCoverCoordinate(normX: number, normY: number, video: Size, container: Size): Point {
  const scale = Math.max(container.width / video.width, container.height / video.height)
  const drawWidth = video.width * scale
  const drawHeight = video.height * scale
  const offsetX = (container.width - drawWidth) / 2
  const offsetY = (container.height - drawHeight) / 2

  return {
    x: offsetX + normX * drawWidth,
    y: offsetY + normY * drawHeight,
  }
}
