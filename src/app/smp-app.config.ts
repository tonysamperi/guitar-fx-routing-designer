import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';

export const SMP_APP_CONFIG: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners()],
};
