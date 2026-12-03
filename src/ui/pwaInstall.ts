interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface PwaInstallOptions {
  container: HTMLElement;
  window?: Window;
}
export interface PwaInstallHandle {
  destroy(): void;
}

export function installPromptMessage(available: boolean): string {
  return available
    ? 'Install this game as an app.'
    : 'The browser prompt is unavailable; use the browser menu to install or add this game to your home screen.';
}

export function mountPwaInstallPrompt(options: PwaInstallOptions): PwaInstallHandle {
  const window = options.window ?? globalThis.window;
  const document = options.container.ownerDocument;
  let deferred: InstallPromptEvent | undefined;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Install game';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.hidden = true;
  options.container.replaceChildren(button, status);
  const onBeforeInstall = (event: Event): void => {
    event.preventDefault();
    deferred = event as InstallPromptEvent;
    status.hidden = false;
    status.textContent = installPromptMessage(true);
  };
  const onClick = async (): Promise<void> => {
    if (!deferred) {
      if (!status.hidden) {
        status.hidden = true;
        return;
      }
      status.hidden = false;
      status.textContent = installPromptMessage(false);
      return;
    }
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      status.hidden = false;
      status.textContent =
        choice.outcome === 'accepted' ? 'Installation started.' : 'Installation was dismissed.';
    } catch {
      status.hidden = false;
      status.textContent =
        'The installation prompt could not be opened. Use the browser menu instead.';
    }
    deferred = undefined;
  };
  window?.addEventListener('beforeinstallprompt', onBeforeInstall);
  button.addEventListener('click', () => void onClick());
  return {
    destroy: () => {
      window?.removeEventListener('beforeinstallprompt', onBeforeInstall);
      options.container.replaceChildren();
    },
  };
}
