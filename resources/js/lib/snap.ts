type SnapCallbacks = Record<
    'onSuccess' | 'onPending' | 'onError' | 'onClose',
    () => void
>;

type Snap = { pay: (token: string, callbacks: SnapCallbacks) => void };

declare global {
    interface Window {
        snap?: Snap;
    }
}

let loading: Promise<Snap> | undefined;

/** Loads the Midtrans payment window script once, only on a page that needs it. */
export function loadSnap(scriptUrl: string, clientKey: string): Promise<Snap> {
    loading ??= new Promise<Snap>((resolve, reject) => {
        const script = document.createElement('script');
        const fail = () => {
            // Forgotten, so the next press tries again.
            loading = undefined;
            script.remove();
            reject(new Error('Snap tidak bisa dimuat.'));
        };

        script.src = scriptUrl;
        script.dataset.clientKey = clientKey;
        script.onload = () => (window.snap ? resolve(window.snap) : fail());
        script.onerror = fail;
        document.head.append(script);
    });

    return loading;
}
