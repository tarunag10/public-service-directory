// Shared jsdom loader for the directory UI tests. Mirrors the setup used by
// test/app.test.js but allows injecting clipboard, storage and URL behaviour.

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const appUrl = pathToFileURL(resolve(root, 'src/app.js')).href;

let importSequence = 0;

export async function loadApp(options = {}) {
  const dom = new JSDOM(html, {
    url: options.url ?? 'https://directory.test/',
    pretendToBeVisual: true
  });
  const { window } = dom;
  const copied = [];
  const printed = [];
  const blobs = [];
  const anchorClicks = [];
  const revoked = [];
  const execCommands = [];
  const prefersDark = options.prefersDark ?? false;

  window.matchMedia = () => ({
    matches: prefersDark,
    addEventListener() {},
    removeEventListener() {}
  });

  const clipboardMode = options.clipboard ?? 'ok';
  if (clipboardMode === 'ok') {
    Object.defineProperty(window.navigator, 'clipboard', {
      value: {
        writeText: async (value) => {
          copied.push(value);
        }
      },
      configurable: true
    });
  } else if (clipboardMode === 'reject') {
    Object.defineProperty(window.navigator, 'clipboard', {
      value: {
        writeText: async (value) => {
          throw new Error('clipboard permission denied');
        }
      },
      configurable: true
    });
  } else {
    Object.defineProperty(window.navigator, 'clipboard', { value: undefined, configurable: true });
  }

  window.document.execCommand = (command) => {
    execCommands.push(command);
    return options.execCommand ?? false;
  };

  window.print = () => {
    printed.push(true);
  };

  const OriginalBlob = window.Blob;
  window.Blob = class CapturingBlob extends OriginalBlob {
    constructor(parts = [], blobOptions = {}) {
      super(parts, blobOptions);
      blobs.push(parts.map((part) => String(part)).join(''));
    }
  };
  window.URL.createObjectURL = () => 'blob:test-reminder';
  window.URL.revokeObjectURL = (url) => {
    revoked.push(url);
  };
  window.HTMLAnchorElement.prototype.click = function recordClick() {
    anchorClicks.push({ download: this.download, href: this.href, attached: this.isConnected });
  };

  if (options.savedPlans) window.localStorage.setItem('open-access-uk:saved-action-plans', JSON.stringify(options.savedPlans));
  if (options.storedTheme) window.localStorage.setItem('open-access-uk:theme', options.storedTheme);

  if (options.storageBlocked) {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('localStorage blocked');
      },
      configurable: true
    });
  }

  globalThis.window = window;
  globalThis.document = window.document;
  Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });
  globalThis.Blob = window.Blob;
  globalThis.URL = window.URL;

  await import(`${appUrl}?case=${++importSequence}`);

  return { dom, window, document: window.document, copied, printed, blobs, anchorClicks, revoked, execCommands };
}

export function search(app, query, sector) {
  const { document, window } = app;
  const input = document.querySelector('#query');
  const select = document.querySelector('#sector');
  if (query !== undefined) {
    input.value = query;
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
  }
  if (sector !== undefined) {
    select.value = sector;
    select.dispatchEvent(new window.Event('change', { bubbles: true }));
  }
}

export const flush = () => new Promise((resolveTick) => setTimeout(resolveTick, 0));
