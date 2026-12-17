import { createContext } from 'svelte';

/**
 * The attributes a field hands to its control (docs/adr/0010). Every
 * control component requires them as its `field` prop, so a control that
 * isn't wired to its label, hint and error line fails the type check.
 *
 * The `data-*` attributes are what the form's validation script reads.
 */
export interface ControlAttrs {
	id: string;
	name: string;
	required: boolean;
	'aria-describedby': string | undefined;
	'data-field': true;
	/** Inside a "one of these" group, which owns the error line. */
	'data-grouped': true | undefined;
	/** Error shown when a required answer is empty. */
	'data-missing': string | undefined;
	/** Id of the error line the script fills in. */
	'data-error-id': string | undefined;
}

/** Fields build their ids from the form's, so they're unique on the page. */
export const [getFormContext, setFormContext] = createContext<{ id: string }>();

/** A field inside a group points at the group's error line, not its own. */
const [getGroupContext, setGroupContext, hasGroupContext] = createContext<
	{ errorId: string }
>();

export { setGroupContext };

/** The group context, or undefined for a field outside a group. */
export const findGroupContext = () =>
	hasGroupContext() ? getGroupContext() : undefined;

/** Fields in an optional fieldset leave "(optional)" to its legend. */
const [getFieldsetContext, setFieldsetContext, hasFieldsetContext] =
	createContext<{ readonly optional: boolean }>();

export { setFieldsetContext };

export const inOptionalFieldset = () =>
	hasFieldsetContext() && getFieldsetContext().optional;
