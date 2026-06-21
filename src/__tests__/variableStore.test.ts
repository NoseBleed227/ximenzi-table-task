import { describe, it, expect, beforeEach } from 'vitest';
import { useVariableStore } from '../store/variableStore';

describe('useVariableStore', () => {
  beforeEach(() => {
    // Reset store state
    useVariableStore.setState({ variables: [] });
  });

  describe('addRow', () => {
    it('should add a new row with default values', () => {
      const store = useVariableStore.getState();
      expect(store.variables).toHaveLength(0);

      store.addRow();
      const state = useVariableStore.getState();
      expect(state.variables).toHaveLength(1);
      expect(state.variables[0]).toMatchObject({
        name: '',
        dataType: 'BOOL',
        defaultValue: 'TRUE',
        comment: '',
      });
    });

    it('should add multiple rows with unique ids', () => {
      const store = useVariableStore.getState();
      store.addRow();
      store.addRow();
      store.addRow();

      const state = useVariableStore.getState();
      expect(state.variables).toHaveLength(3);
      const ids = state.variables.map((v) => v.id);
      expect(new Set(ids).size).toBe(3);
    });
  });

  describe('deleteRow', () => {
    it('should delete a row by id', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      store.deleteRow(id);
      expect(useVariableStore.getState().variables).toHaveLength(0);
    });

    it('should delete the correct row when multiple exist', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id1 = useVariableStore.getState().variables[0].id;
      store.addRow();
      const id2 = useVariableStore.getState().variables[1].id;

      store.deleteRow(id1);
      const state = useVariableStore.getState();
      expect(state.variables).toHaveLength(1);
      expect(state.variables[0].id).toBe(id2);
    });
  });

  describe('updateCell - name', () => {
    it('should update a valid name', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      const result = store.updateCell(id, 'name', 'MyVar');
      expect(result.error).toBeUndefined();
      expect(useVariableStore.getState().variables[0].name).toBe('MyVar');
    });

    it('should reject empty name', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      // Set a name first, then try to clear it
      store.updateCell(id, 'name', 'MyVar');
      const result = store.updateCell(id, 'name', '');
      expect(result.error).toBe('Name cannot be empty');
      // Name should still be MyVar (reverted)
      expect(useVariableStore.getState().variables[0].name).toBe('MyVar');
    });

    it('should reject whitespace-only name', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      store.updateCell(id, 'name', 'MyVar');
      const result = store.updateCell(id, 'name', '   ');
      expect(result.error).toBe('Name cannot be empty');
      expect(useVariableStore.getState().variables[0].name).toBe('MyVar');
    });

    it('should reject duplicate names (case-insensitive)', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id1 = useVariableStore.getState().variables[0].id;
      store.addRow();
      const id2 = useVariableStore.getState().variables[1].id;

      store.updateCell(id1, 'name', 'counter');

      const result = store.updateCell(id2, 'name', 'Counter');
      expect(result.error).toBe('Name already exists');
    });

    it('should allow same name for same row', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      store.updateCell(id, 'name', 'MyVar');
      const result = store.updateCell(id, 'name', 'MyVar');
      expect(result.error).toBeUndefined();
    });
  });

  describe('updateCell - dataType', () => {
    it('should switch from BOOL to INT and reset default value', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      // Default is BOOL/TRUE
      expect(useVariableStore.getState().variables[0].dataType).toBe('BOOL');
      expect(useVariableStore.getState().variables[0].defaultValue).toBe('TRUE');

      const result = store.updateCell(id, 'dataType', 'INT');
      expect(result.error).toBeUndefined();
      expect(useVariableStore.getState().variables[0].dataType).toBe('INT');
      expect(useVariableStore.getState().variables[0].defaultValue).toBe('0');
    });

    it('should switch from INT to BOOL and reset default value', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      store.updateCell(id, 'dataType', 'INT');
      const result = store.updateCell(id, 'dataType', 'BOOL');
      expect(result.error).toBeUndefined();
      expect(useVariableStore.getState().variables[0].dataType).toBe('BOOL');
      expect(useVariableStore.getState().variables[0].defaultValue).toBe('TRUE');
    });

    it('should reject invalid data type', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      const result = store.updateCell(id, 'dataType', 'STRING');
      expect(result.error).toBe('Invalid data type');
    });
  });

  describe('updateCell - defaultValue (BOOL)', () => {
    it('should accept TRUE', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      const result = store.updateCell(id, 'defaultValue', 'TRUE');
      expect(result.error).toBeUndefined();
      expect(useVariableStore.getState().variables[0].defaultValue).toBe('TRUE');
    });

    it('should accept FALSE', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      const result = store.updateCell(id, 'defaultValue', 'FALSE');
      expect(result.error).toBeUndefined();
      expect(useVariableStore.getState().variables[0].defaultValue).toBe('FALSE');
    });

    it('should accept lowercase and format to uppercase', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      const result = store.updateCell(id, 'defaultValue', 'true');
      expect(result.error).toBeUndefined();
      expect(useVariableStore.getState().variables[0].defaultValue).toBe('TRUE');
    });

    it('should reject invalid BOOL values', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      const result = store.updateCell(id, 'defaultValue', 'yes');
      expect(result.error).toBe('BOOL value must be TRUE or FALSE');
    });
  });

  describe('updateCell - defaultValue (INT)', () => {
    it('should accept valid integer', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      store.updateCell(id, 'dataType', 'INT');
      const result = store.updateCell(id, 'defaultValue', '42');
      expect(result.error).toBeUndefined();
      expect(useVariableStore.getState().variables[0].defaultValue).toBe('42');
    });

    it('should accept negative integer', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      store.updateCell(id, 'dataType', 'INT');
      const result = store.updateCell(id, 'defaultValue', '-100');
      expect(result.error).toBeUndefined();
      expect(useVariableStore.getState().variables[0].defaultValue).toBe('-100');
    });

    it('should accept boundary values', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      store.updateCell(id, 'dataType', 'INT');
      const r1 = store.updateCell(id, 'defaultValue', '-2147483648');
      expect(r1.error).toBeUndefined();

      const r2 = store.updateCell(id, 'defaultValue', '2147483647');
      expect(r2.error).toBeUndefined();
    });

    it('should reject non-integer values', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      store.updateCell(id, 'dataType', 'INT');
      const result = store.updateCell(id, 'defaultValue', '3.14');
      expect(result.error).toBe('INT value must be an integer');
    });

    it('should reject out-of-range values', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      store.updateCell(id, 'dataType', 'INT');
      const result = store.updateCell(id, 'defaultValue', '9999999999');
      expect(result.error).toBe(
        'INT value must be between -2147483648 and 2147483647',
      );
    });
  });

  describe('updateCell - comment', () => {
    it('should accept any text', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      const result = store.updateCell(id, 'comment', 'This is a comment');
      expect(result.error).toBeUndefined();
      expect(useVariableStore.getState().variables[0].comment).toBe('This is a comment');
    });

    it('should accept empty comment', () => {
      const store = useVariableStore.getState();
      store.addRow();
      const id = useVariableStore.getState().variables[0].id;

      store.updateCell(id, 'comment', 'initial');
      const result = store.updateCell(id, 'comment', '');
      expect(result.error).toBeUndefined();
      expect(useVariableStore.getState().variables[0].comment).toBe('');
    });
  });
});
