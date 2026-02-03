export class BaseController {
    // Basic state management for controllers
    isLoading: boolean = false;
    error: string | null = null;
    notification: string | null = null; // Success messages

    listeners: (() => void)[] = [];

    subscribe(listener: () => void) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    protected notify() {
        this.listeners.forEach(l => l());
    }

    protected setLoading(loading: boolean) {
        this.isLoading = loading;
        this.notify();
    }

    protected setError(error: string | null) {
        this.error = error;
        this.notify();
    }

    protected setNotification(message: string | null) {
        this.notification = message;
        this.notify();
    }

    public clearState() {
        this.isLoading = false;
        this.error = null;
        this.notification = null;
        this.notify();
    }
}
