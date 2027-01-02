const ENOUGH_TO_SETTLE = 3

// With every test page busy, a fixed wait can pass before the page draws.
export async function framesDrawn() {
  for (let frame = 0; frame < ENOUGH_TO_SETTLE; frame++)
    await new Promise((drawn) => requestAnimationFrame(drawn))
}
