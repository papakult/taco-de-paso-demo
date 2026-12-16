// No public route, credentials, per-guest data or client-controlled URLs.
const target = 'https://taco-de-paso-menu-owner.zanystarling6.chatgpt.site/api/deals/tick';

async function runCheck() {
  const response = await fetch(target, {
    method: 'POST',
    redirect: 'manual',
    headers: {'Content-Type': 'application/json', 'X-Deal-Clock': 'cloudflare'},
    body: '{}',
    signal: AbortSignal.timeout(22000)
  });
  if (!response.ok) {
    await response.body?.cancel();
    return response.status;
  }
  const receipt = await response.json();
  if (receipt.ok !== true || !Number.isInteger(receipt.checkIn) || receipt.checkIn < 0 || receipt.checkIn > 901) {
    throw new Error('Invalid receipt');
  }
  return 200;
}

export default {
  async scheduled(event) {
    // Every minute is independent, even when the previous scan found no work.
    // The app owns the clock, opt-in and per-shift delivery locks.
    for (let attempt = 1; attempt <= 2; attempt++) {
      const status = await runCheck().catch(error => {
        console.warn('deal-check', event.scheduledTime, 'error', error.name,
          String(error.message).replace(/https?:\S+/g, '[url]').slice(0, 100));
        return 0;
      });
      if (status === 200) {
        console.log('deal-check', event.scheduledTime, 'ok', attempt);
        return;
      }
      console.warn('deal-check', event.scheduledTime, 'failed', status, attempt);
      if (attempt === 2 || (status && status < 500 && status !== 429 && status !== 408)) break;
      await new Promise(resolve => setTimeout(resolve, 2500));
    }
    throw new Error('Discount check did not return a valid receipt');
  }
};
