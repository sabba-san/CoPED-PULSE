import './bootstrap';
import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { PreferencesProvider } from './i18n/Preferences';
import { prefersReducedMotion } from './Utils/motion';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(`./Pages/${name}.jsx`, import.meta.glob('./Pages/**/*.jsx')),
    setup({ el, App, props, plugin }) {
        createRoot(el).render(
            <PreferencesProvider>
                <App {...props} />
            </PreferencesProvider>,
        );
    },
    progress: {
        color: '#4B5563',
    },
    defaults: {
        // Cross-fade between pages. Saves and filters that keep their place on the page do not fade.
        visitOptions: (href, options) => ({
            viewTransition:
                !options.preserveState && !options.preserveScroll && !options.only?.length && !prefersReducedMotion(),
        }),
    },
});