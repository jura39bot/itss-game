// Names, turns and points of the board tricks.
const PI = Math.PI;
export const FLIPS = { kick: { y: 0, z: -2 * PI, d: .46, n: 'Kickflip', pts: 100 }, heel: { y: 0, z: 2 * PI, d: .46, n: 'Heelflip', pts: 100 }, shove: { y: 2 * PI, z: 0, d: .48, n: '360 Shove-it', pts: 120 }, hard: { y: -PI, z: 2 * PI, d: .54, n: 'Hardflip', pts: 200 }, tre: { y: 2 * PI, z: -2 * PI, d: .6, n: '360 Flip', pts: 300 }, dbl: { y: 0, z: -4 * PI, d: .74, n: 'Double Kickflip', pts: 420 } };
export const GRABS = { indy: { front: 0, x: .1, z: -.02, n: 'Indy' }, melon: { front: 1, x: -.1, z: .04, n: 'Melon' }, mute: { front: 1, x: .1, z: .06, n: 'Mute' }, nose: { front: 1, x: 0, z: .4, n: 'Nosegrab' }, tail: { front: 0, x: 0, z: -.4, n: 'Tailgrab' } };
