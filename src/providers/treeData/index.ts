import { commands, window, ExtensionContext } from 'vscode';

import { AccountsTreeDataProvider } from './AccountsTreeDataProvider';
import { DocsTreeDataProvider } from './DocsTreeDataProvider';
import { EVENTS, PROVIDERS } from '../../lib/constants';

export const registerProviders = (context: ExtensionContext) => {
  const accountsTreeDataProvider = new AccountsTreeDataProvider();
  const docsTreeDataProvider = new DocsTreeDataProvider();

  window.registerTreeDataProvider(
    PROVIDERS.TREE_DATA.ACCOUNTS,
    accountsTreeDataProvider
  );
  window.registerTreeDataProvider(
    PROVIDERS.TREE_DATA.HELP_AND_FEEDBACK,
    docsTreeDataProvider
  );

  context.subscriptions.push(
    commands.registerCommand(EVENTS.ACCOUNT.REFRESH, () => {
      console.log(EVENTS.ACCOUNT.REFRESH);
      accountsTreeDataProvider.refresh();
    })
  );
};
