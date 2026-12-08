declare module '@ui-sdk/core' {
  export interface PopupOptions {
    id?: string;
    defaultOpen?: boolean;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    closeOnEscape?: boolean;
    closeOnOutsidePress?: boolean;
  }

  export interface PopupBehavior {
    readonly id: string;
    isOpen: () => boolean;
    open: () => void;
    close: () => void;
    toggle: () => void;
    getTriggerProps: (overrides?: Record<string, unknown>) => {
      type: 'button';
      'aria-expanded': boolean;
      'aria-haspopup': 'dialog' | 'menu' | 'listbox';
      'aria-controls': string;
      onClick: () => void;
    };
    getPopupProps: (overrides?: Record<string, unknown>) => {
      id: string;
      hidden: boolean;
      'data-state': 'open' | 'closed';
      onKeyDown: (e: { key: string; preventDefault?: () => void }) => void;
    };
  }

  export interface SelectionOptions<T extends string = string> {
    mode?: 'single' | 'multiple';
    defaultSelected?: T[];
    selected?: T[];
    onSelectionChange?: (next: T[]) => void;
    disallowEmpty?: boolean;
  }

  export interface SelectionBehavior<T extends string = string> {
    getSelected: () => T[];
    isSelected: (value: T) => boolean;
    select: (value: T) => T[];
    deselect: (value: T) => T[];
    toggle: (value: T) => T[];
    clear: () => T[];
    getItemProps: (value: T) => {
      'aria-selected': boolean;
      'data-selected': '' | undefined;
      onClick: () => void;
    };
  }

  export interface RovingFocusOptions {
    count: number;
    orientation?: 'horizontal' | 'vertical' | 'both';
    loop?: boolean;
    initialIndex?: number;
    onIndexChange?: (index: number) => void;
  }

  export interface RovingFocusBehavior {
    getActiveIndex: () => number;
    setActiveIndex: (index: number) => number;
    moveNext: () => number;
    movePrev: () => number;
    moveFirst: () => number;
    moveLast: () => number;
    getItemProps: (index: number) => {
      tabIndex: number;
      'data-focused': '' | undefined;
      onFocus: () => void;
      onKeyDown: (e: { key: string; preventDefault?: () => void }) => void;
    };
  }

  export interface TypeaheadOptions<T> {
    items: readonly T[];
    getText: (item: T) => string;
    timeoutMs?: number;
    onMatch?: (item: T, index: number) => void;
  }

  export interface TypeaheadBehavior<T> {
    getBuffer: () => string;
    reset: () => void;
    search: (query: string) => T[];
    handleKey: (key: string) => { item: T; index: number } | null;
  }

  export function createPopup(options?: PopupOptions): PopupBehavior;
  export function createSelection<T extends string = string>(options?: SelectionOptions<T>): SelectionBehavior<T>;
  export function createRovingFocus(options: RovingFocusOptions): RovingFocusBehavior;
  export function createTypeahead<T>(options: TypeaheadOptions<T>): TypeaheadBehavior<T>;
}

declare module '@ui-sdk/core/agent' {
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
  >(config: AgentBehaviorConfig<TState, TActions>): AgentBehaviorHandle<TState, TActions>;
}
