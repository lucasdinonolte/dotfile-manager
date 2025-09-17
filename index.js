import { homedir } from 'node:os';
import fs from 'node:fs/promises';
import path from 'node:path';

function quitWithSuccess() {
  process.exit(0);
}

function parseFlags(args) {
  const flags = {};
  for (let i = 0; i < args.length; i++) {
      if (args[i].startsWith('--')) {
          const key = args[i].slice(2);
          const value = args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true; // Check if the next argument is a value
          flags[key] = value;
          if (value !== true) {
              i++;
          }
      }
  }
  return flags;
}

async function walkDirectory(dir) {
  const subdirectories = await fs.readdir(dir);

  const files = await Promise.all(subdirectories.map(async (subdir) => {
    const res = path.resolve(dir, subdir);
    return (await fs.stat(res)).isDirectory() ? walkDirectory(res) : res;
  }));

  return files.reduce((a, f) => a.concat(f), []);
}

async function fileExists(file) {
  try {
    await fs.stat(file);
    return true;
  } catch {
    return false;
  }
}

async function ensureDirectory(dir) {
  try {
    await fs.mkdir(dir, { recursive: true });
  } catch {
  }
}

async function main(args) {
  const flags = parseFlags(args); 
 
  // Default settings
  let verbose = flags.verbose ?? false;
  let force = flags.force ?? false;
  let dryRun = flags.dry ?? false;

  const source = flags.source ?? process.cwd();
  const target = flags.dest ?? homedir();

  const makeTargetPath = (file) => {
    const cleanedPath = file.replace(source, '');
    const fileName = path.basename(cleanedPath);
    const dir = path.dirname(cleanedPath).split('/').slice(2).join("/");

    return path.join(target, dir, fileName);
  }

  const getLinkableFiles = async () => {
    const files = await walkDirectory(source);
    return files.map(f => ({
      source: f, 
      target: makeTargetPath(f),
    }));
  }

  if (flags.version) {
    console.log('0.0.1');
    quitWithSuccess();
  }

  if (flags.help) {
    console.log(`dotfile-manager 0.0.1

Allowed arguments:
--help          show this help message
--version       output the version
--verbose       verbose logging output
--dry           simulate operations, but don’t execute them
--force         overwrite old links
--dest          destination to write to (defaults to homedir)
--source        destination to read from (defaults to current directory)
`);
    quitWithSuccess();
  }

  const linkables = await getLinkableFiles();

  for (const linkable of linkables) {
    const { source, target } = linkable;

    if (verbose) console.log(`Linking ${source} -> ${target}`);
    if (dryRun) continue;

    if (!(await fileExists(target))) {
      await ensureDirectory(path.dirname(target));
      await fs.symlink(source, target);
    } else {
      if (force) {
        await fs.rm(target);
        await fs.symlink(source, target);
      } else if (verbose) {
        console.log(`Skipping ${source} -> ${target}`);
      }
    }
  }
}

main(process.argv.slice(2));
