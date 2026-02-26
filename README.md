# basket-village

## Setting Up Zsh Shell for Claude Code on macOS

macOS has switched its default shell from bash to zsh. If you just installed
Claude Code and see `claude: command not found`, follow these steps.

### Quick Fix (manual)

If you're still using **bash**, add `~/.local/bin` to your PATH and source it:

```bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc && source ~/.bashrc
```

If you've already switched to **zsh**:

```zsh
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc && source ~/.zshrc
```

### Switch to Zsh (recommended by Apple)

macOS Catalina and later default to zsh. To switch your shell:

```bash
chsh -s /bin/zsh
```

Then open a new terminal window. See [Apple's support article](https://support.apple.com/kb/HT208050) for details.

### Automated Setup Script

Run the included script to configure everything at once:

```bash
bash setup-zsh-shell.sh
```

The script will:

1. Add `~/.local/bin` to your PATH in both `~/.zshrc` and `~/.bashrc`
2. On macOS, ensure `~/.bash_profile` sources `~/.bashrc`
3. Offer to switch your default shell to zsh
4. Verify that Claude Code is installed and accessible
