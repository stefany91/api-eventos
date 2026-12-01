import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';


describe('API de eventos (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  // Ayudante: hace login y devuelve el token
  async function loginComo(email: string) {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: '123456' });
    return res.body.token as string;
  }

  describe('Login', () => {
    it('con credenciales correctas devuelve 200 y un token', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'ana@test.com', password: '123456' });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
    });

    it('con contraseña incorrecta devuelve 401', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'ana@test.com', password: 'otra' });

      expect(res.status).toBe(401);
    });

    it('con contraseña vacía devuelve 401 y no entrega token', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'ana@test.com', password: '' });

      expect(res.status).toBe(401); // F BUG 1
      expect(res.body.token).toBeUndefined();
    });
  });

  describe('Inscripciones', () => {
    it('sin token devuelve 401', async () => {
      const res = await request(app.getHttpServer()).post(
        '/eventos/1/inscripciones',
      );
      expect(res.status).toBe(401);
    });

    it('no permite inscribirse dos veces al mismo evento', async () => {
      const token = await loginComo('ana@test.com');
      const server = app.getHttpServer();

      await request(server)
        .post('/eventos/1/inscripciones')
        .set('Authorization', `Bearer ${token}`);
      const res = await request(server)
        .post('/eventos/1/inscripciones')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
    });

    it('no acepta más inscritos que el cupo (cupo = 2)', async () => {
      const server = app.getHttpServer();
      const usuarios = ['ana@test.com', 'juan@test.com', 'maria@test.com'];
      const respuestas: number[] = [];

      for (const email of usuarios) {
        const token = await loginComo(email);
        const res = await request(server)
          .post('/eventos/1/inscripciones')
          .set('Authorization', `Bearer ${token}`);
        respuestas.push(res.status);
      }

      // Los 2 primeros entran (201) y el tercero debe ser rechazado (400)
      expect(respuestas).toEqual([201, 201, 400]); // F BUG 2
    });
  });
});
