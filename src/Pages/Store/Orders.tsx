import { useCallback, useEffect, useState } from "react";
import { Button, Card, Form, Input, Modal, Select, Table, Tag, Space } from "antd";
import { ColumnsType } from "antd/es/table";
import { ReloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import { getOrders, updateOrder, StoreOrder } from "../../services/storeService";

const money = (n?: number) => `₹${(n || 0).toLocaleString("en-IN")}`;
const fulfilmentColor: Record<string, string> = {
  "awaiting-payment": "default", "pending-tag": "red", processing: "blue", shipped: "geekblue", delivered: "green", ready: "green", cancelled: "default",
};

const Orders = () => {
  const [rows, setRows] = useState<StoreOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<string | undefined>("paid");
  const [fulfilmentStatus, setFulfilmentStatus] = useState<string | undefined>();
  const [editing, setEditing] = useState<StoreOrder | null>(null);
  const [form] = Form.useForm();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await getOrders({ page, limit: 20, search: search || undefined, paymentStatus, fulfilmentStatus });
      setRows(r.items || []);
      setTotal(r.total || 0);
    } catch (e) {
      toast.error((e as Error).message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [page, search, paymentStatus, fulfilmentStatus]);

  useEffect(() => { load(); }, [load]);

  const openEdit = (o: StoreOrder) => {
    setEditing(o);
    form.setFieldsValue({ fulfilmentStatus: o.fulfilmentStatus === "awaiting-payment" ? "processing" : o.fulfilmentStatus, courier: o.courier, trackingNumber: o.trackingNumber, notes: o.notes });
  };

  const save = async (v: { fulfilmentStatus: string; courier?: string; trackingNumber?: string; notes?: string }) => {
    if (!editing) return;
    try {
      await updateOrder(editing._id, v);
      toast.success("Order updated");
      setEditing(null);
      load();
    } catch (e) {
      toast.error((e as Error).message || "Update failed");
    }
  };

  const columns: ColumnsType<StoreOrder> = [
    { title: "Order", dataIndex: "orderNumber", render: (v, o) => <div><b>{v}</b><div className="text-xs text-gray-500">{dayjs(o.createdAt).format("DD MMM YYYY, HH:mm")}</div></div> },
    { title: "Customer", render: (_, o) => <div>{o.customer.name}<div className="text-xs text-gray-500">{o.customer.phone}</div></div> },
    { title: "Vehicle", render: (_, o) => <div>{o.vehicle.number}<div className="text-xs capitalize text-gray-500">{o.vehicle.type}</div></div> },
    { title: "Type", dataIndex: "productType", render: (v) => <Tag color={v === "physical" ? "orange" : "blue"}>{v}</Tag> },
    { title: "Amount", dataIndex: "amount", render: money },
    { title: "Partner", render: (_, o) => o.affiliate ? <div>{o.affiliate.companyName || o.affiliate.name}<div className="text-xs text-gray-500">{o.referralCode} · {money(o.commissionAmount)}</div></div> : "—" },
    { title: "Payment", render: (_, o) => <Tag color={o.payment.status === "paid" ? "green" : o.payment.status === "failed" ? "red" : "default"}>{o.payment.status}</Tag> },
    { title: "Status", dataIndex: "fulfilmentStatus", render: (v) => <Tag color={fulfilmentColor[v]}>{v}</Tag> },
    { title: "Tag", render: (_, o) => o.tag ? <a href={o.tag.stickerUrl || o.tag.qrUrl} target="_blank" rel="noreferrer">{o.tag.shortCode}</a> : "—" },
    { title: "", render: (_, o) => <Button size="small" onClick={() => openEdit(o)} disabled={o.payment.status !== "paid"}>Update</Button> },
  ];

  return (
    <div className="p-4">
      <Card title="Online Orders" extra={<Button icon={<ReloadOutlined />} onClick={load}>Refresh</Button>}>
        <Space wrap className="mb-4">
          <Input.Search placeholder="Order no, phone, vehicle, partner code" allowClear onSearch={(v) => { setPage(1); setSearch(v); }} style={{ width: 300 }} />
          <Select allowClear placeholder="Payment" value={paymentStatus} onChange={(v) => { setPage(1); setPaymentStatus(v); }} style={{ width: 150 }}
            options={["paid", "created", "failed"].map((v) => ({ value: v, label: v }))} />
          <Select allowClear placeholder="Fulfilment" value={fulfilmentStatus} onChange={(v) => { setPage(1); setFulfilmentStatus(v); }} style={{ width: 170 }}
            options={["pending-tag", "processing", "shipped", "delivered", "ready", "cancelled"].map((v) => ({ value: v, label: v }))} />
        </Space>
        <Table rowKey="_id" loading={loading} columns={columns} dataSource={rows} scroll={{ x: 1100 }}
          pagination={{ current: page, pageSize: 20, total, onChange: setPage, showSizeChanger: false }} />
      </Card>

      <Modal open={!!editing} title={`Update ${editing?.orderNumber}`} onCancel={() => setEditing(null)} onOk={() => form.submit()} okText="Save">
        {editing?.shipping?.address && (
          <p className="mb-3 text-sm text-gray-600">Ship to: {editing.customer.name}, {editing.shipping.address}, {editing.shipping.city}, {editing.shipping.state} – {editing.shipping.pincode}</p>
        )}
        <Form form={form} layout="vertical" onFinish={save}>
          <Form.Item name="fulfilmentStatus" label="Status" rules={[{ required: true }]}>
            <Select options={["processing", "shipped", "delivered", "ready", "cancelled"].map((v) => ({ value: v, label: v }))} />
          </Form.Item>
          <Form.Item name="courier" label="Courier"><Input /></Form.Item>
          <Form.Item name="trackingNumber" label="Tracking number"><Input /></Form.Item>
          <Form.Item name="notes" label="Notes"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Orders;
