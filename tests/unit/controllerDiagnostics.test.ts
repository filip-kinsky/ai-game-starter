import { describe, expect, it } from 'vitest';
import {
  capturePressedButton,
  describeController,
  mountControllerDiagnostics,
} from '../../src/ui/controllerDiagnostics';

describe('controller diagnostics', () => {
  it('describes an available controller with mapping, live values, and dead zone', () => {
    const gamepad = {
      id: 'Test Pad',
      mapping: 'standard',
      index: 2,
      connected: true,
      buttons: [
        { pressed: true, value: 0.75 },
        { pressed: false, value: 0 },
      ],
      axes: [0.18, -0.62],
      timestamp: 12,
    } as unknown as Gamepad;

    const description = describeController(gamepad, 0.2);

    expect(description.identity).toContain('Test Pad');
    expect(description.mapping).toBe('standard');
    expect(description.buttons).toEqual(['0: pressed (0.75)', '1: released (0.00)']);
    expect(description.axes).toEqual(['0: 0.18 (dead zone)', '1: -0.62']);
    expect(description.deadZone).toBe('0.20');
  });

  it('explains when browser policy blocks gamepad access', () => {
    const container = fakeElement('section');
    const diagnostics = mountControllerDiagnostics({
      container,
      navigator: {
        getGamepads() {
          throw new Error('denied');
        },
      },
      isSecureContext: false,
      pollIntervalMs: 0,
    });
    expect(container.textContent).toContain('Gamepad access is blocked');
    diagnostics.destroy();
  });

  it('mounts an accessible unavailable-state panel and can refresh it', () => {
    const container = fakeElement('section');
    const api = { getGamepads: () => [] };
    const diagnostics = mountControllerDiagnostics({
      container,
      navigator: api as unknown as Navigator,
      isSecureContext: false,
    });

    expect(container.querySelector('h2')?.textContent).toBe('Controller diagnostics');
    expect(container.textContent).toContain('Secure context: unavailable');
    expect(container.textContent).toContain('No controller detected');
    expect(container.querySelector('[role="status"]')).toBeTruthy();

    diagnostics.refresh();
    diagnostics.destroy();
    expect(container.textContent).toBe('');
  });

  it('captures only a newly pressed valid button and ignores disconnects', () => {
    const released = { buttons: [{ pressed: false }], axes: [] } as unknown as Gamepad;
    const pressed = {
      buttons: [{ pressed: true }, { pressed: false }],
      axes: [],
    } as unknown as Gamepad;
    expect(capturePressedButton([pressed], [released])).toEqual({ gamepad: 0, button: 0 });
    expect(capturePressedButton([], [released])).toBeNull();
    expect(capturePressedButton([released], [pressed])).toBeNull();
  });

  it('renders an accessible live axis visualization with dead-zone context', () => {
    const container = fakeElement('section');
    const diagnostics = mountControllerDiagnostics({
      container,
      navigator: {
        getGamepads: () => [
          {
            id: 'Axis Pad',
            index: 0,
            connected: true,
            mapping: 'standard',
            buttons: [],
            axes: [0.65, -0.1],
            timestamp: 0,
          } as unknown as Gamepad,
        ],
      },
      isSecureContext: true,
      deadZone: 0.2,
      pollIntervalMs: 0,
    });
    expect(container.textContent).toContain('Live axis visualization');
    expect(container.textContent).toContain('Axis 0: 0.65');
    expect(container.textContent).toContain('dead zone ±0.20');
    diagnostics.destroy();
  });
});

type FakeElement = HTMLElement & { children: FakeElement[]; attributes: Record<string, string> };

function fakeElement(tagName: string, ownerDocument = fakeDocument()): FakeElement {
  const element = {
    tagName: tagName.toUpperCase(),
    children: [],
    attributes: {},
    ownerDocument,
    textContent: '',
    append(...items: FakeElement[]) {
      this.children.push(...items);
      this.textContent = this.children.map((child) => child.textContent).join('');
    },
    replaceChildren(...items: FakeElement[]) {
      this.children = [];
      this.textContent = '';
      if (items.length) this.append(...items);
    },
    setAttribute(name: string, value: string) {
      this.attributes[name] = value;
    },
    querySelector(selector: string): FakeElement | null {
      if (selector.startsWith('['))
        return this.attributes.role
          ? this
          : (this.children.find((child) => child.attributes.role) ?? null);
      return this.tagName === selector.toUpperCase()
        ? this
        : (this.children.find((child) => child.tagName === selector.toUpperCase()) ?? null);
    },
  } as unknown as FakeElement;
  return element;
}

function fakeDocument(): Document {
  const document = { createElement: (tag: string) => fakeElement(tag, document) };
  return document as unknown as Document;
}
