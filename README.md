# LogiTrack Express · Actividad 2 Individual (DI 0488)

Interfaz móvil/tablet para operarios de almacén: recepción, inspección y clasificación de paquetes en cinta transportadora.
Construida con **Ionic 9 + Angular 22 (100 % standalone)**, estado reactivo con **Signals**, accesibilidad **WCAG 2.1 AA (Lighthouse 100/100)**, despliegue local con **Docker + LocalStack (AWS S3 emulado)**, **CI/CD con GitHub Actions** y producción en **Vercel**.

- Autor: Víctor de Lucas Fernández · 2º DAM · Curso 2026/2027
- Repositorio: https://github.com/delucasfernandezvictor-arch/Actividad-2-Individual

## Arquitectura (MVVM / Component-Driven)

```
src/app/
├── models/package.model.ts          Model: WarehousePackage, tipos de prioridad/estado, etiquetas
├── services/package.service.ts      Estado único: signal privada + vista de solo lectura + computed
├── components/package-card/         Componente presentacional: input() + @Output() statusChange
├── home/                            Página contenedora (ViewModel de la vista): filtros con computed()
├── app.component.ts / app.routes.ts Raíz standalone + rutas con loadComponent
src/main.ts                          bootstrapApplication (sin NgModule)
```

## Scripts

| Comando | Qué hace |
|---|---|
| `npm start` / `ionic serve` | Servidor de desarrollo |
| `npm run lint` | ESLint (TypeScript + plantillas + reglas de accesibilidad) |
| `npm run test:ci` | Tests unitarios con Vitest (11 tests) |
| `npm run build` | Build de producción en `www/` |
| `npm run docker:up` | Construye la imagen y arranca app (http://localhost:8080) y LocalStack (4566) |
| `npm run docker:deploy-s3` | Publica la build en el bucket S3 emulado |
| `npm run docker:down` | Para y elimina los contenedores |
| `npm run demo:fuga-ia` | Reproduce la fuga de suscripciones del código generado por la IA (Tarea 5) |

## Despliegue local con Docker + emulador de AWS

```bash
docker compose up -d --build --wait      # app en nginx (8080) + LocalStack (4566)
docker compose run --build --rm deploy-s3   # crea bucket, website hosting, política pública y sync
```

- App en contenedor nginx: http://localhost:8080
- Sitio estático en S3 (LocalStack): http://logitrack-express.s3-website.localhost.localstack.cloud:4566/

## CI/CD

`.github/workflows/ci-cd.yml` se ejecuta en cada push a `desarrollo` y `main` y en las PR a `main`:

1. **calidad**: `npm ci` → lint → tests → build → artefacto `www`.
2. **docker-aws**: `docker compose up --build --wait` → smoke tests de nginx (rutas y cabeceras) → despliegue en S3 de LocalStack → verificación del sitio.
3. **Vercel** (CD): la integración Git de Vercel despliega `main` en producción y cada push a `desarrollo` como preview.

## Accesibilidad

| Problema detectado (Lighthouse 85) | Criterio WCAG | Solución |
|---|---|---|
| Botones solo icono sin nombre accesible | 4.1.2 Nombre, función, valor | `aria-label` dinámico con el código de seguimiento |
| Contraste de `ion-badge` y etiquetas 1.97–3.88:1 | 1.4.3 Contraste mínimo | Paleta nueva ≥ 6.54:1 |
| `user-scalable=no` / `maximum-scale=1` | 1.4.4 Cambio de tamaño del texto | Zoom permitido |

Resultado final: **Accesibilidad 100 · Buenas prácticas 100 · SEO 100** (informes en `evidencias/04_accesibilidad`).
