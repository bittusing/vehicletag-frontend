import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Alert, Button, Card, Result, Spin } from "antd";
import { API } from "../../api";
import ActivateTagForm from "../../components/Qr/ActivateTagForm";
import { ConfirmActivationResponse } from "../../types/qr";

/** Opened from the "Set up this tag" button on the scan page of an unactivated sticker. */
export default function ActivateTagPage() {
  const { shortCode = "" } = useParams();
  const [state, setState] = useState<"loading" | "ready" | "active" | "missing">("loading");
  const [done, setDone] = useState<ConfirmActivationResponse | null>(null);

  useEffect(() => {
    API.getAuthAPI<{ status: string }>(`activate-tag/${shortCode.toLowerCase()}`, true)
      .then((r) => setState(r.error || !r.data ? "missing" : (r.data as { status: string }).status === "activated" ? "active" : "ready"))
      .catch(() => setState("missing"));
  }, [shortCode]);

  return (
    <div className="mx-auto max-w-2xl p-2 lg:p-4">
      <Card title={<span>Set up tag <b className="tracking-wider">{shortCode.toUpperCase()}</b></span>}>
        {state === "loading" && <div className="py-10 text-center"><Spin /></div>}
        {state === "missing" && <Result status="404" title="Tag not found" subTitle="Check the ID printed on the sticker, or this tag is assigned to another partner." extra={<Link to="/"><Button>Go to dashboard</Button></Link>} />}
        {state === "active" && !done && <Result status="info" title="This tag is already activated" extra={<Link to={`/qr/tags/${shortCode}/view`}><Button>View tag</Button></Link>} />}
        {done && (
          <Result
            status="success"
            title="Tag is live"
            subTitle={`${done.assignedTo?.fullName || "Owner"}${done.assignedTo?.vehicle?.number ? ` · ${done.assignedTo.vehicle.number}` : ""}. Scanning the sticker now opens the contact page.`}
            extra={[
              done.shortUrl ? <a key="t" href={done.shortUrl} target="_blank" rel="noreferrer"><Button type="primary">Test scan page</Button></a> : null,
              <Link key="d" to="/qr/tags"><Button>My tags</Button></Link>,
            ]}
          />
        )}
        {state === "ready" && !done && (
          <>
            <Alert type="info" showIcon className="mb-4" message="Fill in the owner's and vehicle's details. The sticker works as soon as you submit." />
            <ActivateTagForm shortCode={shortCode.toLowerCase()} onDone={setDone} />
          </>
        )}
      </Card>
    </div>
  );
}
