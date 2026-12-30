// Testa as rotas locais sem credenciais e sem chamar o site publicado.
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';

if (!process.argv[2]) throw new Error('Uso: node booking-overlap.mjs CAMINHO_DO_REPOSITORIO');
const repo = resolve(process.argv[2]);
const url = (path) => pathToFileURL(resolve(repo, path)).href;
const client = new PGlite();
const dbKey = Symbol.for('lualash.test-db');
const dependencies = new URL('package.json', import.meta.url).href;
const dbModule = 'data:text/javascript,' + encodeURIComponent("export const db = globalThis[Symbol.for('lualash.test-db')];");
const identityKey = Symbol.for('lualash.test-user');
const identityModule = 'data:text/javascript,' + encodeURIComponent("export function getUser(){return globalThis[Symbol.for('lualash.test-user')] ?? null;}");
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '@/db') return { url: dbModule, shortCircuit: true };
    if (specifier === '@netlify/identity') return { url: identityModule, shortCircuit: true };
    if (specifier.startsWith('@/')) return { url: url(specifier.slice(2) + '.ts'), shortCircuit: true };
    if (specifier === 'drizzle-orm' || specifier.startsWith('drizzle-orm/')) {
      return nextResolve(specifier, { ...context, parentURL: dependencies });
    }
    return nextResolve(specifier, context);
  }
});

