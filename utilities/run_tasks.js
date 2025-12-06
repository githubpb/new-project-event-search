const { spawn } = require('child_process');
const path = require('path');

const taskId = process.argv[2] || process.env.TASK_ID;

if (!taskId) {
  console.error("Missing task id. Usage: node utilities/run_tasks.js <task-id>");
  process.exit(2);
}

const testPath = path.join('tasks', taskId, 'task_tests.test.js');

console.log("Running tests for", testPath);

const cmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const args = ['jest', '--runTestsByPath', testPath];

const p = spawn(cmd, args, { stdio: 'inherit' });
p.on('close', code => process.exit(code));
