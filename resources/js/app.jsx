import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { LazyMotion, MotionConfig } from 'motion/react';

const loadMotionFeatures = () =>
    import('./lib/motionFeatures').then((mod) => mod.default);

const appName = import.meta.env.VITE_APP_NAME || 'MyHabit';

createInertiaApp({
    title: (title) => title || appName,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <LazyMotion features={loadMotionFeatures}>
                <MotionConfig reducedMotion="user">
                    <App {...props} />
                </MotionConfig>
            </LazyMotion>
        );
    },
    progress: {
        color: '#4B5563',
    },
});
