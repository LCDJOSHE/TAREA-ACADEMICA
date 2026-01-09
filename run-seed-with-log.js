const fs = require('fs');
const { spawn } = require('child_process');

const logFile = fs.createWriteStream('seed-full-output.txt');

const child = spawn('node', ['prisma/seed.js'], {
    stdio: ['inherit', 'pipe', 'pipe']
});

child.stdout.on('data', (data) => {
    process.stdout.write(data);
    logFile.write(data);
});

child.stderr.on('data', (data) => {
    process.stderr.write(data);
    logFile.write(data);
});

child.on('close', (code) => {
    logFile.end();
    console.log(`\nProcess exited with code ${code}`);
    console.log('Full output saved to seed-full-output.txt');
    process.exit(code);
});
