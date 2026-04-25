const fs = require('fs');
const path = require('path');

// 1. Fix src/utils/index.ts
const utilsDir = path.join(__dirname, '../packages/components/src/utils');
if (fs.existsSync(utilsDir)) {
    const files = fs.readdirSync(utilsDir);
    const exports = files
        .filter(f => f.endsWith('.ts') && f !== 'index.ts' && f !== 'utils.sim.ts')
        .map(f => `export * from './${f.replace('.ts', '')}';`);

    fs.writeFileSync(path.join(utilsDir, 'index.ts'), exports.join('\n'));
    console.log('Fixed utils/index.ts');

    if (fs.existsSync(path.join(utilsDir, 'utils.sim.ts'))) {
        fs.unlinkSync(path.join(utilsDir, 'utils.sim.ts'));
    }
}

// 2. Fix Stepper Motor and generic '.' imports for ElementPin
const compDir = path.join(__dirname, '../packages/components/src');
function walk(dir) {
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        if (stat.isDirectory()) {
            if (file !== 'utils' && file !== 'patterns' && file !== 'types') {
                walk(filePath);
            }
        } else if (file.endsWith('.ts')) {
            let content = fs.readFileSync(filePath, 'utf8');
            // Fix: import { ElementPin } from '.'; -> import { ElementPin } from '../pin';
            if (content.includes("from '.';")) {
                // Only replace if it looks like it's importing Pin/ElementPin
                // or if it's a component looking at the root index.
                // Be careful not to break local index imports.
                // But usually components don't import from '.' (the folder index) inside the implementation file.

                if (content.includes('ElementPin')) {
                    content = content.replace(/from '\.';/g, "from '../pin';");
                    fs.writeFileSync(filePath, content);
                    console.log(`Fixed ElementPin import in ${filePath}`);
                }
            }
        }
    });
}

walk(compDir);
