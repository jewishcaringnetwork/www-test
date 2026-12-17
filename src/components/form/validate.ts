/**
 * Client-side validation for forms built from these components. Our
 * messages replace the browser's bubbles: each control carries its own
 * (`data-missing`, `data-invalid`) and the id of the error line to fill in
 * (`data-error-id`). A "one of these" group (`data-require-one`) owns the
 * error line for its fields.
 */

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const problem = (control: Control) => {
	const { validity, dataset } = control;
	if (validity.valueMissing) return dataset.missing ?? null;
	if (validity.valid) return null;
	return dataset.invalid ?? null;
};

/** Sets the owner's error line and marks `invalid` among `controls`. */
const show = (
	owner: HTMLElement,
	message: string | null,
	controls: Control[],
	invalid: Control[],
) => {
	const error = document.getElementById(owner.dataset.errorId ?? '');
	if (error) {
		error.hidden = !message;
		error.querySelector('[data-error-text]')!.textContent = message ?? '';
	}
	for (const control of controls) {
		if (invalid.includes(control)) {
			control.setAttribute('aria-invalid', 'true');
		} else control.removeAttribute('aria-invalid');
	}
};

/** Shows or clears every error; returns the first control to fix. */
export const validate = (form: HTMLFormElement): Control | null => {
	let first: Control | null = null;
	const owners = form.querySelectorAll<HTMLElement>(
		'[data-field]:not([data-grouped]), [data-require-one]',
	);
	for (const owner of owners) {
		if (owner instanceof HTMLFieldSetElement) {
			const controls = [
				...owner.querySelectorAll<Control>('[data-field]'),
			];
			const empty = controls.every((c) => !c.value.trim());
			const wrong = controls.find((c) => problem(c));
			const message = empty
				? owner.dataset.missing ?? null
				: wrong
				? problem(wrong)
				: null;
			const invalid = empty ? controls : wrong ? [wrong] : [];
			show(owner, message, controls, invalid);
			first ??= invalid[0] ?? null;
		} else {
			const control = owner as Control;
			const message = problem(control);
			show(control, message, [control], message ? [control] : []);
			if (message) first ??= control;
		}
	}
	return first;
};
