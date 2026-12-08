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

let popupSeq = 0;

export function createPopup(options: PopupOptions = {}): PopupBehavior {
  const id = options.id ?? `ui-sdk-popup-${++popupSeq}`;
  let internalOpen = Boolean(options.defaultOpen);
  const isOpen = () => (options.open !== undefined ? options.open : internalOpen);
  const setOpen = (next: boolean) => {
    if (options.open === undefined) internalOpen = next;
    options.onOpenChange?.(next);
  };
  return {
    id,
    isOpen,
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!isOpen()),
    getTriggerProps: (overrides = {}) => ({
      type: 'button',
      'aria-expanded': isOpen(),
      'aria-haspopup': 'dialog',
      'aria-controls': id,
      onClick: () => setOpen(!isOpen()),
      ...overrides,
    }),
    getPopupProps: (overrides = {}) => ({
      id,
      hidden: !isOpen(),
      'data-state': isOpen() ? 'open' : 'closed',
      onKeyDown: (e) => {
        if (options.closeOnEscape !== false && e.key === 'Escape' && isOpen()) {
          e.preventDefault?.();
          setOpen(false);
        }
      },
      ...overrides,
    }),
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

export function createSelection<T extends string = string>(options: SelectionOptions<T> = {}): SelectionBehavior<T> {
  const mode = options.mode ?? 'single';
  let internal: T[] = [...(options.defaultSelected ?? [])];
  const getSelected = (): T[] => (options.selected !== undefined ? options.selected : internal);
  const commit = (next: T[]): T[] => {
    if (options.disallowEmpty && next.length === 0) return getSelected();
    if (options.selected === undefined) internal = next;
    options.onSelectionChange?.(next);
    return next;
  };
  const isSelected = (value: T) => getSelected().includes(value);
  const select = (value: T) => {
    const cur = getSelected();
    if (mode === 'single') return commit([value]);
    return cur.includes(value) ? cur : commit([...cur, value]);
  };
  const deselect = (value: T) => commit(getSelected().filter((v) => v !== value));
  const toggle = (value: T) => (isSelected(value) ? deselect(value) : select(value));
  const clear = () => commit([]);
  return {
    getSelected,
    isSelected,
    select,
    deselect,
    toggle,
    clear,
    getItemProps: (value: T) => {
      const selected = isSelected(value);
      return {
        'aria-selected': selected,
        'data-selected': selected ? '' : undefined,
        onClick: () => toggle(value),
      };
    },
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

export function createRovingFocus(options: RovingFocusOptions): RovingFocusBehavior {
  const count = Math.max(0, options.count);
  const orientation = options.orientation ?? 'horizontal';
  const loop = options.loop ?? true;
  let active = Math.min(Math.max(0, options.initialIndex ?? 0), Math.max(0, count - 1));

  const setActiveIndex = (next: number) => {
    if (count === 0) return 0;
    const clamped = loop ? ((next % count) + count) % count : Math.min(Math.max(0, next), count - 1);
    active = clamped;
    options.onIndexChange?.(clamped);
    return clamped;
  };

  const moveNext = () => setActiveIndex(active + 1);
  const movePrev = () => setActiveIndex(active - 1);
  const moveFirst = () => setActiveIndex(0);
  const moveLast = () => setActiveIndex(Math.max(0, count - 1));

  return {
    getActiveIndex: () => active,
    setActiveIndex,
    moveNext,
    movePrev,
    moveFirst,
    moveLast,
    getItemProps: (index: number) => ({
      tabIndex: index === active ? 0 : -1,
      'data-focused': index === active ? '' : undefined,
      onFocus: () => setActiveIndex(index),
      onKeyDown: (e) => {
        const nextKey = orientation === 'vertical' ? ['ArrowDown'] : orientation === 'horizontal' ? ['ArrowRight'] : ['ArrowRight', 'ArrowDown'];
        const prevKey = orientation === 'vertical' ? ['ArrowUp'] : orientation === 'horizontal' ? ['ArrowLeft'] : ['ArrowLeft', 'ArrowUp'];
        if (nextKey.includes(e.key)) {
          e.preventDefault?.();
          moveNext();
        } else if (prevKey.includes(e.key)) {
          e.preventDefault?.();
          movePrev();
        } else if (e.key === 'Home') {
          e.preventDefault?.();
          moveFirst();
        } else if (e.key === 'End') {
          e.preventDefault?.();
          moveLast();
        }
      },
    }),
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

export function createTypeahead<T>(options: TypeaheadOptions<T>): TypeaheadBehavior<T> {
  let buffer = '';
  let lastAt = 0;
  const timeoutMs = options.timeoutMs ?? 600;

  const search = (query: string): T[] => {
    const q = query.trim().toLowerCase();
    if (!q) return [...options.items];
    return options.items.filter((it) => options.getText(it).toLowerCase().includes(q));
  };

  const handleKey = (key: string) => {
    if (key.length !== 1 || /\s/.test(key) && !buffer) return null;
    const now = Date.now();
    if (now - lastAt > timeoutMs) buffer = '';
    buffer += key.toLowerCase();
    lastAt = now;
    const idx = options.items.findIndex((it) => options.getText(it).toLowerCase().startsWith(buffer));
    if (idx < 0) return null;
    const item = options.items[idx];
    options.onMatch?.(item, idx);
    return { item, index: idx };
  };

  return {
    getBuffer: () => buffer,
    reset: () => {
      buffer = '';
    },
    search,
    handleKey,
  };
}
