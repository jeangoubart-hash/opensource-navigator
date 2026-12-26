const test = require('node:test');
const assert = require('node:assert/strict');

// The parser is mirrored here as a small isolated unit so it can be tested without a browser.
function parseRepository(value) {
  const trimmed = value.trim().replace(/\/$/, '');
  const match = trimmed.match(/^(?:https?:\/\/github\.com\/)?([\w.-]+)\/([\w.-]+?)(?:\.git)?$/i);
  if (!match) throw new Error('Invalid repository');
  return { owner: match[1], repo: match[2] };
}

test('parses owner/repository input', () => {
  assert.deepEqual(parseRepository('octocat/Hello-World'), { owner: 'octocat', repo: 'Hello-World' });
});

test('parses a GitHub URL with a trailing slash', () => {
  assert.deepEqual(parseRepository('https://github.com/octocat/Hello-World/'), { owner: 'octocat', repo: 'Hello-World' });
});

test('parses a Git clone URL', () => {
  assert.deepEqual(parseRepository('https://github.com/octocat/Hello-World.git'), { owner: 'octocat', repo: 'Hello-World' });
});

test('rejects non-repository input', () => {
  assert.throws(() => parseRepository('not a repository'));
});
