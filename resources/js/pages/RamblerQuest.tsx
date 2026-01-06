import { Head, router } from '@inertiajs/react';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import React, { useState } from 'react';

import StarrySpaceBackground from '@/components/effects/StarrySpaceBackground';
import NavBar from '@/components/layout/NavBar';

/* ---------------- Types ---------------- */

interface SpinResult {
    type: 'OG' | 'WL';
    message: string;
}

interface PopupState {
    isOpen: boolean;
    type: 'info' | 'success' | 'error';
    title: string;
    message: string;
}

interface RamblerQuestProps {
    canRegister: boolean;
}

/* ---------------- Wallet Modal ---------------- */

interface WalletInputModalProps {
    walletInput: string;
    setWalletInput: (wallet: string) => void;
    handleWalletSubmit: () => void;
    onCancel: () => void;
}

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
            Intl.DateTimeFormat().resolvedOptions().timeZone +
            '|' +
            Math.random().toString(36).substring(2);

        fp = btoa(fp);
        localStorage.setItem('rq_fp', fp);
    }

    return fp;
};

const WalletInputModal: React.FC<WalletInputModalProps> = ({
    walletInput,
    setWalletInput,
    handleWalletSubmit,
    onCancel,
}) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="w-full max-w-sm rounded-lg border border-purple-500/30 bg-gray-900 p-6">
            <h3 className="mb-4 text-xl font-bold text-white">
                Enter Your Wallet Address
            </h3>

            <input
                type="text"
                value={walletInput}
                onChange={(e) => setWalletInput(e.target.value)}
                placeholder="0x..."
                className="mb-4 w-full rounded-lg border border-purple-500/30 bg-gray-800 px-4 py-2 text-white focus:border-purple-500 focus:outline-none"
            />

            <div className="flex gap-3">
                <button
                    onClick={onCancel}
                    className="flex-1 rounded-lg bg-gray-700 px-4 py-2 text-white hover:bg-gray-600"
                >
                    Cancel
                </button>

                <button
                    onClick={handleWalletSubmit}
                    disabled={!walletInput}
                    className="flex-1 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-white disabled:opacity-50"
                >
                    Submit
                </button>
            </div>
        </div>
    </div>
);

/* ---------------- Status Popup ---------------- */

interface StatusPopupProps {
    popup: PopupState;
    onClose: () => void;
}

const StatusPopup: React.FC<StatusPopupProps> = ({ popup, onClose }) => {
    if (!popup.isOpen) return null;

    const Icon =
        popup.type === 'success'
            ? CheckCircle
            : popup.type === 'error'
              ? XCircle
              : AlertCircle;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-lg border border-purple-500/30 bg-gray-900 p-6 text-center">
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

/* ---------------- Main Page ---------------- */

export default function RamblerQuest({ canRegister }: RamblerQuestProps) {
    const [isSpinning, setIsSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);

    const [popup, setPopup] = useState<PopupState>({
        isOpen: false,
        type: 'info',
        title: '',
        message: '',
    });

    const [showWalletInput, setShowWalletInput] = useState(false);
    const [walletInput, setWalletInput] = useState('');
    const [pendingResult, setPendingResult] = useState<SpinResult | null>(null);

    /* --------- Spin Logic --------- */

    const handleSpin = () => {
        if (isSpinning) return;

        setIsSpinning(true);

        const spinDegrees = Math.random() * 360 + 1440;
        setRotation((prev) => prev + spinDegrees);

        setTimeout(() => {
            router.post(
                '/spin/check',
                {
                    fingerprint: getFingerprint(),
                },
                {
                    preserveScroll: true,
                    onSuccess: (page: any) => {
                        const data = page.props.spin;

                        if (!data.canSpin) {
                            setPopup({
                                isOpen: true,
                                type: 'error',
                                title: 'Try Again Later',
                                message: `You can spin again in ${data.timeRemaining}.`,
                            });
                            setIsSpinning(false);
                            return;
                        }

                        setPendingResult(data.result);
                        setShowWalletInput(true);
                        setIsSpinning(false);
                    },
                    onError: () => {
                        setPopup({
                            isOpen: true,
                            type: 'error',
                            title: 'Error',
                            message: 'Something went wrong. Please try again.',
                        });
                        setIsSpinning(false);
                    },
                },
            );
        }, 2000);
    };

    /* --------- Wallet Submit --------- */

    const handleWalletSubmit = () => {
        if (!walletInput || !pendingResult) return;

        router.post(
            '/spin/submit',
            {
                wallet: walletInput,
                type: pendingResult.type,
                fingerprint: getFingerprint(),
            },
            {
                preserveScroll: true,
                onSuccess: (page: any) => {
                    const data = page.props.submit;

                    setPopup({
                        isOpen: true,
                        type: data.success ? 'success' : 'error',
                        title: data.success ? 'Success' : 'Notice',
                        message: data.message,
                    });

                    setShowWalletInput(false);
                    setWalletInput('');
                    setPendingResult(null);
                },
                onError: () => {
                    setPopup({
                        isOpen: true,
                        type: 'error',
                        title: 'Error',
                        message: 'Failed to submit wallet.',
                    });
                },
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
                    <div className="w-full max-w-md rounded-2xl border border-purple-500/20 bg-black/40 p-12 backdrop-blur">
                        <h2 className="mb-8 text-center text-3xl font-bold text-white">
                            Spin the Wheel
                        </h2>

                        <div className="mb-8 flex justify-center">
                            <div
                                className="relative h-64 w-64 cursor-pointer rounded-full bg-gradient-to-r from-purple-600 to-pink-600 transition-transform"
                                style={{
                                    transform: `rotate(${rotation}deg)`,
                                    transitionDuration: isSpinning
                                        ? '2s'
                                        : '0s',
                                }}
                                onClick={handleSpin}
                            >
                                <div className="absolute inset-10 flex items-center justify-center rounded-full bg-black text-white">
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
                            5% chance to win OG Free Mint • Spin once per day
                        </p>
                    </div>
                </div>
            </div>

            {showWalletInput && (
                <WalletInputModal
                    walletInput={walletInput}
                    setWalletInput={setWalletInput}
                    handleWalletSubmit={handleWalletSubmit}
                    onCancel={() => setShowWalletInput(false)}
                />
            )}

            <StatusPopup
                popup={popup}
                onClose={() => setPopup({ ...popup, isOpen: false })}
            />
        </>
    );
}
