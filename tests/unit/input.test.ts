import { describe, expect, it } from 'vitest';
import { InputManager } from '../../src/core/input/InputManager';
import { gameConfig } from '../../src/game/config';

describe('InputManager', () => {
  it('uses the typed canonical game configuration for default bindings', () => {
    expect(gameConfig.inputBindings.confirm).toEqual({ keys: ['Enter', 'Space'], buttons: [0] });
    expect(gameConfig.inputBindings.right.buttons).toEqual([15]);
  });

  it('tracks semantic key transitions and clears held state on blur', () => {
    const input = new InputManager({ jump: { keys: ['Space'], buttons: [0] } });
    input.setKey('Space', true);
    input.update([]);
    expect(input.action('jump')).toEqual({ held: true, pressed: true, released: false });
    input.update([]);
    expect(input.action('jump')).toEqual({ held: true, pressed: false, released: false });
    input.clear();
    expect(input.action('jump')).toEqual({ held: false, pressed: false, released: true });
    input.update([]);
    expect(input.action('jump')).toEqual({ held: false, pressed: false, released: false });
  });

  it('immediately exposes a release transition when input is cleared', () => {
    const input = new InputManager({ jump: { keys: ['Space'], buttons: [0] } });
    input.setKey('Space', true);
    input.update([]);
    input.clear();
    expect(input.action('jump')).toEqual({ held: false, pressed: false, released: true });
    input.update([]);
    expect(input.action('jump')).toEqual({ held: false, pressed: false, released: false });
  });

  it('provides standard gamepad start, select, shoulder, and trigger actions', () => {
    expect(gameConfig.inputBindings.start.buttons).toEqual([9]);
    expect(gameConfig.inputBindings.select.buttons).toEqual([8]);
    expect(gameConfig.inputBindings.leftShoulder.buttons).toEqual([4]);
    expect(gameConfig.inputBindings.rightShoulder.buttons).toEqual([5]);
    expect(gameConfig.inputBindings.leftTrigger.buttons).toEqual([6]);
    expect(gameConfig.inputBindings.rightTrigger.buttons).toEqual([7]);
  });

  it('reads gamepad buttons and remaps them', () => {
    const input = new InputManager({ jump: { keys: [], buttons: [0] } });
    const pad = { buttons: [{ pressed: true }, { pressed: false }], axes: [0.1, -0.8] } as Gamepad;
    input.update([pad]);
    expect(input.action('jump').pressed).toBe(true);
    expect(input.axis(0)).toBe(0);
    expect(input.axis(1)).toBe(-0.8);
    input.remap('jump', { keys: [], buttons: [1] });
    input.update([pad]);
    expect(input.action('jump').released).toBe(true);
    input.update([]);
    expect(input.axis(1)).toBe(0);
  });

  it('exposes semantic movement and aiming vectors with dead zones and digital controls', () => {
    const input = new InputManager(gameConfig.inputBindings);
    input.setKey('ArrowRight', true);
    input.update([
      { connected: true, axes: [0.1, -0.5, 0.7, -0.8], buttons: [] } as unknown as Gamepad,
    ]);
    expect(input.vector('move')).toEqual({ x: 1, y: -0.5 });
    expect(input.vector('aim')).toEqual({ x: 0.7, y: -0.8 });
    input.clear();
    expect(input.vector('move')).toEqual({ x: 0, y: 0 });
    expect(input.vector('aim')).toEqual({ x: 0, y: 0 });
  });

  it('exports safe bindings and ignores invalid persisted mappings', () => {
    const input = new InputManager({ jump: { keys: ['Space'], buttons: [0] } });
    input.setBindings({
      jump: { keys: ['KeyJ'], buttons: [2] },
      broken: { keys: [], buttons: [-1, 99] },
    });
    expect(input.bindings()).toEqual({ jump: { keys: ['KeyJ'], buttons: [2] } });
    input.setBindings({ jump: { keys: [], buttons: [1] } });
    expect(input.bindings().jump.buttons).toEqual([1]);
  });

  it('releases a held action when its gamepad disconnects', () => {
    const input = new InputManager({ fire: { keys: [], buttons: [0] } });
    const held = { connected: true, buttons: [{ pressed: true }], axes: [] } as unknown as Gamepad;
    const disconnected = {
      connected: false,
      buttons: [{ pressed: true }],
      axes: [],
    } as unknown as Gamepad;
    input.update([held]);
    expect(input.action('fire').held).toBe(true);
    input.update([disconnected]);
    expect(input.action('fire')).toEqual({ held: false, pressed: false, released: true });
  });

  it('ignores explicitly disconnected pads for axes and actions', () => {
    const input = new InputManager({ fire: { keys: [], buttons: [0] } });
    const disconnected = {
      connected: false,
      buttons: [{ pressed: true }],
      axes: [1, -1],
    } as unknown as Gamepad;
    input.update([disconnected]);
    expect(input.action('fire').held).toBe(false);
    expect(input.axis(0)).toBe(0);
  });

  it('ignores malformed persisted binding payloads without throwing', () => {
    const input = new InputManager({ fire: { keys: [], buttons: [0] } });
    expect(() => input.setBindings(null as unknown as Record<string, never>)).not.toThrow();
    expect(() =>
      input.setBindings({ fire: null } as unknown as Record<string, never>),
    ).not.toThrow();
    expect(input.bindings().fire.buttons).toEqual([0]);
  });

  it('accepts virtual touch actions through the same semantic state', () => {
    const input = new InputManager({ right: { keys: [], buttons: [] } });
    input.setTouch('right', true);
    input.update([]);
    expect(input.action('right')).toEqual({ held: true, pressed: true, released: false });
    input.setTouch('right', false);
    input.update([]);
    expect(input.action('right').released).toBe(true);
  });

  it('reports only connected controller identity and mapping', () => {
    const input = new InputManager({});
    expect(
      input.connectedControllers([
        { index: 2, id: 'Pad', mapping: 'standard', connected: true } as Gamepad,
        { index: 3, id: 'Gone', mapping: '', connected: false } as Gamepad,
        null,
      ]),
    ).toEqual([{ index: 2, id: 'Pad', mapping: 'standard' }]);
  });
});
