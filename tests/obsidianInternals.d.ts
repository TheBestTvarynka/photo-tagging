import 'obsidian';

// The undocumented plugin and command managers the tests use to enable and
// drive the plugin.
declare module 'obsidian' {
    interface App {
        commands: {
            // Returns false when the command does not exist or its
            // `checkCallback` reports it unavailable.
            executeCommandById(id: string): boolean;
        };
        plugins: {
            plugins: Record<string, unknown>;
            isEnabled(): boolean;
            setEnable(enabled: boolean): Promise<void>;
            enablePluginAndSave(id: string): Promise<boolean>;
        };
    }
}
