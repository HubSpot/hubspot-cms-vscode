import { ExtensionContext } from 'vscode';

import { registerEvents as registerConfigEvents } from './config';

export const registerEvents = (context: ExtensionContext) => {
  registerConfigEvents(context);
};
