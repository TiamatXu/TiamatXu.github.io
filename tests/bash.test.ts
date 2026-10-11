import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allCommands, bashGroups } from '../src/features/bash/data';
import { generateExplanation, matchCommandNames, matchOptions, matchSubcommandNames, parseCommand } from '../src/features/bash/builder';

test('all 218 original commands appear exactly once in the category browser', () => {
  assert.equal(allCommands.length, 218);
  assert.equal(new Set(allCommands.map((command) => command.name)).size, 218);
  assert.deepEqual(bashGroups.flatMap((group) => group.commands).map((command) => command.name).sort(), allCommands.map((command) => command.name).sort());
});

test('command, flag and subcommand suggestions preserve existing data', () => {
  assert.ok(matchCommandNames('git', allCommands).some((command) => command.name === 'git'));
  const ls = allCommands.find((command) => command.name === 'ls')!;
  assert.ok(matchOptions(ls.options!, '-l', []).some((option) => option.flag === '-l'));
  const git = allCommands.find((command) => command.name === 'git')!;
  assert.ok(matchSubcommandNames('sta', git.subcommands!).some((command) => command.name === 'status'));
});

test('parsing and explanation retain positional arguments and macOS warnings', () => {
  const parsed = parseCommand('ls -l -h /tmp ', allCommands);
  assert.deepEqual(parsed.selectedOptions.map((option) => option.flag), ['-l', '-h']);
  assert.deepEqual(parsed.positionalArgs, ['/tmp']);
  assert.match(generateExplanation(parsed), /目标为 \/tmp/);
  assert.match(generateExplanation(parseCommand('systemctl start ', allCommands)), /macOS/);
  assert.match(generateExplanation(parseCommand('not-a-command ', allCommands)), /未匹配到命令/);
});
