import Phaser from 'phaser';
import { gameConfig, isPauseKey } from '../config';
import { InputManager } from '../../core/input/InputManager';
import { GameSession } from '../../core/session/GameSession';
import { GameStorage } from '../../core/storage/GameStorage';

export class StarterScene extends Phaser.Scene {
  public readonly session: GameSession;
  private statusText?: Phaser.GameObjects.Text;
  private player?: Phaser.GameObjects.Arc;
  private unsubscribeRestart?: () => void;
  public readonly inputManager = new InputManager(gameConfig.inputBindings);

  public constructor(session?: GameSession) {
    super('starter');
    this.session = session ?? new GameSession(new GameStorage('ai-game-starter'));
  }

  public create(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(gameConfig.theme.background);

    this.add
      .text(width / 2, height * 0.32, gameConfig.name, {
        color: gameConfig.theme.text,
        fontFamily: 'system-ui, sans-serif',
        fontSize: '32px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.statusText = this.add
      .text(width / 2, height * 0.49, 'Your game starts here.', {
        color: gameConfig.theme.accent,
        fontFamily: 'system-ui, sans-serif',
        fontSize: '22px',
      })
      .setOrigin(0.5);

    this.player = this.add.circle(width / 2, height * 0.62, 18, 0xfbbf24);
    this.add
      .text(width / 2, height * 0.82, 'Move with Arrow keys / WASD or a gamepad stick', {
        color: '#94a3b8',
        fontFamily: 'system-ui, sans-serif',
        fontSize: '16px',
      })
      .setOrigin(0.5);

    if (import.meta.env.DEV) {
      window.__AI_GAME_STATE__ = () => ({ x: this.player?.x ?? 0, y: this.player?.y ?? 0 });
    }

    this.add
      .text(width / 2, height * 0.68, 'Press any key or tap to begin', {
        color: '#94a3b8',
        fontFamily: 'system-ui, sans-serif',
        fontSize: '16px',
      })
      .setOrigin(0.5);

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      if (!isPauseKey(event.code)) this.handleStart();
    });
    this.input.on('pointerdown', this.handleStart, this);
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      if (event.code === 'KeyP') {
        this.inputManager.setKey(event.code, false);
        this.togglePause();
      } else {
        this.inputManager.setKey(event.code, true);
      }
    });
    this.input.keyboard?.on('keyup', (event: KeyboardEvent) =>
      this.inputManager.setKey(event.code, false),
    );
    window.addEventListener('blur', this.clearInput);
    document.addEventListener('visibilitychange', this.clearInput);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
    this.unsubscribeRestart = this.session.onRestart(() => this.resetPlayerPosition());
  }

  public update(): void {
    if (document.hidden || !document.hasFocus()) {
      this.inputManager.clear();
      return;
    }
    let gamepads: readonly (Gamepad | null)[] = [];
    try {
      gamepads = navigator.getGamepads?.() ?? [];
    } catch {
      // Insecure contexts or browser permissions can block the Gamepad API.
    }
    this.inputManager.update(gamepads);
    if (this.inputManager.action('pause').pressed) {
      if (this.session.state === 'playing') this.session.pause();
      else if (this.session.state === 'paused') this.session.resume();
      this.syncStatus();
    }
    if (this.inputManager.action('confirm').pressed) this.handleStart();
    if (this.session.state !== 'playing') return;
    const speed = 220;
    const delta = this.game.loop.delta / 1000;
    const horizontal =
      Number(this.inputManager.action('right').held) -
      Number(this.inputManager.action('left').held);
    const vertical =
      Number(this.inputManager.action('down').held) - Number(this.inputManager.action('up').held);
    if (this.player) {
      this.player.x = Phaser.Math.Clamp(
        this.player.x + horizontal * speed * delta,
        20,
        this.scale.width - 20,
      );
      this.player.y = Phaser.Math.Clamp(
        this.player.y + vertical * speed * delta,
        20,
        this.scale.height - 20,
      );
      this.player.x = Phaser.Math.Clamp(
        this.player.x + this.inputManager.axis(0) * speed * delta,
        20,
        this.scale.width - 20,
      );
      this.player.y = Phaser.Math.Clamp(
        this.player.y + this.inputManager.axis(1) * speed * delta,
        20,
        this.scale.height - 20,
      );
    }
  }

  private handleShutdown(): void {
    this.unsubscribeRestart?.();
    this.unsubscribeRestart = undefined;
    window.removeEventListener('blur', this.clearInput);
    document.removeEventListener('visibilitychange', this.clearInput);
    this.inputManager.clear();
    if (import.meta.env.DEV) delete window.__AI_GAME_STATE__;
  }

  private resetPlayerPosition(): void {
    if (!this.player) return;
    this.player.setPosition(this.scale.width / 2, this.scale.height * 0.62);
  }

  private readonly clearInput = (): void => {
    this.inputManager.clear();
    if (this.session.pause()) this.syncStatus();
  };

  private togglePause(): void {
    if (this.session.state === 'playing') this.session.pause();
    else if (this.session.state === 'paused') this.session.resume();
    this.syncStatus();
  }

  private handleStart(): void {
    if (this.session.state === 'title') this.session.start();
    this.syncStatus();
  }

  public syncStatus(): void {
    const labels = {
      title: 'Press Start to begin',
      playing: 'Ready for your first scene!',
      paused: 'Paused — press Pause or Resume to continue',
      'game-over': 'Game over — restart to try again',
      victory: 'Victory — restart to play again',
    };
    this.statusText?.setText(labels[this.session.state]);
  }
}
