export interface ConfirmOptions {
  title: string;
  message: string;
  /** Names the action, for example "Delete". */
  confirmLabel: string;
  /** Styles the confirm button as dangerous. Use it for what cannot be undone. */
  destructive?: boolean;
  /** Runs once the user confirms. The dialog shows progress and stays open until it settles. */
  action: () => Promise<unknown>;
}
