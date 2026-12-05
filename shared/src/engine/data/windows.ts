/**
 * Friday Night Funkin' / Psych Engine timing windows (in seconds).
 *
 * Psych Engine defaults:
 *  - Sick!! : ±45ms  -> Sonolus Perfect
 *  - Good!  : ±90ms  -> Sonolus Great
 *  - Bad    : ±135ms -> Sonolus Good
 *  - Shit   : ±166ms -> Sonolus Good (outer edge) / Miss beyond 166ms
 */
export const psychWindows = {
    sick: 0.045,
    good: 0.09,
    bad: 0.135,
    shit: 0.166,
} as const

/**
 * Hurt Note (Mine) trigger window in seconds.
 * If tapped within ±110ms, the player takes hurt damage.
 */
export const hurtWindow = 0.11

/**
 * Hold Tail release forgiveness window in seconds.
 * Psych Engine is generous on hold releases so sustains feel snappy.
 */
export const holdReleaseWindows = {
    perfect: 0.12,
    great: 0.18,
    good: 0.24,
} as const

/**
 * Base scroll travel time (seconds) at speed = 1.0 before Psych scroll speed multiplier.
 * In Psych Engine, scroll speed 1.0 = 450 px/sec over ~600px (~1.33s);
 * typical FNF charts use scrollSpeed 2.0 - 3.2 (~0.45s - 0.7s).
 */
export const baseNoteDuration = 1.2

/**
 * Arrow rotation angles (in radians) for FNF's 4 directions assuming
 * DirectionalMarker points UP (0 rad):
 *  - Lane 0 (Left)  : +PI/2
 *  - Lane 1 (Down)  : PI
 *  - Lane 2 (Up)    : 0
 *  - Lane 3 (Right) : -PI/2
 */
export const laneRotation = (lane: number) => {
    if (lane === 0) return Math.PI / 2
    if (lane === 1) return Math.PI
    if (lane === 2) return 0
    return -Math.PI / 2
}
