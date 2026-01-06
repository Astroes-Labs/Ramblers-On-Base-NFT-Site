import { Head } from '@inertiajs/react';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import React, { useState } from 'react';

import StarrySpaceBackground from '@/components/effects/StarrySpaceBackground';
import NavBar from '@/components/layout/NavBar';

// =======================================================
// TYPES
// =======================================================

interface SpinResult {
    type: 'OG' | 'WL' | 'NONE';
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

// =======================================================
// HELPERS
// =======================================================

const getFingerprint = (): string => {
    let fp = localStorage.getItem('rq_fp');

    if (!fp) {
        fp = crypto.randomUUID();
        localStorage.setItem('rq_fp', fp);
    }

    return fp;
};

// =======================================================
// WALLET MODAL
// =======================================================

interface WalletInputModalProps {
    walletInput: string;
    setWalletInput: (wallet: string) => void;
    onSubmit: () => Promise<void>;
    onCancel: () => void;
}

const WalletInputModal: React.FC<WalletInputModalProps> = ({
    walletInput,
    setWalletInput,
    onSubmit,
    onCancel,
}) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-sm rounded-lg border border-purple-500/30 bg-gray-900 p-6">
                <h3 className="mb-4 text-xl font-bold text-white">
                    Enter Your Wallet Address
                </h3>

                <input
                    type="text"
                    value={walletInput}
                    onChange={(e) => setWalletInput(e.target.value)}
                    placeholder="0x..."
                    className="mb-4 w-full rounded-lg border border-purple-500/30 bg-gray-800 px-4 py-2 text-white outline-none focus:border-purple-500"
                />

                <div className="flex gap-3">
                    <button
                        onClick={onCancel}
                        className="flex-1 rounded-lg bg-gray-700 px-4 py-2 text-white hover:bg-gray-600"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={onSubmit}
                        disabled={!walletInput}
                        className="flex-1 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-white hover:from-purple-700 hover:to-pink-700 disabled:opacity-50"
                    >
                        Submit
                    </button>
                </div>
            </div>
        </div>
    );
};

// =======================================================
// STATUS POPUP
// =======================================================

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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="flex w-full max-w-sm flex-col items-center rounded-lg border border-purple-500/30 bg-gray-900 p-6">
                <Icon
                    className={`mb-4 h-12 w-12 ${
                        popup.type === 'success'
                            ? 'text-green-500'
                            : popup.type === 'error'
                            ? 'text-red-500'
                            : 'text-yellow-500'
                    }`}
                />

                <h3 className="mb-2 text-center text-xl font-bold text-white">
                    {popup.title}
                </h3>

                <p className="mb-6 text-center text-gray-300">
                    {popup.message}
                </p>

                <button
                    onClick={onClose}
                    className="w-full rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-white hover:from-purple-700 hover:to-pink-700"
                >
                    OK
                </button>
            </div>
        </div>
    );
};

// =======================================================
// MAIN PAGE
// =======================================================

