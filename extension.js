const vscode = require('vscode');

async function fillFunctionArgs() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const position = editor.selection.active;
    const doc = editor.document;
    const lineText = doc.lineAt(position.line).text;

    // Find the opening paren to the left of cursor
    let parenOpen = -1;
    let depth = 0;
    for (let i = position.character - 1; i >= 0; i--) {
        if (lineText[i] === ')') depth++;
        else if (lineText[i] === '(') {
            if (depth === 0) { parenOpen = i; break; }
            depth--;
        }
    }
    if (parenOpen === -1) {
        vscode.window.showWarningMessage('Place cursor inside ( ) first');
        return;
    }

    // Find matching closing paren
    let parenClose = -1;
    depth = 0;
    for (let i = parenOpen; i < lineText.length; i++) {
        if (lineText[i] === '(') depth++;
        else if (lineText[i] === ')') {
            depth--;
            if (depth === 0) { parenClose = i; break; }
        }
    }
    if (parenClose === -1) {
        vscode.window.showWarningMessage('No closing ) found on this line');
        return;
    }

    // Ask Pylance (LSP) for signature help at cursor position
    const sigHelp = await vscode.commands.executeCommand(
        'vscode.executeSignatureHelpProvider',
        doc.uri,
        position,
        '('
    );

    if (!sigHelp || !sigHelp.signatures || sigHelp.signatures.length === 0) {
        vscode.window.showWarningMessage('No signature info found — is Pylance active?');
        return;
    }

    const sig = sigHelp.signatures[sigHelp.activeSignature ?? 0];
    const params = sig.parameters ?? [];

    if (params.length === 0) {
        vscode.window.showInformationMessage('Function has no parameters');
        return;
    }

    // Detect indentation of current line for closing paren alignment
    const indent = lineText.match(/^(\s*)/)[1];

    // Parse each param label into a clean name=  entry
    const entries = [];
    for (const p of params) {
        // label can be a string or [start, end] range into the signature label
        let raw = typeof p.label === 'string'
            ? p.label
            : sig.label.slice(p.label[0], p.label[1]);

        // Strip type annotation and default value → keep only the name
        let name = raw.split(':')[0].split('=')[0].trim();

        // Skip self/cls, positional-only separator, bare * separator
        if (!name || name === 'self' || name === 'cls' || name === '/' || name === '*') continue;

        // Keep *args and **kwargs as positional/keyword splats
        entries.push(`${indent}    ${name}=None`);
    }

    if (entries.length === 0) {
        vscode.window.showInformationMessage('No fillable parameters found');
        return;
    }

    const inner = '\n' + entries.join(',\n') + '\n' + indent;

    const replaceRange = new vscode.Range(
        position.line, parenOpen + 1,
        position.line, parenClose
    );

    await editor.edit(eb => eb.replace(replaceRange, inner));

    // Move cursor to end of first argument value
    const newPos = new vscode.Position(position.line + 1, entries[0].length);
    editor.selection = new vscode.Selection(newPos, newPos);
}

function activate(context) {
    context.subscriptions.push(
        vscode.commands.registerCommand('python-fill-args.fill', fillFunctionArgs)
    );
}

function deactivate() {}

module.exports = { activate, deactivate };
