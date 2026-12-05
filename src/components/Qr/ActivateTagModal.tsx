import { Modal } from "antd";
import ActivateTagForm from "./ActivateTagForm";

interface ActivateTagModalProps {
  open: boolean;
  onClose: () => void;
  shortCode: string;
  onSuccess?: () => void;
}

const ActivateTagModal = ({ open, onClose, shortCode, onSuccess }: ActivateTagModalProps) => (
  <Modal title={`Activate tag ${shortCode.toUpperCase()}`} open={open} onCancel={onClose} footer={null} width={640} destroyOnClose>
    <ActivateTagForm shortCode={shortCode} onCancel={onClose} onDone={() => { onSuccess?.(); onClose(); }} />
  </Modal>
);

export default ActivateTagModal;
