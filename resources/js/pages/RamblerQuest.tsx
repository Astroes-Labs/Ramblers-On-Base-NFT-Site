// resources/js/pages/RamblerQuest.tsx
import { Head, router, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react';

import StarrySpaceBackground from '@/components/effects/StarrySpaceBackground';
import TempNav from '@/components/layout/TempNav';

/* ---------------- Types ---------------- */

interface PopupState {
    isOpen: boolean;
    type: 'info' | 'success' | 'error';
    title: string;
    message: string;
}

interface SpinResult {
    type: 'OG' | 'WL';
    message: string;
}

interface RamblerQuestProps {
    canRegister: boolean;
}

/* ---------------- Utils ---------------- */

const getFingerprint = () => {
    let fp = localStorage.getItem('rq_fp');

    if (!fp) {
        fp =
            navigator.userAgent +
            '|' +
            screen.width +
            'x' +
            screen.height +
            '|' +
            Intl.DateTimeFormat().resolvedOptions().timeZone;

        fp = btoa(fp);
        localStorage.setItem('rq_fp', fp);
    }

    return fp;
};

const formatRemainingTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    let msg = 'Try again in ';
    if (hours > 0) msg += `${hours} hour${hours !== 1 ? 's' : ''}`;
    if (hours > 0 && minutes > 0) msg += ' and ';
    if (minutes > 0) msg += `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    if (hours === 0 && minutes === 0) msg = 'Try again tomorrow';
    return msg;
};

/* ---------------- Wallet Modal ---------------- */

interface WalletInputModalProps {
    wallet: string;
    setWallet: (v: string) => void;
    xUsername: string;
    setXUsername: (v: string) => void;
    onSubmit: () => void;
    onCancel: () => void;
    error?: string;
    prize: 'OG' | 'WL';
}

const WalletInputModal: React.FC<WalletInputModalProps> = ({
    wallet,
    setWallet,
    xUsername,
    setXUsername,
    onSubmit,
    onCancel,
    error,
    prize,
}) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div className="w-full max-w-sm rounded-xl border border-purple-500/30 bg-gray-900 p-6">
            <div className="mb-4 text-center">
                <CheckCircle className="mx-auto mb-2 h-10 w-10 text-green-500" />
                <h3 className="text-xl font-bold text-white">
                    {prize === 'OG' ? 'OG Spot Secured' : 'You’re Whitelisted'}
                </h3>
                <p className="mt-1 text-sm text-gray-300">
                    Enter your wallet and X handle to confirm
                </p>
            </div>

            <input
                value={wallet}
                onChange={(e) => setWallet(e.target.value)}
                placeholder="0x..."
                className="w-full rounded-lg border border-purple-500/30 bg-gray-800 px-4 py-2 text-white focus:outline-none"
            />

            {/* Required X Username Field */}
            <div className="mt-4">
                <input
                    value={xUsername}
                    onChange={(e) => setXUsername(e.target.value)}
                    placeholder="@username (required)"
                    className="w-full rounded-lg border border-purple-500/30 bg-gray-800 px-4 py-2 text-white focus:outline-none"
                />
                <p className="mt-1 text-xs text-gray-400">
                    {/* Required — we'll use this for community updates & announcements */}
                </p>
            </div>

            {error && <p className="mt-2 text-sm text-red-500">{error}</p>}

            <div className="mt-4 flex gap-3">
                <button
                    onClick={onCancel}
                    className="flex-1 rounded-lg bg-gray-700 py-2 text-white"
                >
                    Cancel
                </button>
                <button
                    onClick={onSubmit}
                    className="flex-1 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 py-2 text-white"
                >
                    Submit
                </button>
            </div>
        </div>
    </div>
);

/* ---------------- Status Popup ---------------- */

const StatusPopup: React.FC<{
    popup: PopupState;
    onClose: () => void;
}> = ({ popup, onClose }) => {
    if (!popup.isOpen) return null;

    const Icon =
        popup.type === 'success'
            ? CheckCircle
            : popup.type === 'error'
              ? XCircle
              : AlertCircle;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-sm rounded-xl border border-purple-500/30 bg-gray-900 p-6 text-center">
                <Icon
                    className={`mx-auto mb-4 h-12 w-12 ${
                        popup.type === 'success'
                            ? 'text-green-500'
                            : popup.type === 'error'
                              ? 'text-red-500'
                              : 'text-yellow-500'
                    }`}
                />
                <h3 className="mb-2 text-xl font-bold text-white">
                    {popup.title}
                </h3>
                <p className="mb-6 text-gray-300">{popup.message}</p>
                <button
                    onClick={onClose}
                    className="w-full rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 py-2 text-white"
                >
                    OK
                </button>
            </div>
        </div>
    );
};

/* ---------------- Page ---------------- */

export default function RamblerQuest({ canRegister }: RamblerQuestProps) {
    const {
        spin,
        submit,
        already_whitelisted = false,
        whitelist_type = null,
        wallet: whitelistedWallet = null,
    } = usePage().props as any;

    const [rotation, setRotation] = useState(0);
    const [isSpinning, setIsSpinning] = useState(false);

    const [popup, setPopup] = useState<PopupState>({
        isOpen: false,
        type: 'info',
        title: '',
        message: '',
    });

    const [wallet, setWallet] = useState('');
    const [xUsername, setXUsername] = useState('');
    const [walletError, setWalletError] = useState('');
    const [pendingResult, setPendingResult] = useState<SpinResult | null>(null);

    // Whitelist status state
    const [isWhitelisted, setIsWhitelisted] = useState(already_whitelisted);
    const [whitelistInfo, setWhitelistInfo] = useState({
        type: whitelist_type,
        wallet: whitelistedWallet,
    });

    /* ---------- Check whitelist status on page load ---------- */
    useEffect(() => {
        if (already_whitelisted) {
            setIsWhitelisted(true);
            setWhitelistInfo({ type: whitelist_type, wallet: whitelistedWallet });
            return;
        }

        router.post(
            '/spin/status',
            {
                fingerprint: getFingerprint(),
            },
            {
                preserveScroll: true,
                preserveState: true,
                preserveUrl: true,
                onSuccess: (page) => {
                    const props = page.props as any;
                    if (props.already_whitelisted) {
                        setIsWhitelisted(true);
                        setWhitelistInfo({
                            type: props.whitelist_type,
                            wallet: props.wallet,
                        });

                        setPopup({
                            isOpen: true,
                            type: 'success',
                            title: 'Welcome Back!',
                            message: `You're already on the ${props.whitelist_type || 'whitelist'}! See you on mint day 🎉`,
                        });
                    }
                },
            },
        );
    }, []); // Run only once on mount

    /* ---------- React to spin result ---------- */
    useEffect(() => {
        if (!spin) return;

        if (!spin.canSpin) {
            const remainingSeconds = spin.remaining ?? 86400;
            setPopup({
                isOpen: true,
                type: 'error',
                title: 'Come Back Later',
                message: formatRemainingTime(remainingSeconds),
            });
            setIsSpinning(false);
            return;
        }

        localStorage.setItem('rq_last_spin', Date.now().toString());

        if (spin.prize === 'NONE') {
            setPopup({
                isOpen: true,
                type: 'info',
                title: 'No Win This Time',
                message: 'No reward on this spin. Try again tomorrow.',
            });
            setIsSpinning(false);
            return;
        }

        if (!isWhitelisted) {
            setPendingResult({
                type: spin.prize,
                message: '',
            });
        } else {
            setPopup({
                isOpen: true,
                type: 'success',
                title: 'Already Secured!',
                message: 'You’ve already claimed your spot. Enjoy your position!',
            });
        }

        setIsSpinning(false);
    }, [spin, isWhitelisted]);

    /* ---------- React to submit result ---------- */
    useEffect(() => {
        if (!submit) return;

        if (submit.already_whitelisted) {
            setPendingResult(null);
            setWallet('');
            setXUsername('');
            setWalletError('');

            setPopup({
                isOpen: true,
                type: 'success',
                title: 'Already Whitelisted!',
                message: submit.message || 'You are already on the whitelist. Good luck on mint day!',
            });
            return;
        }

        setPopup({
            isOpen: true,
            type: submit.success ? 'success' : 'error',
            title: submit.success ? 'Success' : 'Notice',
            message: submit.message,
        });

        if (submit.success) {
            setPendingResult(null);
            setWallet('');
            setXUsername('');
            setIsWhitelisted(true);
        }
    }, [submit]);

    /* ---------- Actions ---------- */
    const handleSpin = () => {
        if (isSpinning) return;

        setIsSpinning(true);
        setRotation((r) => r + Math.random() * 360 + 1440);

        const lastSpinStr = localStorage.getItem('rq_last_spin');
        if (lastSpinStr) {
            const lastSpin = parseInt(lastSpinStr, 10);
            const secondsSinceLast = (Date.now() - lastSpin) / 1000;
            if (secondsSinceLast < 86400) {
                const remainingSeconds = 86400 - secondsSinceLast;
                setPopup({
                    isOpen: true,
                    type: 'error',
                    title: 'Come Back Later',
                    message: formatRemainingTime(remainingSeconds),
                });
                setIsSpinning(false);
                return;
            }
        }

        router.post(
            '/spin/check',
            {
                fingerprint: getFingerprint(),
                client_time: new Date().toISOString(),
                client_tz: new Date().getTimezoneOffset(),
            },
            {
                preserveScroll: true,
                preserveState: true,
                preserveUrl: true,
                onFinish: () => setIsSpinning(false),
            },
        );
    };

    const handleWalletSubmit = () => {
        if (!/^0x[a-fA-F0-9]{40}$/.test(wallet)) {
            setWalletError('Enter a valid Ethereum address');
            return;
        }

        // Required X username validation
        const cleanedUsername = xUsername.trim().replace(/^@/, '');
        if (!cleanedUsername) {
            setWalletError('X username is required');
            return;
        }
        if (cleanedUsername.length < 3 || cleanedUsername.length > 50) {
            setWalletError('X username must be 3–50 characters');
            return;
        }
        // Optional: stricter validation (only letters, numbers, underscore)
        if (!/^[a-zA-Z0-9_]+$/.test(cleanedUsername)) {
            setWalletError('X username can only contain letters, numbers, and underscores');
            return;
        }

        setWalletError('');

        router.post(
            '/spin/submit',
            {
                wallet,
                x_username: cleanedUsername,  // always send cleaned version
                type: pendingResult?.type,
                fingerprint: getFingerprint(),
            },
            {
                preserveScroll: true,
                preserveState: true,
                preserveUrl: true,
            },
        );
    };

    return (
        <>
            <Head title="Rambler Quest" />
            <StarrySpaceBackground />

            <div className="relative z-10 min-h-screen pt-16">
                <TempNav canRegister={canRegister} />

                <div className="flex min-h-[calc(100vh-80px)] items-center justify-center p-4">
                    <div className="w-full max-w-md rounded-2xl border border-purple-500/20 bg-black/40 p-10 backdrop-blur">

                        {/* Whitelisted Success Banner */}
                        {isWhitelisted && (
                            <div className="mb-8 rounded-xl border border-green-500/50 bg-green-900/40 p-6 text-center backdrop-blur">
                                <CheckCircle className="mx-auto mb-3 h-12 w-12 text-green-400" />
                                <p className="text-xl font-bold text-green-300">
                                    ✓ You're Already Whitelisted!
                                </p>
                                {whitelistInfo.type && (
                                    <p className="mt-2 text-lg text-green-200">
                                        Type:{' '}
                                        <span className="font-bold">
                                            {whitelistInfo.type === 'OG' ? 'OG Spot 🔥' : 'Whitelist'}
                                        </span>
                                    </p>
                                )}
                                {whitelistInfo.wallet && (
                                    <p className="mt-1 text-sm text-green-400">
                                        Wallet: {whitelistInfo.wallet}
                                    </p>
                                )}
                                <p className="mt-4 text-sm text-green-300">
                                    Good luck on mint day! 🎉
                                </p>
                            </div>
                        )}

                        {!isWhitelisted && (
                            <>
                                <h2 className="mb-8 text-center text-3xl font-bold text-white">
                                    Spin the Wheel
                                </h2>

                                <div className="mb-8 flex justify-center">
                                    <div
                                        onClick={handleSpin}
                                        className="relative h-64 w-64 cursor-pointer rounded-full bg-gradient-to-r from-purple-600 to-pink-600"
                                        style={{
                                            transform: `rotate(${rotation}deg)`,
                                            transition: isSpinning
                                                ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)'
                                                : 'none',
                                        }}
                                    >
                                        <div className="absolute inset-10 flex items-center justify-center rounded-full bg-black text-2xl font-bold text-white">
                                            SPIN
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handleSpin}
                                    disabled={isSpinning}
                                    className="w-full rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 py-3 text-white disabled:opacity-50"
                                >
                                    {isSpinning ? 'Spinning...' : 'Click to Spin'}
                                </button>

                                <p className="mt-4 text-center text-sm text-purple-300">
                                    Spin once daily. OG spots are rare. WL still wins.
                                </p>
                            </>
                        )}

                        {isWhitelisted && (
                            <p className="mt-6 text-center text-sm text-purple-300">
                                {/* You can still spin daily for fun, but your spot is already secured. */}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {pendingResult && !isWhitelisted && (
                <WalletInputModal
                    wallet={wallet}
                    setWallet={setWallet}
                    xUsername={xUsername}
                    setXUsername={setXUsername}
                    onSubmit={handleWalletSubmit}
                    onCancel={() => setPendingResult(null)}
                    error={walletError}
                    prize={pendingResult.type}
                />
            )}

            <StatusPopup
                popup={popup}
                onClose={() => setPopup({ ...popup, isOpen: false })}
            />
        </>
    );
}