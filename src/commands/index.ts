import { ExtensionContext } from 'vscode';

import { registerCommands as registerAccountCommands } from './account';
import { registerCommands as registerAuthCommands } from './auth';
import { registerCommands as registerConfigCommands } from './config';
import { registerCommands as registerTerminalCommands } from './terminal';

export const registerCommands = (
  context: ExtensionContext,
  rootPath: string | undefined
) => {
  if (rootPath) {
    registerAuthCommands(context, rootPath);
  }
  registerAccountCommands(context);
  registerConfigCommands(context);
  registerTerminalCommands(context);
};
