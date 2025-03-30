import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe, Logger, ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);

  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    this.logger.error(`Prisma exception: ${exception.message}`);
    this.logger.debug(exception);

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    // Handle unique constraint violations
    if (exception.code === 'P2002') {
      status = HttpStatus.CONFLICT;
      const field = (exception.meta?.target as string[])?.join(', ');
      message = `Un utilisateur avec ce ${field} existe déjà`;
    }

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}

async function bootstrap() {
  // Create a global logger
  const logger = new Logger('App');

  // Set this to true to enable verbose logging during development
  const VERBOSE_LOGGING = true;

  logger.log('Starting API with verbose logging enabled...');

  // Enable verbose console output
  const app = await NestFactory.create(AppModule, {
    logger: VERBOSE_LOGGING ? ['log', 'error', 'warn', 'debug', 'verbose'] : ['error', 'warn'],
  });

  // Log when validation pipe triggers
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidUnknownValues: true,
    disableErrorMessages: false,
    enableDebugMessages: VERBOSE_LOGGING,
  }));

  // Add global exception filter for Prisma errors
  app.useGlobalFilters(new PrismaExceptionFilter());

  // Log CORS configuration
  logger.log('Configuring CORS...');
  app.enableCors({
    origin: '*', // In production, configure this with specific origins
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Log Swagger setup
  logger.log('Setting up Swagger documentation...');
  const config = new DocumentBuilder()
    .setTitle('API de Généalogie')
    .setDescription('API pour gérer des arbres généalogiques')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  // Add global middleware to log all requests
  app.use((req, res, next) => {
    logger.log(`Request ${req.method} ${req.url}`);
    const originalSend = res.send;
    res.send = function(body) {
      logger.log(`Response ${res.statusCode} ${req.method} ${req.url}`);
      return originalSend.call(this, body);
    };
    next();
  });

  // Start server with logging
  const port = process.env.PORT || 3001;
  await app.listen(port);
  logger.log(`Application is running on: http://localhost:${port}`);
  logger.log(`Swagger docs available at: http://localhost:${port}/docs`);
}
bootstrap();