import { describe, expect, it } from "vitest";
import { addGoal, goalScorer, Match, winnerOf, WIN_SCORE } from "@/lib/game/engine";

const field = { W: 380, groundY: 160, goalDepth: 14, goalHeight: 30 };

describe("scoring rules", () => {
  it("adds goals immutably", () => {
    const s = { left: 0, right: 0 };
    expect(addGoal(s, "left")).toEqual({ left: 1, right: 0 });
    expect(s).toEqual({ left: 0, right: 0 });
  });
  it("declares the first side to reach the target the winner", () => {
    expect(WIN_SCORE).toBe(3);
    expect(winnerOf({ left: 2, right: 2 })).toBeNull();
    expect(winnerOf({ left: 3, right: 1 })).toBe("left");
    expect(winnerOf({ left: 0, right: 3 })).toBe("right");
  });
  it("needs the whole ball over the line and under the bar", () => {
    expect(goalScorer({ x: 5, y: 150, r: 4 }, field)).toBe("right");
    expect(goalScorer({ x: 375, y: 150, r: 4 }, field)).toBe("left");
    expect(goalScorer({ x: 15, y: 150, r: 4 }, field)).toBeNull(); // on the line
    expect(goalScorer({ x: 5, y: 120, r: 4 }, field)).toBeNull(); // above the bar
    expect(goalScorer({ x: 190, y: 150, r: 4 }, field)).toBeNull();
  });
});

describe("match simulation", () => {
  const playing = () => {
    const m = new Match(380, 170, { seed: 7 });
    expect(m.ui().phase).toBe("ready");
    m.start();
    for (let i = 0; i < 1000 && m.ui().phase !== "play"; i++) m.step();
    expect(m.ui().phase).toBe("play");
    return m;
  };
  it("counts a goal when the ball enters the right goal", () => {
    const m = playing();
    m.ball.x = m.W - 3;
    m.ball.y = m.groundY - 6;
    m.ball.vx = 0.5;
    m.ball.vy = 0;
    m.step();
    expect(m.ui().score).toEqual({ left: 1, right: 0 });
    expect(m.ui().phase).toBe("goal");
  });
  it("ends the match at three and can replay", () => {
    const m = playing();
    for (let g = 0; g < 3; g++) {
      for (let i = 0; i < 2000 && m.ui().phase !== "play"; i++) m.step();
      m.ball.x = 3;
      m.ball.y = m.groundY - 6;
      m.ball.vx = -0.5;
      m.step();
    }
    expect(m.ui().score.right).toBe(3);
    for (let i = 0; i < 2000 && m.ui().phase !== "over"; i++) m.step();
    expect(m.ui()).toMatchObject({ phase: "over", winner: "right" });
    m.start();
    expect(m.ui()).toMatchObject({ phase: "countdown", score: { left: 0, right: 0 }, winner: null });
  });
  it("runs a stable, deterministic demo", () => {
    const a = new Match(380, 170, { demo: true, seed: 3 });
    const b = new Match(380, 170, { demo: true, seed: 3 });
    for (let i = 0; i < 6000; i++) {
      a.step();
      b.step();
    }
    expect(Number.isFinite(a.ball.x) && Number.isFinite(a.ball.y)).toBe(true);
    expect(a.ball.x).toBeGreaterThanOrEqual(-10);
    expect(a.ball.x).toBeLessThanOrEqual(a.W + 10);
    expect(a.ui()).toEqual(b.ui());
    expect(a.names).toEqual({ left: "GUEST", right: "ROHIT" });
  });
});
