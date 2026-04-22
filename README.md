# Python Fill Args

Expands a Python function call into named argument placeholders with a single keystroke.

## Usage

Place your cursor inside the parentheses of a function call, then press `Alt+Enter`.

```python
# Before
random.randint()

# After
random.randint(
    a=None,
    b=None
)
```

Works with any function that Pylance has type information for — standard library, third-party packages, and your own code.

## Requirements

The [Pylance](https://marketplace.visualstudio.com/items?itemName=ms-python.vscode-pylance) extension must be installed and active.

## Keybinding

| Key | Action |
|-----|--------|
| `Alt+Enter` | Fill function arguments |

Can be changed in VS Code's Keyboard Shortcuts (`Ctrl+K Ctrl+S`).
