export interface Binding {
  keys: string[];
  buttons: number[];
}

export type BindingMap = Record<string, Binding>;

export interface ActionState {
  held: boolean;
  pressed: boolean;
  released: boolean;
}

export interface ControllerInfo {
  index: number;
  id: string;
  mapping: string;
}

/** Engine-independent semantic input. Call update once per game frame. */
export class InputManager {
  private keys = new Set<string>();
  private touchActions = new Set<string>();
  private states = new Map<string, ActionState>();
  private axes: number[] = [];
  private bindingMap: Record<string, Binding>;
  deadZone: number;

  constructor(bindings: Record<string, Binding>, deadZone = 0.2) {
    this.bindingMap = { ...bindings };
    this.deadZone = Math.max(0, Math.min(1, deadZone));
  }

  setKey(code: string, down: boolean): void {
    if (down) this.keys.add(code);
    else this.keys.delete(code);
  }

  setTouch(action: string, down: boolean): void {
    if (!this.bindingMap[action]) return;
    if (down) this.touchActions.add(action);
    else this.touchActions.delete(action);
  }

  connectedControllers(gamepads: readonly (Gamepad | null)[]): ControllerInfo[] {
    return gamepads
      .filter((pad): pad is Gamepad => pad !== null && pad.connected !== false)
      .map((pad) => ({
        index: pad.index,
        id: pad.id || 'Unnamed controller',
        mapping: pad.mapping || 'unknown',
      }));
  }

  remap(action: string, binding: Binding): void {
    if (this.bindingMap[action] && isValidBinding(binding))
      this.bindingMap[action] = cloneBinding(binding);
  }

  bindings(): BindingMap {
    return Object.fromEntries(
      Object.entries(this.bindingMap).map(([name, binding]) => [name, cloneBinding(binding)]),
    );
  }

  setBindings(bindings: BindingMap): void {
    if (!bindings || typeof bindings !== 'object' || Array.isArray(bindings)) return;
    for (const [action, binding] of Object.entries(bindings)) {
      if (this.bindingMap[action] && isValidBinding(binding))
        this.bindingMap[action] = cloneBinding(binding);
    }
  }

  update(gamepads: readonly (Gamepad | null)[]): void {
    const pads = gamepads.filter((pad): pad is Gamepad => pad !== null && pad.connected !== false);
    this.axes = [];
    for (const pad of pads) {
      pad.axes.forEach((value, index) => {
        if (Math.abs(value) > Math.abs(this.axes[index] ?? 0)) this.axes[index] = value;
      });
    }
    for (const [action, binding] of Object.entries(this.bindingMap)) {
      const previous = this.states.get(action)?.held ?? false;
      const held =
        this.touchActions.has(action) ||
        binding.keys.some((key) => this.keys.has(key)) ||
        pads.some((pad) => binding.buttons.some((button) => pad.buttons[button]?.pressed));
      this.states.set(action, { held, pressed: held && !previous, released: !held && previous });
    }
  }

  action(name: string): ActionState {
    return this.states.get(name) ?? { held: false, pressed: false, released: false };
  }

  axis(index: number): number {
    const value = this.axes[index] ?? 0;
    return Math.abs(value) <= this.deadZone ? 0 : value;
  }

  /** Left stick and directional actions control movement; the right stick controls aim. */
  vector(name: 'move' | 'aim'): { x: number; y: number } {
    if (name === 'aim') return { x: this.axis(2), y: this.axis(3) };
    const horizontal = Number(this.action('right').held) - Number(this.action('left').held);
    const vertical = Number(this.action('down').held) - Number(this.action('up').held);
    const clamp = (value: number): number => Math.max(-1, Math.min(1, value));
    return { x: clamp(horizontal + this.axis(0)), y: clamp(vertical + this.axis(1)) };
  }

  clear(): void {
    this.keys.clear();
    this.touchActions.clear();
    this.axes = [];
    for (const [action, state] of this.states) {
      this.states.set(action, {
        held: false,
        pressed: false,
        released: state.held,
      });
    }
  }
}

function isValidBinding(binding: Binding | null | undefined): binding is Binding {
  return (
    typeof binding === 'object' &&
    binding !== null &&
    Array.isArray(binding.keys) &&
    Array.isArray(binding.buttons) &&
    binding.keys.every((key) => typeof key === 'string') &&
    binding.buttons.every((button) => Number.isInteger(button) && button >= 0 && button < 64)
  );
}

function cloneBinding(binding: Binding): Binding {
  return { keys: [...binding.keys], buttons: [...binding.buttons] };
}
