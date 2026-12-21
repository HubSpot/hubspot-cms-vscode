import { commands, ExtensionContext } from 'vscode';
import { watch, FSWatcher } from 'fs';

import { updateStatusBarItems } from '../features/statusBar';
import { EVENTS } from '../lib/constants';
import {
  getUpdateLintingOnConfigChange,
  setLintingEnabledState,
} from '../features/hublLinting';
import { loadHubSpotConfigFile, getHsSettingsFilePath } from '../lib/config';

let configFoundAndLoaded = false;
let hubspotConfigWatcher: FSWatcher | null;
let hsSettingsWatcher: FSWatcher | null;

export const registerEvents = (context: ExtensionContext) => {
  context.subscriptions.push(
    commands.registerCommand(
      EVENTS.CONFIG.ON_CONFIG_FOUND,
      (rootPath, configPath) => {
        if (!configFoundAndLoaded) {
          configFoundAndLoaded = true;
          console.log(EVENTS.CONFIG.ON_CONFIG_FOUND);
          setLintingEnabledState();
          context.subscriptions.push(getUpdateLintingOnConfigChange());
          updateStatusBarItems();
        }

        if (!hubspotConfigWatcher) {
          console.log(`watching: ${configPath}`);
          hubspotConfigWatcher = watch(
            configPath,
            async (eventType: 'change' | 'rename') => {
              if (eventType === 'change') {
                console.log(`${configPath} changed`);
                loadHubSpotConfigFile(rootPath);
              } else if (eventType === 'rename') {
                console.log(`${configPath} renamed/deleted`);
                loadHubSpotConfigFile(rootPath);
                hubspotConfigWatcher && hubspotConfigWatcher.close();
                hubspotConfigWatcher = null;
                console.log(`stopped watching ${configPath}`);
              }
            }
          );
        }

        if (!hsSettingsWatcher) {
          const hsSettingsPath = getHsSettingsFilePath();
          if (hsSettingsPath) {
            console.log(`watching: ${hsSettingsPath}`);
            hsSettingsWatcher = watch(
              hsSettingsPath,
              async (eventType: 'change' | 'rename') => {
                if (eventType === 'change') {
                  console.log(`${hsSettingsPath} changed`);
                  loadHubSpotConfigFile(rootPath);
                  commands.executeCommand(EVENTS.ACCOUNT.REFRESH);
                  updateStatusBarItems();
                } else if (eventType === 'rename') {
                  console.log(`${hsSettingsPath} renamed/deleted`);
                  loadHubSpotConfigFile(rootPath);
                  hsSettingsWatcher && hsSettingsWatcher.close();
                  hsSettingsWatcher = null;
                  console.log(`stopped watching ${hsSettingsPath}`);
                }
              }
            );
          }
        }
      }
    )
  );
  context.subscriptions.push(
    commands.registerCommand(EVENTS.CONFIG.ON_CONFIG_UPDATED, () => {
      console.log(EVENTS.CONFIG.ON_CONFIG_UPDATED);
      commands.executeCommand(EVENTS.ACCOUNT.REFRESH);
      updateStatusBarItems();
    })
  );
};
