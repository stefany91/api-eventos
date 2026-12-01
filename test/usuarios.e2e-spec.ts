import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

// Pruebas E2E del CRUD de usuarios:
describe('CRUD de usuarios (e2e)', () => {
  let app: INestApplication<App>;
  let server: App;

  const nuevoUsuario = {
    nombre: 'Carlos',
    email: 'carlos@test.com',
    password: 'secreto123',
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
    server = app.getHttpServer();
  });

  afterEach(async () => {
    await app.close();
  });

  // ───────────── CREAR ─────────────
  describe('POST /usuarios', () => {
    it('201: crea el usuario y NO devuelve la contraseña', async () => {
      const res = await request(server).post('/usuarios').send(nuevoUsuario);

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: 4,
        nombre: 'Carlos',
        email: 'carlos@test.com',
      });
      expect(res.body.password).toBeUndefined();
    });

    it('400: correo inválido muestra mensaje de validación', async () => {
      const res = await request(server)
        .post('/usuarios')
        .send({ ...nuevoUsuario, email: 'esto-no-es-un-correo' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('El correo no es válido');
    });

    it('400: contraseña corta muestra mensaje de validación', async () => {
      const res = await request(server)
        .post('/usuarios')
        .send({ ...nuevoUsuario, password: '123' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain(
        'La contraseña debe tener al menos 6 caracteres',
      );
    });

    it('400: body vacío devuelve todos los mensajes de campos obligatorios', async () => {
      const res = await request(server).post('/usuarios').send({});

      expect(res.status).toBe(400);
      expect(res.body.message).toEqual([
        'El nombre es obligatorio',
        'El correo es obligatorio',
        'La contraseña es obligatoria',
      ]);
    });

    it('400: rechaza campos que no existen en el DTO', async () => {
      const res = await request(server)
        .post('/usuarios')
        .send({ ...nuevoUsuario, rol: 'admin' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('property rol should not exist');
    });

    it('409: correo ya registrado', async () => {
      const res = await request(server)
        .post('/usuarios')
        .send({ ...nuevoUsuario, email: 'ana@test.com' });

      expect(res.status).toBe(409);
      expect(res.body.message).toBe('El correo ya está registrado');
    });

    it('409: correo ya registrado aunque cambien las mayúsculas', async () => {
      const res = await request(server)
        .post('/usuarios')
        .send({ ...nuevoUsuario, email: 'ANA@test.com' });

      expect(res.status).toBe(409); // F BUG 3
    });
  });

  // ───────────── LEER ─────────────
  describe('GET /usuarios', () => {
    it('200: lista usuarios sin contraseñas', async () => {
      const res = await request(server).get('/usuarios');

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(3);
      expect(res.body[0].password).toBeUndefined();
    });

    it('200: obtiene un usuario por id', async () => {
      const res = await request(server).get('/usuarios/1');

      expect(res.status).toBe(200);
      expect(res.body.email).toBe('ana@test.com');
    });

    it('404: usuario que no existe', async () => {
      const res = await request(server).get('/usuarios/999');

      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Usuario con id 999 no encontrado');
    });

    it('400: id que no es número', async () => {
      const res = await request(server).get('/usuarios/abc');

      expect(res.status).toBe(400);
    });
  });

  // ───────────── ACTUALIZAR ─────────────
  describe('PATCH /usuarios/:id', () => {
    it('200: actualiza el nombre', async () => {
      const res = await request(server)
        .patch('/usuarios/1')
        .send({ nombre: 'Ana María' });

      expect(res.status).toBe(200);
      expect(res.body.nombre).toBe('Ana María');
    });

    it('400: correo inválido al actualizar', async () => {
      const res = await request(server)
        .patch('/usuarios/1')
        .send({ email: 'malo@' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('El correo no es válido');
    });

    it('409: no puede usar el correo de otro usuario', async () => {
      const res = await request(server)
        .patch('/usuarios/1')
        .send({ email: 'juan@test.com' });

      expect(res.status).toBe(409);
    });

    it('404: actualizar usuario que no existe', async () => {
      const res = await request(server)
        .patch('/usuarios/999')
        .send({ nombre: 'Nadie' });

      expect(res.status).toBe(404);
    });
  });

  // ───────────── ELIMINAR ─────────────
  describe('DELETE /usuarios/:id', () => {
    it('204: elimina y luego ya no existe (404)', async () => {
      const borrar = await request(server).delete('/usuarios/3');
      expect(borrar.status).toBe(204);

      const buscar = await request(server).get('/usuarios/3');
      expect(buscar.status).toBe(404);
    });

    it('404: eliminar usuario que no existe', async () => {
      const res = await request(server).delete('/usuarios/999');

      expect(res.status).toBe(404);
    });
  });

  // ───────────── INTEGRACIÓN CON LOGIN ─────────────
  it('un usuario recién creado puede hacer login', async () => {
    await request(server).post('/usuarios').send(nuevoUsuario);

    const res = await request(server)
      .post('/auth/login')
      .send({ email: nuevoUsuario.email, password: nuevoUsuario.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });
});
