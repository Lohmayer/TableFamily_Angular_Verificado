    import { provideHttpClient } from '@angular/common/http';
    import { bootstrapApplication } from '@angular/platform-browser';
    import {
    provideRouter,
    withInMemoryScrolling
    } from '@angular/router';

    import { AppComponent } from './app/app.component';
    import { routes } from './app/app.routes';

    /**
     * Inicia TableFamily y configura sus servicios globales.
     */
    bootstrapApplication(AppComponent, {
    providers: [
        provideHttpClient(),

        provideRouter(
        routes,
        withInMemoryScrolling({
            scrollPositionRestoration: 'enabled',
            anchorScrolling: 'enabled'
        })
        )
    ]
    }).catch(console.error);