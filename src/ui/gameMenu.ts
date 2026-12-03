import { GameSession, type SessionState } from '../core/session/GameSession';
import type { BindingMap } from '../core/input/InputManager';

export type MenuAction = 'start' | 'pause' | 'resume' | 'restart';

export function canPollGamepad(document: Pick<Document, 'hidden' | 'hasFocus'>): boolean {
  return !document.hidden && document.hasFocus();
}

export function normalizeFocusedIndex(index: number, actionCount: number): number {
  if (actionCount <= 0) return 0;
  return Math.min(Math.max(index, 0), actionCount - 1);
}

export interface GameMenuOptions {
  container: HTMLElement;
  session: GameSession;
  title?: string;
  onAction?: (action: MenuAction) => void;
  navigator?: Pick<Navigator, 'getGamepads'>;
  getBindings?: () => BindingMap;
  pollIntervalMs?: number;
}

export interface GameMenuHandle {
  refresh(): void;
  destroy(): void;
}

export function applyMenuAction(session: GameSession, action: MenuAction): boolean {
  switch (action) {
    case 'start':
      return session.start();
    case 'pause':
      return session.pause();
    case 'resume':
      return session.resume();
    case 'restart':
      return session.restart();
  }
}

/** Accessible generic menu; game scenes remain responsible for rendering gameplay. */
export function mountGameMenu(options: GameMenuOptions): GameMenuHandle {
  const refresh = (): void => {
    const document = options.container.ownerDocument;
    options.container.replaceChildren();
    options.container.dataset.state = options.session.state;
    options.container.classList.toggle('is-playing', options.session.state === 'playing');
    options.container.setAttribute('role', 'menu');
    options.container.setAttribute('aria-label', options.title ?? 'Game menu');
    const heading = document.createElement('h2');
    heading.textContent = options.title ?? 'Game menu';
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = `Score: ${options.session.score}. High score: ${options.session.highScore}. State: ${options.session.state}.`;
    options.container.append(heading, status);
    const actions = actionsForState(options.session.state);
    state.focusedIndex = normalizeFocusedIndex(state.focusedIndex, actions.length);
    actions.forEach((action, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.action = action;
      button.textContent = labelForAction(action);
      button.setAttribute('role', 'menuitem');
      button.tabIndex = index === state.focusedIndex ? 0 : -1;
      button.addEventListener('click', () => {
        if (applyMenuAction(options.session, action)) options.onAction?.(action);
        refresh();
      });
      button.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        const next =
          (index + (event.key === 'ArrowDown' ? 1 : actions.length - 1)) % actions.length;
        (
          options.container.querySelectorAll('button')[next] as HTMLButtonElement | undefined
        )?.focus();
      });
      options.container.append(button);
    });
  };
  const state = { focusedIndex: 0, previous: [] as boolean[] };
  const pollGamepad = (): void => {
    if (!canPollGamepad(options.container.ownerDocument)) {
      state.previous = [];
      return;
    }
    let pad: Gamepad | null = null;
    try {
      pad =
        options.navigator?.getGamepads?.()[0] ?? globalThis.navigator?.getGamepads?.()[0] ?? null;
    } catch {
      return;
    }
    if (!pad || pad.connected === false) {
      state.previous = [];
      return;
    }
    const buttons = Array.from(pad.buttons, (button) => button.pressed);
    const pressed = (index: number): boolean =>
      buttons[index] === true && state.previous[index] !== true;
    const actions = actionsForState(options.session.state);
    state.focusedIndex = normalizeFocusedIndex(state.focusedIndex, actions.length);
    let bindings: BindingMap | undefined;
    try {
      bindings = options.getBindings?.();
    } catch {
      // Input bindings are optional; retain standard controller behavior if unavailable.
    }
    const buttonsFor = (action: string, fallback: number): number[] => {
      const configured = bindings?.[action];
      return configured ? configured.buttons : [fallback];
    };
    const pressedAny = (indices: number[]): boolean => indices.some((index) => pressed(index));
    let changed = false;
    if (pressedAny(buttonsFor('up', 12)) || pressedAny(buttonsFor('left', 14))) {
      state.focusedIndex = (state.focusedIndex + actions.length - 1) % actions.length;
      changed = true;
    }
    if (pressedAny(buttonsFor('down', 13)) || pressedAny(buttonsFor('right', 15))) {
      state.focusedIndex = (state.focusedIndex + 1) % actions.length;
      changed = true;
    }
    if (
      options.session.state !== 'playing' &&
      pressedAny(buttonsFor('confirm', 0)) &&
      actions[state.focusedIndex]
    ) {
      const action = actions[state.focusedIndex];
      if (applyMenuAction(options.session, action)) {
        options.onAction?.(action);
        changed = true;
      }
    }
    state.previous = buttons;
    if (changed) refresh();
  };
  refresh();
  const unsubscribe = options.session.onChange(refresh);
  const timer = setInterval(pollGamepad, options.pollIntervalMs ?? 100);
  return {
    refresh,
    destroy: () => {
      unsubscribe();
      clearInterval(timer);
      options.container.replaceChildren();
    },
  };
}

function actionsForState(state: SessionState): MenuAction[] {
  if (state === 'title') return ['start'];
  if (state === 'playing') return ['pause'];
  if (state === 'paused') return ['resume', 'restart'];
  return ['restart'];
}

function labelForAction(action: MenuAction): string {
  return action[0].toUpperCase() + action.slice(1);
}
