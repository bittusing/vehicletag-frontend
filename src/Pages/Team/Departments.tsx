import { useCallback, useEffect, useState } from "react";
import { Button, Form, Input, Modal, Popconfirm, Space, Switch, Table, Tag } from "antd";
import { ColumnsType } from "antd/es/table";
import { PlusOutlined } from "@ant-design/icons";
import { toast } from "react-toastify";
import { createDepartment, deleteDepartment, Department, getDepartments, updateDepartment } from "../../services/staffService";

export default function Departments({ canWrite, canEdit }: { canWrite: boolean; canEdit: boolean }) {
  const [rows, setRows] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<Department | "new" | null>(null);
  const [form] = Form.useForm();

  const load = useCallback(async () => {
    setLoading(true);
    try { setRows(await getDepartments()); } catch (e) { toast.error((e as Error).message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const open = (d: Department | "new") => {
    setEditing(d);
    form.resetFields();
    if (d !== "new") form.setFieldsValue(d);
    else form.setFieldsValue({ isActive: true });
  };

  const save = async () => {
    const v = await form.validateFields();
    try {
      if (editing === "new") await createDepartment(v);
      else if (editing) await updateDepartment(editing._id, v);
      toast.success("Saved");
      setEditing(null);
      load();
    } catch (e) { toast.error((e as Error).message); }
  };

  const remove = async (d: Department) => {
    try { await deleteDepartment(d._id); toast.success("Department deleted"); load(); } catch (e) { toast.error((e as Error).message); }
  };

  const columns: ColumnsType<Department> = [
    { title: "Department", dataIndex: "name", render: (v, d) => <div><b>{v}</b><div className="text-xs text-gray-500">{d.description}</div></div> },
    { title: "Employees", dataIndex: "employees", width: 110 },
    { title: "Status", dataIndex: "isActive", width: 100, render: (v) => (v ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>) },
    ...(canEdit ? [{
      title: "", key: "a", width: 160,
      render: (_: unknown, d: Department) => (
        <Space>
          <Button size="small" onClick={() => open(d)}>Edit</Button>
          <Popconfirm title="Delete this department?" onConfirm={() => remove(d)}><Button size="small" danger>Delete</Button></Popconfirm>
        </Space>
      ),
    }] : []),
  ];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-gray-500">Group your employees by team, e.g. Operations, Sales, Support, Accounts.</p>
        {canWrite && <Button type="primary" icon={<PlusOutlined />} onClick={() => open("new")}>Add department</Button>}
      </div>
      <Table rowKey="_id" size="middle" loading={loading} columns={columns} dataSource={rows} pagination={false} />
      <Modal title={editing === "new" ? "New department" : "Edit department"} open={!!editing} onOk={save} onCancel={() => setEditing(null)} okText="Save" destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Name" rules={[{ required: true, min: 2, message: "Enter a department name" }]}><Input maxLength={80} /></Form.Item>
          <Form.Item name="description" label="Description"><Input.TextArea rows={2} maxLength={300} /></Form.Item>
          {editing !== "new" && <Form.Item name="isActive" label="Active" valuePropName="checked"><Switch /></Form.Item>}
        </Form>
      </Modal>
    </div>
  );
}
