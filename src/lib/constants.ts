export const VSCODE_SEVERITY = {
  DISABLED: 'Information',
  SYNTAX_ERROR: 'Error',
  UNKNOWN: 'Error',
  BAD_URL: 'Warning',
  EXCEPTION: 'Error',
  MISSING: 'Warning',
  OTHER: 'Information',
} as const;

export const EXTENSION_CONFIG_NAME = 'hubspot';
export const HUBL_HTML_ID = 'html-hubl';
export const HUBL_CSS_ID = 'css-hubl';

export const EXTENSION_CONFIG_KEYS = {
  BETA: 'beta',
  HUBL_LINTING: 'hublLinting',
  NEVER_USE_HUBL: 'neverUseHubl',
  DEFAULT_MODULE_CONTENT_TYPES: 'defaultModuleContentTypes',
};

export const GLOBAL_STATE_KEYS = {
  HAS_SEEN_LINTING_MESSAGE: 'HS_HAS_SEEN_LINTING_MESSAGE',
  HAS_SEEN_TELEMETRY_MESSAGE: 'HS_HAS_SEEN_TELEMETRY_MESSAGE',
};

// Constants that are used to register user-facing commands with VS Code (configured in package.json)
export const COMMANDS = {
  ACCOUNT: {
    AUTHORIZE: 'hubspot.account.onClickAuthorize',
    OPEN_DESIGN_MANAGER: 'hubspot.account.openDesignManager',
    VIEW_PERSONAL_ACCESS_KEY: 'hubspot.account.viewPersonalAccessKey',
  },
  CONFIG: {
    DELETE_ACCOUNT: 'hubspot.config.deleteAccount',
    RENAME_ACCOUNT: 'hubspot.config.renameAccount',
    SELECT_DEFAULT_ACCOUNT: 'hubspot.config.selectDefaultAccount',
    SET_DEFAULT_ACCOUNT: 'hubspot.config.setDefaultAccount',
  },
  HUBSPOT_CLI: {
    INSTALL: 'hubspot.hs.install',
    UPDATE: 'hubspot.hs.update',
  },
};

// Constants that are used to register internal events with VS Code (not configured in package.json)
export const EVENTS = {
  ACCOUNT: {
    REFRESH: 'hubspot.accounts.refresh',
  },
  CONFIG: {
    ON_CONFIG_FOUND: 'hubspot.auth.onConfigFound',
    ON_CONFIG_UPDATED: 'hubspot.auth.onConfigUpdated',
  },
};

export const PROVIDERS = {
  TREE_DATA: {
    ACCOUNTS: 'hubspot.treedata.accounts',
    HELP_AND_FEEDBACK: 'hubspot.treedata.helpAndFeedback',
  },
};

export const INTERVALS = {
  POLLING: {
    SLOW: 60000,
    FAST: 2500,
  },
  DEBOUNCE: 250,
};

export const TRACKED_EVENTS = {
  ACTIVATE: 'activated',
  AUTH_INITIALIZE_CONFIG: 'authInitializedConfig',
  AUTH_UPDATE_CONFIG: 'authUpdatedConfig',
  AUTHORIZE_ACCOUNT_CLICKED: 'authorizeAccountClicked',
  DELETE_ACCOUNT: 'accountDeleted',
  LINTING_ENABLED: 'lintingEnabled',
  LINTING_DISABLED: 'lintingDisabled',
  RENAME_ACCOUNT: 'accountRenamed',
  RENAME_ACCOUNT_ERROR: 'accountRenameError',
  SELECT_DEFAULT_ACCOUNT: 'selectedDefaultAccount',
  SET_DEFAULT_ACCOUNT: 'setDefaultAccountClicked',
  UPDATE_DEFAULT_ACCOUNT: 'defaultAccountUpdated',
  AUTO_DETECT: {
    DETECTED: 'hublDetected',
    YES: 'useHubl',
    NO: 'doNotUseHubl',
    NEVER: 'neverUseHubl',
  },
};

export const IDE_NAMES = {
  CURSOR: 'cursor',
  VSCODE: 'vscode',
} as const;
