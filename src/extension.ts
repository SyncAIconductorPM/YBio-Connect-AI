/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */

import * as vscode from 'vscode';
import * as path from 'path';

export function activate(context: vscode.ExtensionContext) {
  console.log('Connect AI Extension is now active!');

  const provider = new ConnectAiViewProvider(context.extensionUri);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      ConnectAiViewProvider.viewType,
      provider
    )
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('connectAi.openDashboard', () => {
      // Logic to open a full webview panel if needed
      vscode.window.showInformationMessage('Opening Connect AI Dashboard...');
    })
  );
}

class ConnectAiViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'connectAi.dashboardView';

  constructor(private readonly _extensionUri: vscode.Uri) {}

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ) {
    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this._extensionUri]
    };

    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

    webviewView.webview.onDidReceiveMessage(data => {
      switch (data.type) {
        case 'onInfo': {
          vscode.window.showInformationMessage(data.value);
          break;
        }
        case 'onError': {
          vscode.window.showErrorMessage(data.value);
          break;
        }
      }
    });
  }

  private _getHtmlForWebview(webview: vscode.Webview) {
    // In a real implementation, we would point to the built Next.js app
    // For now, we provide a placeholder that points to the local dev server
    // or a static bridge.
    return `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Connect AI</title>
        <style>
          body, html { margin: 0; padding: 0; height: 100%; width: 100%; overflow: hidden; }
          iframe { border: none; width: 100%; height: 100%; }
        </style>
      </head>
      <body>
        <!-- Pointing to the local dev server for development -->
        <iframe src="http://localhost:3001/agent"></iframe>
      </body>
      </html>`;
  }
}

export function deactivate() {}
