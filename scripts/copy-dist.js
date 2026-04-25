import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Navigate up from 'scripts' to root
const rootDir = path.resolve(__dirname, '..');
const source = path.join(rootDir, 'packages/frontend/dist');
const dest = path.join(rootDir, 'dist');

console.log(`Copying build artifacts from ${source} to ${dest}...`);

try {
    if (fs.existsSync(dest)) {
        fs.rmSync(dest, { recursive: true, force: true });
    }

    if (fs.existsSync(source)) {
        fs.mkdirSync(dest, { recursive: true });
        fs.cpSync(source, dest, { recursive: true });
        console.log('Success: Build artifacts copied to root dist folder.');
    } else {
        console.error('Error: Source dist folder not found at ' + source);
        process.exit(1);
    }
} catch (err) {
    console.error('Error copying files:', err);
    process.exit(1);
}
