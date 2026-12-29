import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import type { Application } from "express";

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API de Películas",
      version: "1.0.0",
      description:
        "Documentación de la API REST de Películas (Node.js + Express + Prisma) migrada desde Java Spring Boot. Las rutas protegidas usan un token JWT: inicia sesión en /api/auth/login y pega el token en el botón Authorize.",
    },
    servers: [{ url: "http://localhost:3000", description: "Servidor local" }],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },

  apis: ["./src/routes/*.ts"],
};

const swaggerSpec = swaggerJSDoc(options);

export const swaggerDocs = (app: Application, port: number) => {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  console.log(`Documentación disponible en http://localhost:${port}/api-docs`);
};