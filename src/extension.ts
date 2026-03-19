// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { execFile } from 'child_process';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	const soundFiles = {
		dotdotdot: 'dotdotdot.mp3',
		e: 'e.mp3',
		err: 'err.mp3',
		question_mark: 'question_mark.mp3',
	};

	const playSound = (fileName: string) => {
		const mp3Path = vscode.Uri.joinPath(context.extensionUri, 'src', 'sfx', fileName).fsPath;
		const platform = process.platform;
		if (platform === 'win32') {
			const script = `Add-Type -AssemblyName PresentationCore; $player = New-Object System.Windows.Media.MediaPlayer; $player.Open([Uri] '${mp3Path}'); $player.Play(); Start-Sleep -Milliseconds 800; $player.Close();`;
			execFile('powershell', ['-NoProfile', '-Command', script], (err) => {
				if (err) {
					console.error('playSound failed', err);
				}
			});
		} else if (platform === 'darwin') {
			execFile('afplay', [mp3Path], (err) => {
				if (err) {
					console.error('playSound failed', err);
				}
			});
		} else {
			// linux: try mpg123, then ffplay as fallback
			const tryCmds = [
				{ cmd: 'mpg123', args: [mp3Path] },
				{ cmd: 'ffplay', args: ['-nodisp', '-autoexit', mp3Path] },
			];
			let idx = 0;
			const tryNext = () => {
				if (idx >= tryCmds.length) {
					console.error('playSound: no suitable audio player found');
					return;
				}
				const c = tryCmds[idx++];
				execFile(c.cmd, c.args, (err) => {
					if (err) {
						tryNext();
					}
				});
			};
			tryNext();
		}
	};

	const textChangeDisposable = vscode.workspace.onDidChangeTextDocument((event) => {
		for (const change of event.contentChanges) {
			if (!change.text) {
				continue;
			}

			const inserted = change.text;
			const document = event.document;
			const fullText = document.getText();
			const textBefore = document.getText(new vscode.Range(new vscode.Position(0, 0), change.range.start));

			const isDotDotDot = inserted === '...' || (inserted === '.' && textBefore.endsWith('..'));

			
			if (isDotDotDot) {
				console.log("[Will-Wood-VScode] ... detected")
				playSound(soundFiles.dotdotdot);
				continue;
			}

			if (inserted === 'e') {
				console.log("[Will-Wood-VScode] e detected")
				playSound(soundFiles.e);
				continue;
			}

			if (inserted === '?') {
				console.log("[Will-Wood-VScode] ? detected")
				playSound(soundFiles.question_mark);
				continue;
			}

			if (inserted === 'r' && textBefore.endsWith('er')) {
				console.log("[Will-Wood-VScode] err detected")
				playSound(soundFiles.err);
			}
		}
	});

	context.subscriptions.push(textChangeDisposable);

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json
	const disposable = vscode.commands.registerCommand('will-wood-vscode.helloWorld', () => {
		// The code you place here will be executed every time your command is executed
		// Display a message box to the user
		vscode.window.showInformationMessage('Hello World from Will-Wood-VScode!');
	});

	context.subscriptions.push(disposable);
}

// This method is called when your extension is deactivated
export function deactivate() {}
