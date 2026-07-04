export interface WorldRange {
  x: number
  y: number
}

/**
 * Converts a MediaPipe-normalized hand position (0-1, in the raw,
 * un-mirrored video frame) into Three.js world coordinates that match
 * what the user sees on their mirrored camera feed.
 *
 * range.x / range.y are half-extents: the sphere can travel from
 * -range to +range on each axis.
 */
export function mapHandToWorld(normX: number, normY: number, range: WorldRange) {
  const mirroredX = 1 - normX // undo mirroring so motion matches the on-screen feed
  return {
    x: (mirroredX - 0.5) * range.x * 2,
    y: (0.5 - normY) * range.y * 2, // video y grows downward, world y grows upward
  }
}
