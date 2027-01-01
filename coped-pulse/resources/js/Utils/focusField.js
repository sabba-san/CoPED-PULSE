/** Puts the cursor in a form field and brings it to the middle of the screen, so its error is never off screen. */
export const focusField = (id) => {
    const field = document.getElementById(id);
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: 'center' });
};
