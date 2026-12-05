import { useEffect, useState } from "react";
import { Card, Table, Tag } from "antd";
import { CheckOutlined } from "@ant-design/icons";
import { getRolesInfo, RolesInfo } from "../../services/staffService";

const LABEL: Record<string, string> = {
  dashboard: "Dashboard", tags: "QR Tags", orders: "Online Orders", partners: "Partners & Applications",
  sales: "Sales", wallet: "Wallet", enquiries: "Enquiries", staff: "Team (departments & employees)",
};

export default function Roles() {
  const [info, setInfo] = useState<RolesInfo | null>(null);
  useEffect(() => { getRolesInfo().then(setInfo).catch(() => {}); }, []);
  if (!info) return null;

  const modules = Object.keys(info.modules);
  return (
    <div className="space-y-5">
      <p className="text-sm text-gray-500">
        Roles are ready-made. Pick one when you add an employee. <b>Read</b> = view, <b>Write</b> = create / generate, <b>Edit</b> = change or update.
        (Custom roles can be added later.)
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {info.roles.map((r) => (
          <Card key={r.role} size="small" title={<span>{r.label}</span>}>
            <p className="mb-2 text-sm text-gray-600">{r.description}</p>
            <div className="flex flex-wrap gap-1">
              {modules.filter((m) => r.permissions[m]?.length).map((m) => (
                <Tag key={m} color={r.permissions[m].length === 3 ? "green" : "default"}>{LABEL[m] || m}: {r.permissions[m].join(" / ")}</Tag>
              ))}
            </div>
          </Card>
        ))}
      </div>
      <Card size="small" title="Permission matrix">
        <Table
          size="small" pagination={false} rowKey="m" scroll={{ x: 700 }}
          dataSource={modules.map((m) => ({ m }))}
          columns={[
            { title: "Module", dataIndex: "m", render: (m: string) => LABEL[m] || m, fixed: "left" },
            ...info.roles.map((r) => ({
              title: r.label, key: r.role, align: "center" as const,
              render: (_: unknown, row: { m: string }) => {
                const a = r.permissions[row.m] || [];
                return a.length ? <span className="text-xs"><CheckOutlined className="mr-1 text-green-600" />{a.map((x) => x[0].toUpperCase()).join("")}</span> : <span className="text-gray-300">—</span>;
              },
            })),
          ]}
        />
        <p className="mt-2 text-xs text-gray-500">R = Read · W = Write · E = Edit</p>
      </Card>
    </div>
  );
}
