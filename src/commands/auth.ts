import { commands, env, ExtensionContext, UIKind, Uri, window } from 'vscode';
import { resolve } from 'path';
const {
  updateConfigWithAccessToken,
  getAccessToken,
} = require('@hubspot/local-dev-lib/personalAccessKey');
import { createEmptyConfigFile } from '@hubspot/local-dev-lib/config';
import { ENVIRONMENTS } from '@hubspot/local-dev-lib/constants/environments';

import { trackEvent } from '../lib/tracking';
import { loadHubSpotConfigFile } from '../lib/config';
import { showAutoDismissedStatusBarMessage } from '../lib/statusBar';
import { COMMANDS, EVENTS, IDE_NAMES, TRACKED_EVENTS } from '../lib/constants';

const isRemoteEnvironment = () => env.uiKind === UIKind.Web || !!env.remoteName;

const handlePakAuth = async (rootPath: string) => {
  await env.openExternal(
    Uri.parse('https://app.hubspot.com/l/personal-access-key')
  );

  const personalAccessKey = await window.showInputBox({
    prompt: 'Paste your HubSpot Personal Access Key',
    ignoreFocusOut: true,
    password: true,
  });
  if (!personalAccessKey) {
    return;
  }

  const nameInput = await window.showInputBox({
    prompt: 'Account name (optional)',
    ignoreFocusOut: true,
  });
  const name = nameInput || undefined;

  let configPath = loadHubSpotConfigFile(rootPath);

  if (configPath) {
    trackEvent(TRACKED_EVENTS.AUTH_UPDATE_CONFIG, { name });
  } else {
    configPath = resolve(rootPath, 'hubspot.config.yml');
    createEmptyConfigFile(false);
    trackEvent(TRACKED_EVENTS.AUTH_INITIALIZE_CONFIG, { name });
  }

  let token: any;
  try {
    token = await getAccessToken(personalAccessKey, ENVIRONMENTS.PROD);
  } catch (err) {
    window.showErrorMessage(`Authentication failed: ${err}`);
    return;
  }

  await updateConfigWithAccessToken(
    token,
    personalAccessKey,
    ENVIRONMENTS.PROD,
    name
  );

  const accountIdentifier = name || token.portalId;

  commands.executeCommand(EVENTS.CONFIG.ON_CONFIG_FOUND, rootPath, configPath);

  showAutoDismissedStatusBarMessage(
    `Successfully added ${accountIdentifier} to the config.`
  );

  window
    .showInformationMessage(
      `Do you want to set ${accountIdentifier} as the default account?`,
      'Yes',
      'No'
    )
    .then(async (answer: string | undefined) => {
      if (answer === 'Yes') {
        trackEvent(TRACKED_EVENTS.SET_DEFAULT_ACCOUNT);
        commands.executeCommand(
          COMMANDS.CONFIG.SET_DEFAULT_ACCOUNT,
          accountIdentifier
        );
      }
    });
};

export const registerCommands = (
  context: ExtensionContext,
  rootPath: string
) => {
  context.subscriptions.push(
    commands.registerCommand(COMMANDS.ACCOUNT.AUTHORIZE, async () => {
      if (isRemoteEnvironment()) {
        await handlePakAuth(rootPath);
        return;
      }

      const ideParam =
        env.appName.toLowerCase() === IDE_NAMES.CURSOR
          ? IDE_NAMES.CURSOR
          : IDE_NAMES.VSCODE;

      const authUrl = `https://app.hubspot.com/l/personal-access-key?vsCodeExtensionRootPath=${rootPath}&source=${ideParam}`;
      const callableUri = await env.asExternalUri(Uri.parse(authUrl));
      await env.openExternal(callableUri);
    })
  );
};
