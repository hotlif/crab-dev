export type AssemblyPhase = "pool" | "pick" | "page";
export type AssemblyStep = {
    phase: AssemblyPhase;
    index: number;
    previous: number;
    target: number;
    cycle: number;
};

export const initialStep: AssemblyStep = { phase: "pool", index: 0, target: 0, previous: -1, cycle: 0 };
export const duration = { pool: 1600, pick: 500, page: 4400 };

// Only commit the next tab when filtering starts. No shared piece stays docked in the pool.
export function advance(step: AssemblyStep, count: number, reduced: boolean): AssemblyStep {
    if (step.phase === "pool") return { ...step, phase: "pick", index: step.target };
    if (step.phase === "pick") return { ...step, phase: "page" };
    const target = (step.index + 1) % count;
    return {
        phase: reduced ? "page" : "pool", index: reduced ? target : step.index,
        target, previous: -1, cycle: (step.cycle + 1) % 3,
    };
}

// During an interruption only the last assembled page can supply shared pieces.
export function choose(step: AssemblyStep, index: number, reduced: boolean): AssemblyStep {
    if (index === step.index && step.phase !== "pool") return step;
    const previous = step.phase === "page" ? step.index : step.previous;
    return { phase: reduced ? "page" : "pick", index, target: index, previous, cycle: step.cycle };
}