export default function RamblerQuest({ canRegister = true }: RamblerQuestProps) {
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

    // ---------------------------------------------------
    // SPIN RESULT LOGIC
    // ---------------------------------------------------

    const determineWinResult = (): SpinResult => {
        const roll = Math.random() * 100;

        if (roll <= 5) {
            return { type: 'OG', message: 'You won an OG spot!' };
        }

        if (roll <= 50) {
            return { type: 'WL', message: 'You won a whitelist spot!' };
        }

        return { type: 'NONE', message: 'No prize this time. Try again tomorrow.' };
    };

    // ---------------------------------------------------
    // SPIN HANDLER
    // ---------------------------------------------------

    const handleSpin = async () => {
        if (isSpinning) return;

        setIsSpinning(true);

        const spinDegrees = Math.random() * 360 + 1440;
        setRotation((prev) => prev + spinDegrees);

        setTimeout(checkSpinEligibility, 2000);
    };

    const checkSpinEligibility = async () => {
        try {
            const response = await fetch('/api/spin/check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fingerprint: getFingerprint(),
                    userAgent: navigator.userAgent,
                }),
            });

            const data = await response.json();

            if (!data.canSpin) {
                setPopup({
                    isOpen: true,
                    type: 'error',
                    title: 'Try Again Later',
                    message: `You can spin again in ${Math.ceil(
                        data.remaining / 3600
                    )} hour(s).`,
                });
                setIsSpinning(false);
                return;
            }

            const result = determineWinResult();

            if (result.type === 'NONE') {
                setPopup({
                    isOpen: true,
                    type: 'info',
                    title: 'No Luck Today',
                    message: result.message,
                });
                setIsSpinning(false);
                return;
            }

            setPendingResult(result);
            setShowWalletInput(true);
        } catch {
            setPopup({
                isOpen: true,
                type: 'error',
                title: 'Error',
                message: 'Something went wrong. Please try again.',
            });
        }

        setIsSpinning(false);
    };

    // ---------------------------------------------------
    // WALLET SUBMIT
    // ---------------------------------------------------

    const handleWalletSubmit = async () => {
        if (!walletInput || !pendingResult) return;

        try {
            const response = await fetch('/api/spin/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    wallet: walletInput,
                    type: pendingResult.type,
                    fingerprint: getFingerprint(),
                }),
            });

            const data = await response.json();

            if (data.success) {
                setPopup({
                    isOpen: true,
                    type: 'success',
                    title: 'Success',
                    message: `You have been added to the ${pendingResult.type} list.`,
                });
            } else {
                setPopup({
                    isOpen: true,
                    type: 'error',
                    title: 'Already Registered',
                    message: data.message ?? 'You are already on the list.',
                });
            }
        } catch {
            setPopup({
                isOpen: true,
                type: 'error',
                title: 'Error',
                message: 'Failed to submit wallet.',
            });
        }

        setShowWalletInput(false);
        setWalletInput('');
        setPendingResult(null);
    };

    // ---------------------------------------------------

    return (
        <>
            <Head title="Rambler Quest" />
            <StarrySpaceBackground />

            <div className="relative z-10 flex min-h-screen flex-col pt-16">
                <NavBar canRegister={canRegister} />

                <div className="flex min-h-[calc(100vh-80px)] items-center justify-center p-4">
                    <div className="w-full max-w-md rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-900/40 to-black/40 p-12 backdrop-blur-lg">
                        <h2 className="mb-8 text-center text-3xl font-bold text-white">
                            Spin the Wheel
                        </h2>

                        <div className="mb-8 flex justify-center">
                            <div className="relative h-64 w-64">
                                <div
                                    className="flex h-full w-full cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-pink-600 transition-transform"
                                    style={{
                                        transform: `rotate(${rotation}deg)`,
                                        transitionDuration: isSpinning ? '2s' : '0s',
                                        transitionTimingFunction:
                                            'cubic-bezier(0.17, 0.67, 0.12, 0.98)',
                                    }}
                                    onClick={!isSpinning ? handleSpin : undefined}
                                >
                                    <div className="absolute flex h-40 w-40 items-center justify-center rounded-full bg-black">
                                        <span className="text-white font-bold">
                                            SPIN
                                        </span>
                                    </div>
                                </div>

                                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 border-l-6 border-r-6 border-t-8 border-l-transparent border-r-transparent border-t-yellow-400" />
                            </div>
                        </div>

                        <button
                            onClick={handleSpin}
                            disabled={isSpinning}
                            className="w-full rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 py-3 font-bold text-white hover:from-purple-700 hover:to-pink-700 disabled:opacity-50"
                        >
                            {isSpinning ? 'Spinning...' : 'Click to Spin'}
                        </button>

                        <p className="mt-4 text-center text-sm text-purple-300">
                            5% OG • 45% WL • 50% No Prize • One spin per day
                        </p>
                    </div>
                </div>
            </div>

            {showWalletInput && (
                <WalletInputModal
                    walletInput={walletInput}
                    setWalletInput={setWalletInput}
                    onSubmit={handleWalletSubmit}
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
