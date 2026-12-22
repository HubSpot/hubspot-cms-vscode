import { commands, ExtensionContext } from 'vscode';
import { watch, FSWatcher, existsSync } from 'fs';
import * as path from 'path';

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
let hsSettingsDirWatcher: FSWatcher | null;

function setupHsSettingsWatcher(settingsPath: string, rootPath: string) {
  if (hsSettingsWatcher) {
    return;
  }
  console.log(`watching: ${settingsPath}`);
  hsSettingsWatcher = watch(
    settingsPath,
    (eventType: 'change' | 'rename') => {
      if (eventType === 'change') {
        console.log(`${settingsPath} changed`);
        loadHubSpotConfigFile(rootPath);
        commands.executeCommand(EVENTS.ACCOUNT.REFRESH);
        updateStatusBarItems();
      } else if (eventType === 'rename') {
        console.log(`${settingsPath} renamed/deleted`);
        loadHubSpotConfigFile(rootPath);
        commands.executeCommand(EVENTS.ACCOUNT.REFRESH);
        updateStatusBarItems();
        hsSettingsWatcher && hsSettingsWatcher.close();
        hsSettingsWatcher = null;
        watchHsSettingsDir(settingsPath, rootPath);
      }
    }
  );
}

function watchHsSettingsDir(settingsPath: string, rootPath: string) {
  if (hsSettingsDirWatcher) {
    return;
  }
  const dir = path.dirname(settingsPath);
  if (!existsSync(dir)) {
    return;
  }
  console.log(`watching dir for settings recreation: ${dir}`);
  hsSettingsDirWatcher = watch(dir, () => {
    if (existsSync(settingsPath)) {
      console.log(`${settingsPath} recreated`);
      hsSettingsDirWatcher && hsSettingsDirWatcher.close();
      hsSettingsDirWatcher = null;
      loadHubSpotConfigFile(rootPath);
      commands.executeCommand(EVENTS.ACCOUNT.REFRESH);
      updateStatusBarItems();
      setupHsSettingsWatcher(settingsPath, rootPath);
    }
  });
}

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

        if (!hsSettingsWatcher && !hsSettingsDirWatcher) {
          const hsSettingsPath = getHsSettingsFilePath();
          if (hsSettingsPath) {
            setupHsSettingsWatcher(hsSettingsPath, rootPath);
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
