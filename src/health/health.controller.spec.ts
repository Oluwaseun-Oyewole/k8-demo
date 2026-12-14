import { Test } from '@nestjs/testing';
import { HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  it('pings postgres with a 1500ms timeout', async () => {
    const withTimeout = vi
      .fn()
      .mockResolvedValue({ postgres: { status: 'up' } });
    const db = { pingCheck: vi.fn().mockReturnValue({ withTimeout }) };
    const health = {
      check: vi.fn(async (fns: Array<() => unknown>) => {
        const details = await Promise.all(fns.map((fn) => fn()));
        return { status: 'ok', details };
      }),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: HealthCheckService, useValue: health },
        { provide: TypeOrmHealthIndicator, useValue: db },
      ],
    }).compile();

    const result = await moduleRef.get(HealthController).checkDb();

    expect(db.pingCheck).toHaveBeenCalledWith('postgres');
    expect(withTimeout).toHaveBeenCalledWith(1500);
    expect(result).toEqual({
      status: 'ok',
      details: [{ postgres: { status: 'up' } }],
    });
  });
});
