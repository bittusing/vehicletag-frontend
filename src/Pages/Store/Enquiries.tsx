import { useCallback, useEffect, useState } from "react";
import { Button, Card, Select, Space, Table, Tag } from "antd";
import { ColumnsType } from "antd/es/table";
import { ReloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import { Enquiry, getEnquiries, updateEnquiry } from "../../services/storeService";

const Enquiries = () => {
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string | undefined>("new");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await getEnquiries({ page, limit: 20, status });
      setRows(r.items || []);
      setTotal(r.total || 0);
    } catch (e) {
      toast.error((e as Error).message || "Failed to load enquiries");
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => { load(); }, [load]);

  const change = async (id: string, s: Enquiry["status"]) => {
    try { await updateEnquiry(id, s); load(); }
    catch (e) { toast.error((e as Error).message || "Update failed"); }
  };

  const columns: ColumnsType<Enquiry> = [
    { title: "Date", dataIndex: "createdAt", render: (v) => dayjs(v).format("DD MMM YYYY, HH:mm") },
    { title: "From", render: (_, e) => <div><b>{e.name}</b><div className="text-xs text-gray-500">{e.phone || ""} {e.email || ""}</div></div> },
    { title: "Source", dataIndex: "source", render: (v) => <Tag>{v}</Tag> },
    { title: "Subject", dataIndex: "subject", render: (v) => v || "—" },
    { title: "Message", dataIndex: "message", render: (v) => <div style={{ maxWidth: 420, whiteSpace: "pre-wrap" }}>{v}</div> },
    {
      title: "Status", dataIndex: "status",
      render: (v, e) => (
        <Select size="small" value={v} onChange={(s) => change(e._id, s)} style={{ width: 130 }}
          options={["new", "in-progress", "closed"].map((x) => ({ value: x, label: x }))} />
      ),
    },
  ];

  return (
    <div className="p-4">
      <Card title="Enquiries" extra={<Space>
        <Select allowClear placeholder="Status" value={status} onChange={(v) => { setPage(1); setStatus(v); }} style={{ width: 140 }}
          options={["new", "in-progress", "closed"].map((x) => ({ value: x, label: x }))} />
        <Button icon={<ReloadOutlined />} onClick={load}>Refresh</Button>
      </Space>}>
        <Table rowKey="_id" loading={loading} columns={columns} dataSource={rows} scroll={{ x: 900 }}
          pagination={{ current: page, pageSize: 20, total, onChange: setPage, showSizeChanger: false }} />
      </Card>
    </div>
  );
};

export default Enquiries;
