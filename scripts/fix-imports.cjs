const fs = require('fs');
const path = require('path');

const FILES_TO_FIX = [
    path.join(__dirname, '../packages/components/src/index.ts'),
    path.join(__dirname, '../packages/components/src/react-types.ts')
];

FILES_TO_FIX.forEach(file => {
    if (fs.existsSync(file)) {
        let content = fs.readFileSync(file, 'utf8');

        // Replace: from './something-element' -> from './something'
        // This handles both "import ... from" and "export ... from"
        // Be careful not to replace things that don't match exactly.
        // The previous script stripped "-element" from the folder name.

        content = content.replace(/from '\.\/(.*)-element'/g, "from './$1'");

        fs.writeFileSync(file, content);
        console.log(`Fixed imports in ${file}`);
    }
});
