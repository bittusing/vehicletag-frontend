import { useEffect, useState } from "react";
import { Alert, Button, Card, Checkbox, Col, Form, Input, InputNumber, Row, Select, Space, Table } from "antd";
import { DownloadOutlined, FileExcelOutlined, SendOutlined } from "@ant-design/icons";
import { toast } from "react-toastify";
import { generateBulkTags, getUserListForAssignment } from "../../services/qrAdminService";
import { downloadBatch } from "../../services/stickerExport";
import { GenerateBulkRequest, GenerateBulkResponse, UserListItem } from "../../types/qr";

const BulkGenerator = () => {
  const [form] = Form.useForm<GenerateBulkRequest>();
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState<"zip" | "csv" | null>(null);
  const [result, setResult] = useState<GenerateBulkResponse | null>(null);
  const [users, setUsers] = useState<UserListItem[]>([]);

  useEffect(() => {
    getUserListForAssignment().then((r) => setUsers(r.users || [])).catch(() => undefined);
  }, []);

  const handleSubmit = async (values: GenerateBulkRequest) => {
    setLoading(true);
    setResult(null);
    try {
      const response = await generateBulkTags({
        count: values.count,
        batchName: values.batchName?.trim() || undefined,
        assignedTo: values.assignedTo || undefined,
        nfc: !!values.nfc,
        metadata: values.metadata?.campaign ? { campaign: String(values.metadata.campaign) } : undefined,
      });
      if (!response?.tags?.length) throw new Error("No tags were created");
      setResult(response);
      toast.success(`Generated ${response.tags.length} tag${response.tags.length === 1 ? "" : "s"}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to generate tags");
    } finally {
      setLoading(false);
    }
  };

  const batch = result?.tags[0]?.batchName || "";
  const download = async (format: "zip" | "csv") => {
    setDownloading(format);
    try { await downloadBatch(batch, format); } catch (e) { toast.error((e as Error).message); } finally { setDownloading(null); }
  };

  return (
    <div className="space-y-6">
      <Card title="Generate QR tags" className="shadow-1 dark:bg-gray-dark dark:text-white">
        <Alert
          type="info" showIcon className="mb-5"
          message="How bulk printing works"
          description={
            <ol className="ml-4 list-decimal text-sm">
              <li>Generate a batch (up to 2000). Every sticker gets its own unique ID and QR.</li>
              <li>Download the stickers (ZIP of print-ready PNGs) and send them to your printer.</li>
              <li>Give the printed stickers to vendors. A vendor scans one, logs in, fills the owner and vehicle details and the tag goes live.</li>
            </ol>
          }
        />
        <Form<GenerateBulkRequest> layout="vertical" form={form} onFinish={handleSubmit} initialValues={{ count: 100, nfc: false }}>
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item name="count" label="Number of tags" rules={[{ required: true, type: "number", min: 1, max: 2000, message: "Enter 1 to 2000" }]}>
                <InputNumber min={1} max={2000} className="w-full" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="batchName" label="Batch name" tooltip="Used to find and re-download this batch later. Auto-named if empty.">
                <Input placeholder="e.g. Vendor-run-Dec-1000" maxLength={64} allowClear />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="assignedTo" label="Give to a partner (optional)" tooltip="Leave empty to hand the stickers out later. Any partner can activate an unassigned tag.">
                <Select
                  placeholder="Not assigned" allowClear showSearch optionFilterProp="label"
                  options={users.map((u) => ({ value: u._id, label: `${u.name} (${u.role})` }))}
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="nfc" valuePropName="checked" extra="Tick this to print the NFC badge and icon on every sticker of this batch. Leave it unticked for the standard QR-only sticker.">
            <Checkbox>These are NFC tags (sticker shows the NFC icon)</Checkbox>
          </Form.Item>
          <Button type="primary" icon={<SendOutlined />} htmlType="submit" loading={loading}>Generate</Button>
        </Form>
      </Card>

      {result && (
        <Card title={`Batch ready: ${batch}`} extra={<span className="text-sm text-gray-500">{result.tags.length} tags</span>} className="shadow-1 dark:bg-gray-dark dark:text-white">
          <Row gutter={24}>
            <Col xs={24} lg={12}>
              <img src={result.tags[0].stickerUrl || result.tags[0].qrUrl} alt="Sticker preview" className="w-full rounded-lg border border-gray-200 shadow-sm" />
              <p className="mt-2 text-xs text-gray-500">{result.tags[0].nfc ? "NFC sticker. " : ""}Preview of the first sticker (ID {result.tags[0].shortCode.toUpperCase()}). Each sticker has its own QR and ID.</p>
            </Col>
            <Col xs={24} lg={12}>
              <Space direction="vertical" size="middle" className="w-full">
                <Button type="primary" size="large" block icon={<DownloadOutlined />} loading={downloading === "zip"} onClick={() => download("zip")}>
                  Download all stickers (ZIP)
                </Button>
                <Button block icon={<FileExcelOutlined />} loading={downloading === "csv"} onClick={() => download("csv")}>
                  Download ID list (CSV)
                </Button>
                <p className="text-xs text-gray-500">The ZIP has one print-ready PNG per tag (2364 × 1184 px) plus tags.csv. A batch of 1000 takes about half a minute to prepare. You can download it again any time from Manage Tags.</p>
                <Table
                  size="small" pagination={false} rowKey="shortCode"
                  dataSource={result.tags.slice(0, 8)}
                  columns={[
                    { title: "Tag ID", dataIndex: "shortCode", render: (v: string) => <b>{v.toUpperCase()}</b> },
                    { title: "Status", dataIndex: "status" },
                    { title: "Scan link", dataIndex: "shortUrl", render: (v?: string) => (v ? <a href={v} target="_blank" rel="noreferrer">open</a> : "—") },
                  ]}
                />
                {result.tags.length > 8 && <p className="text-xs text-gray-500">Showing 8 of {result.tags.length}. The full list is in the CSV.</p>}
              </Space>
            </Col>
          </Row>
        </Card>
      )}
    </div>
  );
};

export default BulkGenerator;
