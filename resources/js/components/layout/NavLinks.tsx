import { home } from '@/routes';
import rambler from '@/routes/rambler';
import { Link } from '@inertiajs/react';

// Nav Links

export default function NavLinks() {
    const navClasses =
        'nav-link-glow pixel-title text-yellow-300 transition hover:text-white text-xs ';

    return (
        <>
            <Link
                href={home()}
                className={navClasses}
            >
                Home
            </Link>
            <Link
                href={rambler.quest.url()} // Note: Use .url() if rambler.quest returns an object
                className={navClasses}
            >
                Rambler Quest
            </Link>
            <Link
                href={home()}
                className={navClasses}
            >
                Trait Store
            </Link>
            <Link
                href={home()}
                className={navClasses}
            >
                Vibes Vault
            </Link>
            <Link
                href={home()}
                className={navClasses}
            >
                Arcade
            </Link>
            <Link
                href={home()}
                className={navClasses}
            >
                Lore
            </Link>
        </>
    );
}
