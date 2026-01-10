import NavLinks from '@/components/layout/NavLinks';
import { dashboard, register } from '@/routes';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

// Define the expected props structure for NavBar
interface NavBarProps {
    canRegister: boolean; // Expecting a boolean prop
}

export default function NavBar({ canRegister }: NavBarProps) {
    const { auth } = usePage<SharedData>().props;
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
    return (
        <>
            <nav className="bg-transaparent/50 fixed top-0 z-20 w-full border-b border-white/10 backdrop-blur-xl">
                <div className="mx-auto max-w-full px-1 sm:px-2 lg:px-4 xl:max-w-screen-2xl">
                    <div className="flex h-16 items-center justify-between">
                        {/* Logo */}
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

                        {/* Auth Links & Mobile Toggle */}
                        <div className="flex items-center space-x-6">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    {/* Desktop Links */}
                                    <div className="hidden items-center space-x-6 sm:flex">
                                        <NavLinks />
                                        {canRegister && (
                                            <Link
                                                href={register()}
                                                className="pixel-title transform rounded-xl border-4 border-transparent bg-[#fc6938] px-2 py-2.5 text-xs text-white shadow-lg transition hover:scale-105 hover:border-white hover:text-yellow-300"
                                            >
                                                Connect Wallet
                                            </Link>
                                        )}
                                    </div>

                                    {/* Mobile Menu Button */}
                                    <div className="sm:hidden">
                                        <button
                                            onClick={toggleMenu}
                                            type="button"
                                            className="p-2 text-gray-400 hover:text-white focus:ring-2 focus:ring-white focus:outline-none"
                                            aria-controls="mobile-menu"
                                            aria-expanded={isMenuOpen}
                                        >
                                            <span className="sr-only">
                                                Open main menu
                                            </span>
                                            {isMenuOpen ? (
                                                <svg
                                                    className="block h-6 w-6"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    aria-hidden="true"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="2"
                                                        d="M6 18L18 6M6 6l12 12"
                                                    />
                                                </svg>
                                            ) : (
                                                <svg
                                                    className="block h-6 w-6"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    aria-hidden="true"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="2"
                                                        d="M4 6h16M4 12h16M4 18h16"
                                                    />
                                                </svg>
                                            )}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Mobile Menu Dropdown (FIXED: Added absolute, inset-x-0, top-16, and background) */}
                {isMenuOpen && (
                    <div
                        className="absolute inset-x-0 top-16 border-t border-white/10 bg-[#0a001f] backdrop-blur-xl sm:hidden"
                        id="mobile-menu"
                    >
                        <div className="flex w-full flex-col items-center space-y-2 py-3">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="block rounded-md px-3 py-2 text-base font-medium text-white"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <NavLinks />
                                    {canRegister && (
                                        <Link
                                            href={register()}
                                            className="pixel-title mx-auto mt-4 block transform rounded-xl border-4 border-transparent bg-[#fc6938] px-6 py-2.5 text-center text-sm font-semibold text-white shadow-lg transition hover:scale-[1.02] hover:border-white hover:text-yellow-300"
                                        >
                                            Connect Wallet
                                        </Link>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                )}
            </nav>
        </>
    );
}
