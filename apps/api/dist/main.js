"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var PrismaExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaExceptionFilter = void 0;
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const swagger_1 = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let PrismaExceptionFilter = PrismaExceptionFilter_1 = class PrismaExceptionFilter {
    constructor() {
        this.logger = new common_1.Logger(PrismaExceptionFilter_1.name);
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        this.logger.error(`Prisma exception: ${exception.message}`);
        this.logger.debug(exception);
        let status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal server error';
        if (exception.code === 'P2002') {
            status = common_1.HttpStatus.CONFLICT;
            const field = exception.meta?.target?.join(', ');
            message = `Un utilisateur avec ce ${field} existe déjà`;
        }
        response.status(status).json({
            statusCode: status,
            message,
            timestamp: new Date().toISOString(),
        });
    }
};
exports.PrismaExceptionFilter = PrismaExceptionFilter;
exports.PrismaExceptionFilter = PrismaExceptionFilter = PrismaExceptionFilter_1 = __decorate([
    (0, common_1.Catch)(client_1.Prisma.PrismaClientKnownRequestError)
], PrismaExceptionFilter);
async function bootstrap() {
    const logger = new common_1.Logger('App');
    const VERBOSE_LOGGING = true;
    logger.log('Starting API with verbose logging enabled...');
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        logger: VERBOSE_LOGGING ? ['log', 'error', 'warn', 'debug', 'verbose'] : ['error', 'warn'],
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidUnknownValues: true,
        disableErrorMessages: false,
        enableDebugMessages: VERBOSE_LOGGING,
    }));
    app.useGlobalFilters(new PrismaExceptionFilter());
    logger.log('Configuring CORS...');
    app.enableCors({
        origin: '*',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        credentials: true,
    });
    logger.log('Setting up Swagger documentation...');
    const config = new swagger_1.DocumentBuilder()
        .setTitle('API de Généalogie')
        .setDescription('API pour gérer des arbres généalogiques')
        .setVersion('1.0')
        .addBearerAuth()
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('docs', app, document);
    app.use((req, res, next) => {
        logger.log(`Request ${req.method} ${req.url}`);
        const originalSend = res.send;
        res.send = function (body) {
            logger.log(`Response ${res.statusCode} ${req.method} ${req.url}`);
            return originalSend.call(this, body);
        };
        next();
    });
    const port = process.env.PORT || 3001;
    await app.listen(port);
    logger.log(`Application is running on: http://localhost:${port}`);
    logger.log(`Swagger docs available at: http://localhost:${port}/docs`);
}
bootstrap();
//# sourceMappingURL=main.js.map