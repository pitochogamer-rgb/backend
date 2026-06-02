import swaggerAutogen from 'swagger-autogen';

const doc = {
  info: {
    title: 'Twitter/X Clone API',
    description: 'Documentação do projeto final de Backend',
  },
  host: 'localhost:5000',
  schemes: ['http'],
  securityDefinitions: {
    bearerAuth: {
      type: 'apiKey',
      name: 'Authorization',
      scheme: 'bearer',
      in: 'header',
    },
  },
};

const outputFile = './swagger/swagger-output.json';
const endpointsFiles = ['./server.js'];

swaggerAutogen()(outputFile, endpointsFiles, doc);
