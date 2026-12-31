const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('project.js', 'utf8').split('const projectKey=')[0];
const json = vm.runInNewContext(source + `
  JSON.stringify(Object.fromEntries(Object.entries(portfolioProjects).map(([key, p]) =>
    [key, Object.fromEntries(Object.entries(p).filter(([field]) => field !== 'pages'))]
  )))
`);
fs.writeFileSync('case-notes.js', 'window.caseNotes = ' + JSON.stringify(JSON.parse(json), null, 2) + ';\n');
