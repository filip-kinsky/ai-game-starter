import { InputManager, type BindingMap } from '../core/input/InputManager';
import { GameStorage } from '../core/storage/GameStorage';

export interface ControllerDiagnosticsOptions {
  container: HTMLElement;
  navigator?: Pick<Navigator, 'getGamepads'>;
  isSecureContext?: boolean;
  deadZone?: number;
  pollIntervalMs?: number;
  inputManager?: InputManager;
  storage?: GameStorage;
  actions?: string[];
  mappingStorageKey?: string;
}

export interface ControllerDescription {
  identity: string;
  mapping: string;
  buttons: string[];
  axes: string[];
  deadZone: string;
}

export interface ControllerDiagnosticsHandle {
  refresh(): void;
  destroy(): void;
}

export interface PressedButton {
  gamepad: number;
  button: number;
}

interface GamepadSnapshot {
  connected: boolean;
  buttons: { pressed: boolean }[];
  axes: number[];
}

export function capturePressedButton(
  current: readonly (Gamepad | null)[],
  previous: readonly (Gamepad | GamepadSnapshot | null)[],
): PressedButton | null {
  for (let gamepadIndex = 0; gamepadIndex < current.length; gamepadIndex += 1) {
    const pad = current[gamepadIndex];
    if (!pad || pad.connected === false) continue;
    const before = previous[gamepadIndex];
    for (let button = 0; button < Math.min(pad.buttons.length, 64); button += 1) {
      if (pad.buttons[button]?.pressed && !before?.buttons[button]?.pressed)
        return { gamepad: gamepadIndex, button };
    }
  }
  return null;
}

const clampDeadZone = (value: number): number => Math.max(0, Math.min(1, value));

export function describeController(gamepad: Gamepad, deadZone = 0.2): ControllerDescription {
  const zone = clampDeadZone(deadZone);
  return {
    identity: `${gamepad.id || 'Unnamed controller'} (index ${gamepad.index})`,
    mapping: gamepad.mapping || 'unknown',
    buttons: Array.from(
      gamepad.buttons,
      (button, index) =>
        `${index}: ${button.pressed ? 'pressed' : 'released'} (${button.value.toFixed(2)})`,
    ),
    axes: Array.from(
      gamepad.axes,
      (axis, index) =>
        `${index}: ${axis.toFixed(2)}${Math.abs(axis) <= zone ? ' (dead zone)' : ''}`,
    ),
    deadZone: zone.toFixed(2),
  };
}

