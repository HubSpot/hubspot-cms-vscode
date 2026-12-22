import {
  Event,
  EventEmitter,
  ThemeIcon,
  TreeDataProvider,
  TreeItem,
  TreeItemCollapsibleState,
} from 'vscode';
import {
  getConfig,
  getLinkedOrAllConfigAccounts,
  getConfigDefaultAccountIfExists,
} from '@hubspot/local-dev-lib/config';
import { ENVIRONMENTS } from '@hubspot/local-dev-lib/constants/environments';
import { HubSpotConfig } from '@hubspot/local-dev-lib/types/Config';
import { HubSpotConfigAccount } from '@hubspot/local-dev-lib/types/Accounts';
import { HUBSPOT_ACCOUNT_TYPES } from '@hubspot/local-dev-lib/constants/config';
import {
  getDisplayedHubSpotPortalInfo,
  getHsSettingsFilePath,
} from '../../lib/config';
import { getRootPath } from '../../lib/helpers';

const isDefaultAccount = (
  account: HubSpotConfigAccount,
  config: HubSpotConfig | null
) => {
  if (!config) {
    return false;
  }
  const defaultAccount = getConfigDefaultAccountIfExists();
  return (
    account.accountId === defaultAccount?.accountId ||
    account.name === defaultAccount?.name
  );
};

const getAccountIdentifiers = (account: HubSpotConfigAccount) => {
  let accountIdentifiers = '';

  if (account.env === ENVIRONMENTS.QA) {
    accountIdentifiers = '[QA]';
  }

  return accountIdentifiers;
};

export class AccountsTreeDataProvider implements TreeDataProvider<HubSpotConfigAccount> {
  private config: HubSpotConfig | null;
  private hasAnyQAAccounts: boolean;
  constructor() {
    this.config = getConfig();
    this.hasAnyQAAccounts = false;
  }

  _onDidChangeTreeData: EventEmitter<undefined> = new EventEmitter<undefined>();
  onDidChangeTreeData: Event<undefined> = this._onDidChangeTreeData.event;

  refresh(): void {
    console.log('AccountsProvider:refresh');
    this._onDidChangeTreeData.fire(undefined);
  }

  getTreeItem(account: HubSpotConfigAccount): TreeItem {
    const identifiers = getAccountIdentifiers(account);
    const name = `${getDisplayedHubSpotPortalInfo(account)} ${identifiers}`;
    return new AccountTreeDataItem(
      name,
      account,
      {
        isDefault: isDefaultAccount(account, this.config) ?? false,
        hasAnyQAAccounts: this.hasAnyQAAccounts,
      },
      TreeItemCollapsibleState.None
    );
  }

  getSettingsDescription(): string | undefined {
    const rootPath = getRootPath();
    if (rootPath) {
      process.env.INIT_CWD = rootPath;
    }
    return getHsSettingsFilePath()
      ? 'filtered by .hs/settings.json'
      : undefined;
  }

  getChildren(): Thenable<HubSpotConfigAccount[] | undefined> {
    console.log('AccountsProvider:getChildren');
    this.config = getConfig();
    const rootPath = getRootPath();
    if (rootPath) {
      process.env.INIT_CWD = rootPath;
    }
    const accounts = getLinkedOrAllConfigAccounts();

    if (accounts) {
      this.hasAnyQAAccounts = accounts.some(
        (account) => account.env === ENVIRONMENTS.QA
      );

      return Promise.resolve(accounts);
    }

    this.hasAnyQAAccounts = false;
    return Promise.resolve([]);
  }
}

export class AccountTreeDataItem extends TreeItem {
  constructor(
    public readonly name: string,
    public readonly portalData: HubSpotConfigAccount,
    public readonly options: { isDefault: boolean; hasAnyQAAccounts: boolean },
    public readonly collapsibleState: TreeItemCollapsibleState
  ) {
    super(name, collapsibleState);

    this.contextValue = 'accountTreeItem';
    this.iconPath = new ThemeIcon(options.isDefault ? 'star-full' : 'account');
    this.tooltip = `${options.isDefault ? '* Default Account\n' : ''}${
      portalData.name ? `Name: ${portalData.name}\n` : ''
    }ID: ${portalData.accountId}\n${
      options.hasAnyQAAccounts ? `Environment: ${portalData.env}\n` : ''
    }${
      portalData.accountType !== HUBSPOT_ACCOUNT_TYPES.STANDARD
        ? `Account Type: ${portalData.accountType}\n`
        : ''
    }${
      portalData.parentAccountId
        ? `Parent Account ID: ${portalData.parentAccountId}`
        : ''
    }`;
  }
}
