export interface Action {
  id: number;
  fn: (...args: unknown[]) => unknown;
  args: unknown[];
  path: string[];
  state: unknown;
  type: string;
  result?: unknown;
}

export type Middleware = (action: Action, next: (action: Action) => unknown) => unknown;

/**
 * Utility type for separately-defined ops. Use with `satisfies` (TS 4.9+) to
 * get state type inference in op bodies without per-op annotations:
 *
 *   const ops = {
 *     counter: { inc: (n: number) => (state) => ({ n: state.n + n }) }
 *   } satisfies MappedOps<AppState>
 */
export type MappedOps<S> = {
  [K in keyof S]?: S[K] extends Record<string, unknown>
    ?
        | MappedOps<S[K]>
        | { [opName: string]: (...args: any[]) => (state: S[K], actions: any) => Partial<S[K]> | void }
    : { [opName: string]: (...args: any[]) => (state: S[K], actions: any) => Partial<S[K]> | void };
};

type ActionsFromOps<Ops> = {
  [K in keyof Ops]: Ops[K] extends (...args: infer Args) => (state: any, actions: any) => any
    ? (...args: Args) => void
    : Ops[K] extends (...args: infer Args) => any
    ? (...args: Args) => void
    : Ops[K] extends Record<string, unknown>
    ? ActionsFromOps<Ops[K]>
    : never;
};

export declare function mount<S, Ops extends Record<string, unknown>>(
  state: S,
  ops: Ops,
): {
  actions: ActionsFromOps<Ops>;
  middleware: { callAction: Middleware };
  run: (renderer: (state: S) => void, middlewares?: Middleware[]) => void;
  getState: () => S;
  setState: (state: S) => S;
};

export declare const identity: <T>(v: T) => T;
export declare const doto: <T>(o: T, fn: (o: T) => void) => T;
export declare const getIn: (obj: object, keyPath: string[]) => unknown;
export declare const setIn: (obj: object, keyPath: string[], val: unknown) => unknown;
export declare const composeMiddlewares: (fns: Middleware[]) => (action: Action) => unknown;
