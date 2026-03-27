/**
 * Level definitions for the Magnet Puzzle Platformer.
 *
 * Each level specifies:
 *   platforms – array of { x, y, width, height } rectangles (top-left origin)
 *   magnet    – { x, y } starting centre of the player magnet
 *   ball      – { x, y } starting centre of the metal ball
 *   target    – { x, y, radius } centre & acceptance radius of the goal zone
 */
const LEVELS = [
  // ─────────────────────────────────────────────────────────────────────
  // Level 1 – "First Contact"
  // All on the ground. Drag the ball horizontally to the left platform.
  // ─────────────────────────────────────────────────────────────────────
  {
    name: 'Level 1 – First Contact',
    platforms: [
      { x: 0,   y: 430, width: 800, height: 30 }, // ground
      { x: 20,  y: 320, width: 180, height: 18 }, // left raised platform
      { x: 600, y: 320, width: 180, height: 18 }  // right raised platform
    ],
    magnet: { x: 390, y: 385 },
    ball:   { x: 670, y: 286 },
    target: { x: 110, y: 298, radius: 36 }
  },

  // ─────────────────────────────────────────────────────────────────────
  // Level 2 – "Rising Up"
  // Ball is low-left; the goal is on a higher central platform.
  // Player must jump and use vertical attraction to lift the ball.
  // ─────────────────────────────────────────────────────────────────────
  {
    name: 'Level 2 – Rising Up',
    platforms: [
      { x: 0,   y: 430, width: 800, height: 30 }, // ground
      { x: 20,  y: 340, width: 210, height: 18 }, // left low platform
      { x: 560, y: 340, width: 210, height: 18 }, // right low platform
      { x: 285, y: 240, width: 230, height: 18 }  // centre high platform
    ],
    magnet: { x: 650, y: 302 },
    ball:   { x: 110, y: 304 },
    target: { x: 400, y: 218, radius: 36 }
  },

  // ─────────────────────────────────────────────────────────────────────
  // Level 3 – "Sky High"
  // Zigzag staircase. Ball starts at ground-right; target is top-left.
  // Player must carry the ball up through alternating platforms.
  // ─────────────────────────────────────────────────────────────────────
  {
    name: 'Level 3 – Sky High',
    platforms: [
      { x: 0,   y: 430, width: 800, height: 30 }, // ground
      { x: 20,  y: 340, width: 200, height: 18 }, // step 1 left
      { x: 580, y: 340, width: 200, height: 18 }, // step 1 right
      { x: 200, y: 250, width: 200, height: 18 }, // step 2 left
      { x: 400, y: 250, width: 200, height: 18 }, // step 2 right
      { x: 20,  y: 155, width: 220, height: 18 }  // top-left (target)
    ],
    magnet: { x: 660, y: 385 },
    ball:   { x: 90,  y: 385 },
    target: { x: 130, y: 130, radius: 36 }
  }
];

export { LEVELS };
