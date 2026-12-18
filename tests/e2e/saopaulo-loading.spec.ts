import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const id = '11111111-1111-4111-8111-111111111111';
const slug = 'saopaulo-sp7k2x';
const image = `data:image/png;base64,${readFileSync('tests/fixtures/photo.png').toString('base64')}`;
const team = {
  id,
  slug,
  subdomain: slug,
  name: 'São Paulo',
  generation_prompt: null,
  shirts: [
    { id: 'manto-1', name: 'Camisa Home', subtitle: 'Casa', imageUrl: image, assetPath: 'https://assets.example/home.png', visible: true },
    { id: 'manto-2', name: 'Camisa Away', subtitle: 'Listrada', imageUrl: image, assetPath: 'https://assets.example/away.png', visible: true },
    { id: 'manto-3', name: 'Terceira camisa', subtitle: 'Preta', imageUrl: image, assetPath: 'https://assets.example/third.png', visible: false },
    { id: 'comemorativa-2627', name: 'Camisa Comemorativa', subtitle: 'Edição comemorativa', imageUrl: image, assetPath: 'https://assets.example/commemorative.png', visible: true },
  ],
  backgrounds: [{ id: 'stadium', name: 'Estádio', subtitle: 'Arquibancada', imageUrl: image, assetPath: 'https://assets.example/stadium.png', visible: true }],
  tutorial_assets: {},
  primary_color: '#e31b23',
  secondary_color: '#ffffff',
  logo_url: null,
  watermark_url: null,
  is_active: true,
  text_overrides: { shirt_title: 'Qual camisa você vai vestir?', upload_cta: 'Gerar foto' },
  purchase_urls: {},
};

