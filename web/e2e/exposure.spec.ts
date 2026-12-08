import { expect, test, type APIRequestContext } from '@playwright/test';
import { audit, demoProfile, LONG_WAIT } from './helpers';

/** A demo profile, scanned. */
async function scanned(request: APIRequestContext, name: string): Promise<number> {
  const id = await demoProfile(request, name);
  const scan = await request.post(`/api/profiles/${id}/scans`, { data: {} });
  const { id: scanId } = (await scan.json()) as { id: number };
  await expect
    .poll(
      async () =>
        ((await (await request.get(`/api/scans/${scanId}`)).json()) as { status: string }).status,
      { timeout: LONG_WAIT },
    )
    .toBe('done');
  return id;
}

test('each count of the exposure opens its traces, and each trace what to do', async ({
  page,
  request,
}) => {
  const id = await scanned(request, 'Jeanne Exemple (exposition)');

  await page.goto(`/profils/${id}/a-faire`);
  const low = page.getByRole('button', { name: /^\d+ faible : voir ces traces$/ });
  const count = Number(await low.locator('span').first().textContent());
  expect(count).toBeGreaterThan(0);
  await low.click();
  await expect(low).toHaveAttribute('aria-expanded', 'true');
  const traces = page.getByTestId('exposed').getByRole('link');
  await expect(traces).toHaveCount(count);
  await audit(page);

  await traces.first().click();
  await expect(page).toHaveURL(new RegExp(`/profils/${id}/liste\\?trace=\\d+$`));
  await expect(page.getByTestId('trace-panel').getByTestId('trace-value')).toBeVisible();
});

test('a leak whose password was changed says so, and can be undone', async ({ page, request }) => {
  // The demo invents no leak: its sheet is played here; the scores behind it are tested in pytest.
  const id = await scanned(request, 'Jeanne Exemple (fuite)');
  const graph = (await (await request.get(`/api/profiles/${id}/graph`)).json()) as {
    nodes: { id: number; kind: string }[];
  };
  const trace = graph.nodes.find((n) => n.kind !== 'identity')!.id;
  const done = {
    id: 999,
    profile_id: id,
    action: 'secure_leak',
    service: '',
    status: 'done',
    closed_at: '2026-12-08T10:00:00Z',
    updated_at: '2026-12-08T10:00:00Z',
    sent_at: '2026-12-08T10:00:00Z',
  };
  let followed: typeof done | null = null;
  const posted: unknown[] = [];
  await page.route(`**/api/entities/${trace}/remediation`, (route) =>
    route.fulfill({
      json: {
        actions: [
          {
            code: 'secure_leak',
            service: null,
            url: null,
            email: null,
            links: [],
            letter: null,
            letters: {},
            lang: 'fr',
            request: followed,
          },
        ],
        complaint: { title: 'CNIL', url: 'https://www.cnil.fr/' },
      },
    }),
  );
  await page.route(`**/api/entities/${trace}/requests`, (route) => {
    posted.push(route.request().postDataJSON());
    followed = done;
    return route.fulfill({ status: 201, json: done });
  });
  await page.route('**/api/requests/999', (route) => {
    followed = null;
    return route.fulfill({ status: 204 });
  });

  await page.goto(`/profils/${id}/liste?trace=${trace}`);
  const sheet = page.getByTestId('remediation');
  await sheet.getByRole('button', { name: 'J’ai changé ce mot de passe' }).click();
  await expect(sheet.getByTestId('password-changed')).toContainText('Mot de passe changé le');
  expect(posted).toEqual([{ action: 'secure_leak', status: 'done' }]);
  await audit(page);

  await sheet.getByRole('button', { name: 'Annuler' }).click();
  await expect(sheet.getByRole('button', { name: 'J’ai changé ce mot de passe' })).toBeVisible();
});
