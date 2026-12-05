import { useEffect, useState } from "react";
import { Button, Card, Descriptions, Form, Input, Tag } from "antd";
import { toast } from "react-toastify";
import { getUser, updateUser } from "../../services/staffService";
import useAccess from "../../hooks/useAccess";

const stored = (): Record<string, string> => { try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch { return {}; } };

export default function Profile() {
  const me = stored();
  const { access } = useAccess();
  const [user, setUser] = useState<Record<string, string>>(me);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const [pwForm] = Form.useForm();

  useEffect(() => {
    if (!me._id) return;
    getUser(me._id).then((u) => { setUser(u); form.setFieldsValue({ name: u.name, phone: u.phone }); }).catch(() => form.setFieldsValue({ name: me.name, phone: me.phone }));
  }, []); // eslint-disable-line

  const save = async (v: { name: string; phone: string }) => {
    setSaving(true);
    try {
      const u = await updateUser(me._id, v);
      const next = { ...me, ...v };
      localStorage.setItem("user", JSON.stringify(next));
      setUser((p) => ({ ...p, ...u }));
      toast.success("Profile updated");
    } catch (e) { toast.error((e as Error).message); } finally { setSaving(false); }
  };

  const changePassword = async (v: { password: string }) => {
    setSaving(true);
    try { await updateUser(me._id, { password: v.password }); toast.success("Password changed"); pwForm.resetFields(); }
    catch (e) { toast.error((e as Error).message); } finally { setSaving(false); }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-2 lg:p-4">
      <Card title="My profile">
        <Descriptions size="small" column={1} className="mb-4">
          <Descriptions.Item label="Email">{user.email || me.email}</Descriptions.Item>
          <Descriptions.Item label="Role"><Tag color="blue">{access?.roleLabel || me.role}</Tag></Descriptions.Item>
        </Descriptions>
        <Form form={form} layout="vertical" onFinish={save} initialValues={{ name: me.name, phone: me.phone }}>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Form.Item name="name" label="Name" rules={[{ required: true, min: 2, message: "Enter your name" }]}><Input /></Form.Item>
            <Form.Item name="phone" label="Mobile number" rules={[{ required: true, pattern: /^[6-9]\d{9}$/, message: "Enter a valid 10-digit mobile number" }]}><Input maxLength={10} inputMode="numeric" /></Form.Item>
          </div>
          <Button type="primary" htmlType="submit" loading={saving}>Save changes</Button>
        </Form>
      </Card>
      <Card title="Change password">
        <Form form={pwForm} layout="vertical" onFinish={changePassword}>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Form.Item name="password" label="New password" rules={[{ required: true, min: 8, message: "At least 8 characters" }]}><Input.Password autoComplete="new-password" /></Form.Item>
            <Form.Item name="confirm" label="Confirm password" dependencies={["password"]}
              rules={[{ required: true, message: "Confirm the password" }, ({ getFieldValue }) => ({ validator: (_, v) => (!v || getFieldValue("password") === v ? Promise.resolve() : Promise.reject(new Error("Passwords do not match"))) })]}><Input.Password autoComplete="new-password" /></Form.Item>
          </div>
          <Button htmlType="submit" loading={saving}>Update password</Button>
        </Form>
      </Card>
    </div>
  );
}
