import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { API_BASE_URL } from './core/api/quick-check-api';

/**
 * Публічна адреса бекенду english-teacher (Azure Container Apps), без «/» в кінці, напр.
 * https://english-teacher-api.<...>.westeurope.azurecontainerapps.io. Потрібна продакшн-збірці (GitHub Pages);
 * під час `ng serve` не використовується: /api іде через proxy.conf.json на localhost:5280.
 */
const PRODUCTION_API_BASE_URL = '';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withFetch()),
    provideRouter(routes, withComponentInputBinding()),
    { provide: API_BASE_URL, useValue: isDevMode() ? '' : PRODUCTION_API_BASE_URL },
  ],
};
