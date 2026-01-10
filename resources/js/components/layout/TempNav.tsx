import { Link } from '@inertiajs/react';

interface TempNavProps {
    canRegister: boolean;
}

export default function TempNav({ canRegister }: TempNavProps) {
    return (
        <nav className="fixed top-0 z-20 w-full border-b border-white/10 bg-transparent/50 backdrop-blur-xl">
            <div className="mx-auto max-w-full px-1 sm:px-2 lg:px-4 xl:max-w-screen-2xl">
                <div className="flex h-16 items-center justify-center">
                    {/* Logo only */}
                    <Link href="/" className="flex items-center space-x-3">
                        <img
                            src="/logo.png"
                            alt={import.meta.env.VITE_APP_NAME}
                            className="h-8 w-auto"
                        />
                        <span className="pixel-body text-2xl font-bold text-white">
                            {import.meta.env.VITE_APP_NAME}
                        </span>
                    </Link>
                </div>
            </div>
        </nav>
    );
}
