# dotfile-manager

Super simple stow-inspired node.js CLI to manage your dotfiles

## Running

```bash
➜  ~ dotfile-manager --help
dotfile-manager 0.0.1

Allowed arguments:
--help          show this help message
--version       output the version
--verbose       verbose logging output
--dry           simulate operations, but don’t execute them
--force         overwrite old links
--dest          destination to write to (defaults to homedir)
--source        destination to read from (defaults to current directory)
```

## Dotfiles Layouts
```
    nvim
    `-- .config
        `-- nvim
            `-- init.lua
```

The top directory is ignored by the CLI, so it can be used to organize your dotfiles.

This means, that in the above example `nvim/.config/nvim/init.lua` will be linked to `~/.config/nvim/init.lua`
