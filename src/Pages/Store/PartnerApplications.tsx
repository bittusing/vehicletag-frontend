import { useCallback, useEffect, useState } from "react";
import { Alert, Button, Card, InputNumber, Modal, Select, Space, Table, Tag, Typography } from "antd";
import { ColumnsType } from "antd/es/table";
import { ReloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import {
  approvePartnerApplication,
  getPartnerApplications,
  PartnerApplication,
  rejectPartnerApplication,
} from "../../services/storeService";

const PartnerApplications = () => {
  const [rows, setRows] = useState<PartnerApplication[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string | undefined>("pending");
  const [loading, setLoading] = useState(false);
  const [approving, setApproving] = useState<PartnerApplication | null>(null);
  const [pct, setPct] = useState(20);
  const [creds, setCreds] = useState<{ email: string; referralCode: string; tempPassword: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await getPartnerApplications({ page, limit: 20, status });
      setRows(r.items || []);
      setTotal(r.total || 0);
    } catch (e) {
      toast.error((e as Error).message || "Failed to load applications");
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => { load(); }, [load]);

  const approve = async () => {
    if (!approving) return;
    try {
      const r = await approvePartnerApplication(approving._id, { commissionPercentage: pct });
      setApproving(null);
      setCreds(r);
      load();
    } catch (e) {
      toast.error((e as Error).message || "Approval failed");
    }
  };

  const reject = (a: PartnerApplication) =>
    Modal.confirm({
      title: `Reject ${a.name}?`,
      onOk: async () => {
        try { await rejectPartnerApplication(a._id); toast.success("Rejected"); load(); }
        catch (e) { toast.error((e as Error).message || "Failed"); }
      },
    });

  const columns: ColumnsType<PartnerApplication> = [
    { title: "Applicant", render: (_, a) => <div><b>{a.name}</b><div className="text-xs text-gray-500">{a.businessName || "—"}</div></div> },
    { title: "Contact", render: (_, a) => <div>{a.phone}<div className="text-xs text-gray-500">{a.email}</div></div> },
    { title: "Program", dataIndex: "program", render: (v) => <Tag color={v === "wholesale" ? "purple" : "blue"}>{v}</Tag> },
    { title: "Location", render: (_, a) => [a.city, a.state].filter(Boolean).join(", ") || "—" },
    { title: "Business", render: (_, a) => <div>{a.businessType || "—"}<div className="text-xs text-gray-500">{a.expectedMonthlyVolume ? `${a.expectedMonthlyVolume}/mo` : ""}</div></div> },
    { title: "Message", dataIndex: "message", ellipsis: true },
    { title: "Applied", dataIndex: "createdAt", render: (v) => dayjs(v).format("DD MMM YYYY") },
    { title: "Status", dataIndex: "status", render: (v) => <Tag color={v === "approved" ? "green" : v === "rejected" ? "red" : "gold"}>{v}</Tag> },
    {
      title: "", render: (_, a) => a.status === "pending" && (
        <Space><Button type="primary" size="small" onClick={() => { setApproving(a); setPct(20); }}>Approve</Button><Button size="small" danger onClick={() => reject(a)}>Reject</Button></Space>
      ),
    },
  ];

  return (
    <div className="p-4">
      <Card title="Partner Applications" extra={<Space>
        <Select allowClear placeholder="Status" value={status} onChange={(v) => { setPage(1); setStatus(v); }} style={{ width: 140 }}
          options={["pending", "approved", "rejected"].map((v) => ({ value: v, label: v }))} />
        <Button icon={<ReloadOutlined />} onClick={load}>Refresh</Button>
      </Space>}>
        <Table rowKey="_id" loading={loading} columns={columns} dataSource={rows} scroll={{ x: 1000 }}
          pagination={{ current: page, pageSize: 20, total, onChange: setPage, showSizeChanger: false }} />
      </Card>

      <Modal open={!!approving} title={`Approve ${approving?.name}`} onCancel={() => setApproving(null)} onOk={approve} okText="Approve & create partner login">
        <p className="mb-2">An Affiliate login and referral code will be created for <b>{approving?.email}</b>.</p>
        <Space>Commission %: <InputNumber min={0} max={60} value={pct} onChange={(v) => setPct(Number(v ?? 20))} /></Space>
      </Modal>

      <Modal open={!!creds} title="Partner created" footer={<Button type="primary" onClick={() => setCreds(null)}>Done</Button>} onCancel={() => setCreds(null)}>
        <Alert type="warning" showIcon message="Share these details with the partner now. The password is shown only once." className="mb-3" />
        <p>Login email: <Typography.Text copyable strong>{creds?.email}</Typography.Text></p>
        <p>Temporary password: <Typography.Text copyable strong>{creds?.tempPassword}</Typography.Text></p>
        <p>Referral code: <Typography.Text copyable strong>{creds?.referralCode}</Typography.Text></p>
      </Modal>
    </div>
  );
};

export default PartnerApplications;
