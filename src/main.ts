import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

// Punto de entrada: crea la app y la levanta en el puerto 3000
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
  console.log('🚀 API de eventos en http://localhost:3000');
}
await bootstrap();
