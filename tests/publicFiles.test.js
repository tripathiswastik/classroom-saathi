import test from 'node:test';
import assert from 'node:assert/strict';
import { getPublicAsset } from '../src/publicFiles.js';

test('serves only the page assets the app needs', () => {
  assert.equal(getPublicAsset('/'), 'index.html');
  assert.equal(getPublicAsset('/styles.css'), 'styles.css');
  assert.equal(getPublicAsset('/src/app.js'), 'src/app.js');
  assert.equal(getPublicAsset('/src/curriculumBank.js'), 'src/curriculumBank.js');
  assert.equal(getPublicAsset('/src/fractionTutor.js'), 'src/fractionTutor.js');
  assert.equal(getPublicAsset('/src/reactBits.js'), 'src/reactBits.js');
  assert.equal(getPublicAsset('/src/speechAdapter.js'), 'src/speechAdapter.js');
  assert.equal(getPublicAsset('/src/workflowHelpers.js'), 'src/workflowHelpers.js');
});

test('does not expose repository, docs, or local configuration files', () => {
  for (const pathname of [
    '/.env', '/.git/config', '/README.md', '/docs/pitch-deck.html',
    '/tests/fractionTutor.test.js', '/eval/real_questions.json', '/eval/failure_log.md',
    '/server.js', '/package.json',
    '/%2e%2e/.env', '/src%2f..%2f..%2f.env'
  ]) {
    assert.equal(getPublicAsset(pathname), null, `${pathname} should not be public`);
  }
});

test('rejects malformed percent-encoding', () => {
  assert.equal(getPublicAsset('/src/%E0%A4%A'), null);
});
