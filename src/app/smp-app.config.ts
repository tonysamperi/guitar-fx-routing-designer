import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideToastr } from '@openng/ngx-toastr';

export const SMP_APP_CONFIG: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideToastr({ closeButton: !0, preventDuplicates: !0, positionClass: 'toast-bottom-right' })],
};
