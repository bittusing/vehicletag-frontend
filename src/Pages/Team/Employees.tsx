import { useCallback, useEffect, useState } from "react";
import { Alert, Button, Form, Input, Modal, Select, Space, Switch, Table, Tag, Tooltip } from "antd";
import { ColumnsType } from "antd/es/table";
import { PlusOutlined } from "@ant-design/icons";
import { toast } from "react-toastify";
import {
  createStaff, Department, getDepartments, getRolesInfo, getStaff, RolePreset, Staff, updateStaff,
} from "../../services/staffService";

const phoneRule = { pattern: /^[6-9]\d{9}$/, message: "Enter a valid 10-digit mobile number" };

const summarise = (r?: RolePreset) =>
  r ? Object.entries(r.permissions).map(([m, a]) => `${m}: ${a.join("/")}`).join(" · ") : "";

export default function Employees({ canWrite, canEdit }: { canWrite: boolean; canEdit: boolean }) {
  const [rows, setRows] = useState<Staff[]>([]);
  const [deps, setDeps] = useState<Department[]>([]);
  const [roles, setRoles] = useState<RolePreset[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterDep, setFilterDep] = useState<string | undefined>();
  const [editing, setEditing] = useState<Staff | "new" | null>(null);
  const [role, setRole] = useState<string | undefined>();
  const [form] = Form.useForm();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, d, r] = await Promise.all([getStaff(filterDep ? { department: filterDep } : {}), getDepartments(), getRolesInfo()]);
      setRows(s); setDeps(d); setRoles(r.roles);
    } catch (e) { toast.error((e as Error).message); } finally { setLoading(false); }
  }, [filterDep]);
  useEffect(() => { load(); }, [load]);

  const open = (s: Staff | "new") => {
    setEditing(s);
    form.resetFields();
    if (s === "new") { form.setFieldsValue({ isActive: true }); setRole(undefined); }
    else { form.setFieldsValue({ name: s.name, phone: s.phone, role: s.role, department: s.department?._id, designation: s.designation, isActive: s.isActive }); setRole(s.role); }
  };

  const save = async () => {
    const v = await form.validateFields();
    try {
      if (editing === "new") await createStaff({ ...v, department: v.department || undefined });
      else if (editing) await updateStaff(editing._id, { ...v, department: v.department || "", password: v.password || undefined });
      toast.success(editing === "new" ? "Employee added" : "Employee updated");
      setEditing(null); load();
    } catch (e) { toast.error((e as Error).message); }
  };

  const columns: ColumnsType<Staff> = [
    { title: "Employee", render: (_, s) => <div><b>{s.name}</b><div className="text-xs text-gray-500">{s.email} · {s.phone}</div></div> },
    { title: "Department", render: (_, s) => s.department?.name || <span className="text-gray-400">—</span> },
    { title: "Designation", dataIndex: "designation", render: (v) => v || "—" },
    { title: "Role", dataIndex: "roleLabel", render: (v, s) => <Tooltip title={summarise(roles.find((r) => r.role === s.role))}><Tag color="blue">{v}</Tag></Tooltip> },
    { title: "Status", dataIndex: "isActive", render: (v) => (v ? <Tag color="green">Active</Tag> : <Tag color="red">Deactivated</Tag>) },
    ...(canEdit ? [{ title: "", key: "a", width: 80, render: (_: unknown, s: Staff) => <Button size="small" onClick={() => open(s)}>Edit</Button> }] : []),
  ];

  const preset = roles.find((r) => r.role === role);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Select allowClear placeholder="All departments" style={{ width: 220 }} value={filterDep} onChange={setFilterDep}
          options={deps.map((d) => ({ value: d._id, label: d.name }))} />
        {canWrite && <Button type="primary" icon={<PlusOutlined />} onClick={() => open("new")}>Add employee</Button>}
      </div>
      <Table rowKey="_id" loading={loading} columns={columns} dataSource={rows} scroll={{ x: 800 }} pagination={{ pageSize: 15, hideOnSinglePage: true }} />

      <Modal title={editing === "new" ? "Add employee" : "Edit employee"} open={!!editing} onOk={save} onCancel={() => setEditing(null)} okText="Save" destroyOnClose width={560}>
        <Form form={form} layout="vertical">
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Form.Item name="name" label="Full name" rules={[{ required: true, min: 2, message: "Enter the name" }]}><Input /></Form.Item>
            <Form.Item name="phone" label="Mobile number" rules={[{ required: true, message: "Enter the mobile number" }, phoneRule]}><Input maxLength={10} inputMode="numeric" /></Form.Item>
            {editing === "new" && (
              <Form.Item name="email" label="Login email" rules={[{ required: true, type: "email", message: "Enter a valid email" }]}><Input /></Form.Item>
            )}
            <Form.Item name="password" label={editing === "new" ? "Password" : "New password (optional)"}
              rules={[{ required: editing === "new", min: 8, message: "At least 8 characters" }]}><Input.Password autoComplete="new-password" /></Form.Item>
            <Form.Item name="department" label="Department"><Select allowClear placeholder="Select department" options={deps.filter((d) => d.isActive).map((d) => ({ value: d._id, label: d.name }))} /></Form.Item>
            <Form.Item name="designation" label="Designation"><Input placeholder="e.g. Support Executive" /></Form.Item>
          </div>
          <Form.Item name="role" label="Role" rules={[{ required: true, message: "Select a role" }]}>
            <Select placeholder="Select role" onChange={setRole} options={roles.map((r) => ({ value: r.role, label: r.label }))} />
          </Form.Item>
          {preset && <Alert type="info" showIcon className="mb-4" message={preset.label} description={<div>{preset.description}<div className="mt-1 text-xs">{summarise(preset)}</div></div>} />}
          {editing !== "new" && <Form.Item name="isActive" label="Active (can log in)" valuePropName="checked"><Switch /></Form.Item>}
        </Form>
      </Modal>
    </div>
  );
}
