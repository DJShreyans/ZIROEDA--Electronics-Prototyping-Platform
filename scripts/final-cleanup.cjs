const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '../packages/components/src');

// 1. Fix numeric variable names in .sim.ts
const simFiles = [
    '74hc165/74hc165.sim.ts',
    '74hc555/74hc555.sim.ts',
    '7segment/7segment.sim.ts'
];

simFiles.forEach(f => {
    const p = path.join(srcDir, f);
    if (fs.existsSync(p)) {
        let content = fs.readFileSync(p, 'utf8');
        // Replace "export const 7..." with "export const C7..."
        content = content.replace(/export const ([0-9])/g, 'export const C$1');
        fs.writeFileSync(p, content);
    }
});

// 2. Fix utils/index.ts to exclude test-utils
const utilsDir = path.join(srcDir, 'utils');
let utilsIndex = fs.readFileSync(path.join(utilsDir, 'index.ts'), 'utf8');
utilsIndex = utilsIndex.replace("export * from './test-utils';", "// export * from './test-utils';");
fs.writeFileSync(path.join(utilsDir, 'index.ts'), utilsIndex);

// 3. Fix lcd1602-font exports
// The script wrote "export * from './lcd1602-font-a00-element';" 
// It should be "export * from './lcd1602-font-a00';"
const fonts = ['lcd1602-font-a00', 'lcd1602-font-a02'];
fonts.forEach(font => {
    const idx = path.join(srcDir, font, 'index.ts');
    if (fs.existsSync(idx)) {
        let c = fs.readFileSync(idx, 'utf8');
        c = c.replace("-element';", "';");
        fs.writeFileSync(idx, c);
    }
});

// 4. Fix Rotary Dailer (Typo merge)
const wrongDir = path.join(srcDir, 'rotary-dailer');
const rightDir = path.join(srcDir, 'rotary-dialer');

if (fs.existsSync(wrongDir) && fs.existsSync(rightDir)) {
    // Move files from wrong to right
    fs.readdirSync(wrongDir).forEach(f => {
        if (f !== 'index.ts' && !f.endsWith('.sim.ts')) {
            fs.renameSync(path.join(wrongDir, f), path.join(rightDir, f));
        }
    });
    // Delete wrong dir
    fs.rmSync(wrongDir, { recursive: true, force: true });
}

// 5. Fix patterns/index.ts (Recursively fix explicit index exports that failed regex)
// patterns was in IGNORE list, but check if we need to fix it.
// If patterns folder only has index.ts?
// patterns.zip is there. 

console.log('Final cleanup done.');
