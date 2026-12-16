import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UpdateSiteConfigDto } from './site-config.dto';

/** Mirrors the global ValidationPipe: transform + whitelist + forbid unknown. */
async function check(payload: Record<string, unknown>): Promise<string[]> {
  const errors = await validate(plainToInstance(UpdateSiteConfigDto, payload), {
    whitelist: true,
    forbidNonWhitelisted: true,
  });
  return errors.map((e) => e.property);
}

const VALID = { name: 'Ada Lovelace', title: 'Engineer', metaDescription: 'A portfolio.' };

describe('UpdateSiteConfigDto', () => {
  it('accepts the required fields alone, so an older admin build still saves', async () => {
    await expect(check(VALID)).resolves.toEqual([]);
  });

  it('accepts a theme, a real time zone and a flat map of labels', async () => {
    await expect(
      check({
        ...VALID,
        defaultTheme: 'dark',
        timeZone: 'Africa/Cairo',
        uiText: { 'nav.cta': 'Say hello', 'contact.namePlaceholder': 'Your name' },
      }),
    ).resolves.toEqual([]);
  });

  it('rejects a theme that is not light or dark', async () => {
    await expect(check({ ...VALID, defaultTheme: 'blue' })).resolves.toEqual(['defaultTheme']);
  });

  it('rejects a zone Intl would throw on', async () => {
    await expect(check({ ...VALID, timeZone: 'Mars/Olympus' })).resolves.toEqual(['timeZone']);
  });

  it.each([
    ['a nested value', { 'nav.cta': { html: '<b>x</b>' } }],
    ['a key with spaces', { 'BAD KEY': 'x' }],
    ['an array', ['x']],
    ['a label over 300 characters', { 'nav.cta': 'x'.repeat(301) }],
    ['more than 80 labels', Object.fromEntries(Array.from({ length: 81 }, (_, i) => [`k${i}`, 'x']))],
  ])('rejects labels with %s', async (_name, uiText) => {
    await expect(check({ ...VALID, uiText })).resolves.toEqual(['uiText']);
  });
});
