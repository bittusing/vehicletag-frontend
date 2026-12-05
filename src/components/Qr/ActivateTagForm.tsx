import { useState } from "react";
import { Alert, Button, Checkbox, Form, Input, Select, Space } from "antd";
import { toast } from "react-toastify";
import { confirmTagActivation, requestActivationOtp } from "../../services/qrAdminService";
import { ConfirmActivationResponse } from "../../types/qr";

const VEHICLE_RE = /^([A-Z]{2}\d{1,2}[A-Z]{0,3}\d{4}|\d{2}BH\d{4}[A-Z]{1,2})$/;
const clean = (v: string) => v.replace(/[\s-]/g, "").toUpperCase();

interface Props { shortCode: string; onDone: (r: ConfirmActivationResponse) => void; onCancel?: () => void }

/** Set up a tag for a vehicle owner: owner + vehicle details, then (only if SMS is configured) an OTP sent to the owner. */
export default function ActivateTagForm({ shortCode, onDone, onCancel }: Props) {
  const [form] = Form.useForm();
  const [needOtp, setNeedOtp] = useState(false);
  const [busy, setBusy] = useState(false);

  const confirm = async (v: Record<string, string | boolean | undefined>) => {
    const r = await confirmTagActivation({
      shortCode,
      otp: (v.otp as string) || undefined,
      fullName: (v.fullName as string).trim(),
      phone: v.phone as string,
      vehicleNumber: clean(v.vehicleNumber as string),
      vehicleType: (v.vehicleType as string) || "car",
      email: (v.email as string) || undefined,
      city: (v.city as string) || undefined,
      preferences: { sms: v.sms !== false, whatsapp: v.whatsapp !== false, call: v.call !== false },
    });
    toast.success("Tag activated");
    onDone(r);
  };

  const submit = async (v: Record<string, string | boolean | undefined>) => {
    setBusy(true);
    try {
      if (!needOtp) {
        const r = await requestActivationOtp({ shortCode, phone: v.phone as string });
        if (r.otpRequired) { setNeedOtp(true); toast.info("An OTP was sent to the owner's phone"); return; }
      }
      await confirm(v);
    } catch (e) {
      toast.error((e as Error).message || "Could not activate the tag");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Form form={form} layout="vertical" onFinish={submit} initialValues={{ vehicleType: "car", sms: true, whatsapp: true, call: true }} requiredMark>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <Form.Item name="fullName" label="Owner name" rules={[{ required: true, min: 3, message: "Enter the owner's full name" }]}><Input disabled={needOtp} /></Form.Item>
        <Form.Item name="phone" label="Owner mobile number" rules={[{ required: true, pattern: /^[6-9]\d{9}$/, message: "Enter a valid 10-digit mobile number" }]}>
          <Input maxLength={10} inputMode="numeric" placeholder="10-digit mobile" disabled={needOtp} />
        </Form.Item>
        <Form.Item name="vehicleNumber" label="Vehicle number" normalize={(v: string) => (v || "").toUpperCase()}
          rules={[{ required: true, message: "Enter the vehicle number" }, { validator: (_, v) => (!v || VEHICLE_RE.test(clean(v)) ? Promise.resolve() : Promise.reject(new Error("Enter a valid number, e.g. MH12 AB 1234"))) }]}>
          <Input placeholder="MH12 AB 1234" disabled={needOtp} />
        </Form.Item>
        <Form.Item name="vehicleType" label="Vehicle type">
          <Select disabled={needOtp} options={["car", "bike", "scooter", "auto", "truck", "other"].map((t) => ({ value: t, label: t[0].toUpperCase() + t.slice(1) }))} />
        </Form.Item>
        <Form.Item name="email" label="Email (optional)" rules={[{ type: "email", message: "Enter a valid email" }]}><Input disabled={needOtp} /></Form.Item>
        <Form.Item name="city" label="City (optional)"><Input disabled={needOtp} /></Form.Item>
      </div>
      <div className="mb-4 flex flex-wrap gap-4">
        <Form.Item name="sms" valuePropName="checked" noStyle><Checkbox disabled={needOtp}>SMS alerts</Checkbox></Form.Item>
        <Form.Item name="call" valuePropName="checked" noStyle><Checkbox disabled={needOtp}>Allow calls</Checkbox></Form.Item>
      </div>
      {needOtp && (
        <>
          <Alert type="info" showIcon className="mb-3" message="Ask the owner for the 6-digit code that was just sent to their phone." />
          <Form.Item name="otp" label="OTP" rules={[{ required: true, pattern: /^\d{6}$/, message: "Enter the 6-digit OTP" }]}><Input maxLength={6} inputMode="numeric" autoFocus /></Form.Item>
        </>
      )}
      <Space>
        <Button type="primary" htmlType="submit" loading={busy}>{needOtp ? "Verify & activate" : "Activate tag"}</Button>
        {onCancel && <Button onClick={onCancel}>Cancel</Button>}
      </Space>
    </Form>
  );
}
