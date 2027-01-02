export type ModelProblem = 'no-webgl' | 'unreadable'

export class ModelError extends Error {
  readonly problem: ModelProblem

  constructor(problem: ModelProblem, cause?: unknown) {
    super(problem, { cause })
    this.problem = problem
  }
}
