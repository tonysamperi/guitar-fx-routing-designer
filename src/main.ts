import { bootstrapApplication } from '@angular/platform-browser';
import { SMP_APP_CONFIG } from './app/smp-app.config';
import { SmpAppComponent } from './app/app.component';

bootstrapApplication(SmpAppComponent, SMP_APP_CONFIG).catch((err) => console.error(err));
