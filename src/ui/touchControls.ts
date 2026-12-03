import { InputManager } from '../core/input/InputManager';

export interface TouchControlsOptions {
  container: HTMLElement;
  input: InputManager;
  actions?: string[];
}

export interface TouchControlsHandle {
  release(): void;
  destroy(): void;
}

/** Opt-in semantic touch buttons for phones and tablets. */
export function mountTouchControls(options: TouchControlsOptions): TouchControlsHandle {
  const document = options.container.ownerDocument;
  const actions = options.actions ?? ['up', 'down', 'left', 'right', 'confirm'];
  const buttons = new Map<string, HTMLButtonElement>();
  options.container.replaceChildren();
  options.container.setAttribute('aria-label', 'Touch game controls');
  actions.forEach((action) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.action = action;
    button.setAttribute('aria-label', label(action));
    button.textContent = glyph(action);
    const press = (event: Event): void => {
      event.preventDefault();
      options.input.setTouch(action, true);
    };
    const release = (event: Event): void => {
      event.preventDefault();
      options.input.setTouch(action, false);
    };
    button.addEventListener('pointerdown', press);
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('pointerleave', release);
    button.addEventListener('blur', release);
    options.container.append(button);
    buttons.set(action, button);
  });
  const release = (): void => buttons.forEach((_, action) => options.input.setTouch(action, false));
  return {
    release,
    destroy: () => {
      release();
      options.container.replaceChildren();
    },
  };
}

function label(action: string): string {
  return `${action[0].toUpperCase()}${action.slice(1)} control`;
}
function glyph(action: string): string {
  return (
    ({ up: '▲', down: '▼', left: '◀', right: '▶', confirm: '●' } as Record<string, string>)[
      action
    ] ?? action
  );
}
