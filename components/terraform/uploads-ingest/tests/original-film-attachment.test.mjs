import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const code = readFileSync(new URL('../original-film-attachment.js', import.meta.url), 'utf8');
const handler = vm.runInNewContext(code + '\nhandler');
const upload = '11111111-2222-4333-8444-555555555555';

test('removes S3 upload metadata and preserves range responses and the film filename', () => {
  const response = handler({
    request: { uri: '/films/unprocessed/' + upload + '-Chillout.H1FILM' },
    response: { statusCode: 206, headers: {
      'x-amz-meta-user-id': { value: 'private' },
      'x-amz-meta-original-filename': { value: 'private' },
      'content-range': { value: 'bytes 0-7/20' }
    } }
  });
  assert.equal(response.statusCode, 206);
  assert.equal(response.headers['content-range'].value, 'bytes 0-7/20');
  assert.equal(response.headers['content-disposition'].value, 'attachment; filename="Chillout.H1FILM"');
  assert.ok(Object.keys(response.headers).every(name => !name.startsWith('x-amz-meta-')));
});

test('uses a safe attachment name for an unfamiliar key', () => {
  const { headers } = handler({ request: { uri: '/some%22name' }, response: { headers: {} } });
  assert.equal(headers['content-disposition'].value, 'attachment; filename="game.h1film"');
});
