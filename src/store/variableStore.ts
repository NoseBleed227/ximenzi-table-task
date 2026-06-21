import { create } from 'zustand';

export type DataType = 'BOOL' | 'INT';

export interface Variable {
  id: string;
  name: string;
  dataType: DataType;
  defaultValue: string;
  comment: string;
}

const BOOL_DEFAULT = 'TRUE';
const INT_DEFAULT = '0';
const INT_MIN = -2147483648;
const INT_MAX = 2147483647;

const getDefaultForType = (type: DataType): string =>
  type === 'BOOL' ? BOOL_DEFAULT : INT_DEFAULT;

let nextId = 1;

function generateId(): string {
  return `var_${nextId++}`;
}

interface VariableStore {
  variables: Variable[];
  addRow: () => void;
  deleteRow: (id: string) => void;
  updateCell: (id: string, field: keyof Variable, value: string) => { error?: string };
}

function validateName(name: string, currentId: string, variables: Variable[]): string | undefined {
  if (name.trim() === '') {
    return 'Name cannot be empty';
  }
  const exists = variables.some(
    (v) => v.id !== currentId && v.name.toLowerCase() === name.trim().toLowerCase(),
  );
  if (exists) {
    return 'Name already exists';
  }
  return undefined;
}

function validateDefaultValue(
  value: string,
  dataType: DataType,
): string | undefined {
  if (dataType === 'BOOL') {
    const upper = value.trim().toUpperCase();
    if (upper !== 'TRUE' && upper !== 'FALSE') {
      return 'BOOL value must be TRUE or FALSE';
    }
  } else {
    const trimmed = value.trim();
    if (!/^-?\d+$/.test(trimmed)) {
      return 'INT value must be an integer';
    }
    const num = parseInt(trimmed, 10);
    if (num < INT_MIN || num > INT_MAX) {
      return `INT value must be between ${INT_MIN} and ${INT_MAX}`;
    }
  }
  return undefined;
}

export const useVariableStore = create<VariableStore>((set, get) => ({
  variables: [],

  addRow: () =>
    set((state) => ({
      variables: [
        ...state.variables,
        {
          id: generateId(),
          name: '',
          dataType: 'BOOL',
          defaultValue: BOOL_DEFAULT,
          comment: '',
        },
      ],
    })),

  deleteRow: (id: string) =>
    set((state) => ({
      variables: state.variables.filter((v) => v.id !== id),
    })),

  updateCell: (id: string, field: keyof Variable, value: string) => {
    const state = get();
    const variable = state.variables.find((v) => v.id === id);
    if (!variable) return { error: 'Variable not found' };

    if (field === 'name') {
      const err = validateName(value, id, state.variables);
      if (err) return { error: err };
      set({
        variables: state.variables.map((v) =>
          v.id === id ? { ...v, name: value.trim() } : v,
        ),
      });
      return {};
    }

    if (field === 'dataType') {
      const newType = value as DataType;
      if (newType !== 'BOOL' && newType !== 'INT') {
        return { error: 'Invalid data type' };
      }
      set({
        variables: state.variables.map((v) =>
          v.id === id
            ? { ...v, dataType: newType, defaultValue: getDefaultForType(newType) }
            : v,
        ),
      });
      return {};
    }

    if (field === 'defaultValue') {
      const err = validateDefaultValue(value, variable.dataType);
      if (err) return { error: err };
      const formatted =
        variable.dataType === 'BOOL' ? value.trim().toUpperCase() : value.trim();
      set({
        variables: state.variables.map((v) =>
          v.id === id ? { ...v, defaultValue: formatted } : v,
        ),
      });
      return {};
    }

    if (field === 'comment') {
      set({
        variables: state.variables.map((v) =>
          v.id === id ? { ...v, comment: value } : v,
        ),
      });
      return {};
    }

    return { error: 'Unknown field' };
  },
}));

export { validateName, validateDefaultValue, getDefaultForType };
