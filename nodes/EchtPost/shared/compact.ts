import type { IDataObject } from 'n8n-workflow';

export const compact = (values: IDataObject): IDataObject =>
	Object.fromEntries(
		Object.entries(values).filter(
			([, value]) => value !== undefined && value !== null && value !== '',
		),
	);

export const snakeCaseKeys = (values: IDataObject): IDataObject =>
	Object.fromEntries(
		Object.entries(values).map(([key, value]) => [
			key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`),
			value,
		]),
	);

export const emptyToNull = (values: IDataObject): IDataObject =>
	Object.fromEntries(
		Object.entries(values).map(([key, value]) => [key, value === '' ? null : value]),
	);