async function reachUpload(page: Page) {
  await page.route('**/rest/v1/teams?**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(team) }));
  await page.route('**/functions/v1/fanframe-proxy', route => route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"balance":1}' }));
  await page.goto(`/${slug}?test_token=fixture`);
  await page.getByRole('button', { name: 'EXPERIMENTAR AGORA' }).click();
  await expect(page.getByText('A camisa oficial do São Paulo', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'COMEÇAR AGORA' }).click();
  await expect(page.getByRole('heading', { name: 'Qual camisa você vai vestir?' })).toBeVisible();
  await expect(page.getByText('Camisa', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Camisa Home', 'Camisa Away', 'Camisa Comemorativa']);
  await page.getByRole('button', { name: /Camisa Away/ }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: /Estádio/ }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.locator('input[type=file]').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: readFileSync('tests/fixtures/photo.png') });
  await page.getByRole('checkbox').click();
}

for (const width of [390, 1440]) {
  test(`São Paulo loading preview cycles every five seconds without API calls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.clock.install();
    const externalRequests: string[] = [];
    page.on('request', request => {
      if (/\/(rest|functions)\/v1\//.test(request.url())) externalRequests.push(request.url());
    });

    await page.goto('/_dev/saopaulo-loading');
    await expect(page.getByTestId('local-preview-badge')).toHaveText('PRÉVIA LOCAL · sem geração ou créditos');
    await expect(page.getByRole('heading', { name: 'Enquanto sua foto é criada,' })).toBeVisible();
    await expect(page.getByText('conheça a tecnologia da camisa tricolor.', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    await page.clock.runFor(5_000);
    await expect(page.getByRole('heading', { name: 'Alta performance' })).toBeVisible();
    await expect(page.getByText('— Poliéster tecnológico, leve e resistente.', { exact: true })).toBeVisible();
    await page.clock.runFor(45_000);
    await expect(page.getByRole('heading', { name: 'Enquanto sua foto é criada,' })).toBeVisible();
    await page.clock.runFor(50_000);
    await expect(page.getByRole('heading', { name: 'Enquanto sua foto é criada,' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reiniciar' })).toBeVisible();
    await expect(page.getByRole('progressbar', { name: 'Preparação da foto' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(externalRequests).toEqual([]);
  });
}

test('a completed São Paulo photo replaces loading copy immediately', async ({ page }) => {
  await page.clock.install();
  let complete = false;
  let statusReady = false;
  await page.route('**/functions/v1/generate-tryon', route => route.fulfill({
    status: 202,
    contentType: 'application/json',
    body: JSON.stringify({ queueId: route.request().postDataJSON().request_id }),
  }));
  await page.route('**/functions/v1/generation-status', route => {
    const request = route.request().postDataJSON();
    if (request.action === 'admission') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"available":true}' });
    statusReady = true;
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(complete
        ? { id: request.queue_id, status: 'completed', result_image_url: image }
        : { id: request.queue_id, status: 'pending', phase: 'generating', next_poll_after: 30 }),
    });
  });

  await reachUpload(page);
  await page.getByRole('button', { name: 'Gerar foto', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Enquanto sua foto é criada,' })).toBeVisible();
  await expect(page.getByText('Sua foto estará disponível quando ficar pronta.')).toBeVisible();
  await expect.poll(() => statusReady).toBe(true);
  await page.clock.runFor(4_000);
  complete = true;
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page.getByRole('button', { name: 'Baixar Foto' })).toBeVisible();
  await expect(page.getByText('Você vestiu a camisa do São Paulo.', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Enquanto sua foto é criada,' })).toHaveCount(0);
});

test('São Paulo copy keeps cycling during reconnect while estimated progress pauses', async ({ page }) => {
  await page.clock.install();
  let statusCalls = 0;
  await page.route('**/functions/v1/generate-tryon', route => route.fulfill({
    status: 202,
    contentType: 'application/json',
    body: JSON.stringify({ queueId: route.request().postDataJSON().request_id }),
  }));
  await page.route('**/functions/v1/generation-status', route => {
    const request = route.request().postDataJSON();
    if (request.action === 'admission') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"available":true}' });
    statusCalls++;
    return statusCalls === 1
      ? route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"temporary"}' })
      : route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: request.queue_id, status: 'pending', phase: 'generating', next_poll_after: 30 }) });
  });

  await reachUpload(page);
  await page.getByRole('button', { name: 'Gerar foto', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Enquanto sua foto é criada,' })).toBeVisible();
  await expect(page.getByText('Reconectando...', { exact: true })).toBeVisible();
  const progress = page.getByRole('progressbar', { name: 'Preparação da foto' });
  const pausedProgress = await progress.getAttribute('aria-valuenow');
  await page.clock.runFor(5_000);
  await expect(page.getByRole('heading', { name: 'Alta performance' })).toBeVisible();
  await expect(page.getByText('Reconectando...', { exact: true })).toBeVisible();
  await expect(progress).toHaveAttribute('aria-valuenow', pausedProgress!);
  await page.clock.runFor(5_000);
  await expect(page.getByRole('heading', { name: 'NB DRY' })).toBeVisible();
  await expect(page.getByText('Sua foto estará disponível quando ficar pronta.')).toBeVisible();
});

test('reloading a pending São Paulo photo restarts its loading message timeline', async ({ page }) => {
  await page.clock.install();
  let submissions = 0;
  await page.route('**/rest/v1/teams?**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(team) }));
  await page.route('**/functions/v1/fanframe-proxy', route => route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"balance":1}' }));
  await page.route('**/functions/v1/generate-tryon', route => {
    submissions++;
    return route.fulfill({ status: 202, contentType: 'application/json', body: JSON.stringify({ queueId: route.request().postDataJSON().request_id }) });
  });
  await page.route('**/functions/v1/generation-status', route => {
    const request = route.request().postDataJSON();
    return route.fulfill(request.action === 'admission'
      ? { status: 200, contentType: 'application/json', body: '{"available":true}' }
      : { status: 200, contentType: 'application/json', body: JSON.stringify({ id: request.queue_id, status: 'pending', phase: 'generating', next_poll_after: 30 }) });
  });

  await reachUpload(page);
  await page.getByRole('button', { name: 'Gerar foto', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Enquanto sua foto é criada,' })).toBeVisible();
  await expect(page.getByText('Sua foto estará disponível quando ficar pronta.')).toBeVisible();
  await page.clock.runFor(6_000);
  await expect(page.getByRole('heading', { name: 'Alta performance' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Enquanto sua foto é criada,' })).toBeVisible();
  expect(submissions).toBe(1);
});