try {
  const schema = await import(url('db/schema.ts'));
  globalThis[dbKey] = drizzle({ client, schema });
  const migrations = resolve(repo, 'netlify/database/migrations');
  for (const folder of (await readdir(migrations, { withFileTypes: true })).filter(f => f.isDirectory()).map(f => f.name).sort()) {
    const migration = await readFile(resolve(migrations, folder, 'migration.sql'), 'utf8');
    for (const statement of migration.split('--> statement-breakpoint').map(s => s.trim()).filter(Boolean)) await client.exec(statement);
  }
  const { todaySP, weekday, reserve, getServices } = await import(url('lib/booking.ts'));
  const { POST } = await import(url('app/api/book/route.ts'));
  const { GET } = await import(url('app/api/availability/route.ts'));
  const { GET: getAdminAppointments } = await import(url('app/api/admin/appointments/route.ts'));
  const { bookingProtocol } = await import(url('lib/protocol.ts'));
  const nextWorkingDay = new Date(todaySP() + 'T12:00:00Z');
  nextWorkingDay.setUTCDate(nextWorkingDay.getUTCDate() + 1);
  const day = () => nextWorkingDay.toISOString().slice(0, 10);
  while (![1, 2, 3, 4, 5].includes(weekday(day()))) {
    nextWorkingDay.setUTCDate(nextWorkingDay.getUTCDate() + 1);
  }
  const date = day();
  const initialServices = await getServices();
  const launchIds = ['efeito-kardashian', 'volume-brasileiro', 'efeito-fox', 'efeito-classico'];
  for (const id of launchIds) {
    const style = initialServices.find(s => s.id === id);
    assert.ok(style && style.duration === 150 && style.priceCents === null, id);
  }
  assert.ok(initialServices.some(s => s.id === 'base-extension'));
  const fx = await GET(new Request('http://localhost/api/availability?date=' + date + '&service=efeito-fox'));
  const fxAvailability = await fx.json();
  assert.equal(fx.status, 200);
  assert.equal(fxAvailability.service.duration, 150);
  assert.equal(fxAvailability.slots.at(-1)?.minute, 930, 'Com fechamento às 18h, o último início para 2h30 é 15h30.');
  console.log('PASSOU: quatro estilos ativos, valor sob consulta e disponibilidade de 150 minutos.');
  const raceDay = new Date(date + 'T12:00:00Z');
  raceDay.setUTCDate(raceDay.getUTCDate() + 7);
  const raceDate = raceDay.toISOString().slice(0, 10);
  const serviceId = 'teste-60-minutos';
  await client.query(
    'INSERT INTO services (id,category,name,description,duration_minutes,created_at) VALUES ($1,$2,$3,$4,$5,$6)',
    [serviceId, 'Teste', 'Procedimento fictício', 'Exclusivo do teste local', 60, new Date().toISOString()]
  );
  const book = (minute, phone) => POST(new Request('http://localhost/api/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, minute, serviceId, mode: 'espaco', name: 'Cliente fictícia', phone })
  }));
  const slots = async () => {
    const response = await GET(new Request('http://localhost/api/availability?date=' + date + '&service=' + serviceId));
    assert.equal(response.status, 200);
    return (await response.json()).slots.map(slot => slot.minute);
  };
  assert.ok((await slots()).includes(840), '14:00 deve começar disponível');
  const first = await book(840, '00000000001');
  assert.equal(first.status, 201);
  const receipt = await first.json();
  assert.equal(receipt.status, 'pending');
  assert.match(receipt.id, /^[A-F0-9]{8}$/);
  console.log('PASSOU: 14:00–15:00 recebe protocolo e fica pendente.');

  const after = await slots();
  assert.ok(!after.includes(870));
  assert.ok(after.includes(900));
  const overlap = await book(870, '00000000002');
  assert.equal(overlap.status, 409);
  console.log('PASSOU: 14:30 some da disponibilidade e a solicitação é recusada (409).');

  const adjacent = await book(900, '00000000003');
  assert.equal(adjacent.status, 201);
  assert.equal((await adjacent.json()).status, 'pending');
  const count = await client.query('SELECT count(*)::int AS total FROM appointments WHERE date = $1', [date]);
  assert.equal(count.rows[0].total, 2);
  console.log('PASSOU: 15:00–16:00 é aceito como pendente, sem agendamento fantasma às 14:30.');

  const adminRequest = () => new Request('http://localhost/api/admin/appointments?from=' + date);
  assert.equal((await getAdminAppointments(adminRequest())).status, 403);
  globalThis[identityKey] = { email: 'teste@example.invalid', roles: ['admin'] };
  const adminResponse = await getAdminAppointments(adminRequest());
  assert.equal(adminResponse.status, 200);
  const { appointments: staffAppointments } = await adminResponse.json();
  assert.equal(bookingProtocol(staffAppointments.find(a => a.start_minute === 840).id), receipt.id);
  delete globalThis[identityKey];
  console.log('PASSOU: a agenda autorizada exibe o mesmo protocolo do recibo; acesso anônimo negado.');

  const namedDate = new Date(date + 'T12:00:00Z');
  namedDate.setUTCDate(namedDate.getUTCDate() + 14);
  const bookedDay = namedDate.toISOString().slice(0, 10);
  const named = await POST(new Request('http://localhost/api/book', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date: bookedDay, minute: 840, serviceId: 'efeito-fox', mode: 'espaco', name: 'Cliente teste', phone: '00000000004' })
  }));
  assert.equal(named.status, 201);
  assert.equal((await named.json()).service, 'Efeito Fox');
  const persisted = await client.query('SELECT minute FROM occupied_blocks WHERE date = $1 ORDER BY minute', [bookedDay]);
  assert.deepEqual(persisted.rows.map(r => r.minute), [840, 870, 900, 930, 960]);
  console.log('PASSOU: pedido Fox identifica a técnica e ocupa 2h30 sem afetar outros pedidos.');

  const hold = (id, startMinute) => reserve({
    id, date: raceDate, startMinute, endMinute: startMinute + 60,
    serviceName: 'Procedimento fictício', mode: 'espaco', status: 'pending', createdAt: new Date().toISOString()
  });
  // Ignora a checagem prévia da API para exercitar a proteção no banco.
  const results = await Promise.allSettled([hold('concorrente-a', 840), hold('concorrente-b', 870)]);
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
  const error = results.find(r => r.status === 'rejected').reason;
  const pgCode = error.cause?.code ?? error.code;
  assert.equal(pgCode, '23505', 'A segunda gravação deve falhar pela chave única do PostgreSQL');
  const saved = await client.query('SELECT id FROM appointments WHERE date = $1', [raceDate]);
  const blocks = await client.query('SELECT appointment_id FROM occupied_blocks WHERE date = $1', [raceDate]);
  assert.equal(saved.rows.length, 1);
  assert.equal(blocks.rows.length, 2);
  assert.ok(blocks.rows.every(row => row.appointment_id === saved.rows[0].id));
  console.log('PASSOU: a chave única impediu o conflito no banco e a transação desfez a gravação concorrente.');
} finally {
  hooks.deregister();
  delete globalThis[dbKey];
  delete globalThis[identityKey];
  await client.close();
}
