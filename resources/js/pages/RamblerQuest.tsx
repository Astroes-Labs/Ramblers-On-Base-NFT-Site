// resources/js/pages/RamblerQuest.tsx
import { Head, router, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react';

import StarrySpaceBackground from '@/components/effects/StarrySpaceBackground';
import NavBar from '@/components/layout/NavBar';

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
    if (hours === 0 && minutes === 0) msg = 'Try again tomorrow'; // Fallback if <1 min
    return msg;
};

/* ---------------- Wallet Modal ---------------- */

interface WalletInputModalProps {
    wallet: string;
    setWallet: (v: string) => void;
    onSubmit: () => void;
    onCancel: () => void;
    error?: string;
    prize: 'OG' | 'WL';
}

const WalletInputModal: React.FC<WalletInputModalProps> = ({
    wallet,
    setWallet,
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
                    {prize === 'OG'
                        ? 'OG Spot Secured'
                        : 'You’re Whitelisted'}
                </h3>
                <p className="mt-1 text-sm text-gray-300">
                    Enter your wallet to confirm
                </p>
            </div>

            <input
                value={wallet}
                onChange={(e) => setWallet(e.target.value)}
                placeholder="0x..."
                className="w-full rounded-lg border border-purple-500/30 bg-gray-800 px-4 py-2 text-white focus:outline-none"
            />

            {error && (
                <p className="mt-2 text-sm text-red-500">{error}</p>
            )}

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
    const { spin, submit } = usePage().props as any;

    const [rotation, setRotation] = useState(0);
    const [isSpinning, setIsSpinning] = useState(false);

    const [popup, setPopup] = useState<PopupState>({
        isOpen: false,
        type: 'info',
        title: '',
        message: '',
    });

    const [wallet, setWallet] = useState('');
    const [walletError, setWalletError] = useState('');
    const [pendingResult, setPendingResult] = useState<SpinResult | null>(
        null,
    );

    /* ---------- React to spin result ---------- */

    useEffect(() => {
        if (!spin) return;

        if (!spin.canSpin) {
            const remainingSeconds = spin.remaining ?? 86400; // 24h fallback
            setPopup({
                isOpen: true,
                type: 'error',
                title: 'Come Back Later',
                message: formatRemainingTime(remainingSeconds),
            });
            setIsSpinning(false);
            return;
        }

        // Successful spin (canSpin true) - set local last spin time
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

        // Won OG or WL
        setPendingResult({
            type: spin.prize,
            message: '',
        });

        setIsSpinning(false);
    }, [spin]);

    /* ---------- React to submit result ---------- */

    useEffect(() => {
        if (!submit) return;

        setPopup({
            isOpen: true,
            type: submit.success ? 'success' : 'error',
            title: submit.success ? 'Success' : 'Notice',
            message: submit.message,
        });

        if (submit.success) {
            setPendingResult(null);
            setWallet('');
        }
    }, [submit]);

    /* ---------- Actions ---------- */

    const handleSpin = () => {
        if (isSpinning) return;

        setIsSpinning(true);
        setRotation((r) => r + Math.random() * 360 + 1440);

        // Local check first
        const lastSpinStr = localStorage.getItem('rq_last_spin');
        if (lastSpinStr) {
            const lastSpin = parseInt(lastSpinStr, 10);
            const secondsSinceLast = (Date.now() - lastSpin) / 1000;
            if (secondsSinceLast < 86400) { // 24 hours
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

        // Proceed to server check if local passes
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

        setWalletError('');

        router.post(
            '/spin/submit',
            {
                wallet,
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
                <NavBar canRegister={canRegister} />

                <div className="flex min-h-[calc(100vh-80px)] items-center justify-center p-4">
                    <div className="w-full max-w-md rounded-2xl border border-purple-500/20 bg-black/40 p-10 backdrop-blur">
                        <h2 className="mb-8 text-center text-3xl font-bold text-white">
                            Spin the Wheel
                        </h2>

                        <div className="mb-8 flex justify-center">
                            <div
                                onClick={handleSpin}
                                className="relative h-64 w-64 cursor-pointer rounded-full bg-gradient-to-r from-purple-600 to-pink-600"
                                style={{
                                    transform: `rotate(${rotation}deg)`,
                                    transition: isSpinning ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none',
                                }}
                            >
                                <div className="absolute inset-10 flex items-center justify-center rounded-full bg-black text-white text-2xl font-bold">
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
                    </div>
                </div>
            </div>

            {pendingResult && (
                <WalletInputModal
                    wallet={wallet}
                    setWallet={setWallet}
                    onSubmit={handleWalletSubmit}
                    onCancel={() => setPendingResult(null)}
                    error={walletError}
                    prize={pendingResult.type}
                />
            )}

            <StatusPopup
                popup={popup}
                onClose={() =>
                    setPopup({ ...popup, isOpen: false })
                }
            />
        </>
    );
}