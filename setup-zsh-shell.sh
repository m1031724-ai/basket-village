#!/bin/bash
#
# setup-zsh-shell.sh
#
# This script helps macOS users transition from bash to zsh and ensures
# Claude Code (~/.local/bin/claude) is accessible in their PATH.
#
# Usage:
#   bash setup-zsh-shell.sh
#

set -e

echo "=== Zsh Shell & Claude Code PATH Setup ==="
echo ""

# -------------------------------------------------------
# 1. Detect current shell
# -------------------------------------------------------
CURRENT_SHELL="$(basename "$SHELL")"
echo "Current default shell: $CURRENT_SHELL"

# -------------------------------------------------------
# 2. Add ~/.local/bin to PATH in the appropriate rc file
# -------------------------------------------------------
add_path_to_rc() {
    local rc_file="$1"
    local path_line='export PATH="$HOME/.local/bin:$PATH"'

    if [ -f "$rc_file" ] && grep -qF '.local/bin' "$rc_file"; then
        echo "✔ $rc_file already contains .local/bin in PATH"
    else
        echo "" >> "$rc_file"
        echo "# Added by setup-zsh-shell.sh — make Claude Code available in PATH" >> "$rc_file"
        echo "$path_line" >> "$rc_file"
        echo "✔ Added .local/bin to PATH in $rc_file"
    fi
}

# Always configure for zsh (the macOS default going forward)
add_path_to_rc "$HOME/.zshrc"

# Also configure bash in case the user hasn't switched yet
add_path_to_rc "$HOME/.bashrc"

# On macOS, bash login shells read ~/.bash_profile (not ~/.bashrc)
if [ "$(uname)" = "Darwin" ]; then
    # Ensure .bash_profile sources .bashrc
    if [ -f "$HOME/.bash_profile" ]; then
        if ! grep -qF '.bashrc' "$HOME/.bash_profile"; then
            echo "" >> "$HOME/.bash_profile"
            echo "# Source .bashrc for non-login shell settings" >> "$HOME/.bash_profile"
            echo '[ -f "$HOME/.bashrc" ] && source "$HOME/.bashrc"' >> "$HOME/.bash_profile"
            echo "✔ Updated .bash_profile to source .bashrc"
        fi
    else
        add_path_to_rc "$HOME/.bash_profile"
    fi
fi

# -------------------------------------------------------
# 3. Offer to switch default shell to zsh
# -------------------------------------------------------
echo ""
if [ "$CURRENT_SHELL" != "zsh" ]; then
    echo "⚠  Your default shell is '$CURRENT_SHELL', but macOS now defaults to zsh."
    echo "   Apple recommends switching: https://support.apple.com/kb/HT208050"
    echo ""
    read -r -p "Would you like to switch your default shell to zsh now? [y/N] " response
    case "$response" in
        [yY][eE][sS]|[yY])
            chsh -s /bin/zsh
            echo "✔ Default shell changed to zsh. It will take effect on your next login."
            ;;
        *)
            echo "  Skipped — you can switch later by running: chsh -s /bin/zsh"
            ;;
    esac
else
    echo "✔ Default shell is already zsh"
fi

# -------------------------------------------------------
# 4. Verify Claude Code installation
# -------------------------------------------------------
echo ""
if [ -x "$HOME/.local/bin/claude" ]; then
    CLAUDE_VERSION="$("$HOME/.local/bin/claude" --version 2>/dev/null || echo "unknown")"
    echo "✔ Claude Code is installed at ~/.local/bin/claude (version: $CLAUDE_VERSION)"
else
    echo "⚠  Claude Code not found at ~/.local/bin/claude"
    echo "   Install it with: curl -fsSL https://claude.ai/install.sh | bash"
fi

# -------------------------------------------------------
# 5. Final instructions
# -------------------------------------------------------
echo ""
echo "=== Setup Complete ==="
echo ""
echo "To apply changes in your current terminal session, run:"
echo ""
if [ "$CURRENT_SHELL" = "zsh" ]; then
    echo "  source ~/.zshrc"
else
    echo "  source ~/.bashrc"
fi
echo ""
echo "Or simply open a new terminal window."
echo ""
echo "Then verify Claude Code works:"
echo ""
echo "  claude --help"
echo ""
