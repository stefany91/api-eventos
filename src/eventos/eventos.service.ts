import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

// Servicio de eventos: reglas de negocio de las inscripciones
@Injectable()
export class EventosService {
  // Eventos en memoria (sin base de datos, para la demo)
  private eventos = [
    { id: 1, nombre: 'Del código a la confianza', cupo: 2, inscritos: [] as string[] },
    { id: 2, nombre: 'Taller de NestJS', cupo: 30, inscritos: [] as string[] },
  ];

  listar() {
    return this.eventos.map((e) => ({
      id: e.id,
      nombre: e.nombre,
      cupo: e.cupo,
      inscritos: e.inscritos.length,
    }));
  }

  inscribir(eventoId: number, email: string) {
    const evento = this.eventos.find((e) => e.id === eventoId);
    if (!evento) {
      throw new NotFoundException('Evento no encontrado'); // 404
    }

    if (evento.inscritos.includes(email)) {
      throw new BadRequestException('Ya estás inscrito en este evento'); // 400
    }

    // B2
    if (evento.inscritos.length >= evento.cupo) { 
      throw new BadRequestException('Cupo lleno'); // 400
    }

    evento.inscritos.push(email);
    return {
      mensaje: 'Inscripción exitosa',
      evento: evento.nombre,
      inscritos: evento.inscritos.length,
      cupo: evento.cupo,
    };
  }
}
