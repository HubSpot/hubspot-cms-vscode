import * as vscode from 'vscode';
import * as path from 'path';

async function findFilesRelativeTo(currentFileDir: string) {
  const workspaceFolders = vscode.workspace.workspaceFolders;
  const workspaceRoot = workspaceFolders?.[0]?.uri.fsPath ?? currentFileDir;
  const pattern = new vscode.RelativePattern(workspaceRoot, '**/*');
  const files = await vscode.workspace.findFiles(pattern);
  return files.map((file) => {
    const rel = path.relative(currentFileDir, file.fsPath);
    return rel.startsWith('..') ? rel : `./${rel}`;
  });
}

const shouldProvideCompletion = (linePrefix: string) => {
  return /((?:include)|(?:import)|(?:extends)|(?:path=))\s*?(?:'|")$/.test(
    linePrefix
  );
};

const checkIfClosingQuoteExists = (
  lineSuffix: string,
  triggerCharacter?: string
) => {
  return triggerCharacter && !lineSuffix.startsWith(triggerCharacter);
};

const getCompletionItems = (
  currentFileDir: string,
  lineSuffix: string,
  triggerCharacter?: string
) => {
  return findFilesRelativeTo(currentFileDir).then((files) => {
    return files.map((file) => {
      const item = new vscode.CompletionItem(
        file,
        vscode.CompletionItemKind.File
      );
      if (checkIfClosingQuoteExists(lineSuffix, triggerCharacter)) {
        item.insertText = `${file}${triggerCharacter} `;
      }
      return item;
    });
  });
};

export class FileCompletionProvider implements vscode.CompletionItemProvider<vscode.CompletionItem> {
  provideCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
    token: vscode.CancellationToken,
    { triggerCharacter }: vscode.CompletionContext
  ) {
    const linePrefix = document.getText(
      new vscode.Range(position.line, 0, position.line, position.character)
    );

    if (!shouldProvideCompletion(linePrefix)) {
      return [];
    }

    const lineSuffix = document.getText(
      new vscode.Range(position.line, position.character, position.line, 999)
    );

    const currentFileDir = path.dirname(document.uri.fsPath);

    return getCompletionItems(currentFileDir, lineSuffix, triggerCharacter);
  }
}
