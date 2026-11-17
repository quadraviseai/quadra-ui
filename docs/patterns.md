# Product patterns

These recipes demonstrate composition with QuadraUI. They are starting points: connect validation, persistence, loading, and errors to your product.

## Settings form

Use `Field` for each labeled control, `Input` or `Select` for values, and a submit `Button`. Validate on submit, associate error messages using `Field error`, and focus the first invalid control. Keep the form's state in the consuming application.

## Confirm a destructive action

Open a controlled `Dialog` from a button. Explain the consequence in its description, include Cancel and a `danger` button, and perform the action only after confirmation. Close the dialog and return focus to its trigger.

## Empty collection

Use `EmptyState` to explain what belongs in the space and provide a `Button` in `action` for the next step. The action should open a real creation flow.

## Feedback after saving

Keep a `Toast` mounted with an empty message. After a successful save, set its message; let the user dismiss it. Show an inline `Field error` or a persistent `Alert` when saving fails.

See [Starter.tsx](../examples/starter/Starter.tsx) for a composed project-editing flow.
