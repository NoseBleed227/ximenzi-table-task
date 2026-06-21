import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Table, Button, Select, Input, Space, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useVariableStore, type Variable, type DataType } from '../store/variableStore';

const VariableTable: React.FC = () => {
  const { variables, addRow, deleteRow, updateCell } = useVariableStore();
  const [editingCell, setEditingCell] = useState<{
    id: string;
    field: keyof Variable;
  } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [messageApi, contextHolder] = message.useMessage();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const editInputRef = useRef<any>(null);

  useEffect(() => {
    if (editingCell && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [editingCell]);

  const startEdit = useCallback(
    (id: string, field: keyof Variable, currentValue: string) => {
      setEditingCell({ id, field });
      setEditValue(currentValue);
    },
    [],
  );

  const cancelEdit = useCallback(() => {
    setEditingCell(null);
    setEditValue('');
  }, []);

  const saveEdit = useCallback(() => {
    if (!editingCell) return;
    const { id, field } = editingCell;
    const result = updateCell(id, field, editValue);
    if (result.error) {
      messageApi.error(result.error);
      return;
    }
    setEditingCell(null);
    setEditValue('');
  }, [editingCell, editValue, updateCell, messageApi]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        saveEdit();
      } else if (e.key === 'Escape') {
        cancelEdit();
      }
    },
    [saveEdit, cancelEdit],
  );

  const handleDelete = useCallback(() => {
    if (selectedRowKeys.length === 0) {
      messageApi.warning('Please select at least one row to delete');
      return;
    }
    selectedRowKeys.forEach((key) => deleteRow(key as string));
    setSelectedRowKeys([]);
  }, [selectedRowKeys, deleteRow, messageApi]);

  const renderEditableCell = useCallback(
    (record: Variable, field: keyof Variable) => {
      const isEditing =
        editingCell?.id === record.id && editingCell?.field === field;
      const value = record[field];

      if (!isEditing) {
        return (
          <div
            style={{ cursor: 'pointer', minHeight: 22 }}
            onClick={() => startEdit(record.id, field, value)}
          >
            {value || <span style={{ color: '#bfbfbf' }}>-</span>}
          </div>
        );
      }

      return (
        <Input
          ref={editInputRef}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={saveEdit}
          onKeyDown={handleKeyDown}
          size="small"
          style={{ width: '100%' }}
        />
      );
    },
    [editingCell, editValue, startEdit, saveEdit, handleKeyDown],
  );

  const renderDataTypeCell = useCallback(
    (record: Variable) => {
      const isEditing =
        editingCell?.id === record.id && editingCell?.field === 'dataType';

      if (!isEditing) {
        return (
          <div
            style={{ cursor: 'pointer', minHeight: 22 }}
            onClick={() => startEdit(record.id, 'dataType', record.dataType)}
          >
            {record.dataType}
          </div>
        );
      }

      return (
        <Select
          value={editValue as DataType}
          onChange={(val) => {
            setEditValue(val);
            const result = updateCell(record.id, 'dataType', val);
            if (result.error) {
              messageApi.error(result.error);
            }
            setEditingCell(null);
            setEditValue('');
          }}
          onBlur={cancelEdit}
          open
          size="small"
          style={{ width: '100%' }}
          options={[
            { value: 'BOOL', label: 'BOOL' },
            { value: 'INT', label: 'INT' },
          ]}
        />
      );
    },
    [editingCell, editValue, startEdit, updateCell, messageApi, cancelEdit],
  );

  const columns: ColumnsType<Variable> = [
    {
      title: 'Index',
      key: 'index',
      width: 80,
      render: (_: unknown, __: Variable, index: number) => index + 1,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (_: string, record: Variable) => renderEditableCell(record, 'name'),
    },
    {
      title: 'Data Type',
      dataIndex: 'dataType',
      key: 'dataType',
      width: 120,
      render: (_: string, record: Variable) => renderDataTypeCell(record),
    },
    {
      title: 'Default Value',
      dataIndex: 'defaultValue',
      key: 'defaultValue',
      width: 160,
      render: (_: string, record: Variable) =>
        renderEditableCell(record, 'defaultValue'),
    },
    {
      title: 'Comment',
      dataIndex: 'comment',
      key: 'comment',
      render: (_: string, record: Variable) =>
        renderEditableCell(record, 'comment'),
    },
  ];

  return (
    <>
      {contextHolder}
      <Space style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={addRow}>
          Add Row
        </Button>
        <Popconfirm
          title="Delete selected rows"
          description="Are you sure you want to delete the selected rows?"
          onConfirm={handleDelete}
          okText="Yes"
          cancelText="No"
        >
          <Button
            danger
            icon={<DeleteOutlined />}
            disabled={selectedRowKeys.length === 0}
          >
            Delete Row
          </Button>
        </Popconfirm>
      </Space>
      <Table<Variable>
        rowKey="id"
        columns={columns}
        dataSource={variables}
        pagination={false}
        bordered
        size="small"
        rowSelection={{
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys),
        }}
      />
    </>
  );
};

export default VariableTable;
