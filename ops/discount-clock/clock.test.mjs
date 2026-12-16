import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from './clock.mjs';
import {readFileSync} from 'node:fs';

test('Only a minute trigger, without public URLs', () => {
  const config = JSON.parse(readFileSync(new URL('./wrangler.jsonc', import.meta.url)));
  assert.equal(config.workers_dev, false);
  assert.equal(config.preview_urls, false);
  assert.deepEqual(config.triggers.crons, ['* * * * *']);
  assert.equal(worker.fetch, undefined);
});

for (const [label, replies, expected] of [
  ['idle', [0], true], ['nearby sale', [150], true],
  ['transient', ['busy',0], true], ['offline', ['network','network'], false],
  ['stop on denied', ['deny'], false], ['unconfirmed', [false,false], false],
  ['untrusted response', ['html',0], true], ['do not follow redirects', ['redirect'], false]
]) {
  test(label, async t => {
    const calls = [];
    t.mock.method(globalThis, 'setTimeout', fn => fn());
    t.mock.method(globalThis, 'fetch', async (url, opts) => {
      calls.push({url, opts});
      const v = replies[calls.length - 1];
      if (v === 'network') throw new Error();
      if (v === 'html') return new Response('<html>');
      if (v === 'redirect') return Response.redirect('https://example.org/');
      if (v === 'busy' || v === 'deny') return new Response('', {status: v === 'busy' ? 503 : 403});
      return Response.json({ok: v !== false, checkIn: v});
    });
    const check = worker.scheduled({scheduledTime: Date.now()});
    if (expected) await check; else await assert.rejects(check);
    assert.equal(calls.length, replies.length);
    for (const {url, opts} of calls) {
      assert.equal(url,'https://taco-de-paso-menu-owner.zanystarling6.chatgpt.site/api/deals/tick');
      assert.equal(opts.redirect,'manual');
      assert.equal(opts.method,'POST');
      assert.equal(opts.body,'{}');
    }
  });
}
