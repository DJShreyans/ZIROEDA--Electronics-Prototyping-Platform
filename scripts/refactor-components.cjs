const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(__dirname, '../packages/components/src');
const COMP_DIR = SRC_DIR; // Files are currently in src root

// Files to IGNORE (do not move these)
const IGNORE = [
    'index.ts',
    'pin.ts',
    'react-types.ts',
    'utils',
    'patterns',
    'lz-string.ts', // if exists
    'types', // folder
    'resistor' // already done
];

// Helper to get all files
function getFiles() {
    return fs.readdirSync(SRC_DIR).filter(f => !IGNORE.includes(f) && fs.statSync(path.join(SRC_DIR, f)).isFile());
}

// Helper to deduce component name from filename
// e.g. 'arduino-uno-element.ts' -> 'arduino-uno'
// e.g. 'led-element.ts' -> 'led'
function getComponentName(filename) {
    // Most end in '-element.ts'
    if (filename.includes('-element.')) {
        return filename.split('-element.')[0];
    }
    // Fallback for others if any
    return filename.split('.')[0];
}

function run() {
    const files = getFiles();
    const components = new Set();

    // 1. Identify Components
    files.forEach(f => {
        const name = getComponentName(f);
        components.add(name);
    });

    console.log(`Found ${components.size} components to migrate.`);

    // 2. Process Each Component
    components.forEach(compName => {
        const compFolder = path.join(SRC_DIR, compName);
        if (!fs.existsSync(compFolder)) {
            fs.mkdirSync(compFolder);
        }

        // Find all related files (element, stories, spec, etc)
        const relatedFiles = files.filter(f => f.startsWith(compName + '-element') || f.startsWith(compName + '.'));

        relatedFiles.forEach(file => {
            const oldPath = path.join(SRC_DIR, file);
            const newPath = path.join(compFolder, file);

            // Move File
            fs.renameSync(oldPath, newPath);

            // Fix Imports
            if (file.endsWith('.ts')) {
                let content = fs.readFileSync(newPath, 'utf8');
                // Fix pin import: './pin' -> '../pin'
                content = content.replace(/from '\.\/pin'/g, "from '../pin'");
                // Fix utils import: './utils/' -> '../utils/'
                content = content.replace(/from '\.\/utils\//g, "from '../utils/");
                // Fix patterns: './patterns/' -> '../patterns/'
                content = content.replace(/from '\.\/patterns\//g, "from '../patterns/");
                // Fix react-types relative imports (if any file imports types)
                // content = content.replace(/from '\.\/types'/g, "from '../types'");

                fs.writeFileSync(newPath, content);
            }
        });

        // Create index.ts for the component
        const indexContent = `export * from './${compName}-element';\n`;
        fs.writeFileSync(path.join(compFolder, 'index.ts'), indexContent);

        // Create sim skeleton
        const simContent = `export const ${toPascalCase(compName)}Simulation = {\n  type: 'digital',\n  models: {}\n};\n`;
        fs.writeFileSync(path.join(compFolder, `${compName}.sim.ts`), simContent);
    });

    console.log('Migration complete.');
}

function toPascalCase(str) {
    return str.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');
}

run();
