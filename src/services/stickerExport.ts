import axios from "axios";
import { BASE_URL } from "../api/UrlProvider";
import { getAuthHeader } from "../utils/TokenVerify";

/** Downloads every sticker of a batch as a ZIP (or the ID list as CSV). Rendering 1000 stickers takes ~20-30 s. */
export const downloadBatch = async (batchName: string, format: "zip" | "csv" = "zip") => {
  const res = await axios.get(`${BASE_URL}admin/tags/export`, {
    params: { batchName, format },
    headers: { Authorization: await getAuthHeader() },
    responseType: "blob",
    timeout: 0,
    validateStatus: () => true,
  });
  if (res.status !== 200) {
    let msg = "Download failed";
    try { msg = JSON.parse(await (res.data as Blob).text()).message || msg; } catch { /* ignore */ }
    throw new Error(msg);
  }
  const safe = batchName.replace(/[^a-z0-9-_]+/gi, "_").slice(0, 40);
  const url = URL.createObjectURL(res.data as Blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = format === "csv" ? `VEHICLETAG-${safe}.csv` : `VEHICLETAG-stickers-${safe}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
