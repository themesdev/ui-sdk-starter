export interface AgentActionParameter {
  type: 'string' | 'number' | 'boolean' | 'array';
  description: string;
  enum?: readonly string[];
  required?: boolean;
}

export interface AgentActionDescriptor<TArgs = Record<string, unknown>, TResult = unknown> {
  description: string;
  parameters?: Record<string, AgentActionParameter>;
  handler: (args: TArgs) => TResult | Promise<TResult>;
}

export interface AgentBehaviorConfig<
  TState extends Record<string, unknown> = Record<string, unknown>,
  TActions extends Record<string, AgentActionDescriptor<any, any>> = Record<string, AgentActionDescriptor<any, any>>,
> {
  id: string;
  name: string;
  description: string;
  getState: () => TState;
  actions: TActions;
}

export interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, { type: string; description: string; enum?: readonly string[] }>;
    required: string[];
  };
}

export interface AgentBehaviorHandle<
  TState extends Record<string, unknown> = Record<string, unknown>,
  TActions extends Record<string, AgentActionDescriptor<any, any>> = Record<string, AgentActionDescriptor<any, any>>,
> {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  inspect: () => { id: string; name: string; state: TState; actions: string[] };
  invoke: <K extends keyof TActions>(action: K, args?: Record<string, unknown>) => Promise<unknown>;
  toWebMcpTools: () => WebMcpToolDefinition[];
  getDataAttributes: () => Record<string, string>;
}

export function defineAgentBehavior<
  TState extends Record<string, unknown>,
  TActions extends Record<string, AgentActionDescriptor<any, any>>,
>(config: AgentBehaviorConfig<TState, TActions>): AgentBehaviorHandle<TState, TActions> {
  const actionKeys = Object.keys(config.actions);
  return {
    id: config.id,
    name: config.name,
    description: config.description,
    inspect: () => ({
      id: config.id,
      name: config.name,
      state: config.getState(),
      actions: actionKeys,
    }),
    invoke: async (action, args = {}) => {
      const entry = config.actions[action];
      if (!entry) throw new Error(`Unknown agent action "${String(action)}" on ${config.id}`);
      return entry.handler(args);
    },
    toWebMcpTools: () =>
      actionKeys.map((key) => {
        const action = config.actions[key];
        const properties: Record<string, { type: string; description: string; enum?: readonly string[] }> = {};
        const required: string[] = [];
        for (const [paramName, param] of Object.entries(action.parameters ?? {})) {
          properties[paramName] = {
            type: param.type,
            description: param.description,
            ...(param.enum ? { enum: param.enum } : {}),
          };
          if (param.required) required.push(paramName);
        }
        return {
          name: `${config.id}.${key}`,
          description: `${config.name}: ${action.description}`,
          inputSchema: { type: 'object', properties, required },
        };
      }),
    getDataAttributes: () => ({
      'data-ui-sdk-agent': config.id,
      'data-ui-sdk-actions': actionKeys.join(','),
    }),
  };
}