function addText(document: Document, tag: string, text: string): HTMLElement {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function render(
  options: ControllerDiagnosticsOptions,
  root: HTMLElement,
  state: MappingState,
): void {
  const document = root.ownerDocument;
  const active = document.activeElement;
  if (
    active &&
    typeof root.contains === 'function' &&
    root.contains(active) &&
    active.getAttribute('aria-label')
  )
    state.focusedLabel = active.getAttribute('aria-label') ?? undefined;
  const secure = options.isSecureContext ?? globalThis.isSecureContext ?? false;
  const navigator = options.navigator ?? globalThis.navigator;
  const deadZone = clampDeadZone(options.deadZone ?? 0.2);
  root.replaceChildren();
  root.setAttribute('aria-label', 'Controller diagnostics');
  root.append(addText(document, 'h2', 'Controller diagnostics'));

  const status = addText(document, 'p', `Secure context: ${secure ? 'available' : 'unavailable'}`);
  status.setAttribute('role', 'status');
  root.append(status);

  if (!secure) {
    root.append(addText(document, 'p', 'Use HTTPS or localhost to access browser gamepad APIs.'));
  }
  if (!navigator || typeof navigator.getGamepads !== 'function') {
    root.append(addText(document, 'p', 'Gamepad API: unavailable in this browser.'));
    root.append(
      addText(
        document,
        'p',
        'Mapping guide: connect a controller, focus the game, and press each button to identify it.',
      ),
    );
    return;
  }

  let gamepads: Gamepad[];
  try {
    gamepads = Array.from(navigator.getGamepads() ?? []).filter(
      (gamepad): gamepad is Gamepad => gamepad !== null,
    );
  } catch {
    root.append(
      addText(document, 'p', 'Gamepad access is blocked by the browser or page permissions.'),
    );
    return;
  }
  if (gamepads.length === 0) {
    root.append(
      addText(document, 'p', 'No controller detected. Connect one, then press a button.'),
    );
    root.append(
      addText(
        document,
        'p',
        'Mapping guide: use the live button and axis values to record your controller layout.',
      ),
    );
    appendMappingControls(options, root, state);
    return;
  }

  for (const gamepad of gamepads) {
    const description = describeController(gamepad, deadZone);
    const section = document.createElement('section');
    section.setAttribute('data-gamepad-index', String(gamepad.index));
    section.append(addText(document, 'h3', description.identity));
    section.append(addText(document, 'p', `Mapping: ${description.mapping}`));
    section.append(addText(document, 'p', `Dead zone: ${description.deadZone}`));
    section.append(createAxisVisualization(document, gamepad, deadZone));
    const axes = document.createElement('ul');
    axes.setAttribute('aria-label', 'Live axes');
    description.axes.forEach((axis) => axes.append(addText(document, 'li', axis)));
    section.append(axes);
    const buttons = document.createElement('ul');
    buttons.setAttribute('aria-label', 'Live buttons');
    description.buttons.forEach((button) => buttons.append(addText(document, 'li', button)));
    section.append(buttons);
    root.append(section);
  }
  root.append(
    addText(
      document,
      'p',
      'Mapping guide: move each stick and press each button; use the live values to assign actions.',
    ),
  );
  appendMappingControls(options, root, state);
}

function createAxisVisualization(
  document: Document,
  gamepad: Gamepad,
  deadZone: number,
): HTMLElement {
  const group = document.createElement('section');
  group.setAttribute('aria-label', 'Live axis visualization');
  const heading = addText(document, 'h4', 'Live axis visualization');
  group.append(heading);
  gamepad.axes.forEach((value, index) => {
    const meter = document.createElement('div');
    const normalized = Math.max(0, Math.min(1, (value + 1) / 2));
    meter.setAttribute('role', 'progressbar');
    meter.setAttribute('aria-label', `Axis ${index}; dead zone ±${deadZone.toFixed(2)}`);
    meter.setAttribute('aria-valuemin', '-1');
    meter.setAttribute('aria-valuemax', '1');
    meter.setAttribute('aria-valuenow', value.toFixed(2));
    meter.textContent = `Axis ${index}: ${value.toFixed(2)} |${'·'.repeat(Math.round(normalized * 20))}●${'·'.repeat(20 - Math.round(normalized * 20))}| dead zone ±${deadZone.toFixed(2)}`;
    group.append(meter);
  });
  return group;
}

interface MappingState {
  previous: readonly (GamepadSnapshot | null)[];
  capturing: boolean;
  action: string;
  focusedLabel?: string;
  message?: string;
  controllerSignature?: string;
}

function appendMappingControls(
  options: ControllerDiagnosticsOptions,
  root: HTMLElement,
  state: MappingState,
): void {
  if (!options.inputManager) return;
  const document = root.ownerDocument;
  const actions = options.actions ?? Object.keys(options.inputManager.bindings());
  if (actions.length === 0) return;
  const section = document.createElement('section');
  section.setAttribute('aria-label', 'Controller button mapping');
  const label = document.createElement('label');
  label.textContent = 'Action to map';
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Action to map');
  actions.forEach((action) => {
    const option = document.createElement('option');
    option.value = action;
    option.textContent = action;
    option.selected = action === state.action;
    select.append(option);
  });
  state.action = state.action || actions[0];
  select.value = state.action;
  select.addEventListener('change', () => {
    state.action = select.value;
  });
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Map selected action');
  button.textContent = state.capturing ? 'Press a controller button…' : 'Map selected action';
  button.addEventListener('click', () => {
    state.capturing = true;
    state.message = undefined;
    button.textContent = 'Press a controller button…';
  });
  section.append(label, select, button);
  const currentBinding = options.inputManager.bindings()[state.action];
  section.append(
    addText(document, 'p', `Current buttons: ${currentBinding?.buttons.join(', ') || 'none'}`),
  );
  if (state.capturing)
    section.append(
      addText(
        document,
        'p',
        'Press a controller button to assign it. Disconnecting cancels capture safely.',
      ),
    );
  if (state.message) section.append(addText(document, 'p', state.message));
  root.append(section);
  if (state.focusedLabel) {
    const focused = root.querySelector(
      `[aria-label="${state.focusedLabel}"]`,
    ) as HTMLElement | null;
    focused?.focus();
  }
}

function updateLiveValues(
  root: HTMLElement,
  gamepads: readonly (Gamepad | null)[],
  deadZone: number,
): void {
  gamepads.forEach((gamepad) => {
    if (!gamepad) return;
    const section = root.querySelector<HTMLElement>(`[data-gamepad-index="${gamepad.index}"]`);
    if (!section) return;
    const description = describeController(gamepad, deadZone);
    section.querySelectorAll<HTMLElement>('[aria-label="Live axes"] li').forEach((item, index) => {
      if (description.axes[index]) item.textContent = description.axes[index];
    });
    section
      .querySelectorAll<HTMLElement>('[aria-label="Live buttons"] li')
      .forEach((item, index) => {
        if (description.buttons[index]) item.textContent = description.buttons[index];
      });
    section.querySelectorAll<HTMLElement>('[role="progressbar"]').forEach((meter, index) => {
      const value = gamepad.axes[index] ?? 0;
      const normalized = Math.max(0, Math.min(1, (value + 1) / 2));
      meter.setAttribute('aria-valuenow', value.toFixed(2));
      meter.textContent = `Axis ${index}: ${value.toFixed(2)} |${'·'.repeat(Math.round(normalized * 20))}●${'·'.repeat(20 - Math.round(normalized * 20))}| dead zone ±${deadZone.toFixed(2)}`;
    });
  });
}

function snapshotGamepads(
  gamepads: readonly (Gamepad | null)[],
): readonly (GamepadSnapshot | null)[] {
  return gamepads.map((pad) =>
    pad
      ? {
          connected: pad.connected !== false,
          buttons: Array.from(pad.buttons, (button) => ({ pressed: button.pressed })),
          axes: Array.from(pad.axes),
        }
      : null,
  );
}

function safeGamepads(
  navigator: Pick<Navigator, 'getGamepads'> | undefined,
): readonly (Gamepad | null)[] {
  try {
    return navigator?.getGamepads?.() ?? [];
  } catch {
    return [];
  }
}

export function mountControllerDiagnostics(
  options: ControllerDiagnosticsOptions,
): ControllerDiagnosticsHandle {
  const interval = options.pollIntervalMs ?? 250;
  let timer: ReturnType<typeof setInterval> | undefined;
  const state: MappingState = {
    previous: [],
    capturing: false,
    action: options.actions?.[0] ?? '',
  };
  if (options.inputManager && options.storage) {
    const saved = options.storage.load<BindingMap>(
      options.mappingStorageKey ?? 'input-bindings',
      {},
    );
    options.inputManager.setBindings(saved);
  }
  const refresh = (): void => {
    render(options, options.container, state);
    state.previous = snapshotGamepads(safeGamepads(options.navigator ?? globalThis.navigator));
    state.controllerSignature = controllerSignature(
      safeGamepads(options.navigator ?? globalThis.navigator),
    );
  };
  refresh();
  if (interval > 0)
    timer = setInterval(() => {
      const current = safeGamepads(options.navigator ?? globalThis.navigator);
      const pressed = state.capturing ? capturePressedButton(current, state.previous) : null;
      let structuralChange = controllerSignature(current) !== state.controllerSignature;
      if (pressed && options.inputManager) {
        options.inputManager.remap(state.action, {
          ...options.inputManager.bindings()[state.action],
          buttons: [pressed.button],
        });
        if (options.storage)
          options.storage.save(
            options.mappingStorageKey ?? 'input-bindings',
            options.inputManager.bindings(),
          );
        state.capturing = false;
        state.message = `${state.action} mapped to button ${pressed.button}.`;
        structuralChange = true;
      }
      updateLiveValues(options.container, current, clampDeadZone(options.deadZone ?? 0.2));
      state.previous = snapshotGamepads(current);
      state.controllerSignature = controllerSignature(current);
      if (structuralChange) refresh();
    }, interval);
  return {
    refresh,
    destroy: () => {
      if (timer !== undefined) clearInterval(timer);
      options.container.replaceChildren();
    },
  };
}

function controllerSignature(gamepads: readonly (Gamepad | null)[]): string {
  return gamepads
    .map((gamepad) =>
      gamepad ? `${gamepad.index}:${gamepad.id}:${gamepad.connected !== false}` : 'none',
    )
    .join('|');
}
